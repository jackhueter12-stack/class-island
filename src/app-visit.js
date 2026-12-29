/* Tropiquiz: the class map and everything you can do on it. Fly to a classmate's island or the plaza, look for the crab
   that's hiding there, and leave something nice. What to do right now is always written above the map. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx } = QI;
  const EACH = 3, PAY = 5, WEEK = 7 * 86400000, UID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/;
  const hash = t => { let h = 7; for (const c of String(t)) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
  const keyOf = (cls, st) => cls.id + ':' + (st ? st.id : 'plaza');

  /* ---------- hide and seek: a crab on every island, and three a day pay ---------- */
  // left: how many are still worth looking for today. A class of one or two people has fewer places to look
  QI.hunt = (S, list) => { const h = S.me.hunt, got = h && h.d === QI.dayNum() ? h.got : [], need = Math.max(got.length, Math.min(EACH, list.filter(s => !s.me).length + 1)); return { got, need, left: need - got.length, lock: QI.buildLock(S) }; };
  const found = (s, key, list) => {
    const d = QI.dayNum(); if (!s.me.hunt || s.me.hunt.d !== d) s.me.hunt = { d, got: [] }; const h = s.me.hunt; if (h.got.includes(key) || h.got.length >= EACH) return;
    h.got.push(key); s.me.tokens += PAY; if (!h.paid && !QI.hunt(s, list).left) { h.paid = 1; Object.keys(D.MATS).forEach(m => { s.me.mats[m] = (s.me.mats[m] || 0) + 2; }); }
  };
  const saw = (s, key) => { const w = s.me.went = s.me.went || {}; delete w[key]; w[key] = Math.floor(Date.now() / 1000); const l = Object.keys(w); while (l.length > 150) delete w[l.shift()]; };
  // where to go next: somewhere with a crab left, then whoever you haven't visited for longest. Everyone starts with somebody different, so nobody gets left out
  const nextStop = (S, list, cls, not) => {
    const went = S.me.went || {}, { got } = QI.hunt(S, list), d = QI.dayNum();
    return list.map((s, i) => [i, s]).concat([[-1, null]]).filter(([i, s]) => !(s && s.me) && i !== not).map(([i, s]) => { const k = keyOf(cls, s); return { i, got: got.includes(k) ? 1 : 0, went: went[k] || 0, h: hash(S.me.name + d + k) }; }).sort((a, b) => a.got - b.got || a.went - b.went || a.h - b.h)[0];
  };

  /* ---------- something nice for a classmate: one a day each, and only these three ---------- */
  const SEND = QI.SENDS = { five: { n: 'High five', pic: 'hand', got: 'gave you a high five', bye: 'your high five', say: 'High five!' }, cool: { n: 'Nice island', pic: 'isle', got: 'likes your island', bye: 'that you like it', say: 'Nice island!' }, thanks: { n: 'Thank you', pic: 'smile', got: 'says thank you', bye: 'your thank you', say: 'Thank you!' } };
  // online it needs a place to be kept, and somebody with an account to get it
  const canSend = (S, st) => !S.on || (S.on.can === true && !S.auth.look && UID.test(st.id));
  const sentTo = (S, key) => { const x = S.me.sent; return x && x.d === QI.dayNum() ? x.to[key] : null; };
  const give = (s, st, kind) => {
    const d = QI.dayNum(), key = keyOf(s.cls, st); if (sentTo(s, key)) return; if (!s.me.sent || s.me.sent.d !== d) s.me.sent = { d, to: {} }; s.me.sent.to[key] = kind;
    if (s.on) (s.on.nice = s.on.nice || []).push({ c: s.cls.id, to: st.id, kind });
    else s.cls.cheers = (s.cls.cheers || []).concat({ to: st.n, who: s.me.name, critter: s.me.critter, kind, at: Date.now() }).filter(g => Date.now() - g.at < WEEK).slice(-200);
  };
  // what classmates left for me this week, newest first
  QI.nice = S => QI.myClasses(S).flatMap(c => {
    const from = S.on ? (S.on.got || []).filter(g => g.c === c.id).map(g => { const p = c.roster.find(r => r.id === g.u); return p && { ...g, who: p.n, critter: p.critter }; }) : (c.cheers || []).filter(g => g.to === S.me.name);
    return from.filter(g => g && SEND[g.kind] && D.CRITTERS[g.critter] && Date.now() - g.at < WEEK).map(g => ({ id: g.who + g.at, cid: c.id, who: g.who, critter: g.critter, kind: g.kind, at: g.at }));
  }).sort((a, b) => b.at - a.at);
  // classmates who left something in the last day come and stand on your beach
  QI.callers = S => QI.nice(S).filter((g, i, l) => Date.now() - g.at < 86400000 && l.findIndex(x => x.who === g.who) === i).slice(0, 3).map((g, k) => ({ id: g.critter, who: g.who, spot: [5, 8, 7][k], say: [SEND[g.kind].say, `It\u2019s me, ${g.who}!`] }));

  /* ---------- bushes ---------- */
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  // the bush is a shade darker than the ground it grows on, so it belongs on grass, snow, sand or candy
  const leafy = th => { const t = th.top && /^#[0-9a-f]{6}$/i.test(th.top) ? th.top : '#55B551', n = k => parseInt(t.slice(k, k + 2), 16), { s, ln, el } = window.QI_THINGS.K, c = [mix(t, '#14323A', 0.2), mix(t, '#14323A', 0.36), mix(t, '#101C28', 0.72), mix(t, '#FFFFFF', 0.26)], hot = n(1) > n(3) + 30, berry = ([x, y]) => `<path d="${el(x, y, 1.55)}" fill="${hot ? '#FFD65C' : '#E8503F'}" stroke="${hot ? '#8A5200' : '#8E1F1A'}" stroke-width=".9"/>`; return `<svg viewBox="-14 -14.4 28 16" aria-hidden="true"><ellipse cy=".4" rx="12.6" ry="1.8" fill="#12303A" opacity=".18"/>${s('M-9 0C-14 0 -14 -6.6 -9.8 -7.6C-9.6 -12 -3.4 -13.4 -0.8 -10.6C2.6 -14 9 -11.6 9 -7.4C14 -6.8 13.6 0 9 0Z', c, { low: -3.2, bow: 0.6, w: 1.4 })}${ln('M-7.8 -8.2Q-7 -10 -5 -10.2M3.4 -10.4Q5.6 -10.5 6.6 -8.8', c[3], 1.2)}${[[-7.4, -4.6], [-1.6, -7], [4.6, -4.4], [8.8, -5.6], [0.6, -2.6]].map(berry).join('')}</svg>`; };
  const PLACES = [[-0.7, 0.06], [0.68, 0.06], [-0.32, 0.4], [0.42, 0.42], [0.24, -0.36], [-0.36, -0.3], [0.64, -0.26], [-0.72, -0.24], [0, 0.08], [0.74, 0.4], [0.44, 0.72], [-0.62, 0.5], [-0.16, 0.3], [0.62, 0.24]];
  // where people stand on an island, in the order they arrive (app-island.js puts them there)
  const FEET = [[0.08, 0.72], [-0.46, 0.74], [0.6, 0.72], [-0.14, 1.12], [-0.92, 0.34], [0.98, 0.3]];
  // three places with room around them: not on a house, not on anybody, not under the name sign, and not next to each other
  const bushSpots = (items, seed, folk) => {
    const busy = items.map((it, j) => it.pos || A.SLOTS[j % A.SLOTS.length]).map(([u, v]) => [u, v, 0.42, 0]).concat(FEET.slice(0, folk).map(([u, v]) => [u, v, 0.24, 0.17]), [[-0.92, 0.44, 0.1, 0.05]]), out = [];
    const room = ([u, v]) => Math.min(...busy.map(([x, y, tall, wide]) => Math.hypot(u - x, (v - Math.max(y - tall, Math.min(y, v))) * 0.8) - wide), ...out.map(([x, y]) => Math.hypot(u - x, (v - y) * 0.8) * 0.44));
    for (let k = 0; k < 3; k++) out.push(PLACES.filter(p => !out.includes(p)).map((p, i) => [p, room(p) + (hash(seed + i) % 100) / 900]).sort((a, b) => b[1] - a[1])[0][0]);
    return out.sort((a, b) => a[1] - b[1]);
  };
  function Bushes({ scene, items, folk, theme, seed, got, onFind, onMiss }) {
    const spots = useMemo(() => bushSpots(items, seed, folk), [seed]), art = useMemo(() => leafy(theme), [theme]), crab = hash(seed + 'crab') % 3, [tried, setTried] = useState([]);
    return spots.map(([u, v], n) => {
      const [x, y] = scene.at(u, v), here = n === crab, gone = tried.includes(n);
      return html`<button key=${n} type="button" aria-disabled=${gone || got} onClick=${() => { if (gone || got) return; if (here) onFind(); else { setTried(t => t.concat(n)); onMiss(); } }} aria-label=${gone ? `Bush ${n + 1}, nothing here` : got && here ? 'The crab you found' : `Look behind bush ${n + 1}`} className=${cx('bush focus-ring', gone && 'is-empty', here && (got ? 'is-found' : 'is-peek'))} style=${{ left: x + '%', top: y + '%', zIndex: got && here ? 62 : 10 + Math.round(y) }}>
        ${here && html`<span className="bush-crab" aria-hidden="true"><${QI.Critter} bare=${1} still id="crab" className="w-full aspect-square" /></span>`}
        <span className="bush-leaf" dangerouslySetInnerHTML=${{ __html: art }}></span>
        ${(gone || (got && here)) && html`<span className=${cx('bush-say', gone && 'is-short')} aria-hidden="true">${gone ? 'Not here!' : 'You found me!'}</span>`}
      </button>`;
    });
  }
  const Face = ({ on, className = 'w-11 h-11' }) => html`<span className=${cx('rounded-full grid place-items-center border-[3px] shrink-0', on ? 'bg-sun border-ink' : 'bg-slate-100 border-slate-300', className)}><${QI.Critter} bare=${1} still id="crab" className=${cx('w-[82%] aspect-square', !on && 'crab-shade')} /></span>`;

  /* ---------- the line above the map: what to do now, and one button that does it ---------- */
  const Line = ({ pic, title, text, children }) => html`<div className="bg-white border-b-[3px] border-ink px-3.5 sm:px-5 py-2.5 min-h-[88px] sm:min-h-[80px] flex items-center gap-3 sm:gap-4">${pic}<div className="flex-1 min-w-0"><p className="text-xl sm:text-[23px] text-ink font-bold leading-tight">${title}</p>${text && html`<div className="text-slate-600 leading-tight mt-0.5">${text}</div>`}</div>${children && html`<div className="shrink-0">${children}</div>`}</div>`;
  function MapLine({ list, hop }) {
    const { S } = QI.useApp(), h = QI.hunt(S, list), alone = !list.some(s => !s.me), to = html`<${QI.Btn} kind="yellow" className="!px-3.5 sm:!px-5" onClick=${hop}>${alone ? 'To the plaza' : h.left && !h.lock ? 'Take me to one' : 'Visit someone'}</${QI.Btn}>`;
    if (h.lock) return html`<${Line} pic=${html`<${QI.Pic} n="lock" size=${44} />`} title="Visit an island" text=${`${h.lock.left} more right ${h.lock.left === 1 ? 'answer' : 'answers'} and the crabs come out.`}>${to}</${Line}>`;
    const faces = html`<span className="flex gap-1 max-sm:my-1" role="img" aria-label=${`${h.got.length} of ${h.need} found`}>${Array.from({ length: h.need }, (_, i) => html`<${Face} key=${i} on=${i < h.got.length} className="w-8 h-8 sm:w-11 sm:h-11" />`)}</span>`, text = h.left ? (alone ? 'It\u2019s in the plaza. Classmates will show up here too.' : 'Tap any island to look.') : alone ? 'It hides again tomorrow.' : 'They hide again tomorrow.';
    return html`<${Line} pic=${html`<span className="max-sm:hidden shrink-0">${faces}</span>`} title=${h.left ? (alone ? 'You\u2019re first here! Find the crab' : h.need === 1 ? 'Find the hiding crab' : `Find ${h.need} hiding crabs`) : h.need === 1 ? 'You found the crab!' : `You found all ${h.need} crabs!`} text=${html`<span className="sm:hidden">${faces}</span><span className="block">${text}</span>`}>${to}</${Line}>`;
  }
  /* ---------- under the map: something nice for whoever you're visiting ---------- */
  function SendRow({ st, cls, onSend }) {
    const { S } = QI.useApp(), done = sentTo(S, keyOf(cls, st));
    if (done) return html`<p className="flex items-center gap-2.5 text-xl text-ink leading-tight"><${QI.Pic} n="ok" size=${32} />${st.n} will see ${SEND[done].bye}.</p>`;
    return html`<div><p className="text-xl text-ink font-bold leading-tight" id="nice">Leave ${st.n} something nice</p><div className="grid grid-cols-3 gap-2 mt-2" role="group" aria-labelledby="nice">${Object.entries(SEND).map(([k, x]) => html`<button key=${k} type="button" onClick=${() => onSend(k)} className="nice-btn focus-ring"><${QI.Pic} n=${x.pic} size=${36} /><span>${x.n}</span></button>`)}</div></div>`;
  }

  /* a student's own island, drawn the same way on My Island and on the class map */
  QI.myScene = (me, extra) => A.islandScene({ tier: A.tierOf(QI.levelOf(me.xp)), theme: me.theme, style: me.island.style, items: me.island.items.map(it => ({ ...it, n: D.thing(it.id).n })), critters: [me.critter].concat(me.show.filter(x => x !== me.critter && me.owned[x] > 0)), name: me.island.name || me.name + '\u2019s island', seed: 7, ring: QI.ringOf(me), ...extra });

  function Cloud({ n = 1, className, style }) {
    return html`<div className=${cx('absolute pointer-events-none', className)} style=${style} aria-hidden="true"><svg viewBox="-84 -68 172 88" className="w-full h-auto" dangerouslySetInnerHTML=${{ __html: A.hand.cloud(n) }}></svg></div>`;
  }

  /* The zooming map. Tap an island: the camera flies to it, then the close-up fades in. */
  QI.IslandWorld = function IslandWorld({ list, cls, openRef, onOpen, from, onHome, homeRef }) {
    const { S, up, go, sfx, toast } = QI.useApp();
    const [sel, setSel] = useState(from === undefined ? null : from), [phase, setPhase] = useState(from === undefined ? 'map' : 'detail'), [handed, setHanded] = useState(from !== undefined);
    const [five, setFive] = useState(null), [said, setSaid] = useState('');
    const root = useRef(null), timers = useRef([]), next = useRef(null), back = useRef(null), spots = useRef({}), was = useRef(null);
    const arch = useMemo(() => A.archipelago(list, cls), [list.map(s => s.id + s.xp + s.items.length + s.critter + s.theme).join(), cls.id, cls.built.length, cls.current, cls.theme]);
    const teacher = !!S.auth && S.auth.role === 'teacher', student = !teacher && QI.inClass(S, cls.id), hunt = QI.hunt(S, list);
    const later = (fn, ms) => { timers.current.push(setTimeout(fn, QI.calm ? 0 : ms)); };
    useEffect(() => () => timers.current.forEach(clearTimeout), []);
    // My Island hands its island over here, already up close, and then we pull back to show the whole class
    useEffect(() => { if (from !== undefined) { const t = setTimeout(() => close(), 90); return () => clearTimeout(t); } }, []);
    // the line, the island and what's under it should all be on the screen at once
    const bring = () => { const r = root.current && root.current.getBoundingClientRect(); if (r && (r.top < 70 || r.top + Math.min(r.height + 40, innerHeight - 90) > innerHeight - (innerWidth < 768 ? 76 : 0))) scrollTo({ top: scrollY + r.top - 84, behavior: QI.calm ? 'auto' : 'smooth' }); };
    const open = i => {
      if (phase !== 'map') return; bring();
      if (onHome && i >= 0 && list[i].me) { sfx('whoosh'); setSel(i); setPhase('zoom'); later(() => onHome(), 700); return; }
      sfx('whoosh'); setSel(i); setFive(null); setPhase('zoom'); if (onOpen && i >= 0) onOpen(list[i]);
      const st = i < 0 ? null : list[i]; if (student && !(st && st.me)) up(s => saw(s, keyOf(cls, st)));
      later(() => { setPhase('detail'); setSaid(!st ? 'The plaza' : st.me && !teacher ? 'Your island' : st.n + '\u2019s island'); }, 620);
    };
    const close = () => {
      sfx('zoomout'); setPhase('out'); was.current = sel;
      later(() => setPhase('back'), 180);
      later(() => { setPhase('map'); setSel(null); setHanded(false); setSaid('Back at the map'); }, 820);
    };
    // straight from one island to another: out to the map, then in again
    const hop = i => { if (phase === 'map') open(i); else if (phase === 'detail') { bring(); next.current = i; close(); } };
    const hopNext = not => { const n = nextStop(S, list, cls, not); if (n) hop(n.i); };
    useEffect(() => {
      if (phase === 'map' && next.current !== null) { const i = next.current; next.current = null; open(i); return; }
      // somebody using a keyboard shouldn't lose their place
      if (phase === 'detail' && !handed && back.current) back.current.focus({ preventScroll: true });
      if (phase === 'map' && was.current !== null) { const b = spots.current[was.current]; was.current = null; if (b && (!document.activeElement || document.activeElement === document.body)) b.focus({ preventScroll: true }); }
    }, [phase]);
    if (homeRef) homeRef.current = () => { if (phase === 'map') open(list.findIndex(s => s.me)); else onHome(); };
    if (openRef) openRef.current = hop;
    useEffect(() => { if (phase !== 'detail') return; const k = e => { if (e.key === 'Escape' && !document.querySelector('[role=dialog]')) close(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [phase]);

    const plaza = sel === -1, st = plaza ? { id: 'plaza', n: cls.name, items: [], critter: 'owl', xp: 0 } : sel != null ? list[sel] : null, mine = !!st && st.me && !teacher, spot = plaza ? [50, 48.9] : sel != null ? arch.spots[sel] : [50, 50];
    const zoomed = phase === 'zoom' || phase === 'detail' || phase === 'out', there = zoomed && !handed && !!st, key = st && keyOf(cls, plaza ? null : st), day = QI.dayNum();
    const things = !st ? [] : plaza ? QI.plazaItems(cls) : mine ? S.me.island.items : st.items.map(id => ({ id }));
    const scene = useMemo(() => plaza ? A.islandScene({ tier: 8, big: true, theme: cls.theme, items: QI.plazaItems(cls), critters: [], seed: 101 }) : mine ? QI.myScene(S.me, { critters: [] }) : st ? A.islandScene({ theme: st.theme, tier: A.tierOf(QI.levelOf(st.xp)), items: st.items.map(id => ({ id })), critters: [], name: st.me ? 'Your island' : st.n + '\u2019s island', seed: (sel + 1) * 31 + 5 }) : null, [cls.total, cls.built.length, st && st.id, st && st.items.length, st && st.critter, st && st.theme, cls.theme, (cls.decos || []).length]);
    // who's standing there: at the plaza a few classmates, different ones each day. At a classmate's island, them and you
    const crew = useMemo(() => !st ? [] : plaza ? list.slice().sort((a, b) => hash(a.id + day) - hash(b.id + day)).slice(0, 6).map(s => ({ id: s.critter, who: s.me && !teacher ? 'you' : s.n, say: s.me && !teacher ? ['That\u2019s you!'] : [`Hi, I\u2019m ${s.n}!`] })) : mine ? QI.crewOf(S.me).slice(0, 6) : [{ id: st.critter, who: st.n, say: [`Hi, I\u2019m ${st.n}!`, 'Welcome to my island!'] }].concat(student ? [{ id: S.me.critter, who: 'you', say: ['That\u2019s you!'] }] : []), [st && st.id, st && st.critter, list.length]);
    const got = !!key && hunt.got.includes(key), hiding = student && !mine && !hunt.lock && (got || hunt.left > 0);
    const find = () => { const last = hunt.left === 1 && !(hunt.got.length && S.me.hunt.paid); sfx(last ? 'fanfare' : 'win'); up(s => found(s, key, list)); if (last) toast(`${hunt.need > 1 ? `All ${hunt.need} found` : 'Found it'}! You get 2 of every material too.`, 'good'); setSaid(`You found the crab! ${PAY} coins.`); };
    const send = kind => { sfx('cheer'); up(s => give(s, st, kind)); setFive({ kind, k: Date.now() }); setSaid(`Sent to ${st.n}`); setTimeout(() => setFive(null), 2600); if (back.current) back.current.focus({ preventScroll: true }); };
    const onward = student && !mine && (!plaza || list.some(s => !s.me));

    const line = !student ? null : !there ? html`<${MapLine} list=${list} hop=${() => hopNext()} />`
      : mine ? html`<${Line} pic=${html`<${QI.Critter} id=${S.me.critter} still className="w-12 h-12 shrink-0" />`} title="This is your island" text="Classmates can visit it."><${QI.Btn} kind="yellow" onClick=${() => go('island')}>Build on it</${QI.Btn}></${Line}>`
      : html`<${Line} pic=${hiding ? html`<${Face} on=${got} className="w-12 h-12" />` : html`<${QI.Critter} id=${st.critter} still className="w-12 h-12 shrink-0" />`} title=${got ? 'You found the crab!' : hiding ? 'A crab is hiding here' : plaza ? 'The plaza is for everyone' : `${st.n}\u2019s island`} text=${got ? `+${PAY} coins. ${hunt.left ? `${hunt.left} more to find.` : 'That was the last one today.'}` : hiding ? 'Tap a bush to look.' : plaza ? 'The whole class builds it.' : `Level ${QI.levelOf(st.xp)}, ${QI.sizeOf(st.xp).name.toLowerCase()}`}>${onward && html`<${QI.Btn} kind=${got || !hiding ? 'yellow' : 'white'} className="!px-3.5 sm:!px-5" label="Next island" onClick=${() => hopNext(sel)}>Next<span className="max-sm:hidden"> island</span><${QI.Icon} n="ChevronRight" size=${18} /></${QI.Btn}>`}</${Line}>`;
    const under = !there ? null : teacher ? (plaza ? html`<${QI.PlazaBar} />` : html`<div className="flex gap-2 flex-wrap">${[['xp', 'Level', QI.levelOf(st.xp)], ['ok', 'Right answers', Math.floor(st.xp / 10)], ['isle', 'Size', QI.sizeOf(st.xp).name], ['target', 'Accuracy', Math.round(st.acc * 100) + '%']].map(([ic, l, v]) => html`<span key=${l} className="h-11 px-3 rounded-xl bg-slate-100 flex items-center gap-2 text-slate-600"><${QI.Pic} n=${ic} size=${24} />${l} <b className="text-ink">${v}</b></span>`)}</div>`)
      : !student || mine ? null : plaza ? html`<${QI.PlazaBar} />` : canSend(S, st) ? html`<${SendRow} st=${st} cls=${cls} onSend=${send} />` : null;

    return html`<div ref=${root}>
      ${line}
      <div className="relative overflow-hidden select-none" style=${{ background: `linear-gradient(180deg, ${A.THEMES[cls.theme || 'tropical'].sea.join(', ')})` }}>
        ${list.length === 0 && html`<div className="absolute inset-x-0 bottom-4 z-10 grid place-items-center"><span className="px-4 py-2 rounded-xl bg-white font-display font-bold text-ink">Islands show up here as students join</span></div>`}
        <div className="relative will-change-transform aspect-[400/270] mx-auto" style=${{ maxWidth: 'max(340px, calc((100vh - 310px) * 1.4815))', transformOrigin: `${spot[0]}% ${spot[1]}%`, transform: zoomed ? `translate(${50 - spot[0]}%, ${50 - spot[1]}%) scale(2.7)` : 'none', transition: 'transform .7s cubic-bezier(.65,0,.25,1)' }}>
          <${QI.Svg} svg=${arch.svg} className="w-full aspect-[400/270]" label=${`Map of ${cls.name}: ${list.length} ${list.length === 1 ? 'island' : 'islands'} around a plaza`} />
          <button ref=${b => { spots.current[-1] = b; }} type="button" disabled=${phase !== 'map'} onClick=${() => open(-1)} className="group absolute left-1/2 top-[48.9%] aspect-[1/0.62] -translate-x-1/2 -translate-y-1/2 rounded-full focus-ring" style=${{ width: 38 / Math.min(1.75, arch.k) + '%' }} aria-label="Visit the plaza"><span className="absolute inset-0 rounded-full ring-4 ring-white/0 group-hover:ring-white/70 transition"></span><span className="absolute left-1/2 bottom-0 translate-y-1/3 -translate-x-1/2 px-3 py-1 rounded-lg bg-white border-2 border-ink text-ink text-sm sm:text-lg leading-none font-bold">Plaza</span></button>
          ${list.map((s, i) => html`<button key=${s.id} ref=${b => { spots.current[i] = b; }} type="button" disabled=${phase !== 'map'} onClick=${() => open(i)} className="group absolute aspect-[1/0.8] -translate-x-1/2 -translate-y-1/2 rounded-full focus-ring" style=${{ width: 13 / Math.sqrt(arch.k * arch.k * 0.72 + 0.28) + '%', minWidth: 30, left: arch.spots[i][0] + '%', top: arch.spots[i][1] + '%' }} aria-label=${s.me && !teacher ? 'Visit your island' : 'Visit ' + s.n + '\u2019s island'}>
            <span className="absolute inset-0 rounded-full ring-4 ring-white/0 group-hover:ring-white/70 group-hover:scale-110 transition"></span>
            ${s.me && !teacher && html`<span className="absolute left-1/2 -top-1 -translate-x-1/2 -translate-y-full px-2 py-0.5 rounded-full bg-sun border-2 border-ink text-ink text-[13px] leading-none font-bold bob whitespace-nowrap">You</span>`}
          </button>`)}
        </div>
        <${Cloud} className="w-[15%] top-[3%] left-[4%] sea-sway" />
        <${Cloud} n=${2} className="w-[12%] bottom-[4%] right-[2%] sea-sway" style=${{ animationDelay: '-3s' }} />
        ${(phase === 'detail' || phase === 'out') && st && html`<div className=${cx('absolute inset-0 grid', phase === 'out' ? 'opacity-0 transition-opacity duration-200' : 'fade-in')} style=${{ background: A.THEMES[(plaza ? cls.theme : st.theme) || 'tropical'].sea[1] }}>
          <div className="absolute z-[62] left-2 top-2 right-2 sm:left-3 sm:top-3 sm:right-3 flex items-start justify-between gap-2">
            <button ref=${back} type="button" onClick=${() => { if (phase === 'detail') close(); }} className="btn btn-white btn-sm shrink-0"><${QI.Icon} n="ChevronLeft" size=${16} />Back to map</button>
            <span className="min-h-[40px] px-3 rounded-xl bg-white border-[3px] border-ink flex items-center gap-2 text-lg leading-none text-ink min-w-0"><${QI.Critter} id=${st.critter} still className="w-7 h-7 shrink-0" /><span className="truncate">${plaza ? 'The Plaza' : mine ? 'You' : st.n}</span></span>
          </div>
          <div className=${cx('absolute inset-0', phase === 'detail' && 'reveal-pop')}>${scene && html`<${QI.LiveIsland} fill scene=${scene} crew=${crew} items=${things} part=${mine ? QI.partOfDay(S) : 'day'} weather=${mine ? QI.weatherOf(S) : 'clear'} dance=${!!five} className="w-full h-full" among=${html`
            ${hiding && phase === 'detail' && !handed && html`<${Bushes} key=${key} scene=${scene} items=${things} folk=${crew.length} theme=${A.themeOf(plaza ? cls.theme : st.theme)} seed=${key + day} got=${got} onFind=${find} onMiss=${() => { sfx('whoosh'); setSaid('Not there. Try another bush.'); }} />`}
            ${five && [0, 1, 2].map(k => { const [x, y] = scene.at([0.08, -0.3, 0.36][k], 0.4); return html`<span key=${five.k + k} className="nice-up" style=${{ left: x + '%', top: y + '%', animationDelay: k * 0.18 + 's' }} aria-hidden="true"><${QI.Pic} n=${SEND[five.kind].pic} size=${52} /></span>`; })}`} />`}</div>
        </div>`}
      </div>
      <p className="sr-only" role="status">${said}</p>
      ${under && html`<div className="bg-white border-t-[3px] border-ink px-3.5 sm:px-5 py-3.5">${under}</div>`}
    </div>`;
  };

  /* everyone in a row under the map, for when the islands are small or it's easier to look for a name */
  QI.FaceRow = function FaceRow({ list, onVisit }) {
    return html`<div className="border-t-2 border-slate-100 bg-white px-4 sm:px-5 pt-3 pb-3.5"><h2 className="text-lg font-bold text-ink leading-tight">Or pick someone</h2><ul className="flex gap-1 overflow-x-auto no-bar -mx-2 mt-1.5">${list.map((s, i) => html`<li key=${s.id} className="shrink-0"><button type="button" onClick=${() => onVisit(i)} aria-label=${s.me ? 'Go to your island' : `Go to ${s.n}\u2019s island`} className="w-[76px] rounded-xl px-1 py-1.5 text-center hover:bg-slate-100 focus-ring"><${QI.Critter} id=${s.critter} still className="w-14 h-14 mx-auto" /><span className="block text-ink leading-tight truncate mt-0.5">${s.me ? 'You' : s.n}</span></button></li>`)}</ul></div>`;
  };
})();
