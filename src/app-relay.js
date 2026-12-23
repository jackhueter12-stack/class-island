/* Class Island: the backup road. When two devices can't reach each other directly, their messages go through a
   message service (Supabase Realtime) over the same kind of connection every web page uses, so most school networks let it by.
   Messages are locked on the player's device and unlocked on the teacher's (ECDH + AES-GCM). The service passes them
   along, can't read them and doesn't keep them.
   To turn it on, fill in SERVICE. Both values are meant to be public. Never put a secret or service_role key here. */
(function () {
  const SERVICE = { url: '', key: '' };
  const S = () => window.QI_RELAY || SERVICE, enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const rid = () => b64(crypto.getRandomValues(new Uint8Array(12))).replace(/[^a-zA-Z0-9]/g, 'x');
  const PIECE = 120000, room = code => 'class-island-1-' + code;

  /* one web socket, many rooms */
  function line(onUp, onDown) {
    const { url, key } = S(), rooms = new Map(); let ws, ref = 0, dead = false, beat, out = [], busy = false;
    const push = (topic, event, payload) => { const r = String(++ref); try { ws.send(JSON.stringify({ topic: 'realtime:' + topic, event, payload, ref: r, join_ref: (rooms.get(topic) || {}).ref })); } catch (e) { } return r; };
    const knock = t => { const r = rooms.get(t); r.ready = false; r.ref = String(ref + 1); push(t, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); };
    const drain = () => { if (!out.length || dead) { busy = false; return; } busy = true; const [t, m] = out.shift(); push(t, 'broadcast', { type: 'broadcast', event: 'm', payload: m }); setTimeout(drain, out.length > 4 ? 25 : 0); };
    const L = {
      up: false,
      join: (t, onMsg, onReady) => { rooms.set(t, { onMsg, onReady }); if (L.up) knock(t); },
      leave: t => { if (rooms.has(t)) { if (L.up) push(t, 'phx_leave', {}); rooms.delete(t); } },
      say: (t, m) => { out.push([t, m]); if (!busy) drain(); },
      close: () => { dead = true; clearInterval(beat); try { ws.close(); } catch (e) { } }
    };
    try { ws = new WebSocket(url.replace(/^http/, 'ws').replace(/\/+$/, '') + '/realtime/v1/websocket?vsn=1.0.0&apikey=' + encodeURIComponent(key)); } catch (e) { setTimeout(() => onDown(), 0); return L; }
    const give = setTimeout(() => { if (!L.up) { L.close(); onDown(); } }, 9000);
    ws.onopen = () => { clearTimeout(give); if (dead) return; L.up = true; beat = setInterval(() => { try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++ref) })); } catch (e) { } }, 20000); rooms.forEach((r, t) => knock(t)); onUp(); };
    ws.onclose = () => { clearTimeout(give); clearInterval(beat); L.up = false; if (!dead) { dead = true; onDown(); } };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || typeof m.topic !== 'string') return;
      const t = m.topic.replace(/^realtime:/, ''), r = rooms.get(t); if (!r) return;
      if (m.event === 'phx_reply' && m.ref === r.ref && !r.ready) { if (m.payload && m.payload.status === 'ok') { r.ready = true; r.onReady && r.onReady(); } else { L.close(); onDown(); } return; }
      if (m.event === 'broadcast' && m.payload && m.payload.event === 'm' && m.payload.payload) r.onMsg(m.payload.payload);
    };
    return L;
  }

  /* the two ends of one private line. Looks just like a direct connection to the rest of the code. */
  const pair = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const shut = async (mine, theirs) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(theirs), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, mine.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const pub = async k => b64(await crypto.subtle.exportKey('raw', k.publicKey));
  function wire(L, topic, side) {
    const on = { open: [], data: [], close: [], error: [] }, parts = new Map(); let key = null, w = Promise.resolve(), r = Promise.resolve();
    const fire = (e, v) => on[e].slice().forEach(f => f(v));
    const c = {
      open: false, relay: true, on: (e, f) => { (on[e] = on[e] || []).push(f); },
      ready: k => { if (c.open || c.gone) return; key = k; c.open = true; fire('open'); },
      send: s => { w = w.then(async () => { if (!key || c.gone) return; const iv = crypto.getRandomValues(new Uint8Array(12)), d = b64(iv) + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(s))), id = rid(), n = Math.ceil(d.length / PIECE); for (let i = 0; i < n; i++) L.say(topic, { s: side, id, i, n, d: d.slice(i * PIECE, (i + 1) * PIECE) }); }).catch(() => { }); },
      take: m => {
        if (m.s === side) return; if (m.x) { c.end(); return; }
        if (typeof m.d !== 'string' || typeof m.id !== 'string' || !(m.n > 0 && m.n <= 60) || !(m.i >= 0 && m.i < m.n) || m.d.length > PIECE) return;
        let p = parts.get(m.id); if (!p) { if (parts.size > 6) parts.delete(parts.keys().next().value); p = { n: m.n, got: 0, a: [] }; parts.set(m.id, p); } if (p.a[m.i] === undefined) { p.a[m.i] = m.d; p.got++; } if (p.got < p.n) return;
        parts.delete(m.id); const d = p.a.join('');
        r = r.then(async () => { if (!key || c.gone) return; fire('data', dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(d.slice(0, 16)) }, key, un64(d.slice(16))))); }).catch(() => { });
      },
      end: () => { if (c.gone) return; c.gone = true; c.open = false; L.leave(topic); fire('close'); },
      close: () => { if (c.gone) return; w.then(() => { L.say(topic, { s: side, x: 1 }); setTimeout(c.end, 60); }); }
    };
    return c;
  }

  QI.Relay = {
    get on() { return !!(S().url && S().key && window.crypto && crypto.subtle); },
    line,
    // the teacher's page: every player who can't get through directly turns up here
    host(code, onPlayer, onState) {
      let L, over = false, t; const open = new Map();
      const start = () => {
        if (over) return; L = line(() => { }, () => { open.forEach(c => c.end()); open.clear(); onState(false); if (!over) t = setTimeout(start, 4000); });
        const mine = L;
        L.join(room(code), async m => {
          if (typeof m.hi !== 'string' || !/^[a-zA-Z0-9]{16}$/.test(m.hi) || typeof m.pk !== 'string' || m.pk.length > 200) return;
          const was = open.get(m.hi); if (was) { if (was.pk) mine.say(was.topic, { s: 'h', pk: was.pk }); return; } if (open.size >= 90) return;
          const topic = room(code) + '-' + m.hi, c = wire(mine, topic, 'h'); c.topic = topic; open.set(m.hi, c); c.on('close', () => open.delete(m.hi));
          try { const k = await pair(), key = await shut(k, m.pk), pk = await pub(k); mine.join(topic, c.take, () => { c.pk = pk; mine.say(topic, { s: 'h', pk }); onPlayer(c); c.ready(key); }); } catch (e) { c.end(); }
        }, () => onState(true));
      };
      start(); return { close: () => { over = true; clearTimeout(t); open.forEach(c => { if (c.open) c.close(); }); const x = L; setTimeout(() => x.close(), 300); } };
    },
    // a player: `lost` gets 'none' when no teacher answers, 'blocked' when even this road is closed
    join(code, onLine, lost) {
      const id = rid(), topic = room(code) + '-' + id; let over = false, c, t, kp;
      const fail = why => { if (over) return; over = true; clearInterval(t); if (c && c.open) c.end(); L.close(); lost(why); };
      const L = line(() => { }, () => { if (c && c.open) { clearInterval(t); over = true; c.end(); } else fail('blocked'); });
      c = wire(L, topic, 'p');
      (async () => {
        try { kp = await pair(); const pk = await pub(kp); let n = 0;
          const hi = () => { if (over || c.open) { clearInterval(t); return; } if (++n > 4) { fail('none'); return; } L.say(room(code), { hi: id, pk }); };
          let a = 0; const both = () => { if (++a === 2) { hi(); t = setInterval(hi, 1200); } };
          L.join(topic, async m => { if (m.s === 'h' && typeof m.pk === 'string') { if (c.open || over) return; try { const key = await shut(kp, m.pk); if (!c.open && !over) { clearInterval(t); onLine(c); c.ready(key); } } catch (e) { } return; } c.take(m); }, both);
          L.join(room(code), () => { }, both);
        } catch (e) { fail('blocked'); }
      })();
      return { close: () => { over = true; clearInterval(t); if (c.open) c.close(); setTimeout(() => L.close(), 200); } };
    }
  };
})();
