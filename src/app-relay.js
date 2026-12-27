/* Class Island: the backup road. When two devices can't reach each other directly, their messages go through a
   message service over the same kind of connection web pages use. Messages are locked on the player's device and unlocked
   on the teacher's (ECDH + AES-GCM), so the service passes them along without being able to read them.

   MAIN is Supabase Realtime, Class Island's own project. The address and the publishable key are both meant to be public.
   Never put a secret or service_role key here.
   SPARES are three public MQTT services meant for testing. They come with no promises, so they only open when MAIN doesn't
   answer: a free Supabase project pauses after a quiet week, and a few networks may block it. shiftr.io is there because it
   uses port 443, the same as every web page. Its name and password are the public ones it gives everybody. */
(function () {
  const MAIN = { url: 'https://yhlfzicsioqjewwzhbrd.supabase.co', key: 'sb_publishable_As2im1DmDLwHnA1fMEfhVQ_S6LGMgdX' };
  const SPARES = [{ mqtt: 'wss://broker.emqx.io:8084/mqtt' }, { mqtt: 'wss://broker.hivemq.com:8884/mqtt' }, { mqtt: 'wss://public.cloud.shiftr.io', user: 'public', pass: 'public' }];
  // [the ones to use, the ones to open if those don't answer]. window.QI_RELAY is for tests
  const roads = () => { const o = window.QI_RELAY; if (o) return o.off ? [[], []] : [o.roads || [o], o.spares || []]; return MAIN.url && MAIN.key ? [[MAIN], SPARES] : [SPARES, []]; }, any = () => roads()[0].length;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const rid = () => b64(crypto.getRandomValues(new Uint8Array(12))).replace(/[^a-zA-Z0-9]/g, 'x');
  const PIECE = 60000;
  // the room's name on the service is a scramble of the Game ID, not the ID itself
  const room = async code => 'ci1-' + [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('class-island room ' + code)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');

  /* one web socket, many rooms */
  const line = (s, onUp, onDown) => (s.mqtt ? mqtt : supa)(s, onUp, onDown);
  // sends right away when nothing is waiting (timers are slow in a hidden tab), and paces long messages
  const pacer = put => { let out = [], busy = false; const next = () => { if (!out.length) { busy = false; return; } put(...out.shift()); setTimeout(next, 25); }; return (t, m) => { if (busy) { out.push([t, m]); return; } put(t, m); busy = true; setTimeout(next, 0); }; };
  function supa({ url, key }, onUp, onDown) {
    const rooms = new Map(); let ws, ref = 0, dead = false, beat;
    const push = (topic, event, payload) => { const r = String(++ref); try { ws.send(JSON.stringify({ topic: 'realtime:' + topic, event, payload, ref: r, join_ref: (rooms.get(topic) || {}).ref })); } catch (e) { } return r; };
    const knock = t => { const r = rooms.get(t); r.ready = false; r.ref = String(ref + 1); push(t, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); };
    const L = {
      up: false,
      join: (t, onMsg, onReady) => { rooms.set(t, { onMsg, onReady }); if (L.up) knock(t); },
      leave: t => { if (rooms.has(t)) { if (L.up) push(t, 'phx_leave', {}); rooms.delete(t); } },
      say: pacer((t, m) => { if (!dead) push(t, 'broadcast', { type: 'broadcast', event: 'm', payload: m }); }),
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

  /* the same thing over MQTT 3.1.1, just the few packets this needs */
  function mqtt({ mqtt: url, user, pass }, onUp, onDown) {
    const rooms = new Map(); let ws, dead = false, beat, pid = 0, buf = new Uint8Array(0);
    const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const packet = (head, ...parts) => { const n = parts.reduce((a, p) => a + p.length, 0), h = [head]; let x = n; do { h.push((x % 128) | (x > 127 ? 128 : 0)); x = x >> 7; } while (x); const u = new Uint8Array(h.length + n); u.set(h); let o = h.length; parts.forEach(p => { u.set(p, o); o += p.length; }); try { ws.send(u); } catch (e) { } };
    const id = () => { pid = pid % 65000 + 1; return [pid >> 8, pid & 255]; }, down = () => { if (dead) return; L.close(); onDown(); };
    const knock = t => { const r = rooms.get(t), n = id(); r.pid = pid; packet(0x82, n, str(t), [0]); };
    const L = {
      up: false,
      join: (t, onMsg, onReady) => { rooms.set(t, { onMsg, onReady }); if (L.up) knock(t); },
      leave: t => { if (rooms.delete(t) && L.up && !dead) packet(0xA2, id(), str(t)); },
      say: pacer((t, m) => { if (!dead) packet(0x30, str(t), enc.encode(JSON.stringify(m))); }),
      close: () => { if (dead) return; dead = true; L.up = false; clearInterval(beat); clearTimeout(give); try { if (ws.readyState === 1) packet(0xE0); ws.close(); } catch (e) { } }
    };
    const give = setTimeout(() => { if (!L.up) down(); }, 9000);
    try { ws = new WebSocket(url, 'mqtt'); } catch (e) { setTimeout(down, 0); return L; }
    let heard = Date.now(); ws.binaryType = 'arraybuffer';
    ws.onopen = () => { if (!dead) packet(0x10, str('MQTT'), [4, user ? 194 : 2, 0, 60], str('ci' + rid()), user ? str(user).concat(str(pass)) : []); };
    ws.onclose = down; ws.onerror = () => { };
    ws.onmessage = e => {
      heard = Date.now(); const add = new Uint8Array(e.data), b = new Uint8Array(buf.length + add.length); b.set(buf); b.set(add, buf.length); buf = b;
      while (buf.length > 1 && !dead) {
        let n = 0, k = 1, m = 1, c; do { if (k >= buf.length) return; c = buf[k++]; n += (c & 127) * m; m *= 128; } while (c & 128 && k < 5); if (buf.length < k + n) return;
        const type = buf[0] >> 4, p = buf.subarray(k, k + n); buf = buf.slice(k + n);
        if (type === 2) { if (p[1]) { down(); return; } clearTimeout(give); L.up = true; beat = setInterval(() => { if (Date.now() - heard > 50000) down(); else packet(0xC0); }, 20000); rooms.forEach((r, t) => knock(t)); onUp(); }
        else if (type === 9) { const got = p[0] << 8 | p[1]; if (p[2] === 128) { down(); return; } rooms.forEach(r => { if (r.pid === got && !r.ready) { r.ready = true; r.onReady && r.onReady(); } }); }
        else if (type === 3) { const tl = p[0] << 8 | p[1], r = rooms.get(dec.decode(p.subarray(2, 2 + tl))); if (r) try { const v = JSON.parse(dec.decode(p.subarray(2 + tl))); if (v && typeof v === 'object') r.onMsg(v); } catch (x) { } }
      }
    };
    return L;
  }

  /* the two ends of one private line. Looks just like a direct connection to the rest of the code. */
  const pair = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const shut = async (mine, theirs) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(theirs), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, mine.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const pub = async k => b64(await crypto.subtle.exportKey('raw', k.publicKey));
  function wire(L, topic, side) {
    const on = { open: [], data: [], close: [], error: [] }, parts = new Map(); let key = null, w = Promise.resolve(), r = Promise.resolve(), last = 0, ping;
    const fire = (e, v) => on[e].slice().forEach(f => f(v));
    const c = {
      open: false, relay: true, on: (e, f) => { (on[e] = on[e] || []).push(f); },
      ready: k => { if (c.open || c.gone) return; key = k; c.open = true; last = Date.now(); if (side === 'p') ping = setInterval(() => { const quiet = Date.now() - last; if (quiet > 18000) c.end(); else if (quiet > 6500) L.say(topic, { s: side, g: 1 }); }, 3500); fire('open'); },   // when it's been quiet a while, the player checks the line is alive, and the teacher's page answers at once
      send: s => { w = w.then(async () => { if (!key || c.gone) return; const iv = crypto.getRandomValues(new Uint8Array(12)), d = b64(iv) + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(s))), id = rid(), n = Math.ceil(d.length / PIECE); for (let i = 0; i < n; i++) L.say(topic, { s: side, id, i, n, d: d.slice(i * PIECE, (i + 1) * PIECE) }); }).catch(() => { }); },
      take: m => {
        if (m.s === side) return; last = Date.now(); if (m.x) { c.end(); return; } if (m.g) { if (side === 'h') L.say(topic, { s: side, g: 1 }); return; }
        if (typeof m.d !== 'string' || typeof m.id !== 'string' || !(m.n > 0 && m.n <= 60) || !(m.i >= 0 && m.i < m.n) || m.d.length > PIECE) return;
        let p = parts.get(m.id); if (!p) { if (parts.size > 6) parts.delete(parts.keys().next().value); p = { n: m.n, got: 0, a: [] }; parts.set(m.id, p); } if (p.a[m.i] === undefined) { p.a[m.i] = m.d; p.got++; } if (p.got < p.n) return;
        parts.delete(m.id); const d = p.a.join('');
        r = r.then(async () => { if (!key || c.gone) return; fire('data', dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(d.slice(0, 16)) }, key, un64(d.slice(16))))); }).catch(() => { });
      },
      end: () => { if (c.gone) return; c.gone = true; c.open = false; clearInterval(ping); L.leave(topic); fire('close'); },
      close: () => { if (c.gone) return; w.then(() => { L.say(topic, { s: side, x: 1 }); setTimeout(c.end, 60); }); }
    };
    return c;
  }

  // one service
  const one = {
    // the teacher's page: every player who can't get through directly turns up here
    host(s, base, onPlayer, onState) {
      let L = null, over = false, t; const open = new Map();
      const start = () => {
        if (over) return; L = line(s, () => { }, () => { open.forEach(c => c.end()); open.clear(); onState(false); if (!over) t = setTimeout(start, 4000); });
        const mine = L;
        L.join(base, async m => {
          if (typeof m.hi !== 'string' || !/^[a-zA-Z0-9]{16}$/.test(m.hi) || typeof m.pk !== 'string' || m.pk.length > 200) return;
          const was = open.get(m.hi); if (was) { if (was.pk) mine.say(was.topic, { s: 'h', pk: was.pk }); return; } if (open.size >= 90) return;
          const topic = base + '-' + m.hi, c = wire(mine, topic, 'h'); c.topic = topic; open.set(m.hi, c); c.on('close', () => open.delete(m.hi));
          try { const k = await pair(), key = await shut(k, m.pk), pk = await pub(k); mine.join(topic, c.take, () => { c.pk = pk; mine.say(topic, { s: 'h', pk }); onPlayer(c); c.ready(key); }); } catch (e) { c.end(); }
        }, () => onState(true));
      };
      start(); return { close: () => { over = true; clearTimeout(t); open.forEach(c => { if (c.open) c.close(); }); const x = L; setTimeout(() => x.close(), 300); } };
    },
    // a player: `lost` gets 'none' when no teacher answers, 'blocked' when even this road is closed
    join(s, base, onLine, lost) {
      const id = rid(), topic = base + '-' + id; let over = false, c, t, kp;
      const fail = why => { if (over) return; over = true; clearInterval(t); if (c && c.open) c.end(); L.close(); lost(why); };
      const L = line(s, () => { }, () => { if (c && c.open) { clearInterval(t); over = true; c.end(); } else fail('blocked'); });
      c = wire(L, topic, 'p');
      (async () => {
        try { kp = await pair(); const pk = await pub(kp); let n = 0;
          const hi = () => { if (over || c.open) { clearInterval(t); return; } if (++n > 4) { fail('none'); return; } L.say(base, { hi: id, pk }); };
          let a = 0; const both = () => { if (++a === 2) { hi(); t = setInterval(hi, 1200); } };
          L.join(topic, async m => { if (m.s === 'h' && typeof m.pk === 'string') { if (c.open || over) return; try { const key = await shut(kp, m.pk); if (!c.open && !over) { clearInterval(t); onLine(c); c.ready(key); } } catch (e) { } return; } c.take(m); }, both);
          L.join(base, () => { }, both);
        } catch (e) { fail('blocked'); }
      })();
      return { close: () => { over = true; clearInterval(t); if (c.open) c.close(); setTimeout(() => L.close(), 200); } };
    }
  };
  /* The teacher waits on every open road, and a player takes whichever answers first. The spares stay shut while the main
     one works. The teacher opens them if it isn't up in 4 seconds, or drops. A player tries them after 2.5 seconds without an answer. */
  const COMPANY = { 'broker.emqx.io': ['EMQX', 'https://www.emqx.com/en/policy/privacy-policy'], 'broker.hivemq.com': ['HiveMQ', 'https://www.hivemq.com/legal/privacy-policy/'], 'public.cloud.shiftr.io': ['shiftr.io', 'https://www.shiftr.io'] };
  const names = l => l.map(s => s.mqtt ? COMPANY[new URL(s.mqtt).hostname] : ['Supabase', 'https://supabase.com/privacy']).filter(Boolean);
  QI.Relay = {
    get on() { return !!(any() && window.crypto && crypto.subtle && window.WebSocket); },
    get who() { return names(roads()[0]); },
    get spares() { return names(roads()[1]); },
    host(code, onPlayer, onState) {
      const [first, spare] = roads(), up = first.map(() => null), all = []; let over = false, base = null, t, opened = false;
      const say = () => { if (!over) onState(up.includes(true) ? true : up.includes(null) ? null : false); };
      const start = (s, i) => all.push(one.host(s, base, onPlayer, v => { up[i] = v; if (v === false && i < first.length) more(); say(); }));
      const more = () => { if (opened || over || !base || up.slice(0, first.length).includes(true)) return; opened = true; spare.forEach((s, i) => { up.push(null); start(s, first.length + i); }); };
      room(code).then(b => { if (over) return; base = b; first.forEach(start); if (spare.length) t = setTimeout(more, 4000); }).catch(() => onState(false));
      return { close: () => { over = true; clearTimeout(t); all.forEach(x => x.close()); } };
    },
    join(code, onLine, lost) {
      const [first, spare] = roads(), all = [], why = [], ends = []; let over = false, won = false, base = null, t, opened = false;
      const start = s => { const i = all.length; all.push(null); all[i] = one.join(s, base, c => { if (won || over) { c.on('open', () => c.close()); return; } won = true; clearTimeout(t); onLine(c); all.forEach((x, j) => { if (j !== i && x) x.close(); }); }, w => { why.push(w); ends[i] = w; if (won || over) return; if (!opened && spare.length) { more(); return; } if (why.length === all.length) lost(ends[0] === 'blocked' || !why.includes('none') ? 'blocked' : 'none'); }); };
      const more = () => { if (opened || won || over || !base) return; opened = true; spare.forEach(start); };
      room(code).then(b => { if (over) return; base = b; first.forEach(start); if (spare.length) t = setTimeout(more, 2500); }).catch(() => lost('blocked'));
      return { close: () => { over = true; clearTimeout(t); all.forEach(x => x && x.close()); } };
    },
    // can this device reach any of them?
    test(done) {
      const [first, spare] = roads(); let over = false; const ls = [], end = v => { if (over) return; over = true; done(v); setTimeout(() => ls.forEach(l => l.close()), 0); };
      const go = (list, then) => { let left = list.length; if (!left) { then(); return; } list.forEach(s => ls.push(line(s, () => end(true), () => { if (--left < 1 && !over) then(); }))); };
      go(first, () => go(spare, () => end(false)));
    }
  };
})();
