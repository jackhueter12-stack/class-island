/* Tropiquiz: accounts and classes that work on any device.

   Everything the site shows still lives in one state object (S), and every page reads and changes that object the way it
   always has. This file keeps S in step with the online database: it sends what changed here, fetches what changed
   somewhere else, and puts the two together when both happened. If the internet drops, S keeps working and what's
   waiting goes out later.

   S.on is only there when someone is logged in to an online account. It remembers what the database already has:
     id, role      who
     rev           which version of their own save this is
     since, hash   how far we've read
     sent          a fingerprint of the save the database has
     base          fingerprints of every set, homework, post and so on that the database has
     out           what a class earned that hasn't been sent yet. Each entry has its own number, so it can't count twice

   The rules about who may see and change what are in the database (online/schema.sql), not here.
   The address and the publishable key are both meant to be public. Never put a secret or service_role key in this file. */
(function () {
  const { useState, useEffect } = React, { html, D, A, cx } = QI;
  const MAIN = { url: 'https://yhlfzicsioqjewwzhbrd.supabase.co', key: 'sb_publishable_As2im1DmDLwHnA1fMEfhVQ_S6LGMgdX' };
  const PLAYERS = '@players.jackhueter12-stack.github.io';   // usernames become an address nobody can get mail at
  const SES = 'class-island-session', KEEP = 'class-island-online', SET = 'class-island-cloud', LEFT = 'class-island-unsent-';
  const conf = () => window.QI_CLOUD || MAIN, off = () => !!(conf().off || !conf().url);
  const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const uuid = () => { if (crypto.randomUUID) return crypto.randomUUID(); const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map(x => x.toString(16).padStart(2, '0')).join(''); return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-'); };
  const isId = x => typeof x === 'string' && /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(x);
  // a short fingerprint, to tell whether something changed
  const print = v => { const s = typeof v === 'string' ? v : JSON.stringify(v); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); };
  const C = QI.Cloud = { state: 'idle', problem: '', on: S => !!(S && S.on), uuid, isId };
  // new things get an id that's the only one like it in the world when they're going online
  QI.newId = (s, p) => s && s.on ? uuid() : p + Date.now();

  /* ---------- talking to the database ---------- */
  async function ask(path, { method = 'POST', body, token, prefer, ms = 15000 } = {}) {
    const { url, key } = conf(), stop = new AbortController(), t = setTimeout(() => stop.abort(), ms), text = body === undefined ? undefined : JSON.stringify(body);
    try {
      const r = await fetch(url + path, { method, signal: stop.signal, keepalive: document.hidden && (text || '').length < 50000, headers: { apikey: key, ...(token ? { authorization: 'Bearer ' + token } : {}), ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(prefer ? { prefer } : {}) }, body: text });
      const x = await r.text(); let j = null; try { j = x ? JSON.parse(x) : null; } catch (e) { } return { s: r.status, j };
    } catch (e) { return { s: 0, j: null }; } finally { clearTimeout(t); }
  }
  const lost = r => r.s === 0 || r.s === 408 || r.s === 429 || r.s >= 500, word = r => (r.j && (r.j.message || r.j.msg || r.j.error_description)) || '';
  /* Is the database set up, and are accounts switched on? Until both are true the site keeps accounts in the browser, like
     before. Remembered once it's been seen, so losing the internet later doesn't look like it's gone. */
  let looked = null;
  C.ready = () => {
    if (off()) return Promise.resolve(false); if (looked) return looked;
    return looked = Promise.all([ask('/rest/v1/rpc/tropiquiz', { body: {}, ms: 7000 }), ask('/auth/v1/settings', { method: 'GET', ms: 7000 })]).then(([a, b]) => {
      if (lost(a) || lost(b)) { looked = null; return !!ls.get(SET); }
      const on = a.s === 200 && a.j && a.j.v >= 1 && b.s === 200 && b.j && b.j.mailer_autoconfirm === true && !b.j.disable_signup; if (!on) looked = null;
      if (on !== !!ls.get(SET) || on && ls.get(SET).tidy !== !!a.j.tidy) { ls.put(SET, on ? { tidy: !!a.j.tidy } : null); dispatchEvent(new Event('class-island-cloud')); } return on;
    });
  };
  C.tidy = () => { const s = ls.get(SET); return !!(s && s.tidy); };
  C.known = () => !off() && !!ls.get(SET);

  /* ---------- who's logged in ---------- */
  let ses = ls.get(SES), fresh = null;
  const setSes = s => { ses = s; ls.put(SES, s); }, from = j => ({ t: j.access_token, r: j.refresh_token, id: j.user.id, till: Date.now() + (j.expires_in || 3600) * 1000 });
  const mail = u => { const x = u.trim().toLowerCase(); return x.includes('@') ? x : x + PLAYERS; };
  // when a whole class signs up from one school at the same moment, some have to wait their turn
  async function patient(run, tell) { for (let i = 0; ; i++) { const r = await run(); if (r.s !== 429 || i > 14) return r; tell && tell('Lots of people are doing this at once. Hang on, you\u2019re in line\u2026'); await wait(4000 + Math.random() * 7000); } }
  C.signUp = async (u, pw, role, first, last, tell) => {
    // a student's full last name never leaves this device
    const r = await patient(() => ask('/auth/v1/signup', { body: { email: mail(u), password: pw, data: { role, first, last: role === 'student' ? [...last].slice(0, 1).join('').toUpperCase() : last, terms: QI.TERMS_DATE } } }), tell), code = (r.j && (r.j.error_code || r.j.code)) || '';
    if (r.s < 300 && r.j && r.j.access_token) { setSes(from(r.j)); return {}; }
    if (/already/.test(code + word(r))) return { err: 'taken' }; if (code === 'weak_password') return { err: 'That password is too easy to guess. Try a longer one.' }; if (/email_address/.test(code)) return { err: 'That email doesn\u2019t look right. Check it, or use a username.' };
    if (lost(r)) return { err: r.s === 429 ? 'Too many people are signing up at once. Try again in a few minutes.' : 'Can\u2019t reach Tropiquiz. Check the internet and try again.' };
    return { err: r.s < 300 ? 'Accounts aren\u2019t switched on yet. Tell the person who runs this site to turn off \u201cConfirm email\u201d.' : 'That didn\u2019t work. Try a different username.' };
  };
  C.logIn = async (u, pw, tell) => {
    const r = await patient(() => ask('/auth/v1/token?grant_type=password', { body: { email: mail(u), password: pw } }), tell);
    if (r.s < 300 && r.j && r.j.access_token) { setSes(from(r.j)); return {}; }
    return { err: lost(r) ? (r.s === 429 ? 'Too many people are logging in at once. Try again in a few minutes.' : 'Can\u2019t reach Tropiquiz. Check the internet and try again.') : 'wrong' };
  };
  C.checkPw = async (S, pw) => { const r = await ask('/auth/v1/token?grant_type=password', { body: { email: mail(S.on.acc.username || S.on.acc.email || ''), password: pw } }); if (r.s < 300 && r.j && r.j.access_token) { setSes(from(r.j)); return ''; } return lost(r) ? 'Can\u2019t reach Tropiquiz. Check the internet and try again.' : 'That password isn\u2019t right.'; };
  // a login lasts an hour and then gets swapped for a new one. Two tabs mustn't do that at the same time
  async function pass() {
    const now = ls.get(SES); if (now && ses && now.id === ses.id && now.till > ses.till) ses = now;
    if (!ses) return null; if (ses.till - Date.now() > 60000) return ses.t; if (fresh) return fresh;
    const swap = async () => { const n = ls.get(SES); if (n && ses && n.id === ses.id && n.till - Date.now() > 60000) { ses = n; return n.t; } if (!ses) return null; const r = await ask('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: ses.r } }); if (r.s < 300 && r.j && r.j.access_token) { setSes(from(r.j)); return ses.t; } if (lost(r)) return undefined; return null; };
    fresh = (navigator.locks ? navigator.locks.request('class-island-login', swap) : swap()).finally(() => { fresh = null; }); return fresh;
  }
  // every request made for the person who's logged in. {s: 0} means no internet, {out: 1} means their login has ended
  async function mine(path, o = {}) {
    let t = await pass(); if (t === undefined) return { s: 0, j: null }; if (!t) return { s: 401, j: null, out: 1 };
    let r = await ask(path, { ...o, token: t }); if (r.s !== 401) return r;
    if (ses) ses.till = 0; t = await pass(); if (t === undefined) return { s: 0, j: null }; if (!t) return { s: 401, j: null, out: 1 }; r = await ask(path, { ...o, token: t }); return r.s === 401 ? { ...r, out: 1 } : r;
  }
  const rpc = (f, body = {}, o) => mine('/rest/v1/rpc/' + f, { body, ...o }), row = (method, q, body) => mine('/rest/v1/' + q, { method, body, prefer: 'return=minimal' }), put = (t, body) => mine('/rest/v1/' + t, { body, prefer: 'resolution=merge-duplicates,return=minimal' });

  /* ---------- what a person's own save holds ---------- */
  const PREFS = ['easy', 'big', 'calm', 'autoRead', 'slow', 'qfull'];
  const bundle = s => { const { classes, name, ...me } = s.me; return { v: 1, me, prefs: Object.fromEntries(PREFS.filter(k => k in s.prefs).map(k => [k, s.prefs[k]])), ...(s.on.role === 'teacher' ? { host: s.host, off: !!(s.startOff || {})[s.on.id], favs: s.discover.filter(x => x.fav).map(x => x.id) } : {}) }; };
  const unpack = (s, d) => {
    const { fresh: _, ...blank } = QI.newMe(s.me.name), me = d.me && typeof d.me === 'object' ? d.me : {}; s.me = QI.fixMe({ ...blank, ...(me.fresh ? { fresh: true } : {}), ...me, name: s.me.name, classes: s.me.classes || [] });
    PREFS.forEach(k => { if (d.prefs && k in d.prefs) s.prefs[k] = d.prefs[k]; }); if (d.host) s.host = { ...s.host, ...d.host }; if (d.off) s.startOff = { ...(s.startOff || {}), [s.on.id]: true }; if (Array.isArray(d.favs)) s.discover.forEach(x => { x.fav = d.favs.includes(x.id); });
  };
  /* Two computers changed the same save before they heard about each other. Keep the best of both: things you've earned are
     never taken away. Coins and materials follow the newer save, so nothing can be spent twice. */
  const NEWER = ['hunt', 'went', 'sent', 'tokens', 'mats', 'critter', 'theme', 'island', 'show', 'quest', 'visitor', 'daily', 'seen', 'miss', 'hwp', 'track', 'fresh'];
  const best = (a, b) => { if (a === undefined || a === null) return b; if (b === undefined || b === null) return a; if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b); if (Array.isArray(a) && Array.isArray(b)) { const key = x => x && typeof x === 'object' ? x.id || JSON.stringify(x) : x, have = new Set(a.map(key)); return a.concat(b.filter(x => !have.has(key(x)))); } if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const o = { ...b }; Object.keys(a).forEach(k => { o[k] = best(a[k], b[k]); }); return o; } return typeof a === 'boolean' && typeof b === 'boolean' ? a || b : a; };
  const join = (mineMe, theirs) => { const o = best(mineMe, theirs); NEWER.forEach(k => { if (mineMe[k] !== undefined) o[k] = mineMe[k]; else delete o[k]; }); if (Array.isArray(o.results)) o.results = o.results.sort((a, b) => b.at - a.at).slice(0, 30); return o; };
  C._join = join;

  /* ---------- the database's version of a class, turned into the shape the pages use ---------- */
  const char = id => D.CRITTERS[id] ? id : 'chick', safe = (t, n = 300) => String(t === undefined || t === null ? '' : t).slice(0, n), known = new Map(), thing = id => { if (typeof id !== 'string' || !/^\w{2,30}$/.test(id)) return false; if (!known.has(id)) { let ok = false; try { ok = !!D.thing(id) && !!A.itemSvg(id); } catch (e) { } known.set(id, ok); } return known.get(id); }, plain = (t, n) => safe(t, n).replace(/[<>"&]/g, ''), land = id => A.THEMES[id] ? id : 'tropical';
  function toClass(s, c, old) {
    const me = s.on.id, names = {}, used = new Set(), student = s.on.role === 'student'; if (student) { names[me] = s.me.name; used.add(s.me.name.toLowerCase()); }
    // two Maya R.s in one class: the second one to join is Maya R. 2
    const people = (c.members || []).map(p => { let n = names[p.id]; if (!n) { const b = safe(p.n, 64); n = b; for (let i = 2; used.has(n.toLowerCase()); i++) n = `${b} ${i}`; used.add(n.toLowerCase()); names[p.id] = n; } const items = (p.items || []).filter(thing); return { id: p.id, n, critter: char(p.critter), lv: QI.levelOf(p.xp), xp: p.xp, acc: 0.72, items, theme: land(p.theme), bridge: items.length >= 4, at: p.at }; });
    const seats = (Array.isArray(c.seats) ? c.seats : []).slice(0, 200).map(p => ({ id: plain(p.id, 40), n: plain(p.n, 18), critter: char(p.critter), lv: 1, xp: +p.xp || 0, acc: p.got && p.got.t ? p.got.r / p.got.t : 0.72, items: [], theme: 'tropical', bridge: false, ...(p.got ? { got: { r: +p.got.r || 0, t: +p.got.t || 0 } } : {}) })), roster = people.concat(seats.filter(p => p.id && p.n && !used.has(p.n.toLowerCase())));
    const who = u => names[u] || '', face = u => char((people.find(p => p.id === u) || {}).critter), by = {}; Object.keys(c.by || {}).forEach(u => { if (names[u]) by[names[u]] = c.by[u]; });
    const lvls = c.lvls && typeof c.lvls === 'object' ? c.lvls : {}, grew = []; Object.keys(lvls).forEach(b => { for (let i = 2; i <= lvls[b]; i++) grew.push(b + '_' + i); });
    const posts = (c.posts || []).map(p => { const ok = p.kind !== 'land' || D.region(p.text); return ok && { id: p.id, kind: p.kind === 'land' ? 'goal' : p.kind, to: p.to ? who(p.to) : '', text: p.kind === 'land' ? `Land! We made it to ${D.region(p.text).n} together.` : safe(p.text), at: p.at }; }).filter(Boolean);
    return { cls: {
      id: c.id, owner: c.owner, teacher: safe(c.teacher, 64), name: safe(c.name, 28), icon: safe(c.icon, 24), color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#18808A', theme: land(c.theme), reward: safe(c.reward, 60), buildRule: c.buildRule, archived: !!c.archived, code: c.code || '', made: c.made,
      marks: c.marks || {}, total: c.total || 0, built: (c.built || []).filter(b => D.BUILDS[b]), lvls, grew, current: c.current && D.BUILDS[c.current] ? c.current : null, bricks: c.bricks, need: c.need, goal: c.goal && c.goal.need ? c.goal : null, week: c.week && D.WEEKS[c.week.k] ? c.week : null,
      voy: { open: (c.open || ['tropical']).filter(r => D.region(r)), to: c.heading && D.region(c.heading) ? c.heading : null, got: c.wind || 0, by, trips: c.trips || 0 }, decos: (Array.isArray(c.decos) ? c.decos : []).filter(d => thing(d.id)).map(d => ({ id: d.id, by: who(d.u) })), room: c.room || null, posts,
      asks: (c.asks || []).filter(a => names[a.u]).map(a => ({ id: a.id, who: who(a.u), critter: face(a.u), q: safe(a.q), at: a.at, a: safe(a.a), ...(a.aat ? { aat: a.aat } : {}) })), ideas: (c.ideas || []).filter(a => names[a.u]).map(a => ({ id: a.id, who: who(a.u), critter: face(a.u), q: safe(a.q), a: (Array.isArray(a.a) ? a.a : []).map(x => safe(x, 80)).concat(['', '', '', '']).slice(0, 4), at: a.at, st: a.st })), ...(old && old.came ? { came: old.came } : {})
    }, roster, who };
  }
  // homework questions come from somebody else's computer, so only the parts we know are let in, and pictures only if they're really pictures
  const pic = x => typeof x === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(x) ? x : null;
  const toSet = (id, q) => q && typeof q === 'object' && Array.isArray(q.questions) ? { id, title: safe(q.title, 80), subject: D.SUBJECTS[q.subject] ? q.subject : 'Math', color: /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : D.SUBJECTS.Math.color, icon: plain(q.icon, 24) || 'Calculator', ...(pic(q.cover) ? { cover: q.cover } : {}), questions: q.questions.filter(x => x && typeof x.q === 'string' && Array.isArray(x.a)).map(x => ({ q: safe(x.q, 600), a: x.a.slice(0, 8).map(y => safe(y, 300)), c: +x.c || 0, ...(+x.t ? { t: +x.t } : {}), ...(['tf', 'short', 'order'].includes(x.type) ? { type: x.type } : {}), ...(x.x ? { x: safe(x.x, 600) } : {}), ...(+x.lv ? { lv: +x.lv } : {}), img: pic(x.img) })) } : null;

  /* ---------- fingerprints: which part of each thing gets sent when it changes ---------- */
  const FP = {
    cls: c => ({ name: c.name, icon: c.icon, color: c.color, theme: c.theme, reward: c.reward || '', rule: c.buildRule || 'always', archived: !!c.archived, week: c.week || null }),
    seats: r => r.filter(p => !isId(p.id) && p.id !== 'me').map(p => ({ id: p.id, n: p.n, critter: p.critter, ...(p.xp ? { xp: p.xp } : {}), ...(p.got ? { got: p.got } : {}) })),
    ask: a => print(a.a || ''), idea: a => a.st, hw: a => print([a.title, a.goal, a.due, a.open || null, a.aim || '']), sub: u => u.hw + '|' + print(u.note || ''), set: x => print(x), one: () => 1
  };
  const listOf = s => QI.allClasses(s), roomOf = (s, id) => { const r = s.room; return s.on.role === 'teacher' && r && r.cls === id ? { code: r.code, mode: r.mode, title: (QI.findSet(s, r.setId) || {}).title || '', t: Math.floor(Date.now() / 240000) } : null; };
  const ids = (l, f) => Object.fromEntries(l.map(x => [x.id, f(x)]));
  const clsBase = (c, was) => ({ set: Object.fromEntries(Object.entries(FP.cls(c)).map(([k, v]) => [k, print(v)])), seats: print(FP.seats(c.roster || [])), goal: c.goal ? c.goal.at : 0, room: was ? was.room : '', mem: (c.roster || []).filter(p => isId(p.id)).map(p => p.id), posts: ids(c.posts.filter(p => isId(p.id)), FP.one), asks: ids(c.asks, FP.ask), ideas: ids(c.ideas || [], FP.idea) });
  const emptyBase = () => ({ cls: {}, hw: {}, subs: {}, sets: {}, games: {} });
  /* Three versions of a list: what's here, what's online, and what was online last time. Something changed here wins until
     it has been sent. Something new here stays. Something gone online goes. */
  const merge = (here, there, base, f, isNew = () => true) => {
    const h = new Map(here.map(x => [x.id, x])), t = new Set(there.map(x => x.id)), out = [];
    here.forEach(x => { if (!t.has(x.id) && !(x.id in base) && isNew(x)) out.push(x); });
    there.forEach(x => { const m = h.get(x.id); if (!m) { if (!(x.id in base)) out.push(x); return; } out.push(x.id in base && f(m) !== base[x.id] ? m : x); }); return out;
  };

  /* ---------- putting what came from the database into S ---------- */
  function apply(s, w, first) {
    const on = s.on, student = on.role === 'student', B = on.base; on.since = w.at; on.hash = w.hash || ''; on.acc = { ...(on.acc || {}), username: w.me.username, first: w.me.first, last: w.me.last, reset: w.me.reset }; s.auth.user = w.me.name; s.me.name = w.me.name;
    if (w.save && w.save.data) { // somebody saved on another computer
      if (first || print(bundle(s)) === on.sent) { unpack(s, w.save.data); on.sent = print(bundle(s)); } else { const mineNow = s.me; unpack(s, w.save.data); s.me = QI.fixMe({ ...join(mineNow, s.me), name: s.me.name, classes: mineNow.classes }); on.sent = ''; }
      on.rev = w.save.rev;
    } else if (w.save) on.rev = w.save.rev;
    if (s.auth.look) return;
    // classes
    const was = Object.fromEntries(listOf(s).map(c => [c.id, c])), waiting = on.out.length, next = [], nb = {};
    w.classes.forEach(c => {
      const old = was[c.id], b = B.cls[c.id]; if (!old && b) { nb[c.id] = b; return; } // deleted or left here, not sent yet
      const { cls, roster } = toClass(s, c, old), n = { ...cls, roster };
      nb[c.id] = clsBase(n, b);
      if (old && b) {
        const o = FP.cls(old); Object.keys(o).forEach(k => { if (print(o[k]) !== b.set[k]) n[k === 'rule' ? 'buildRule' : k] = o[k]; });
        if (print(FP.seats(old.roster || [])) !== b.seats) n.roster = roster.filter(p => isId(p.id)).concat((old.roster || []).filter(p => !isId(p.id) && p.id !== 'me'));
        if (!student) n.roster = n.roster.filter(p => !isId(p.id) || !b.mem.includes(p.id) || (old.roster || []).some(q => q.id === p.id)); // taken out here, not sent yet
        if ((old.goal ? old.goal.at : 0) !== b.goal) n.goal = old.goal;
        n.posts = merge(old.posts || [], n.posts, b.posts, FP.one, p => isId(p.id) && p.kind !== 'goal').sort((x, y) => y.at - x.at).slice(0, 30); n.asks = merge(old.asks || [], n.asks, b.asks, FP.ask); n.ideas = merge(old.ideas || [], n.ideas, b.ideas, FP.idea);
        // what was earned here and hasn't been sent yet would look like it vanished, so leave the numbers alone until it has
        if (waiting) ['marks', 'total', 'built', 'lvls', 'grew', 'current', 'bricks', 'voy', 'decos'].forEach(k => { n[k] = old[k]; });
      }
      next.push(n);
    });
    // someone new in a class, or a new class: read everything again once, because older homework may matter now
    if (!first && Object.keys(nb).some(id => !B.cls[id] || nb[id].mem.some(u => !B.cls[id].mem.includes(u)))) { on.since = 0; on.hash = ''; }
    B.cls = nb; const open = s.cls.id; s.classes = next; const cur = next.find(c => c.id === open) || null; if (cur) { const { roster, ...cls } = QI.clone(cur); s.cls = cls; s.roster = roster; } else { s.cls = { id: null }; QI.setClass(s, next.length ? next[0].id : 'none'); }
    s.me.classes = student ? next.map(c => c.id) : []; QI.homeClass(s);
    // homework, and the questions that come with it
    const cls = Object.fromEntries(next.map(c => [c.id, c])), hw = w.homework.filter(a => cls[a.cls]).map(a => ({ id: a.id, setId: student ? (a.mode === 'garden' ? null : 'hw-' + a.id) : a.setId || null, title: safe(a.title, 80), mode: safe(a.mode, 20), due: a.due, goal: a.goal, cls: a.cls, at: a.at, ...(a.open ? { open: a.open } : {}), ...(a.aim ? { aim: safe(a.aim, 120) } : {}) }));
    s.assign = merge(s.assign, hw, B.hw, FP.hw, a => !student && isId(a.id)); B.hw = ids(hw, FP.hw);
    if (student) { const got = {}; w.homework.forEach(a => { const k = toSet('hw-' + a.id, a.set); if (k) got[k.id] = { ...k, hw: a.cls }; }); const want = new Set(hw.map(a => a.setId)); s.sets = s.sets.filter(k => !k.hw || (want.has(k.id) && !got[k.id])).concat(Object.values(got).filter(k => want.has(k.id))); }
    const names = {}; next.forEach(c => c.roster.forEach(p => { names[c.id + p.id] = p; }));
    const have = Object.fromEntries((s.subs || []).map(u => [u.id, u])), rows = Object.fromEntries(w.work.rows.map(u => [u.id, u])), subs = w.work.ids.map(id => { const u = rows[id]; if (!u) return have[id]; const p = student ? { n: s.me.name, critter: s.me.critter } : names[u.cls + u.u]; return p && { id, hw: u.hw, cls: u.cls, sid: student ? 'me' : u.u, who: p.n, critter: p.critter, at: u.at, right: u.right, tries: u.tries, log: (Array.isArray(u.log) ? u.log : []).map(l => ({ q: safe(l.q, 400), pick: safe(l.pick), right: safe(l.right), ok: !!l.ok, x: safe(l.x, 400), s: safe(l.s, 20) })), note: safe(u.note, 240), ...(u.nat ? { nat: u.nat } : {}) }; }).filter(u => u && cls[u.cls]);
    s.subs = merge(s.subs || [], subs, B.subs, FP.sub, u => student && isId(u.id)); B.subs = ids(subs, FP.sub);
    if (w.sets) { const inn = Object.fromEntries(w.sets.rows.map(x => [x.id, x])), mineNow = Object.fromEntries(s.sets.map(x => [x.id, x])), at = new Map(s.sets.map((x, i) => [x.id, i])), when = x => +(/^s(\d{9,})/.exec(x.id) || [])[1] || 0, there = w.sets.ids.map(id => (inn[id] && Array.isArray(inn[id].questions) ? inn[id] : mineNow[id])).filter(Boolean); s.sets = merge(s.sets, there, B.sets, FP.set).sort((a, b) => at.has(a.id) && at.has(b.id) ? at.get(a.id) - at.get(b.id) : when(b) - when(a) || (a.id < b.id ? -1 : 1)); B.sets = ids(there, FP.set); }
    if (w.games) { const inn = Object.fromEntries(w.games.rows.map(x => [x.id, x])), mineNow = Object.fromEntries(s.history.map(x => [x.id, x])), there = w.games.ids.map(id => inn[id] || mineNow[id]).filter(g => g && Array.isArray(g.players)); s.history = merge(s.history, there, B.games, FP.one).sort((a, b) => String(a.date).localeCompare(String(b.date)) || (a.id < b.id ? -1 : 1)); B.games = ids(there, FP.one); }
    if (student) gifts(s, w);
  }
  // things a student gets from their class, wherever it happened. Each one is given once
  QI.once = (me, k) => { me.paid = me.paid || {}; if (me.paid[k]) return false; me.paid[k] = 1; const l = Object.keys(me.paid); while (l.length > 300) delete me.paid[l.shift()]; return true; };
  function gifts(s, w) {
    const me = s.me; w.classes.forEach(c => {
      const joined = ((c.members || []).find(p => p.id === s.on.id) || {}).at || 0;
      (c.posts || []).forEach(p => { if (p.kind === 'shout' && p.to === s.on.id && QI.once(me, 'p' + p.id)) me.tokens += 5; });
      if (c.goal && c.goal.done > joined && QI.once(me, 'g' + c.id + c.goal.at)) me.tokens += 20;
      (c.ideas || []).forEach(i => { if (i.st === 'yes' && i.u === s.on.id && QI.once(me, 'i' + i.id)) { me.tokens += 10; Object.keys(D.MATS).forEach(m => { me.mats[m] = (me.mats[m] || 0) + 5; }); } });
    });
    // the teacher let them do a homework again
    s.assign.forEach(a => { if (me.hw[a.id] && !s.subs.some(u => u.hw === a.id)) { me.hw[a.id] = false; me.hwp[a.id] = { log: [] }; } });
  }

  /* ---------- working out what to send ---------- */
  const forBase = (s, id) => s.on.base.cls[id];
  function jobs(S) {
    const out = [], on = S.on, B = on.base, teach = on.role === 'teacher', job = (run, done) => out.push({ run, done });
    // what a class earned, in order
    if (on.out.length && !S.auth.look) { const n = on.out.slice(0, 200), k = n[0].set ? 1 : n.findIndex(o => o.set) < 0 ? n.length : n.findIndex(o => o.set), part = n.slice(0, k), gone = new Set(part.map(o => o.op)); job(() => part[0].set ? rpc('set_class', { c: part[0].c, s: part[0].set }) : rpc('add_to_class', { ops: part.map(({ t, ...o }) => o) }), s => { s.on.out = s.on.out.filter(o => !gone.has(o.op)); }); if (on.out.length > k) return out; }
    const b = bundle(S), p = print(b), card = { critter: S.me.critter, theme: S.me.theme, xp: Math.min(5000000, Math.round(S.me.xp) || 0), items: S.me.island.items.map(i => i.id).filter(i => /^\w{2,30}$/.test(i)).slice(0, 60) }, pc = print(card);
    if (p !== on.sent) job(() => rpc('save_me', { have: on.rev || 0, data: b }), (s, r) => { if (r.j && r.j.data) { const m = s.me; unpack(s, r.j.data); s.me = QI.fixMe({ ...join(m, s.me), name: m.name, classes: m.classes }); s.on.rev = r.j.rev; s.on.sent = ''; } else { s.on.rev = r.j.rev; s.on.sent = p; } });
    if (pc !== on.card) job(() => row('PATCH', 'people?id=eq.' + on.id, card), s => { s.on.card = pc; });
    if (S.auth.look) return out;
    const all = listOf(S), sure = (n, had) => n <= 12 || n < had / 2; // nobody deletes this much at once. Something went wrong here, so don't pass it on
    if (teach) {
      const h = new Set(all.map(c => c.id)), gone = Object.keys(B.cls).filter(id => !h.has(id)); if (sure(gone.length, Object.keys(B.cls).length)) gone.forEach(id => job(() => row('DELETE', 'classes?id=eq.' + id), s => { delete s.on.base.cls[id]; }));
      all.forEach(c => {
        const base = B.cls[c.id]; if (!base) return; const now = FP.cls(c), ch = {}, fp = {}; Object.keys(now).forEach(k => { const x = print(now[k]); if (x !== base.set[k]) { ch[k] = now[k]; fp[k] = x; } });
        if (ch.name !== undefined && ch.name.trim().length < 2) delete ch.name; const seats = FP.seats(c.roster || []), sp = print(seats); if (sp !== base.seats) ch.seats = seats; const g = c.goal ? c.goal.at : 0; if (g !== base.goal) ch.goal = c.goal ? { need: c.goal.need, subj: c.goal.subj || '', reward: c.goal.reward || '', at: c.goal.at } : null;
        const rm = roomOf(S, c.id), rk = rm ? rm.code + rm.mode + rm.t : ''; if (rk !== (base.room || '')) ch.room = rm;
        if (Object.keys(ch).length) job(() => rpc('set_class', { c: c.id, s: ch }), s => { const x = forBase(s, c.id); if (!x) return; Object.assign(x.set, fp); if ('seats' in ch) x.seats = sp; if ('goal' in ch) x.goal = g; if ('room' in ch) x.room = rk; });
        const here = new Set((c.roster || []).map(r => r.id)); base.mem.filter(u => !here.has(u)).forEach(u => job(() => row('DELETE', `members?class_id=eq.${c.id}&user_id=eq.${u}`), s => { const x = forBase(s, c.id); if (x) x.mem = x.mem.filter(y => y !== u); }));
        c.posts.filter(x => isId(x.id) && !(x.id in base.posts) && x.kind !== 'goal').forEach(x => { const to = x.kind === 'shout' ? ((c.roster || []).find(r => r.n === x.to) || {}).id : null; job(() => row('POST', 'posts', { id: x.id, class_id: c.id, kind: isId(to) ? 'shout' : 'post', to_user: isId(to) ? to : null, body: x.kind === 'shout' && !isId(to) ? `${x.to}: ${x.text}`.slice(0, 200) : x.text.slice(0, 240) }), s => { const y = forBase(s, c.id); if (y) y.posts[x.id] = 1; }); });
        const ph = new Set(c.posts.map(x => x.id)); if (c.posts.length < 30) Object.keys(base.posts).filter(id => !ph.has(id)).forEach(id => job(() => row('DELETE', 'posts?id=eq.' + id), s => { const y = forBase(s, c.id); if (y) delete y.posts[id]; }));
        c.asks.filter(x => x.id in base.asks && FP.ask(x) !== base.asks[x.id]).forEach(x => job(() => row('PATCH', 'asks?id=eq.' + x.id, { answer: x.a }), s => { const y = forBase(s, c.id); if (y) y.asks[x.id] = FP.ask(x); }));
        (c.ideas || []).filter(x => x.id in base.ideas && x.st !== base.ideas[x.id]).forEach(x => job(() => row('PATCH', 'ideas?id=eq.' + x.id, { state: x.st }), s => { const y = forBase(s, c.id); if (y) y.ideas[x.id] = x.st; }));
      });
      const online = new Set(Object.keys(B.cls));
      S.sets.forEach(x => { const f = FP.set(x); if (B.sets[x.id] === f) return; job(() => put('sets', { owner: on.id, id: x.id, data: x }), s => { s.on.base.sets[x.id] = f; }); });
      S.assign.filter(a => isId(a.id) && online.has(a.cls)).forEach(a => {
        const f = FP.hw(a), opens_at = a.open ? new Date(a.open + 'T00:00').toISOString() : null, same = { title: a.title.slice(0, 80), goal: a.goal, due: a.due, opens: a.open || null, opens_at, aim: (a.aim || '').slice(0, 120) };
        if (!(a.id in B.hw)) { const set = a.setId ? S.sets.concat(S.discover).find(x => x.id === a.setId) : null, { fav, plays, edited, made, ...q } = set || {}; job(() => row('POST', 'homework', { id: a.id, class_id: a.cls, mode: a.mode, set_id: a.setId, questions: set ? q : null, ...same }), s => { s.on.base.hw[a.id] = f; }); }
        else if (B.hw[a.id] !== f) job(() => row('PATCH', 'homework?id=eq.' + a.id, same), s => { s.on.base.hw[a.id] = f; });
      });
      const away = (k, here, t, only = () => true) => { const h2 = new Set(here.map(x => x.id)), l = Object.keys(B[k]).filter(id => !h2.has(id) && only(id)); if (sure(l.length, Object.keys(B[k]).length)) l.forEach(id => job(() => row('DELETE', `${t}?id=eq.${encodeURIComponent(id)}`), s => { delete s.on.base[k][id]; })); };
      away('sets', S.sets, 'sets'); away('hw', S.assign, 'homework'); away('subs', S.subs, 'work', id => S.assign.some(a => B.subs[id].startsWith(a.id + '|'))); // when a whole homework goes, its answers go with it
      S.subs.filter(u => u.id in B.subs && FP.sub(u) !== B.subs[u.id]).forEach(u => job(() => row('PATCH', 'work?id=eq.' + u.id, { note: u.note || '' }), s => { s.on.base.subs[u.id] = FP.sub(u); }));
      S.history.filter(g => !(g.id in B.games)).slice(-40).forEach(g => { const cl = online.has(g.cls) ? g.cls : null; job(() => put('games', { owner: on.id, id: g.id, class_id: cl, data: { ...g, cls: cl } }), s => { s.on.base.games[g.id] = 1; }); });
    } else {
      const in_ = new Set(S.me.classes || []); Object.keys(B.cls).filter(id => !in_.has(id)).forEach(id => job(() => row('DELETE', `members?class_id=eq.${id}&user_id=eq.${on.id}`), s => { delete s.on.base.cls[id]; s.classes = s.classes.filter(c => c.id !== id); }));
      all.filter(c => in_.has(c.id)).forEach(c => {
        const base = B.cls[c.id]; if (!base) return;
        c.asks.filter(x => isId(x.id) && !(x.id in base.asks)).forEach(x => job(() => row('POST', 'asks', { id: x.id, class_id: c.id, user_id: on.id, body: x.q }), s => { const y = forBase(s, c.id); if (y) y.asks[x.id] = FP.ask({ a: '' }); }));
        (c.ideas || []).filter(x => isId(x.id) && !(x.id in base.ideas)).forEach(x => job(() => row('POST', 'ideas', { id: x.id, class_id: c.id, user_id: on.id, body: x.q, answers: x.a.filter(Boolean) }), s => { const y = forBase(s, c.id); if (y) y.ideas[x.id] = 'new'; }));
      });
      // high fives. If the database can't take one, it's dropped: nobody should be stuck because of a high five
      (on.nice || []).forEach(g => job(() => row('POST', 'cheers', { class_id: g.c, from_user: on.id, to_user: g.to, kind: g.kind }), s => { s.on.nice = (s.on.nice || []).filter(x => !(x.c === g.c && x.to === g.to && x.kind === g.kind)); }));
      S.subs.filter(u => isId(u.id) && !(u.id in B.subs)).reverse().forEach(u => job(() => rpc('hand_in', { id: u.id, hw: u.hw, answers: u.log }), s => { s.on.base.subs[u.id] = FP.sub(u); s.on.hash = ''; }));
    } return out;
  }

  /* ---------- sending and fetching, one thing at a time ---------- */
  let app = null, busy = null, timer = null, late = 0, tries = 0, last = 0, told = 0;
  const now = () => app && app.get(), live = () => { const S = now(); return S && S.on && ses && S.auth && !S.auth.guest && !QI.guestTab ? S : null; };
  const change = f => { app.up(s => { if (s.on) f(s); }); return wait(25); };
  const mood = (st, why = '') => { if (C.state === st && C.problem === why) return; C.state = st; C.problem = why; dispatchEvent(new Event('class-island-cloud')); };
  async function send() {
    for (let round = 0; round < 12; round++) {
      const S = live(); if (!S) return true; const l = jobs(S); if (!l.length) return true; if (C.state !== 'waiting') mood('saving');
      for (const j of l) {
        if (!live()) return true; const r = await j.run();
        if (r.out) { await C.ended(); return false; } if (lost(r)) { tries++; mood('waiting', navigator.onLine === false ? 'offline' : 'slow'); return false; }
        tries = 0; if (r.s >= 400) { console.warn('Tropiquiz: the database said no.', r.s, word(r)); if (r.s === 400 && word(r) && Date.now() - told > 8000 && !/JSON|violates|syntax|column/i.test(word(r))) { told = Date.now(); app.toast(word(r), 'bad'); } else if (/violates check/.test(word(r)) && Date.now() - told > 8000) { told = Date.now(); app.toast('Something was too big to save online. It\u2019s still on this device.', 'bad'); } await change(s => { s.on.hash = ''; j.done(s, { s: 200, j: { rev: s.on.rev } }); }); } else await change(s => j.done(s, r));
      }
    } return true;
  }
  async function fetchNew(force) {
    const S = live(); if (!S) return true; const have = S.on.rev || 0, r = await rpc('catch_up', { have, since: force ? 0 : S.on.since || 0, known: force ? '' : S.on.hash || '' }); if (r.out) { await C.ended(); return false; }
    if (r.s >= 400 && /account is gone/.test(word(r))) { await C.ended('gone'); return false; } if (lost(r) || !r.j) { mood('waiting', navigator.onLine === false ? 'offline' : 'slow'); return false; } if (r.s >= 400) return false;
    last = Date.now(); if (r.j.same) { await change(s => { s.on.since = r.j.at; }); return true; }
    await change(s => apply(s, r.j)); const n = live(); if (n && !n.on.since && !force) return fetchNew(true); return true;
  }
  // what classmates left for this student. A database that was set up before high fives existed doesn't have the table, and then the buttons stay hidden
  let niceAt = 0;
  async function fetchNice() {
    const S = live(); if (!S || S.on.role !== 'student' || S.auth.look || Date.now() - niceAt < 45000) return; niceAt = Date.now();
    const r = await row('GET', `cheers?select=class_id,from_user,kind,at&to_user=eq.${S.on.id}&at=gte.${new Date(Date.now() - 7 * 86400000).toISOString()}&order=at.desc&limit=60`), can = r.s === 200 && Array.isArray(r.j); if (!can && r.s !== 404) return; if (!can) niceAt = Date.now() + 3600000;
    const got = can ? r.j.filter(x => isId(x.class_id) && isId(x.from_user) && QI.SENDS[x.kind]).map(x => ({ c: x.class_id, u: x.from_user, kind: x.kind, at: Date.parse(x.at) || 0 })) : [], n = live(); if (n && (n.on.can !== can || print(n.on.got || []) !== print(got))) await change(s => { s.on.can = can; s.on.got = got; });
  }
  // send first, then look for news. Calls that arrive while this is running wait for it
  C.sync = (o = {}) => { if (busy) { return o.after ? busy.then(() => C.sync(o)) : busy; } clearTimeout(timer); timer = null; busy = (async () => { try { let ok = await send(); if (ok && (o.fetch || o.force)) ok = await fetchNew(o.force) && await send(); if (ok) await fetchNice(); if (ok && live()) mood('saved'); return ok; } catch (e) { console.error('Tropiquiz: saving online failed', e); return false; } finally { busy = null; } })(); busy.then(ok => { if (!ok && live()) { clearTimeout(timer); timer = setTimeout(() => C.sync({ fetch: 1 }), Math.min(60000, 4000 * 2 ** Math.min(tries, 4)) * (0.7 + Math.random() * 0.6)); } }); return busy; };
  // S changed: wait for a quiet moment, but not forever
  C.changed = () => { if (!live() || (timer && C.state === 'waiting')) return; const t = Date.now(); if (!late) late = t + 7000; clearTimeout(timer); timer = setTimeout(() => { late = 0; timer = null; const S = live(); if (S && jobs(S).length) C.sync(); }, Math.max(50, Math.min(1300, late - t))); };
  const every = () => { const S = live(); if (!S) return 0; if (['game', 'live', 'join', 'edit'].includes(S.route)) return 0; return ['play', 'todo', 'class', 'classes', 'lobby'].includes(S.route) ? 15000 : 60000; };
  setInterval(() => { const n = every(); if (C.state === 'waiting') return; if (n && !document.hidden && !busy && Date.now() - last > n) C.sync({ fetch: 1 }); else if (live() && live().room && !busy && jobs(live()).length) C.sync(); }, 5000);
  addEventListener('online', () => { tries = 0; if (live()) C.sync({ fetch: 1 }); });
  document.addEventListener('visibilitychange', () => { if (!live()) return; if (document.hidden) C.sync(); else if (Date.now() - last > 8000) C.sync({ fetch: 1 }); });
  addEventListener('beforeunload', e => { const S = live(); if (S && S.route !== 'home' && C.state !== 'waiting' && jobs(S).length) { C.sync(); } });
  C.waiting = () => { const S = live(); return S ? jobs(S).length : 0; };

  /* What a class earned here: remembered in S.on.out until it's sent. QI.addBricks, QI.sail and QI.classLearn call this. */
  QI.tellClass = (s, id, o) => {
    if (!s.on || s.auth && s.auth.look || !isId(id)) return; const l = s.on.out[s.on.out.length - 1], t = Date.now();
    if (l && !l.set && l.c === id && t - l.t < 40 && (l.who || null) === (o.who || null) && !(o.gift && l.gift) && (!o.subj || !l.subj || o.subj === l.subj)) { ['bricks', 'wind', 'learned'].forEach(k => { if (o[k]) l[k] = Math.round((l[k] || 0) + o[k]); }); if (o.subj) l.subj = o.subj; if (o.gift) l.gift = o.gift; return; }
    s.on.out.push({ op: uuid(), c: id, t, ...o, ...(o.bricks ? { bricks: Math.round(o.bricks) } : {}), ...(o.wind ? { wind: Math.round(o.wind) } : {}) });
  };
  // a teacher picked what to build next, or where the ship goes
  QI.classPick = (s, set) => { if (s.on && !s.auth.look && isId(s.cls.id)) s.on.out.push({ op: uuid(), c: s.cls.id, t: Date.now(), set }); };

  /* ---------- going in and out ---------- */
  C.hook = a => { app = a; };
  C.stored = () => { const s = ls.get(KEEP); return s && s.v === 1 && s.on && ses && ses.id === s.on.id ? s : null; };
  C.store = s => { if (!ls.put(KEEP, s)) throw new Error('full'); };
  // an online account starts from an empty island and no classes, not from the sample ones
  const start = (role, w, prefs) => { const s = QI.fresh(), T = role === 'teacher'; Object.assign(s, { on: { id: w.me.id, role, rev: 0, since: 0, hash: '', sent: '', card: '', out: [], base: emptyBase() }, auth: { role, user: w.me.name, acct: w.me.id }, me: QI.newMe(w.me.name), classes: [], roster: [], assign: [], subs: [], history: [], demoMe: null, prefs: { ...s.prefs, ...prefs } }); s.cls = { id: null }; QI.setClass(s, 'none'); if (T) delete s.me.fresh; s.route = T ? 'classes' : 'play'; return s; };
  C.enter = async (email, move) => {
    const r = await rpc('catch_up'); if (r.s !== 200 || !r.j || !r.j.me) { return { err: lost(r) ? 'Can\u2019t reach Tropiquiz. Check the internet and try again.' : 'That didn\u2019t work. Try again.' }; }
    const old = now(), w = r.j, left = ls.get(LEFT + w.me.id), s = start(w.me.role, w, old ? { easy: old.prefs.easy, big: old.prefs.big, calm: old.prefs.calm } : {}); if (old && old.sound !== undefined) s.sound = old.sound;
    s.on.acc = { email }; if (w.save && w.me.role === 'teacher') s.sets = []; apply(s, w, true);
    if (left) { s.me = QI.fixMe({ ...join(left.me, s.me), name: s.me.name, classes: s.me.classes }); s.on.out = left.out || []; if (Array.isArray(left.subs)) s.subs = s.subs.concat(left.subs.filter(u => !s.subs.some(x => x.id === u.id))); }
    if (move) await move(s, w); app.set(s); ls.put(LEFT + w.me.id, null); last = Date.now(); mood('saved'); wait(60).then(() => C.sync()); return { s };
  };
  // leaving: send what's left, forget the login, and give this browser back the way it was
  const leave = why => { const S = now(); setSes(null); looked = null; ls.put(KEEP, null); if (app) { const n = QI.load(true); QI.signOut(n); app.set(n); if (why) app.toast(why, 'bad'); } mood('idle'); };
  const stash = S => { if (S && S.on && jobs(S).length) ls.put(LEFT + S.on.id, { me: S.me, out: S.on.out, subs: S.on.role === 'student' ? S.subs.filter(u => isId(u.id) && !(u.id in S.on.base.subs)) : [], at: Date.now() }); };
  C.leave = async () => { let S = live(); if (S && jobs(S).length) await Promise.race([C.sync({ after: 1 }), wait(8000)]); S = now(); const stuck = S && S.on && jobs(S).length; if (stuck) stash(S); const t = ses && ses.t; leave(); if (t) ask('/auth/v1/logout?scope=local', { token: t }); if (stuck) app.toast('Some of your work couldn\u2019t be saved online yet. It goes up next time you log in on this computer.', 'bad'); };
  C.ended = async why => { const S = now(); if (!S || !S.on) return; if (why !== 'gone') stash(S); leave(why === 'gone' ? 'This account was deleted.' : 'You were logged out. Log in again to keep going.'); };
  QI.logOut = up => { const S = now(); if (S && S.on) C.leave(); else up(QI.signOut); };
  addEventListener('storage', e => { if (e.key === SES) { const s = ls.get(SES), S = now(); if (!s && S && S.on && !QI.guestTab) { ses = null; leave(); } else if (s && ses && s.id === ses.id) ses = s; } });

  /* ---------- things that need an answer straight away ---------- */
  const no = r => r.out ? 'You were logged out. Log in again.' : lost(r) ? 'That needs the internet. Try again when you\u2019re back online.' : word(r) || 'That didn\u2019t work. Try again.';
  C.newClass = async ({ name, icon, color, theme }) => { const id = uuid(), r = await rpc('create_class', { id, name, icon, color, theme }); if (r.s >= 300 || !r.s) return { err: no(r) }; const S = now(), c = { id, owner: S.on.id, teacher: S.auth.user, name, icon, color, theme, posts: [], asks: [], ideas: [], decos: [], marks: {}, total: 0, goal: null, code: r.j, built: [], current: 'windmill', bricks: 0, need: 500, reward: '', roster: [] }; await change(s => { s.classes.push(c); s.on.base.cls[id] = clsBase(c); s.on.hash = ''; QI.setClass(s, id); }); return { id, code: r.j }; };
  C.newCode = async id => { const r = await rpc('new_code', { c: id }); if (r.s !== 200) return { err: no(r) }; await change(s => { [s.cls].concat(s.classes).forEach(c => { if (c.id === id) c.code = r.j; }); s.on.hash = ''; }); return { code: r.j }; };
  // a class from before accounts were online: made again there, and what it built is sent along as if it was earned
  C.bringClass = async (s, c) => {
    const id = uuid(), r = await rpc('create_class', { id, name: plain(c.name, 28).trim().padEnd(2, '.'), icon: c.icon, color: c.color, theme: c.theme || 'tropical', want: c.code }); if (r.s !== 200) return null;
    const v = QI.voyOf(c), n = { ...QI.clone(c), id, owner: s.on.id, teacher: s.auth.user, code: r.j, asks: [], ideas: [], posts: (c.posts || []).filter(p => p.kind === 'post').map(p => ({ ...p, id: uuid() })), roster: (c.roster || []).map((p, i) => ({ ...p, id: 'st' + Date.now() + i })) }, t = Date.now(), op = o => s.on.out.push({ op: uuid(), c: id, t, ...o });
    s.classes.push(n); s.on.base.cls[id] = { ...clsBase({ ...n, posts: [], roster: [] }), goal: 0, set: {} }; const levels = Object.values(c.lvls || {}).reduce((a, x) => a + x - 1, 0);
    op({ set: { seats: FP.seats(n.roster) } }); // first, because how far a trip is depends on how many are in the class
    for (let i = 0; i < (c.built || []).length + levels; i++) op({ bricks: c.need || 500 }); if (c.current && c.bricks) op({ bricks: Math.min(c.bricks, 499) }); Object.keys(c.marks || {}).forEach(k => op({ learned: c.marks[k], subj: k }));
    v.open.slice(1).forEach((x, i) => { op({ set: { heading: x } }); op({ wind: QI.tripNeed({ ...n, voy: { ...v, open: v.open.slice(0, i + 1) } }) }); }); if (v.to) op({ set: { heading: v.to } }); if (v.got) op({ wind: v.got }); return id;
  };
  const NO = { code: 'No class has that code. Check it with your teacher.', wait: 'That\u2019s a lot of wrong codes. Wait an hour, or ask your teacher to check the code.', yours: 'That\u2019s your own class.', full: 'That class is full.', many: 'You\u2019re in 30 classes already. Leave one first.' };
  C.findClass = async (code, really) => { const r = await rpc('join_class', { code, really: !!really }); if (r.s !== 200) return { err: no(r) }; if (r.j.no) return { err: r.j.no === 'in' ? `You\u2019re already in ${r.j.name}.` : NO[r.j.no] }; if (really) { await C.sync({ after: 1, force: 1 }); await change(s => { QI.setClass(s, r.j.id); }); } return { c: r.j }; };
  C.usernames = async id => { const r = await rpc('usernames', { c: id }); return r.s === 200 ? { list: r.j } : { err: no(r) }; };
  C.newPassword = async (student, pw) => { const r = await rpc('new_password', { student, pw }); return r.s && r.s < 300 ? {} : { err: no(r) }; };
  C.setName = async (first, last) => { const r = await rpc('set_name', { first, last }); if (r.s !== 200) return { err: no(r) }; await change(s => { s.on.acc.first = first; s.on.acc.last = s.on.role === 'student' ? [...last].slice(0, 1).join('').toUpperCase() : last; s.auth.user = r.j; s.me.name = r.j; s.on.hash = ''; }); return {}; };
  C.setUser = async (user, pw) => { const r = await rpc('set_username', { username: user, pw }); if (r.s !== 200) return { err: no(r) }; if (r.j !== 'ok') return { err: r.j === 'taken' ? 'That username is taken. Pick another one.' : 'That password isn\u2019t right.' }; await change(s => { s.on.acc.username = user.toLowerCase(); s.on.hash = ''; }); return {}; };
  C.setPw = async pw => { const r = await mine('/auth/v1/user', { method: 'PUT', body: { password: pw } }), code = (r.j && (r.j.error_code || '')) + word(r); return r.s && r.s < 300 ? {} : { err: /same_password|different from the old/.test(code) ? 'That\u2019s the password you already have.' : /weak/.test(code) ? 'That password is too easy to guess. Try a longer one.' : no(r) }; };
  C.deleteMe = async () => { const r = await rpc('delete_me'); if (!r.s || r.s >= 300) return { err: no(r) }; leave(); return {}; };

  /* ---------- a small line that says whether your work is saved ---------- */
  QI.useCloud = () => { const [, set] = useState(0); useEffect(() => { const f = () => set(x => x + 1); addEventListener('class-island-cloud', f); return () => removeEventListener('class-island-cloud', f); }, []); return C; };
  QI.SavedLine = function SavedLine() { const { S } = QI.useApp(); QI.useCloud(); if (!S.on) return null; const w = C.state === 'waiting'; return html`<p role="status" className=${cx('px-3 py-2 text-sm font-bold flex items-center gap-2', w ? 'text-[#8A6100]' : 'text-slate-600')}><${QI.Icon} n=${w ? 'Info' : 'Check'} size=${16} />${w ? 'Not saved online yet' : C.state === 'saving' ? 'Saving' : 'Saved to your account'}</p>`; };
  // only shows up when something has been waiting for a while
  QI.OfflineNote = function OfflineNote() {
    const { S } = QI.useApp(), [long, setLong] = useState(false); QI.useCloud(); const w = !!S.on && C.state === 'waiting' && !['game', 'live', 'join', 'teams'].includes(S.route);
    useEffect(() => { if (!w) { setLong(false); return; } const t = setTimeout(() => setLong(true), 6000); return () => clearTimeout(t); }, [w]);
    return w && long ? html`<div className="fixed z-[55] inset-x-4 bottom-[calc(5.4rem+env(safe-area-inset-bottom))] lg:bottom-5 grid justify-items-center pointer-events-none"><div role="status" className="w-full max-w-[520px] inked bg-white text-ink px-4 py-3 flex items-center gap-3 pop-in"><${QI.Pic} n="spyglass" size=${34} className="shrink-0" /><p className="flex-1 leading-tight text-lg">No internet. Keep going, your work is safe on this device and goes online when you\u2019re back.</p></div></div>` : null;
  };
})();
