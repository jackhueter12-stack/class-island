/* Class Island: playing together from different computers.
   The teacher's page is the hub. It opens a room named after the Game ID, and each player's page connects straight
   to it (WebRTC, encrypted). PeerJS's free server only introduces them to each other. Nothing is stored anywhere:
   when the teacher closes the game, the room is gone. Everything that arrives is checked before it is used. */
(function () {
  const { useState, useEffect } = React, { D } = QI;
  const PRE = 'class-island-v1-', MAX = 60;
  const N = QI.Net = { role: null, state: 'off', code: null, players: new Map(), info: null, me: null, set: null, rows: [], left: null, paused: false, phase: 'lobby', opt: {}, start: 0, why: '' };
  const subs = new Set(), tell = ev => subs.forEach(f => { try { f(ev || { t: 'change' }); } catch (e) { console.error(e); } });
  N.on = f => { subs.add(f); return () => subs.delete(f); };
  QI.useNet = onEvent => { const [, r] = useState(0), ref = React.useRef(); ref.current = onEvent; useEffect(() => N.on(ev => { if (ref.current) ref.current(ev); r(x => x + 1); }), []); return N; };
  let side = null, roads = {}, peer = null, conn = null, beat = null, again = null, tries = 0, last = '', epoch = 0;

  /* ---------- checking what comes in ---------- */
  const num = (v, hi = 1e7) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.max(0, Math.min(hi, v)) : 0; };
  const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n) : '';
  // question text keeps signs like < and >; the page always shows it as plain text, never as code
  const txt = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n) : '';
  const RUDE = atob('ZnVjayxzaGl0LGJpdGNoLGN1bnQsbmlnZyxmYWcscmV0YXJkLHdob3JlLHNsdXQscG9ybixwZW5pcyx2YWdpbmEscmFwZSxoaXRsZXIsYXNzaG9sZSxkaWNraGVhZA==').split(',');
  N.rude = n => { const t = n.toLowerCase().replace(/[^a-z0-9@$!]/g, '').replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's'); return RUDE.some(w => t.includes(w)); };
  const animal = b => D.CRITTERS[b] ? b : 'chick';
  const read = d => { if (typeof d !== 'string' || d.length > 3e6) return null; try { const m = JSON.parse(d); return m && typeof m === 'object' && typeof m.t === 'string' ? m : null; } catch (e) { return null; } };
  const send = (c, m) => { try { if (c && c.open) c.send(JSON.stringify(m)); } catch (e) { } };
  // a question set, rebuilt from only the parts a game needs
  const packQ = q => ({ q: q.q, a: q.a, c: q.c, t: q.t, type: q.type, x: q.x, lv: q.lv, img: q.img });
  const cleanSet = s => ({ id: 'live', read: !!s.read, title: str(s.title, 80) || 'Question set', subject: D.SUBJECTS[s.subject] ? s.subject : 'Math', color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#18808A', icon: str(s.icon, 24), questions: (Array.isArray(s.questions) ? s.questions : []).slice(0, 300).map(q => ({ q: txt(q.q, 400), a: (Array.isArray(q.a) ? q.a : []).slice(0, 8).map(a => txt(a, 200)), c: num(q.c, 7), t: Math.max(5, num(q.t, 300)) || 20, type: ['tf', 'short', 'order'].includes(q.type) ? q.type : undefined, x: txt(q.x, 400) || undefined, lv: num(q.lv, 3) || 1, img: typeof q.img === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(q.img) ? q.img : null })).filter(QI.playable) });

  N.cleanSet = cleanSet;
  // the connection library is only fetched when someone hosts or joins
  const VER = ((document.currentScript || {}).src || '').split('?')[1], need = f => { if (typeof Peer !== 'undefined') { f(); return; } const e = document.createElement('script'); e.src = 'vendor/peerjs.min.js' + (VER ? '?' + VER : ''); e.onload = e.onerror = () => f(); document.head.appendChild(e); };
  const drop = () => { epoch++; clearInterval(beat); clearTimeout(again); beat = again = null; const p = peer, x = side; peer = side = null; roads = {}; conn = null; if (p) try { p.destroy(); } catch (e) { } if (x) x.close(); };
  // How devices find a path to each other. STUN covers most home and phone networks. A network that blocks direct
  // connections needs a relay (TURN) server: add one here as { urls, username, credential } from a relay provider.
  const RELAY = [];
  const opts = () => Object.assign({ debug: 0, config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }].concat(RELAY), sdpSemantics: 'unified-plan' } }, window.QI_PEER || {});
  const make = id => id ? new Peer(id, opts()) : new Peer(opts());

  /* ---------- the teacher's side ---------- */
  N.host = (code, info, fresh) => {
    if (N.role === 'host' && N.code === code && peer) { N.info = info; return; }
    const keep = N.role === 'host' && N.code === code ? N.players : new Map();
    drop(); Object.assign(N, { role: 'host', state: 'opening', code, info, players: keep, phase: 'lobby', rows: [], paused: false, why: '' }); tries = 0; tell(); need(() => { if (N.role === 'host' && N.code === code) open(fresh); });
  };
  // open as soon as either road is up: the direct one, or the backup
  const road = (k, v) => { roads[k] = v; if (N.role !== 'host') return; const on = roads.direct === 'up' || roads.relay === 'up', s = on ? 'open' : roads.direct === 'down' && roads.relay !== 'wait' ? 'offline' : 'opening'; if (s !== N.state) { N.state = s; tell(); } };
  function open(fresh) {
    if (!side && QI.Relay.on) { roads.relay = 'wait'; const code = N.code; side = QI.Relay.host(code, c => { if (N.role === 'host' && N.code === code) greet(c); else c.close(); }, up => road('relay', up === null ? 'wait' : up ? 'up' : 'down')); }
    clearInterval(beat); beat = setInterval(() => { const t = Date.now(); N.players.forEach(q => { if (q.on && t - q.seen > 25000) { q.on = false; tell(); } if (!q.on && N.phase === 'lobby' && t - q.seen > 32000) { N.players.delete(q.id); tell(); } }); }, 4000);
    const retry = () => { road('direct', 'down'); again = setTimeout(() => { if (N.role === 'host') { if (roads.relay !== 'up') road('direct', 'wait'); open(false); } }, 8000); };
    if (typeof Peer === 'undefined') { road('direct', 'down'); return; }
    const me = ++epoch; let p; try { p = peer = make(PRE + N.code); } catch (e) { road('direct', 'down'); return; }
    const late = setTimeout(() => { if (me === epoch && roads.direct !== 'up') road('direct', 'down'); }, 15000);
    p.on('open', () => { if (me !== epoch) return; clearTimeout(late); tries = 0; road('direct', 'up'); });
    p.on('connection', c => { if (me === epoch) greet(c); });
    p.on('disconnected', () => { if (me !== epoch || p.destroyed) return; setTimeout(() => { if (me === epoch && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { } }, 1500); });
    p.on('error', e => {
      if (me !== epoch || e.type === 'peer-unavailable') return;
      clearTimeout(late);
      // the ID is still held, either by this same page a moment ago or by someone else's game
      if (e.type === 'unavailable-id') { try { p.destroy(); } catch (x) { } if (fresh || ++tries > 5) { tell({ t: 'newcode' }); return; } again = setTimeout(() => open(false), 2500); return; }
      if (roads.direct === 'up' && !p.destroyed) return;
      try { p.destroy(); } catch (x) { } retry();
    });
  }
  const uniq = n => { const has = x => [...N.players.values()].some(p => p.n.toLowerCase() === x.toLowerCase()); if (!has(n)) return n; for (let i = 2; i < 99; i++) if (!has(n + i)) return n + i; return QI.funName(); };
  const about = () => ({ t: 'info', mode: N.info.mode, title: N.info.title, live: N.phase === 'live', late: N.info.opt.late, rn: N.info.opt.rn, c: N.info.cls || undefined });
  const welcome = (p, c) => send(c, { t: 'in', id: p.id, n: p.n, mode: N.info.mode, set: { ...N.info.set, questions: N.info.set.questions.filter(QI.playable).map(packQ) }, opt: N.info.opt, live: N.phase === 'live', s: p.score, left: N.left, paused: N.paused });
  function greet(c) {
    let p = null, n = 0, t0 = Date.now(); const bye = why => { send(c, { t: 'no', why }); setTimeout(() => { try { c.close(); } catch (e) { } }, 400); };
    c.on('open', () => send(c, about()));
    c.on('data', d => {
      if (Date.now() - t0 > 1000) { t0 = Date.now(); n = 0; } if (++n > 40) return;           // nobody needs more than 40 messages a second
      if (typeof d === 'string' && d.length > 4000) return; const m = read(d); if (!m) return;
      if (m.t === 'hi' && p && p.conn === c) { welcome(p, c); return; }
      if (m.t === 'hi' && !p) {
        const key = str(m.key, 40); if (!key) return;
        const old = [...N.players.values()].find(x => x.key === key);
        if (old && old.out) return bye('out');
        if (!old && N.phase === 'live' && !N.info.opt.late) return bye('late');
        if (!old && N.players.size >= MAX) return bye('full');
        if (old) { p = old; if (p.conn && p.conn !== c) try { p.conn.close(); } catch (e) { } }
        else { let name = N.info.opt.rn ? '' : str(m.n, 16); if (name.length < 2 || N.rude(name)) name = QI.funName(); p = { id: 'p' + Math.random().toString(36).slice(2, 9), key, n: uniq(name), score: 0, right: 0, tries: 0, x: 1, streak: 0, best: 0 }; N.players.set(p.id, p); }
        Object.assign(p, { conn: c, on: true, seen: Date.now(), critter: animal(m.b), u: N.info.cls && QI.Cloud.isId(m.u) ? m.u : undefined });
        welcome(p, c);
        tell({ t: 'join', p, back: !!old }); return;
      }
      if (m.t === 'who') { send(c, about()); return; }
      if (!p || p.conn !== c) return; p.seen = Date.now();
      if (m.t === 'beat') return;
      if (N.phase !== 'live' || N.paused && m.t !== 'u') return;
      if (m.t === 'u') { p.score = num(m.s); p.x = m.x === 0 ? 0 : 1; tell({ t: 'score' }); }
      if (m.t === 'a') { p.tries++; if (m.ok === true) { p.right++; p.streak++; p.best = Math.max(p.best || 0, p.streak); } else p.streak = 0; tell({ t: 'answer', p, i: num(m.i, 999), ok: m.ok === true }); }
      if (m.t === 'fix' && N.info.mode === 'boss') { p.fix = Math.min((p.fix || 0) + 1, p.right); tell({ t: 'score' }); }
    });
    c.on('close', () => { if (p && p.conn === c) { p.on = false; tell({ t: 'gone', p }); if (N.phase === 'lobby') setTimeout(() => { if (!p.on && N.phase === 'lobby') { N.players.delete(p.id); tell(); } }, 7000); } });
    c.on('error', () => { });
    setTimeout(() => { if (!p && !c.open) try { c.close(); } catch (e) { } }, 20000);
  }
  const all = m => N.players.forEach(p => p.on && send(p.conn, m));
  N.kick = id => { const p = N.players.get(id); if (!p) return; send(p.conn, { t: 'no', why: 'out' }); p.out = true; p.on = false; const c = p.conn; setTimeout(() => { try { c.close(); } catch (e) { } }, 400); tell(); };
  N.here = () => [...N.players.values()].filter(p => !p.out && (p.on || N.phase === 'live'));
  N.begin = left => { N.phase = 'live'; N.left = left; N.paused = false; N.players.forEach(p => Object.assign(p, { score: 0, right: 0, tries: 0, streak: 0, best: 0, x: 1, fix: 0 })); all({ t: 'go', left }); };
  N.pause = on => { N.paused = on; all({ t: 'pause', on }); };
  let turn = 0; N.board = (rows, left, boss) => { N.left = left; const m = { t: 'board', rows: rows.slice(0, MAX + 10), left, boss }, full = turn++ % 4 === 0 || left === 0; N.players.forEach(p => p.on && (full || !(p.conn && p.conn.relay)) && send(p.conn, m)); };   // the backup road gets every fourth update, to stay far under the service's limit
  N.end = (rows, won, pv) => { N.phase = 'end'; N.players.forEach(p => p.on && send(p.conn, { t: 'end', rank: pv ? 0 : rows.findIndex(r => r.id === p.id) + 1, of: rows.length, won, top: pv ? [] : rows.slice(0, 3).map(r => r.n) })); };
  N.lobby = info => { N.info = info; N.phase = 'lobby'; N.players.forEach((p, k) => { if (!p.on) N.players.delete(k); else Object.assign(p, { score: 0, right: 0, tries: 0 }); }); all({ t: 'lobby', mode: info.mode, title: info.title }); tell(); };

  /* ---------- a player's side ---------- */
  const KEY = 'class-island-seat', seat = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, saveSeat = v => { try { v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch (e) { } };
  N.seat = seat;
  // look for a game: resolves with null when it's found, or the reason it wasn't
  N.find = code => new Promise(done => {
    drop(); Object.assign(N, { role: 'player', state: 'finding', code, info: null, me: null, rows: [], left: null, paused: false, phase: 'lobby', why: '', start: 0 }); last = ''; tell();
    let over = false; const end = why => { if (over) return; over = true; clearTimeout(slow); if (why) { drop(); N.role = null; N.state = 'off'; N.why = why; } tell(); done(why); };
    const slow = setTimeout(() => end(seen ? 'path' : 'blocked'), 24000); seen = false;
    need(() => { if (!over) link(end); });
  });
  /* Two roads to the teacher's page. The direct one starts right away; the backup joins in if that takes more than a
     moment, or at once if it fails. Whichever answers first is used and the other is dropped. */
  let seen = false;                        // the introducer knows this game, so only the road between the devices is blocked
  function link(end) {
    const me = ++epoch, fails = {}; let heard = false, onSide = false, since = 0; const now = () => me === epoch;
    const fail = (k, why) => { if (!now() || heard || fails[k]) return; fails[k] = why; if (k === 'direct' && QI.Relay.on) { relay(); if (why === 'none') setTimeout(() => fail('relay', 'none'), Math.max(1500, 5000 - (Date.now() - since))); }   // no such game: give the backup a moment, then say so
      if (fails.direct && (fails.relay || !QI.Relay.on)) { const w = [fails.direct, fails.relay]; lostOr(end, w.includes('path') || seen ? 'path' : w.includes('none') ? 'none' : 'blocked'); } };
    const use = (c, k) => {
      c.on('data', d => { if (!now()) return; const m = read(d); if (heard && conn !== c) { try { c.close(); } catch (e) { } return; } if (m && m.t === 'info') { if (heard) return; heard = true; conn = c; N.via = k; if (k === 'direct' && side) { const x = side; side = null; x.close(); } if (k === 'relay' && peer) { const x = peer; peer = null; try { x.destroy(); } catch (e) { } } clearInterval(beat); beat = setInterval(() => send(c, { t: 'beat' }), 6000); } if (heard) hear(m, end); });
      c.on('close', () => { if (!now()) return; if (heard) { if (conn === c) lostOr(end, 'none'); } else fail(k, 'path'); });
      c.on('error', () => { });
      // the first hello can get lost while the two pages are still connecting, so ask until there's an answer
      c.on('open', () => { const ask = () => { if (!now() || heard || !c.open) return; send(c, { t: 'who' }); setTimeout(ask, 900); }; ask(); });
    };
    const relay = () => { if (onSide || !QI.Relay.on || !now() || heard) return; onSide = true; since = Date.now(); side = QI.Relay.join(N.code, c => { if (now()) use(c, 'relay'); }, why => fail('relay', why)); };
    setTimeout(relay, 1500);
    const direct = turn => {
      if (typeof Peer === 'undefined') { fail('direct', 'blocked'); return; }
      let p; try { p = peer = make(); } catch (e) { fail('direct', 'blocked'); return; }
      const live = () => now() && peer === p;
      p.on('error', e => { if (!live() || heard) return; if (e.type === 'peer-unavailable') { seen = false; fail('direct', 'none'); } else if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible', 'webrtc'].includes(e.type)) fail('direct', 'blocked'); });
      p.on('open', () => {
        if (!live()) return; use(p.connect(PRE + N.code, { reliable: true }), 'direct');
        setTimeout(() => { if (live() && !heard && !fails.direct) seen = true; }, 3500);
        // a connection that never opens gets a second try
        setTimeout(() => { if (!live() || heard) return; peer = null; try { p.destroy(); } catch (e) { } if (turn) fail('direct', 'path'); else if (!fails.direct) direct(1); }, 10000);
      });
    };
    direct(0);
  }
  const lostOr = (end, why) => { if (end && N.state === 'finding') { end(why); return; } if (N.role === 'player' && ['in', 'lost'].includes(N.state) && N.phase !== 'end') retry(); };
  let lostAt = 0;
  function retry() {
    if (N.state !== 'lost') { N.state = 'lost'; lostAt = Date.now(); tell(); }
    clearTimeout(again); clearInterval(beat); const p = peer, x = side; peer = side = null; conn = null; epoch++; if (p) try { p.destroy(); } catch (e) { } if (x) x.close();
    if (Date.now() - lostAt > 28000) { N.state = 'over'; tell({ t: 'hostgone' }); return; }
    again = setTimeout(() => link(null), 2200);
  }
  // u: a student's account, only told to a game hosted for a class they're in, so the report knows which Maya this is
  N.hello = (n, b, u) => { const s = seat(), key = s.code === N.code && s.key || Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); N.me = { n, b, key, u }; saveSeat({ code: N.code, key, n, b }); const at = epoch, say = k => { if (at !== epoch || N.state === 'in' || k > 6) return; send(conn, { t: 'hi', key, n, b, u }); setTimeout(() => say(k + 1), 1500); }; say(0); };
  function hear(m, end) {
    if (!m) return;
    if (m.t === 'info') { const mode = D.MODES.some(x => x.id === m.mode) ? m.mode : 'classic'; N.info = { mode, title: str(m.title, 80), live: !!m.live, late: m.late !== false, rn: !!m.rn, c: QI.Cloud.isId(m.c) ? m.c : null }; if (N.state === 'lost') { N.hello(N.me.n, N.me.b, N.me.u); return; } N.state = 'found'; if (end) end(m.live && m.late === false && seat().code !== N.code ? 'late' : null); return; }
    if (m.t === 'in' && N.state === 'in') return;
    if (m.t === 'in') { const o = m.opt || {}, back = N.state === 'lost'; N.state = 'in'; N.me = { ...N.me, id: str(m.id, 12), n: str(m.n, 20) }; N.mode = D.MODES.some(x => x.id === m.mode) ? m.mode : 'classic'; if (!back || !N.set) N.set = cleanSet(m.set || {}); N.opt = { rw: o.rw !== false, show: o.show !== false, goal: num(o.goal) || null, pv: !!o.pv, n: num(o.n, 20) || null, qf: !!o.qf }; N.left = m.left === null || m.left === undefined ? null : num(m.left); N.paused = !!m.paused; if (!back) N.start = num(m.s); last = ''; if (m.live) { N.phase = 'live'; if (!back) tell({ t: 'go' }); } tell({ t: 'in', back }); return; }
    if (m.t === 'no') { const why = ['full', 'late', 'out'].includes(m.why) ? m.why : 'none'; drop(); if (why !== 'out') saveSeat(null); Object.assign(N, { role: null, state: 'off', why }); tell({ t: 'no', why }); return; }
    if (N.state !== 'in') return;
    if (m.t === 'go') { N.phase = 'live'; N.left = m.left === null ? null : num(m.left); N.start = 0; N.paused = false; N.rows = []; last = ''; tell({ t: 'go' }); }
    if (m.t === 'pause') { N.paused = !!m.on; tell(); }
    if (m.t === 'board') { N.left = m.left === null || m.left === undefined ? null : num(m.left); N.rows = (Array.isArray(m.rows) ? m.rows : []).slice(0, 80).map(r => ({ id: str(r.i, 12), n: str(r.n, 20), critter: animal(r.b), s: num(r.s), x: r.x === 0 ? 0 : 1 })); N.boss = m.boss ? { hp: num(m.boss.hp), max: Math.max(1, num(m.boss.max)), shield: num(m.boss.shield, 100) } : null; tell({ t: 'board' }); }
    if (m.t === 'end') { N.phase = 'end'; tell({ t: 'end', rank: num(m.rank, 99), of: num(m.of, 99), won: !!m.won }); }
    if (m.t === 'lobby') { N.phase = 'lobby'; N.info = { ...N.info, mode: m.mode, title: str(m.title, 80) }; N.state = 'found'; send(conn, { t: 'beat' }); N.state = 'in'; tell({ t: 'lobby', mode: m.mode }); }
    if (m.t === 'bye') { N.state = 'over'; const live = N.phase === 'live'; N.phase = 'end'; tell({ t: 'hostgone', live }); }
  }
  N.put = (s, x) => { const k = s + '|' + x; if (N.role !== 'player' || N.phase !== 'live' || N.state !== 'in' || k === last) return; last = k; send(conn, { t: 'u', s, x }); };
  N.tell = m => { if (N.role === 'player') send(conn, m); };

  // leave, or close the room
  N.close = () => { if (N.role === 'host') all({ t: 'bye' }); if (N.role === 'player') saveSeat(null); const p = peer, x = side, r = N.role; peer = side = null; roads = {}; epoch++; if (x) setTimeout(() => x.close(), r === 'host' ? 500 : 50); clearInterval(beat); clearTimeout(again); conn = null; if (p) setTimeout(() => { try { p.destroy(); } catch (e) { } }, r === 'host' ? 500 : 50); Object.assign(N, { role: null, state: 'off', code: null, players: new Map(), info: null, set: null, me: null, phase: 'lobby', rows: [] }); tell(); };
  // closing or reloading the teacher's page ends the game for everyone, so ask first
  addEventListener('beforeunload', e => { if (N.role === 'host' && N.phase !== 'end' && [...N.players.values()].some(p => p.on)) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('pagehide', () => { if (peer) try { peer.destroy(); } catch (e) { } });
  N.WHY = { path: 'We found your game, but this device can\u2019t connect to the teacher\u2019s on this Wi-Fi. Try a phone hotspot or another Wi-Fi.', none: 'No game with that ID is open right now. Check the number on your teacher\u2019s screen.', blocked: 'Couldn\u2019t reach the game. Check your internet, or try another Wi-Fi. Some school networks block it.', full: 'That game is full.', late: 'That game has already started.', out: 'Your teacher took you out of this game.' };
  N.introduce = () => make(); N.library = need; N.servers = () => opts().config.iceServers;
  N.link = code => location.origin + location.pathname + '?game=' + code;
})();
