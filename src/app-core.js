/* Tropiquiz prototype: shared state, helpers and building blocks. */
(function () {
  const { useState, useEffect, useRef, useMemo, useCallback, useContext, createContext } = React;
  const html = htm.bind(React.createElement);
  const D = window.QI_DATA, A = window.QI_ART, I = window.QI_ICONS;
  const QI = window.QI = { html, D, A };

  /* ---------- helpers ---------- */
  const clone = o => JSON.parse(JSON.stringify(o));
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  // the date where the person is, as 2026-01-31 (toISOString would give London's date)
  QI.localDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const levelOf = xp => 1 + Math.floor(xp / 100);
  const funName = () => pick(D.ADJ) + pick(D.NOUN);
  const code6 = () => String(rand(100000, 999999));
  const fmt = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(Math.round(n));
  const cx = (...a) => a.filter(Boolean).join(' ');
  Object.assign(QI, { clone, rand, pick, shuffle, today, levelOf, funName, code6, fmt, cx });

  /* ---------- state ---------- */
  const KEY = 'quest-island-proto-v1';
  function seedHistory() {
    const sets = D.MY_SETS, modes = ['treasure', 'race', 'tower', 'boss', 'classic'];
    const R = (() => { let t = 11; return () => { t = (t * 9301 + 49297) % 233280; return t / 233280; }; })();
    const CL = clone(D.CLASSES), of = k => CL.find(c => c.id === (k % 5 === 1 ? 'c2' : k % 5 === 3 ? 'c4' : 'c1'));
    const days = [1, 2, 4, 6, 9, 11, 13, 16, 20, 23, 27, 30, 34, 38, 41, 45, 48, 52];
    return days.map((d, k) => {
      const kl = of(k), pool = kl.id === 'c2' ? sets.filter(s => s.subject === 'Science') : sets, set = pool[k % pool.length], mode = modes[k % modes.length];
      const players = kl.roster.map(s => { const tries = set.questions.length + Math.floor(R() * 6); const right = Math.max(1, Math.round(tries * Math.min(0.98, Math.max(0.3, s.acc + (R() - 0.5) * 0.2)))); return { id: s.id, n: s.n, critter: s.critter, right, tries, score: Math.round(right * (80 + R() * 60)) }; }).sort((a, b) => b.score - a.score);
      const qs = set.questions.map((q, i) => ({ q: q.q, right: q.a[q.c], pct: Math.round(45 + R() * 50 - (i % 5 === 3 ? 25 : 0)) }));
      const dt = new Date(); dt.setDate(dt.getDate() - d);
      return { id: 'g' + k, cls: kl.id, date: QI.localDate(dt), setId: set.id, title: set.title, mode, players, qs };
    });
  }
  /* ---------- classes ----------
     S.classes holds every class. The one on screen is unpacked into S.cls (its details) and S.roster (its students). */
  const NOCLASS = { theme: 'tropical', posts: [], asks: [], decos: [], marks: {}, total: 0, goal: null, id: null, owner: '', teacher: '', name: '', icon: 'TreePalm', color: '#18808A', code: '', built: [], current: null, bricks: 0, need: 500, reward: '' };
  const BUILDS = Object.keys(D.BUILDS);
  const openClass = c => { const { roster, ...cls } = c || { ...clone(NOCLASS), roster: [] }; return { cls, roster: roster || [] }; };
  QI.allClasses = S => S.classes.map(c => c.id === S.cls.id ? { ...S.cls, roster: S.roster } : c);
  QI.setClass = (s, id) => {
    if (id === s.cls.id) return;
    s.classes = s.classes.map(c => c.id === s.cls.id ? { ...s.cls, roster: s.roster } : c);
    Object.assign(s, openClass(clone(s.classes.find(c => c.id === id) || null)));
  };
  const ownerKey = S => S.auth && S.auth.acct && !S.auth.demo ? S.auth.acct : 'demo';
  QI.ownerKey = ownerKey;
  QI.inClass = (S, id) => id != null && (S.me.classes || []).includes(id);
  // the classes this person can open: ones they teach, or ones they've joined
  QI.myClasses = S => { const all = QI.allClasses(S).filter(c => !c.archived); return S.auth && S.auth.role === 'teacher' ? all.filter(c => c.owner === ownerKey(S)) : (S.me.classes || []).map(id => all.find(c => c.id === id)).filter(Boolean); };
  // make sure the class on screen is one of theirs
  QI.homeClass = s => { const mine = QI.myClasses(s); if (!mine.some(c => c.id === s.cls.id)) QI.setClass(s, mine.length ? mine[0].id : null); };
  QI.newClassCode = S => { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ', used = S.classes.map(c => c.code); let c; do c = Array.from({ length: 4 }, () => L[rand(0, L.length - 1)]).join('') + rand(10, 99); while (used.includes(c)); return c; };
  // first all eight buildings, then a second and a third level for each
  QI.nextBuilds = c => { const left = BUILDS.filter(b => !c.built.includes(b)); if (left.length) return left; const lv = b => (c.lvls || {})[b] || 1, low = Math.min(...BUILDS.map(lv)); return low >= 3 ? [] : BUILDS.filter(b => lv(b) === low).map(b => `${b}_${low + 1}`); };
  QI.nextBuild = c => QI.nextBuilds(c)[0] || null;
  QI.addBricks = (s, id, n) => {
    const c = s.cls.id === id ? s.cls : s.classes.find(x => x.id === id); if (!c || c.id == null || !c.current || !(n > 0)) return;
    QI.tellClass(s, id, { bricks: n }); c.bricks += n; if (c.bricks < c.need) return; const [b, lv] = c.current.split('_');
    if (lv) { c.lvls = { ...(c.lvls || {}), [b]: +lv }; c.grew = (c.grew || []).concat(c.current).slice(-24); } else c.built.push(c.current);
    c.current = QI.nextBuild(c); c.bricks = c.current ? c.bricks - c.need : c.need;
  };
  // materials for a game: mostly the subject's own kind, and some of the others
  QI.earnMats = (subject, right) => { const main = D.SUBMAT[subject] || 'wood', m = { wood: 0, stone: 0, shell: 0 }; Object.keys(m).forEach(k => { m[k] = k === main ? right : Math.floor(right / 3); }); return m; };
  QI.canPay = (me, cost) => Object.keys(cost).every(k => (me.mats[k] || 0) >= cost[k]);
  // island size: which step they're on and how far to the next one
  QI.fmt = fmt;
  QI.sizeOf = xp => { const lvl = levelOf(xp), i = A.tierOf(lvl) - 1, next = A.SIZES[i + 1]; return { i, name: A.SIZES[i][1], next: next && next[1], left: next ? Math.ceil(((next[0] - 1) * 100 - xp) / 10) : 0, pct: next ? (xp - (A.SIZES[i][0] - 1) * 100) / ((next[0] - A.SIZES[i][0]) * 100) * 100 : 100 }; };
  // the questions a class gets wrong most, made into a set to practice
  QI.reviewSet = (S, id) => {
    const miss = {}; S.history.filter(g => (g.cls === undefined ? 'c1' : g.cls) === id).forEach(g => g.qs.forEach(q => { const k = q.right ? QI.qKey(q.q, q.right) : q.q, m = miss[k] = miss[k] || { t: 0, n: 0 }; m.t += q.pct; m.n++; }));
    const all = S.sets.concat(S.discover), worst = Object.keys(miss).map(q => ({ q, pct: miss[q].t / miss[q].n })).sort((a, b) => a.pct - b.pct).slice(0, 10);
    const is = (x, k) => QI.keyOf(x) === k || x.q === k, qs = [], subj = {}; worst.forEach(w => { const s = all.find(s => s.questions.some(x => is(x, w.q))); if (s) { qs.push(s.questions.find(x => is(x, w.q))); subj[s.subject] = (subj[s.subject] || 0) + 1; } });
    return { id: 'review', title: 'Review: ' + (QI.allClasses(S).find(c => c.id === id) || {}).name, subject: Object.keys(subj).sort((a, b) => subj[b] - subj[a])[0] || 'Math', color: '#18808A', icon: 'Target', questions: qs };
  };
  // homework for a class, and what this student still has to do
  // homework a teacher has scheduled for later stays out of the students' sight until that day
  QI.opens = a => a.open && a.open > QI.localDate(new Date()) ? a.open : null;
  QI.homework = (S, id) => S.assign.filter(a => (a.cls || 'c1') === id && ((S.auth && S.auth.role === 'teacher') || !QI.opens(a)));
  QI.todo = (S, id) => QI.homework(S, id).filter(a => !S.me.hw[a.id]).length;

  function fresh() {
    return {
      v: 1, auth: null, sound: true, route: 'home', ctx: {}, room: null,
      prefs: { easy: false, big: false, calm: false, music: false, autoRead: false, slow: false },
      subs: null, assign: [{ id: 'a1', setId: 's4', title: 'Multiplication Facts', mode: 'race', due: (() => { const d = new Date(); d.setDate(d.getDate() + 2); return QI.localDate(d); })(), goal: 10, cls: 'c1', at: Date.now() - 2 * 86400000 }, { id: 'a2', setId: 's5', title: 'States of Matter', mode: 'classic', due: (() => { const d = new Date(); d.setDate(d.getDate() + 5); return QI.localDate(d); })(), goal: 8, cls: 'c2', at: Date.now() - 86400000 }, { id: 'a3', setId: 's1', title: '5th Grade Fractions', mode: 'any', due: (() => { const d = new Date(); d.setDate(d.getDate() - 1); return QI.localDate(d); })(), goal: 10, cls: 'c1', at: Date.now() - 6 * 86400000 }],
      sets: clone(D.MY_SETS), discover: clone(D.DISCOVER), history: seedHistory(),
      classes: clone(D.CLASSES), ...openClass(clone(D.CLASSES[0])),
      host: { end: 'time', minutes: 5, goal: null, randomNames: false, late: true, showAnswers: true, rewards: true, lv: 0, private: false, qsize: 'game' },
      me: { classes: ['c1', 'c2'], name: 'Maya', critter: 'bunny', tokens: 150, mats: { wood: 9, stone: 14, shell: 6 }, deco: { gnome: 1 }, themes: ['tropical'], theme: 'tropical', xp: 340, owned: { bunny: 1, chick: 1, pig: 1, fox: 1, crab: 2 }, show: ['fox'], island: { name: 'Sunny Rock', items: [{ id: 'palm' }, { id: 'tent' }, { id: 'flowers' }] }, stats: { right: 41, games: 4, wins: 1, packs: 1, best: 4 }, daily: '', hw: { a3: true }, hwp: {}, ...demoPast(), days: {}, quest: null, visitor: '', seen: null, album: [], pets: { hermit: Date.now() - 4 * 86400000 }, lab: { ice: 1, steam: 1, sand: 1 }, track: { find: 'toucan', n: { toucan: 5 } } }
    };
  }
  // the sample student has played a little, so the garden and the progress pages have something real in them
  function demoPast() {
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), S = D.MY_SETS, slim = q => ({ q: q.q, a: q.a, c: q.c, t: q.t, type: q.type, x: q.x, lv: q.lv, img: null }), mc = s => s.questions.filter(q => (!q.type || q.type === 'mc') && !q.img), set = sub => S.concat(D.DISCOVER).find(s => s.subject === sub), miss = [];
    [['Math', [[0, 0], [0, 0], [1, 0], [2, 0], [3, 4], [1, 1]]], ['Science', [[2, 2], [1, 0]]], ['ELA', [[3, 0]]]].forEach(([sub, l]) => { const s = set(sub); if (s) l.forEach(([box, d], i) => { const q = mc(s)[i + 1]; if (q) miss.push({ q: slim(q), subj: sub, box, due: day + d, n: box ? 2 : 1 }); }); });
    const m = mc(S[0]), results = [[12, 13, 1], [11, 13, 3], [10, 14, 6], [8, 14, 9]].map(([right, tries, ago], k) => ({ id: 'rd' + k, title: S[0].title, subj: S[0].subject, mode: ['race', 'treasure', 'classic', 'race'][k], at: Date.now() - ago * 86400000, right, tries, hw: null, log: Array.from({ length: tries }, (_, i) => { const q = m[i % m.length], ok = i < right; return { q: q.q, pick: ok ? q.a[q.c] : q.a.find((x, z) => z !== q.c && x), right: q.a[q.c], ok, x: q.x || '' }; }) }));
    return { miss, results, bloom: { Math: 2, Science: 1 } };
  }
  // characters that were replaced become one of the same rarity
  const newId = id => D.CRITTERS[id] ? id : D.RENAMED[id] || 'chick';
  function fixMe(me) {
    const owned = {}; Object.keys(me.owned || {}).forEach(k => { const n = newId(k); owned[n] = (owned[n] || 0) + me.owned[k]; });
    me.owned = owned; me.critter = newId(me.critter); me.show = (me.show || []).map(newId);
    if (!Array.isArray(me.classes)) me.classes = me.cls === null ? [] : ['c1'];
    delete me.cls;
    if (!me.mats) me.mats = { wood: 9, stone: 14, shell: 6 }; if (!me.deco) me.deco = {}; if (!Array.isArray(me.themes)) me.themes = ['tropical']; if (!me.theme) me.theme = 'tropical';
    if (!me.hwp) me.hwp = {}; if (!me.days) me.days = {}; ['miss', 'results', 'album'].forEach(k => { if (!Array.isArray(me[k])) me[k] = []; });
    return me;
  }
  QI.fixMe = fixMe;
  // a brand new student starts small: a sandbar, a few materials and three animals to pick from
  QI.newMe = name => ({ classes: [], name, critter: 'chick', tokens: 40, mats: { wood: 4, stone: 3, shell: 2 }, deco: {}, themes: ['tropical'], theme: 'tropical', xp: 0, owned: { chick: 1, bunny: 1, fox: 1 }, show: [], island: { name: '', items: [] }, stats: { right: 0, games: 0, wins: 0, packs: 0, best: 0 }, daily: '', hw: {}, hwp: {}, miss: [], days: {}, results: [], pets: {}, lab: {}, bloom: {}, quest: null, visitor: '', seen: null, album: [], fresh: true });
  // Older saves (and live-reload snapshots from an earlier version) can lack newer keys, so every
  // source is merged over a fresh state, one level deep for objects.
  function migrate(s) {
    const f = fresh(), n = { ...f, ...s };
    for (const k of Object.keys(f)) {
      const a = f[k], b = s[k];
      if (b == null) { n[k] = a; continue; }
      if (Array.isArray(a)) { n[k] = Array.isArray(b) ? b : a; continue; }
      if (a && typeof a === 'object') n[k] = b && typeof b === 'object' && !Array.isArray(b) ? { ...a, ...b } : a;
    }
    // a teacher's own class never borrows anything from the sample class either: not its ship, not its goal
    if (s.cls && s.cls.id !== f.cls.id) n.cls = { built: [], bricks: 0, posts: [], ...s.cls };
    // whatever a student's save doesn't have yet starts empty. It must never be filled in from the sample student
    if (s.me) { const { fresh: _, ...blank } = QI.newMe(s.me.name || 'You'); n.me = { ...blank, ...s.me }; }
    n.me.hw = n.me.hw && typeof n.me.hw === 'object' ? n.me.hw : {};
    n.me.owned = n.me.owned && typeof n.me.owned === 'object' ? n.me.owned : f.me.owned;
    n.me.island = { ...f.me.island, ...(n.me.island || {}) }; if (!Array.isArray(n.me.island.items)) n.me.island.items = f.me.island.items;
    if (!Array.isArray(n.me.show)) n.me.show = f.me.show;
    fixMe(n.me);
    if (!Array.isArray(s.classes)) { // saved before there were several classes: keep the class's progress, code and reward
      const o = s.cls || {}; n.classes = f.classes; n.roster = f.roster; n.cls = f.cls;
      for (const k of ['code', 'built', 'current', 'bricks', 'reward']) if (o[k] !== undefined) n.cls[k] = o[k];
      n.me.classes = s.me && s.me.cls === null ? [] : f.me.classes;
      if (s.auth) QI.homeClass(n);
    }
    [n.cls].concat(n.classes).forEach(k => { const o = D.CLASSES.find(x => x.id === k.id) || {}; ['posts', 'asks', 'decos'].forEach(f => { if (!Array.isArray(k[f])) k[f] = clone(o[f] || []); }); if (!k.theme) k.theme = o.theme || 'tropical'; });
    if (!Array.isArray(n.subs)) { n.assign.forEach(a => { delete a.done; }); n.subs = QI.seedSubs(n); }
    // sets that still wear one of the old standard colors take their subject's color of today
    const OLD = ['#6C5CE7', '#00C2CB', '#FF6B6B', '#F4A261', '#FFB020', '#2ECC71', '#E84A8A', '#00A6ED', '#FF8C42'];
    n.sets.concat(n.discover || []).forEach(k => { if (OLD.includes(k.color)) k.color = (D.SUBJECTS[k.subject] || D.SUBJECTS.Math).color; });
    [n.cls].concat(n.classes).forEach(k => { k.color = { '#0E9F8E': '#0F5F69', '#0B7D70': '#0F5F69', '#E8743B': '#E9AE36', '#BF5520': '#E9AE36', '#D9468C': '#2A74B0', '#C23A7B': '#2A74B0', '#6C5CE7': '#18808A', '#2F6FD6': '#2A74B0', '#2F8F3E': '#2C9FA9', '#C43D3D': '#B8452C', '#4A5070': '#3F4659' }[k.color] || k.color; });
    [n.cls].concat(n.classes).forEach(k => { if (!k.marks) { const o = D.CLASSES.find(x => x.id === k.id) || {}; k.marks = clone(o.marks || {}); k.total = o.total || 0; } });
    // new ready-made sets show up for people who already have saved work, and keep their stars
    n.discover = D.DISCOVER.map(k => { const old = (n.discover || []).find(x => x && x.id === k.id); return { ...clone(k), fav: !!(old && old.fav) }; });
    n.me.classes = n.me.classes || [];
    // keep the browser save from growing forever
    if (!n.on && Array.isArray(n.subs) && n.subs.length > 800) n.subs = n.subs.slice(0, 800); if (!n.on && n.history.length > 250) n.history = n.history.slice(-250);
    // classmates, reports and handed-in work all carry a character, so walk through everything once
    const swap = v => { if (!v || typeof v !== 'object') return; if (typeof v.critter === 'string') v.critter = newId(v.critter); Object.values(v).forEach(swap); };
    [n.classes, n.cls, n.roster, n.history, n.subs].forEach(swap);
    if (n.ctx && n.ctx.host && Array.isArray(n.ctx.host.players)) n.ctx.host.players.forEach(p => { p.critter = newId(p.critter); });
    // two regions were swapped for new ones: a class that had the old ones open has the new ones open
    [n.cls].concat(n.classes).forEach(k => { if (k.voy && D.OLDPLACE) { const m = x => D.OLDPLACE[x] || x; k.voy.open = [...new Set((k.voy.open || ['tropical']).map(m))]; k.voy.to = m(k.voy.to); if (k.voy.open.includes(k.voy.to)) k.voy.to = (D.REGIONS.find(r => !k.voy.open.includes(r.id)) || {}).id || null; } });
    n.v = 1; return n;
  }
  QI.migrate = migrate;
  /* ---------- game rooms: a Game ID only works while its teacher has it open (lobby or live game) ---------- */
  const ROOM_TTL = 3 * 60 * 60 * 1000;
  QI.openRoom = (s, setId, mode, code, cls) => { s.room = { code, setId, mode, cls: cls || null, status: 'lobby', at: Date.now() }; };
  // the game a class is playing right now, so its students can join without typing the Game ID
  QI.classRoom = (S, id) => { const o = S.on && S.on.role === 'student' && QI.allClasses(S).find(c => c.id === id); if (o) return o.room && Date.now() - o.room.at < 9 * 60000 ? o.room : null; const r = S.room; return r && id && r.cls === id && Date.now() - r.at < ROOM_TTL ? r : null; };
  QI.liveRoom = (S, code) => { const r = S && S.room; return r && r.code === code && Date.now() - r.at < ROOM_TTL ? r : null; };
  // someone logged in to an online account has their own save, apart from what this browser had before they came
  // saves from before December 28 used an older word for characters. Nothing is lost, only renamed
  QI.renew = raw => raw.replace(/"blook":/g, '"critter":').replace(/"route":"blooks"/g, '"route":"characters"');
  function load(local) {
    const on = !local && QI.Cloud.stored(); if (on) return migrate(on);
    try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(QI.renew(raw)); if (s && s.v === 1) return migrate(s); } } catch (e) { }
    try { const h = window.claude && window.claude.hot && window.claude.hot.data; if (h && h.v === 1) return migrate(JSON.parse(JSON.stringify(h))); } catch (e) { }
    return migrate(fresh());
  }
  /* ---------- demo accounts: kept in this browser only, passwords stored as salted PBKDF2 hashes ---------- */
  const AKEY = 'quest-island-accounts-v1'; let memAccounts = {};
  const readAccounts = () => { try { const a = JSON.parse(QI.renew(localStorage.getItem(AKEY) || 'null')); if (a && typeof a === 'object') return a; } catch (e) { } return memAccounts; };
  const writeAccounts = a => { memAccounts = a; try { localStorage.setItem(AKEY, JSON.stringify(a)); } catch (e) { } };
  const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  async function pwHash(pw, salt) {
    try {
      const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
      return 'p1:' + hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 60000, hash: 'SHA-256' }, key, 256));
    } catch (e) { let h = 2166136261; for (const ch of salt + ':' + pw) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return 'f1:' + h.toString(16); }
  }
  const acctKey = u => u.trim().toLowerCase().replace(/\s+/g, ' ');
  /* The username (or email) is what you log in with, and only one account can have it. First and last names are what
     people see, and any number of people can share one. Students show a last initial only. */
  const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[A-Za-z]{2,}$/;
  QI.badUser = u => u.includes('@') ? EMAIL.test(u) && u.length <= 80 ? '' : 'That email doesn\u2019t look right. Check it, or use a username.' : u.length < 3 ? 'Your username needs at least 3 characters.' : u.length > 24 ? 'Keep your username under 25 characters.' : !/^[A-Za-z0-9_.-]+$/.test(u) ? 'Usernames can use letters, numbers, dots, dashes and underscores. No spaces.' : QI.Net.rude(u) ? 'Pick a kinder username.' : '';
  QI.badName = (first, last, role) => { const ok = n => /^[\p{L}\p{M}][\p{L}\p{M}'\u2019 .-]*$/u.test(n); if (!first) return 'Type your first name.'; if (!last && role === 'teacher') return 'Type your last name.'; if (!ok(first) || last && !ok(last)) return 'Names can use letters, spaces, dashes and apostrophes.'; return QI.Net.rude(first + last) ? 'Please use your real name.' : ''; };
  QI.showName = a => !a.first ? a.user : !a.last ? a.first : a.role === 'student' ? `${a.first} ${[...a.last][0].toUpperCase()}.` : `${a.first} ${a.last}`;
  /* Signing out puts the real person's things away. Their account keeps a copy; the next person on this computer gets the
     sample student, never the last one's garden and answers. */
  QI.signOut = s => { if (s.auth && s.auth.acct) { s.me = s.demoMe || QI.fresh().me; } s.demoMe = null; s.auth = null; s.room = null; s.route = 'home'; s.ctx = {}; };
  // before the sample student is opened: make sure what's on screen isn't somebody's account
  QI.sampleMe = s => { if ((s.auth && s.auth.acct) || Object.values(readAccounts()).some(a => a && a.me && a.me.name === s.me.name && a.me.xp === s.me.xp && s.me.name !== 'Maya')) s.me = s.demoMe || QI.fresh().me; s.demoMe = null; };
  QI.accounts = {
    exists: u => !!readAccounts()[acctKey(u)],
    async create(u, pw, role, { first = '', last = '' } = {}) {
      const a = readAccounts(), k = acctKey(u); if (a[k]) return { err: 'taken' };
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      a[k] = { user: u.trim(), first, last, role, salt, hash: await pwHash(pw, salt), made: Date.now(), terms: QI.TERMS_DATE }; writeAccounts(a); return { ok: a[k], key: k };
    },
    async change(k, { user, pw, first, last }) {
      const n = acctKey(user), salt = hex(crypto.getRandomValues(new Uint8Array(16))), hash = await pwHash(pw, salt), a = readAccounts(); if (!a[k]) return { err: 'none' }; if (n !== k && a[n]) return { err: 'taken' };
      const acc = { ...a[k], user: user.trim(), first, last, salt, hash }; delete a[k]; a[n] = acc; writeAccounts(a); return { key: n, ok: acc };
    },
    get: k => readAccounts()[k] || { user: '' },
    remove(k) { const a = readAccounts(); delete a[k]; writeAccounts(a); },
    async check(u, pw) {
      const a = readAccounts(), k = acctKey(u), acc = a[k]; if (!acc) return { err: 'none' };
      if ((await pwHash(pw, acc.salt)) !== acc.hash) return { err: 'wrong' };
      return { ok: acc, key: k };
    }
  };
  function save(s) {
    if (QI.guestTab) return; // a tab that only joined a game by link never touches the teacher's saved work
    try { if (s.on) QI.Cloud.store(s); else localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { if (!save.told) { save.told = true; setTimeout(() => QI._toast && QI._toast(s.on ? 'This browser is out of room. Stay online so your work gets saved to your account.' : 'This browser isn\u2019t letting Tropiquiz save. Your progress may be gone when you close the page.', 'bad'), 600); } }
    const k = s && !s.on && s.auth && s.auth.acct; if (k) { const a = readAccounts(); if (a[k]) { a[k].me = s.me; writeAccounts(a); } }
  }
  QI.fresh = () => migrate(fresh()); QI.load = load;

  /* ---------- sound (the sounds themselves are in app-sounds.js) ---------- */
  let ac = null; QI.vol = 1; // set from the volume slider: 70 on the slider is the normal loudness
  QI.loud = v => (v === undefined ? 70 : v) / 70;
  QI.audioCtx = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
  /* Only the teacher's screen ever plays music. A room full of students' devices all playing a tune is just noise. */
  QI.canMusic = S => !!(S.auth && S.auth.role === 'teacher' && !S.auth.guest && !(QI.Net && QI.Net.role === 'player'));
  QI.MusicBtn = function MusicBtn({ size = 'md', tight }) {
    const { S, up } = QI.useApp(), on = S.sound && S.prefs.hostMusic !== false;
    return html`<${QI.Btn} kind="white" size=${size} icon=${on ? 'Volume2' : 'VolumeX'} label=${on ? 'Turn the music off' : 'Turn the music on'} onClick=${() => up(s => { const v = !(s.sound && s.prefs.hostMusic !== false); s.prefs.hostMusic = v; if (v) s.sound = true; })}><span className=${tight ? 'hidden xl:inline' : 'hidden sm:inline'}>Music</span></${QI.Btn}>`;
  };
  QI.useMusic = function (on, tune = 'isle') { const { S } = QI.useApp(), go = on && QI.canMusic(S) && S.sound && S.prefs.hostMusic !== false; useEffect(() => { if (go) QI.tune.start(QI.audioCtx(), tune); else QI.tune.stop(); return () => QI.tune.stop(); }, [go, tune]); };

  /* ---------- context ---------- */
  const Ctx = createContext(null);
  QI.useApp = () => useContext(Ctx);
  QI.Provider = function Provider({ children }) {
    const [S, setS] = useState(() => load());
    const [toasts, setToasts] = useState([]);
    const Sref = useRef(S); Sref.current = S;
    const up = useCallback(fn => setS(prev => { const n = clone(prev); fn(n); save(n); return n; }), []);
    const go = useCallback((route, ctx) => { const turn = () => { up(s => { s.route = route; if (ctx) s.ctx = { ...s.ctx, ...ctx }; }); try { window.scrollTo({ top: 0 }); } catch (e) { } }; if (['game', 'live', 'teams'].includes(route)) QI.wipe(turn); else turn(); }, [up]);
    const toast = useCallback((msg, kind = 'info') => { const id = Math.random(); setToasts(t => [...t.slice(-2), { id, msg, kind }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200); }, []);
    const sfx = useCallback(k => { if (!Sref.current.sound || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); QI.playSound(k); } catch (e) { } }, []);
    /* Two tabs in one browser share one save. When the other tab saves, take what changed, but keep who is signed in here,
       the page this tab is on and the class it has open. Nothing is written back, so tabs can't answer each other forever. */
    useEffect(() => { const hear = e => {
      if (e.key !== (Sref.current.on ? 'class-island-online' : KEY) || !e.newValue || QI.guestTab) return; let o = null; try { o = JSON.parse(e.newValue); } catch (x) { } if (!o || o.v !== 1) return;
      setS(prev => { const n = migrate(o), who = a => (a && a.acct) || '', id = prev.cls.id; if (who(n.auth) !== who(prev.auth)) { n.me = prev.me; n.demoMe = prev.demoMe; } n.auth = prev.auth; n.route = prev.route; n.ctx = prev.ctx; n.prefs = prev.prefs; n.sound = prev.sound; if (QI.Net && QI.Net.role === 'host') n.room = prev.room; if (n.cls.id !== id) QI.setClass(n, id); return n; });
    }; addEventListener('storage', hear); return () => removeEventListener('storage', hear); }, []);
    /* Every window keeps the keyboard inside it until it closes, and Escape presses its close button (marked data-esc).
       Regular windows (QI.Modal) handle Escape themselves. */
    useEffect(() => { const key = e => {
      if (e.key !== 'Tab' && e.key !== 'Escape') return; const l = [...document.querySelectorAll('[role=dialog][aria-modal=true]')].filter(d => d.getClientRects().length); if (!l.length) return;
      const z = d => { for (let x = d; x && x !== document.body; x = x.parentElement) { const v = parseInt(getComputedStyle(x).zIndex, 10); if (v) return v; } return 0; }, d = l.reduce((a, b) => z(b) >= z(a) ? b : a);
      if (e.key === 'Escape') { const b = d.querySelector('[data-esc]'); if (b) b.click(); return; }
      const f = [...d.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex="0"]')].filter(x => !x.disabled && x.getClientRects().length), a = document.activeElement; if (!f.length) { e.preventDefault(); return; }
      if (!d.contains(a) || (e.shiftKey && (a === f[0] || a === d))) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []);
    useEffect(() => { const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => Sref.current); }, []);
    useEffect(() => { const r = document.documentElement, p = S.prefs || {}; r.classList.toggle('easy', !!p.easy); r.classList.toggle('big', !!p.big); r.classList.toggle('calm', !!p.calm); QI.calm = !!p.calm || matchMedia('(prefers-reduced-motion: reduce)').matches; QI.vol = QI.loud(p.vol); QI.tune && QI.tune.volume(QI.loud(p.mvol)); QI._sfx = sfx; }, [S.prefs]);
    useEffect(() => { QI.Cloud.hook({ get: () => Sref.current, up, toast, set: n => { save(n); setS(n); } }); if (S.on) QI.Cloud.sync({ fetch: 1 }); }, []);
    useEffect(() => { if (S.on) QI.Cloud.changed(); }, [S]);
    const value = useMemo(() => ({ S, up, go, toast, sfx, reset: () => { const f = migrate(fresh()); save(f); setS(f); } }), [S, up, go, toast, sfx]);
    return html`<${Ctx.Provider} value=${value}>${children}<${QI.OfflineNote} /><${Toasts} toasts=${toasts} /></${Ctx.Provider}>`;
  };
  function Toasts({ toasts }) {
    return html`<div className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] lg:bottom-5 left-1/2 -translate-x-1/2 z-[80] flex flex-col items-center gap-2 pointer-events-none w-[min(92vw,480px)]" role="status" aria-live="polite">
      ${toasts.map(t => html`<div key=${t.id} className=${cx('pop-in px-5 py-3 inked font-display font-semibold text-lg leading-tight text-center', t.kind === 'good' ? 'bg-sun text-ink' : t.kind === 'bad' ? 'bg-coral text-white' : 'bg-white text-ink')}>${t.msg}</div>`)}
    </div>`;
  }

  /* ---------- primitives ---------- */
  QI.Icon = function Icon({ n, size = 20, className = '', stroke = 2.2 }) {
    if (n === 'Coins') return html`<${QI.Pic} n="coin" size=${Math.round(size * 1.2)} className=${className} />`;
    const body = I[n] || '';
    return html`<span className=${cx('inline-flex shrink-0 items-center justify-center', className)} aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>` }}></span>`;
  };
  QI.Svg = function Svg({ svg, className = '', label, style }) {
    return html`<span className=${cx('block [&>svg]:w-full [&>svg]:h-full', className)} style=${style} role=${label ? 'img' : undefined} aria-label=${label} aria-hidden=${label ? undefined : 'true'} dangerouslySetInnerHTML=${{ __html: svg }}></span>`;
  };
  // Characters blink on their own, each at its own moment so a crowd never blinks together.
  QI.Critter = function Critter({ id, className = 'w-16 h-16', label, still, bare }) {   // bare: no wave, for boats, rocks and land
    const delay = useMemo(() => (Math.random() * -6).toFixed(2) + 's', []);
    return html`<${QI.Svg} svg=${A.critter(id, false, bare)} className=${cx(!still && 'blink', className)} style=${still ? undefined : { '--bd': delay }} label=${label} />`;
  };

  QI.Logo = function Logo({ small, light }) {
    return html`<span className="flex items-center gap-2"><${QI.Svg} svg=${A.hand.mark()} className=${small ? 'w-10 h-10' : 'w-12 h-12'} /><span className=${cx('letter whitespace-nowrap leading-none', small && 'max-[359px]:sr-only', light ? 'text-white' : 'text-ink', small ? 'text-[25px]' : 'text-[32px]')}>Tropiquiz</span></span>`;
  };
  QI.Btn = function Btn({ kind = 'white', size = 'md', icon, children, className = '', onClick, disabled, type = 'button', label, ...rest }) {
    const { sfx } = QI.useApp();
    return html`<button type=${type} disabled=${disabled} aria-label=${label} onClick=${e => { if (disabled) return; sfx('click'); onClick && onClick(e); }} className=${cx('btn', 'btn-' + kind, size === 'lg' ? 'btn-lg' : size === 'sm' ? 'btn-sm' : size === 'xl' ? 'btn-xl' : '', className)} ...${rest}>${icon && html`<${QI.Icon} n=${icon} size=${size === 'sm' ? 16 : size === 'xl' ? 26 : 20} />`}${children}</button>`;
  };
  QI.Toggle = function Toggle({ on, onChange, label, hint, id }) {
    return html`<label className="flex items-center justify-between gap-4 py-3 cursor-pointer" htmlFor=${id}>
      <span className="min-w-0"><span className="block font-bold text-ink">${label}</span>${hint && html`<span className="block text-sm text-slate-600">${hint}</span>`}</span>
      <input id=${id} type="checkbox" className="switch" checked=${!!on} onChange=${e => onChange(e.target.checked)} />
    </label>`;
  };
  QI.Seg = function Seg({ options, value, onChange, label }) {
    return html`<div className=${cx("tabs", options.length > 2 && "tabs-3", options.length > 4 && "tabs-5")} role="group" aria-label=${label}>
      ${options.map(([v, n]) => html`<button key=${v} type="button" aria-pressed=${value === v} onClick=${() => onChange(v)} className="focus-ring">${n}</button>`)}
    </div>`;
  };
  QI.Pill = function Pill({ children, color = '#18808A', className = '' }) {
    return html`<span className=${cx('inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[15px] font-bold whitespace-nowrap', className)} style=${{ background: color + '1F', color: ['#FFD65C', '#F2B632', '#E9AE36', '#F2A93B'].includes(color) ? '#6E4C00' : `color-mix(in srgb, ${color} 68%, #17202C)` }}>${children}</span>`;
  };
  QI.Modal = function Modal({ open, onClose, title, children, wide, footer }) {
    const ref = useRef(null);
    useEffect(() => {
      if (!open) return;
      const prev = document.activeElement;
      const f = ref.current && ref.current.querySelector('input, select, textarea, button:not([data-close])');
      (f || ref.current) && (f || ref.current).focus();
      const onKey = e => { if (e.key === 'Escape') onClose && onClose(); };
      addEventListener('keydown', onKey);
      return () => { removeEventListener('keydown', onKey); prev && prev.focus && prev.focus(); };
    }, [open]);
    if (!open) return null;
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-6 fade-in" onMouseDown=${e => { if (e.target === e.currentTarget) onClose && onClose(); }} style=${{ background: 'rgba(30,32,52,.55)' }}>
      <div ref=${ref} tabIndex="-1" role="dialog" aria-modal="true" aria-label=${title} className=${cx('bg-white w-full border-ink border-t-4 sm:border-4 sm:rounded-[1.6rem] rounded-t-3xl max-h-[92vh] overflow-y-auto pop-in outline-none', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}>
        <div className="sticky top-0 z-10 bg-white flex items-center justify-between gap-3 px-6 pt-5 pb-3 border-b border-slate-100">
          <h2 className="font-display font-bold text-2xl text-ink">${title}</h2>
          <button data-close="1" type="button" onClick=${onClose} className="w-10 h-10 rounded-xl grid place-items-center text-slate-600 hover:bg-slate-100 focus-ring" aria-label="Close"><${QI.Icon} n="X" /></button>
        </div>
        <div className="p-6">${children}</div>
        ${footer && html`<div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 flex flex-wrap gap-3 justify-end">${footer}</div>`}
      </div>
    </div>`, document.body);
  };
  QI.Empty = function Empty({ icon = 'Search', title, children }) {
    const who = ['fox', 'panda', 'owl', 'turtle', 'penguin'][title.length % 5];
    return html`<div className="card px-6 py-9 text-center grid justify-items-center gap-2"><svg viewBox="0 0 220 128" className="w-52 overflow-visible" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: A.hand.at(110, 96, 1, A.hand.isle(92, 24, { seed: title.length })) + A.critterAt(96, 108, 74, who) + `<g transform="translate(140 58) scale(1.5)">${QI_PICS_ART[QI_PICS.id(icon) || 'spyglass']}</g>` }}></svg><h3 className="font-bold text-2xl text-ink">${title}</h3><div className="text-slate-600 text-lg max-w-md">${children}</div></div>`;
  };
  const Volume = ({ id, label, value, onChange, onDone }) => html`<label className="flex items-center gap-4 py-2.5 font-bold text-ink" htmlFor=${id}><span className="shrink-0 w-28">${label}</span><input id=${id} type="range" min="5" max="100" step="5" value=${value} onInput=${e => onChange(+e.target.value)} onPointerUp=${onDone} onKeyUp=${onDone} className="range flex-1 min-w-0 !my-0" /><span className="w-8 text-right tabular-nums text-slate-600">${value}</span></label>`;
  QI.SettingsModal = function SettingsModal({ open, onClose }) {
    const { S, up } = QI.useApp();
    const p = S.prefs || {}, set = k => v => up(s => { s.prefs[k] = v; });
    return html`<${QI.Modal} open=${open} onClose=${onClose} title="Settings">
      <div className="divide-y divide-slate-100">
        <${QI.Toggle} id="p-sound" label="Sound effects" hint="Little sounds for buttons, right answers and packs." on=${S.sound} onChange=${v => up(s => { s.sound = v; })} />
        ${S.sound && html`<${Volume} id="p-vol" label="How loud" value=${p.vol === undefined ? 70 : p.vol} onChange=${v => { set('vol')(v); QI.vol = QI.loud(v); }} onDone=${() => QI._sfx && QI._sfx('coin')} />`}
        ${S.auth && S.auth.role === 'teacher' && html`<${QI.Toggle} id="p-music" label="Music while you host" hint="Plays from this screen only. Students\u2019 devices never play music." on=${p.hostMusic !== false} onChange=${set('hostMusic')} />${p.hostMusic !== false && html`<${Volume} id="p-mvol" label="Music volume" value=${p.mvol === undefined ? 70 : p.mvol} onChange=${v => { set('mvol')(v); QI.tune.volume(QI.loud(v)); }} />`}`}
        <${QI.Toggle} id="p-read" label="Read questions aloud" hint="Every new question is read out. There is always a Read aloud button too." on=${p.autoRead} onChange=${set('autoRead')} />
        <${QI.Toggle} id="p-slow" label="Extra time" hint="Twice as long for every question, and slower lava." on=${p.slow} onChange=${set('slow')} />
        <${QI.Toggle} id="p-easy" label="Easy-read font" hint="A font with clearer letter shapes, made to be easier to read." on=${p.easy} onChange=${set('easy')} />
        <${QI.Toggle} id="p-big" label="Bigger text" hint="Makes all the words larger." on=${p.big} onChange=${set('big')} />
        <${QI.Toggle} id="p-calm" label="Calm mode" hint="Turns off bouncing, confetti and other moving parts." on=${p.calm} onChange=${set('calm')} />
      </div>
    </${QI.Modal}>`;
  };
  QI.Confetti = function Confetti({ n = 60 }) {
    if (QI.calm) return null;
    const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({ l: Math.random() * 100, d: Math.random() * 1.2, t: 2.2 + Math.random() * 1.8, c: pick(['#45BACD', '#FFD65C', '#EF6A4C', '#55B551', '#FFFFFF', '#2A86C2']), r: Math.random() * 360, w: 6 + Math.random() * 6 })), [n]);
    return ReactDOM.createPortal(html`<div className="confetti pointer-events-none fixed inset-0 overflow-hidden z-[90]" aria-hidden="true">${bits.map((b, i) => html`<i key=${i} style=${{ left: b.l + '%', animationDelay: b.d + 's', animationDuration: b.t + 's', background: b.c, width: b.w + 'px', height: b.w * 1.6 + 'px', transform: `rotate(${b.r}deg)` }}></i>`)}</div>`, document.body);
  };
  /* numbers that count up when they appear */
  QI.CountUp = function CountUp({ value }) {
    const str = String(value), m = str.match(/^([\d,.]+)(.*)$/);
    const target = m ? parseFloat(m[1].replace(/,/g, '')) : null, dec = m && m[1].includes('.') ? (m[1].split('.')[1] || '').length : 0, suf = m ? m[2] : '';
    const [v, setV] = useState(QI.calm || target == null ? target : 0);
    useEffect(() => {
      if (target == null || QI.calm) { setV(target); return; }
      let raf, t0; const step = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 750), e = 1 - Math.pow(1 - k, 3); setV(target * e); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
    }, [str]);
    if (target == null) return str;
    return (dec ? v.toFixed(dec) : Math.round(v).toLocaleString()) + suf;
  };
  const lum = hex => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  QI.Stat = function Stat({ icon, label, value, color = '#18808A' }) {
    color = { '#18808A': '#0F5F69', '#F2B632': '#FFD65C', '#2ECC71': '#2A74B0' }[color] || color;
    const dark = lum(color) < 0.6;
    return html`<div className="relative overflow-hidden inked p-5" style=${{ background: color, color: dark ? '#fff' : '#2B2A3A' }}>
      <span className="absolute right-1.5 top-1.5 sm:top-auto sm:right-2 sm:bottom-1 rotate-[-8deg] scale-[.62] sm:scale-100 origin-top-right sm:origin-bottom-right" aria-hidden="true"><${QI.Pic} n=${icon} size=${64} /></span>
      <div className="relative font-display font-bold text-4xl leading-none tabular-nums"><${QI.CountUp} value=${value} /></div>
      <div className="relative text-base leading-tight mt-1.5">${label}</div>
    </div>`;
  };
  QI.Bar = function Bar({ pct, color = '#18808A', h = 'h-3', label }) {
    const v = Math.max(0, Math.min(100, pct));
    return html`<div className=${cx('w-full rounded-full bg-[#E3E9F0] overflow-hidden', h)} style=${{ boxShadow: 'inset 0 2px 0 rgba(45,48,71,.08)' }} role="progressbar" aria-label=${label} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(pct)}><div className="h-full rounded-full transition-[width] duration-700 ease-out" style=${{ width: (v > 0 ? Math.max(v, 4) : 0) + '%', background: color, boxShadow: 'inset 0 -3px 0 rgba(0,0,0,.12), inset 0 2px 0 rgba(255,255,255,.35)' }}></div></div>`;
  };

  /* ---------- questions ---------- */
  const ANS = [
    { c: '#0F6470', d: '#0A4750', shape: 'Leaf', name: 'Dark blue' },
    { c: '#FFD65C', d: '#D99E1F', shape: 'Sun', name: 'Yellow' },
    { c: '#F0805C', d: '#B9502F', shape: 'Fish', name: 'Coral' },
    { c: '#2274AC', d: '#185A87', shape: 'Star', name: 'Light blue' }
  ];
  QI.ANS = ANS;
  // four island signs, so an answer can be told apart without its color
  const SIGNS = {
    Leaf: '<path d="M21 3C9 2.500 2.500 9 4.300 18.200L2.500 20l1.500 1.500 1.800-1.800C15 21.500 21.500 15 21 3Z"/>',
    Sun: '<circle cx="12" cy="12" r="5.200"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>',
    Fish: '<path fill-rule="evenodd" d="M1.500 12C4.500 6 11 4.500 15.500 9L22 5v14l-6.500-4C11 19.500 4.500 18 1.500 12ZM7.500 9.300a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200Z"/>',
    Star: '<path d="M12 1.800l3 6.700 7.200.8-5.400 4.900 1.500 7.200L12 17.700l-6.300 3.700 1.500-7.200L1.800 9.300 9 8.500Z" stroke="currentColor" stroke-width="1.200" stroke-linejoin="round"/>'
  };
  QI.AnsSign = ({ i, size = 20 }) => html`<span aria-hidden="true" className="block" style=${{ width: size, height: size }} dangerouslySetInnerHTML=${{ __html: `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor">${SIGNS[ANS[i].shape]}</svg>` }}></span>`;
  /* a deck that deals the set's questions in a shuffled loop, answers shuffled each time */
  /* Question kinds: mc (pick one), tf (true or false), short (type it; every entry in `a` is accepted),
     order (put them in order; `a` holds the right order). */
  QI.isShort = q => q.type === 'short'; QI.isOrder = q => q.type === 'order';
  const items = q => q.a.filter(a => a && a.trim());
  QI.playable = q => !!(q.q && q.q.trim()) && (QI.isOrder(q) ? items(q).length >= 3 : QI.isShort(q) ? !!(q.a[0] && q.a[0].trim()) : q.a.filter(a => a && a.trim()).length >= 2 && !!(q.a[q.c] && q.a[q.c].trim()));
  // two questions can share the same words (“Which spelling is right?”), so they are told apart by the answer too
  QI.qKey = (q, right) => q + '\u0001' + right; QI.keyOf = q => QI.qKey(q.q, QI.rightOf(q));
  QI.rightOf = q => QI.isOrder(q) ? items(q).join(', ') : QI.isShort(q) ? q.a[0] : q.a[q.c];
  // typed answers: ignore capitals, extra spaces, accents and end punctuation, and treat 0.50 and .5 as the same number
  const norm = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').replace(/[.!?,;]+$/, '');
  QI.sameAnswer = (typed, list) => { const t = norm(typed); if (!t) return false; return list.filter(a => a && a.trim()).some(a => { const n = norm(a), x = t.replace(/,/g, ''), y = n.replace(/,/g, ''); return n === t || (/^-?\d*\.?\d+$/.test(x) && /^-?\d*\.?\d+$/.test(y) && +x === +y); }); };
  QI.deal = q => { const o = { q: q.q, img: q.img, t: q.t || 20, x: q.x || '', lv: q.lv || 1, type: q.type || 'mc', right: QI.rightOf(q), src: q, key: Math.random() }; if (QI.isShort(q)) return { ...o, accept: q.a, opts: [] }; if (QI.isOrder(q)) { const all = items(q).map((t, n) => ({ t, n })); let s = shuffle(all); for (let k = 0; k < 8 && s.every((x, i) => x.n === i); k++) s = shuffle(all); return { ...o, opts: s }; } const opts = q.a.map((t, k) => ({ t, ok: k === q.c })).filter(x => x.t && x.t.trim()); return { ...o, opts: q.type === 'tf' ? opts : shuffle(opts) }; };
  // a teacher can keep a game to the easier or the harder questions, as long as enough are left to play with
  QI.levelQs = (set, lv) => { const ok = q => lv === 1 ? (q.lv || 1) < 3 : (q.lv || 1) > 1, l = set.questions.filter(q => QI.playable(q) && ok(q)); return lv && l.length >= 4 ? l : set.questions; };
  QI.makeDeck = function (set) {
    let order = [], i = 0;
    const ok = ((set && set.questions) || []).filter(QI.playable), qs = ok.length ? ok : D.MY_SETS[0].questions;
    return () => { if (i >= order.length) { const last = order[order.length - 1]; order = shuffle(qs.map((_, k) => k)); if (order.length > 1 && order[0] === last) order.push(order.shift()); i = 0; } return QI.deal(qs[order[i++]]); };
  };
  QI.findSet = (S, id) => id === 'check' && S.ctx.checkSet ? S.ctx.checkSet : id === 'live' && QI.Net.set ? QI.Net.set : id === 'shared' && S.ctx.sharedSet ? S.ctx.sharedSet : id === 'review' && S.ctx.reviewSet ? S.ctx.reviewSet : S.sets.find(s => s.id === id) || S.discover.find(s => s.id === id) || S.sets[0] || S.discover[0];

  // "CleverPenguin" can break onto two lines instead of being cut off
  QI.wrapName = n => String(n).replace(/([a-z])([A-Z])/g, '$1\u200B$2');

  QI.QuestionCard = function QuestionCard({ q, onPick, locked, timer, compact, topRight, hide, read, kid, who, look, onNext }) {
    const [picked, setPicked] = useState(null);
    // a teacher can keep the right answer hidden after a miss
    const rev = !hide || (picked !== null && (picked >= 0 && q.opts[picked] && !['short', 'order'].includes(q.type) ? q.opts[picked].ok : picked === 1));
    const { S: SS } = QI.useApp(), buddy = who || (SS.role === 'student' && SS.me ? SS.me.critter : ''), T = q.t * (SS.prefs && SS.prefs.slow ? 2 : 1);
    const [left, setLeft] = useState(T), [typed, setTyped] = useState('');
    const short = q.type === 'short', ord = q.type === 'order', [seq, setSeq] = useState([]);
    const { sfx } = QI.useApp();
    useEffect(() => { setPicked(null); setTyped(''); setSeq([]); setLeft(T); if ((SS.prefs && SS.prefs.autoRead) || read) setTimeout(speak, 150); }, [q.key]);
    useEffect(() => {
      if (!timer || picked !== null) return;
      if (left <= 0) { setPicked(-1); sfx('bad'); onPick(false, -1, 0); return; }
      const t = setTimeout(() => setLeft(l => l - 1), 1000); return () => clearTimeout(t);
    }, [left, picked, timer]);
    const grid = useRef(null);
    const choose = i => { if (picked !== null || locked) return; setPicked(i); const ok = q.opts[i].ok; if (ok && grid.current) QI.burst(grid.current.children[i]); sfx(ok ? 'good' : 'bad'); onPick(ok, i, left); };
    // put in order: tap to number them, tap again to take one back
    const tap = i => { if (picked !== null || locked) return; sfx('pop'); setSeq(s => s.includes(i) ? s.slice(0, s.indexOf(i)) : s.concat(i)); };
    const finishOrder = () => { if (picked !== null || locked || seq.length < q.opts.length) return; const ok = seq.every((i, k) => q.opts[i].t === q.src.a.filter(a => a && a.trim())[k]); setPicked(ok ? 1 : -2); if (ok && grid.current) QI.burst(grid.current); sfx(ok ? 'good' : 'bad'); onPick(ok, -2, left, seq.map(i => q.opts[i].t).join(', ')); };
    const send = e => { e.preventDefault(); if (picked !== null || locked) return; if (!typed.trim()) { sfx('bad'); return; } const ok = QI.sameAnswer(typed, q.accept); setPicked(ok ? 1 : -2); sfx(ok ? 'good' : 'bad'); onPick(ok, -2, left, typed.trim()); };
    // when questions are read out, the result is too
    useEffect(() => { if (picked === null || !((SS.prefs && SS.prefs.autoRead) || read)) return; const good = short || ord ? picked === 1 : !!(q.opts[picked] && q.opts[picked].ok); const t = setTimeout(() => QI.say(good ? 'Correct!' : rev && !ord ? `Not this time. The answer is ${q.right}.` : 'Not this time.'), 450); return () => clearTimeout(t); }, [picked]);
    const speak = () => { try { const u = new SpeechSynthesisUtterance(q.q + (short ? '' : '. ') + q.opts.map((o, i) => ord ? o.t : ANS[i].name + ': ' + o.t).join('. ')); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };
    useEffect(() => { const onKey = e => { const k = +e.key; if (k >= 1 && k <= q.opts.length && !e.target.closest('input, textarea')) (ord ? tap : choose)(k - 1); }; addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey); });
    const over = picked !== null, won = over && (short || ord ? picked === 1 : !!(q.opts[picked] && q.opts[picked].ok));
    return html`<div className=${cx('card p-4 sm:p-6 grid gap-3 sm:gap-4 relative', look && 'q-' + look, look && q.opts.length === 4 && !short && !ord && q.opts.every(o => o.t.length <= 26) && 'q-row', look && q.q.length > 90 && 'q-long', over && (won ? 'is-right' : 'is-wrong'))}>
      ${over && html`<div key="v" className=${cx('verdict', won ? 'v-ok' : 'v-no')} role="status"><span className="v-mark" aria-hidden="true"><${QI.Icon} n=${won ? 'Check' : 'X'} size=${30} stroke=${4.5} /></span><span className=${cx('min-w-0 flex-1', !compact && buddy && 'pr-[84px]')}><b className=${cx('letter block leading-none', compact ? 'text-[28px]' : 'text-3xl sm:text-[38px]')}>${won ? 'Correct!' : picked === -1 ? 'Time\u2019s up!' : 'Incorrect'}</b>${!won && rev && !ord && html`<span className="block text-lg leading-tight line-clamp-2">The answer is <b>${q.right}</b></span>`}</span>${look && onNext && html`<button type="button" onClick=${onNext} className="q-next focus-ring">Next</button>`}${!compact && buddy && html`<span className="v-who" aria-hidden="true"><${QI.Critter} bare=${1} id=${buddy} className=${cx('w-full aspect-square', won ? 'v-hop' : 'v-aw')} /></span>`}</div>`}
      <div className=${cx('q-top flex items-center justify-between gap-3 min-h-[60px]', over && 'hidden')}>
        <button type="button" onClick=${speak} className="q-read inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm hover:bg-slate-200 focus-ring" aria-label="Read aloud"><${QI.Icon} n="Volume2" size=${look ? 20 : 16} /><span>Read aloud</span></button>
        ${q.again && picked === null && html`<span className="q-again mr-auto inline-flex items-center h-9 px-3 rounded-xl bg-sun border-2 border-ink text-ink text-base whitespace-nowrap"><span className=${look === 'dock' ? '' : 'sm:hidden'}>Try it again!</span>${look !== 'dock' && html`<span className="max-sm:hidden">You missed this one. Try again!</span>`}</span>`}
        ${timer && html`<span className=${cx('relative w-14 h-14 shrink-0 grid place-items-center font-display font-bold text-xl tabular-nums', left <= 5 ? 'text-[#C43D3D] pulse-ring' : 'text-ink')} role="timer" aria-label=${Math.max(0, left) + ' seconds left'}>
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx="28" cy="28" r="23" fill="#fff" stroke="#E3E9F0" stroke-width="7"/><circle cx="28" cy="28" r="23" fill="none" stroke=${left <= 5 ? '#D9513F' : '#18808A'} stroke-width="7" stroke-linecap="round" stroke-dasharray=${2 * Math.PI * 23} stroke-dashoffset=${2 * Math.PI * 23 * (1 - Math.max(0, left) / T)} style=${{ transition: 'stroke-dashoffset 1s linear, stroke .3s' }}/><circle cx="28" cy="28" r="26.5" fill="none" stroke="#2B2A3A" stroke-width="2"/></svg>
          <span className="relative">${Math.max(0, left)}</span></span>`}
        ${topRight}
      </div>
      ${q.img && html`<img src=${q.img} alt="" className="max-h-44 mx-auto rounded-2xl object-contain" />`}
      <h2 key=${'h' + q.q} className=${cx(kid && 'kid-q', 'font-display font-bold text-ink text-center leading-tight pop-in [text-wrap:balance]', compact ? 'text-2xl sm:text-3xl' : 'text-2xl sm:text-4xl xl:text-[44px] xl:py-3')}>${q.q}</h2>
      ${short && html`<form onSubmit=${send} className="grid gap-2 max-w-lg w-full mx-auto"><div className="flex gap-2"><label className="sr-only" htmlFor="shortans">Your answer</label><input id="shortans" value=${typed} disabled=${picked !== null || locked} maxLength="60" autoComplete="off" autoCapitalize="off" spellCheck="false" onInput=${e => setTyped(e.target.value)} placeholder="Type your answer" className=${cx('w-0 flex-1 h-14 px-4 rounded-xl border-[3px] font-display font-bold text-xl text-ink outline-none', picked === null ? 'border-slate-300 focus:border-brand' : picked === 1 ? 'border-[#178A4C] bg-green/10' : 'border-[#C43D3D] bg-coral/10')} /><${QI.Btn} kind="purple" size="lg" type="submit" disabled=${picked !== null || locked}>Check</${QI.Btn}></div></form>`}
      ${ord && html`<div className="grid gap-2.5"><p className="text-center text-slate-600 text-lg -mt-1">${picked !== null ? '' : seq.length ? 'Tap one again to take it back.' : 'Tap them in order, first to last.'}</p>
        <div ref=${grid} className=${cx('grid gap-2.5', compact ? 'grid-cols-1' : 'sm:grid-cols-2')}>${(picked !== null ? seq.concat(q.opts.map((_, i) => i).filter(i => !seq.includes(i))) : q.opts.map((_, i) => i)).map((i, row) => { const at = seq.indexOf(i), done = picked !== null, good = done && at >= 0 && q.opts[i].n === at; return html`<button key=${i} type="button" disabled=${done || locked} onClick=${() => tap(i)} aria-label=${`${q.opts[i].t}${at >= 0 ? `, number ${at + 1}` : ''}`} className=${cx('inked flex items-center gap-3 min-h-[60px] px-3 py-2 text-left text-xl leading-tight text-ink focus-ring transition active:scale-[.98]', done ? (good ? 'bg-[#CDEBC4]' : 'bg-[#FFD9CF]') : at >= 0 ? 'bg-sun' : 'bg-white hover:bg-foam')}><span className=${cx('w-10 h-10 shrink-0 rounded-full border-[3px] border-ink grid place-items-center text-xl tabular-nums', at >= 0 ? 'bg-white' : 'bg-foam')}>${at >= 0 ? at + 1 : ''}</span><span className="flex-1">${q.opts[i].t}</span>${done && html`<${QI.Icon} n=${good ? 'CircleCheck' : 'CircleX'} size=${26} />`}</button>`; })}</div>
        ${picked === null && html`<${QI.Btn} kind="yellow" size="lg" className="mx-auto" disabled=${seq.length < q.opts.length || locked} onClick=${finishOrder}>Check</${QI.Btn}>`}</div>`}
      <div key=${'a' + q.q} ref=${ord ? undefined : grid} className=${cx('q-ans grid gap-2.5 sm:gap-3 grid-cols-2', compact && !look && 'lg:grid-cols-1 lg:!gap-2', !compact && 'ans-big', kid && 'ans-kid', (short || ord) && 'hidden')}>
        ${!ord && q.opts.map((o, i) => {
          const done = picked !== null, st = !done ? '' : o.ok && rev ? 'ans-ok' : i === picked ? 'ans-no' : 'ans-dim';
          return html`<button key=${i} type="button" onClick=${() => choose(i)} disabled=${done || locked} className=${cx('ans', !done && 'ans-in', st)} style=${{ '--c': ANS[i].c, '--d': ANS[i].d }} aria-label=${ANS[i].name + ': ' + o.t}>
            <span className="ans-shape"><${QI.AnsSign} i=${i} size=${22} /></span><span className="flex-1 text-left">${o.t}</span>
            ${done && o.ok && rev && html`<${QI.Icon} n="Check" size=${34} stroke=${4} />`}${done && !o.ok && i === picked && html`<${QI.Icon} n="X" size=${34} stroke=${4} />`}
          </button>`;
        })}
      </div>
      ${picked !== null && rev && !(look === 'dock' && won) && (q.x || (ord && picked !== 1)) && html`<div className="q-why rounded-xl bg-slate-100 px-4 py-3 text-ink font-semibold pop-in" role="status">${ord && picked !== 1 && html`<b>The right order is ${q.right}. </b>`}${q.x}</div>`}
    </div>`;
  };

  /* profile helpers for the student */
  QI.useWide = q => { const [w, setW] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return w; };
  QI.unique = me => Object.keys(me.owned).filter(k => me.owned[k] > 0).length;
  QI.achStats = me => {
    const owned = Object.keys(me.owned).filter(k => me.owned[k] > 0);
    return { ...me.stats, unique: owned.length, items: me.island.items.length, weeks: me.weeks || 0, cases: me.cases || 0, stack: me.stack || 0, town: me.town || 0, cups: me.cups || 0, lab: Object.keys(me.lab || {}).length, pets: Object.keys(me.pets || {}).length, big: Math.max(0, ...me.island.items.map(i => D.powerOf(i.id))), level: levelOf(me.xp), days: QI.streak(me), quests: me.questsDone || 0, visits: me.visits || 0, flowers: Object.values(me.bloom || {}).reduce((a, b) => a + b, 0), hws: Object.values(me.hw || {}).filter(Boolean).length, ninjas: owned.filter(k => D.CRITTERS[k] && D.CRITTERS[k].pack === 'ninja').length, arcade: owned.filter(k => D.CRITTERS[k] && D.CRITTERS[k].pack === 'arcade').length, legend: owned.filter(k => D.CRITTERS[k] && ['legendary', 'gem'].includes(D.CRITTERS[k].rarity)).length };
  };
  QI.earned = me => { const st = QI.achStats(me); return D.ACH.filter(a => (st[a.stat] || 0) >= a.need).map(a => a.id); };
  /* award: wraps a change to the student and announces new trophies */
  QI.withTrophies = (s, fn, toast) => { const before = QI.earned(s.me); fn(); const after = QI.earned(s.me).filter(id => !before.includes(id)); if (after.length && toast) { const a = D.ACH.find(x => x.id === after[0]); setTimeout(() => toast('New badge: ' + a.n, 'good'), 400); } };
  /* a doodle pattern of the set's icon, used on set covers */
  QI.CoverDoodles = function CoverDoodles({ icon, size = 22 }) {
    return html`<span className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true"><span className="absolute -right-3 -top-4 grid grid-cols-4 gap-x-4 gap-y-3 -rotate-12 text-white/25">${Array.from({ length: 12 }, (_, k) => html`<span key=${k} style=${{ transform: `rotate(${(k * 37) % 40 - 20}deg) translateX(${k % 2 ? 8 : 0}px)` }}><${QI.Icon} n=${icon} size=${size} /></span>`)}</span></span>`;
  };
})();
