/* Class Island: two games where the answer is only half of it.
   Detective Cove: a right answer lets you ask one witness one question. You decide who to ask, cross out who it can't
   be, and name the thief when you're sure. Guessing early costs you. Every case can be solved by thinking.
   Tower Up: a right answer puts a floor on the crane. You drop it. Whatever hangs over the edge is lost, so the tower
   gets narrower unless you line it up. */
(function () {
  const { useState, useEffect, useRef } = React;
  const { html, D, A, cx, shuffle, pick, rand } = QI, K = '#2B2A3A';

  /* ================= Detective Cove ================= */
  const TRAIT = {
    scarf: { who: 'The tailor', art: 'sheep', ask: 'What color was the scarf?', vals: { red: ['a red scarf', '#EF5B4C'], blue: ['a blue scarf', '#3E86D8'], yellow: ['a yellow scarf', '#FFD65C'] }, say: v => `The thief wore ${v}.`, not: v => `The thief did not wear ${v}.` },
    hat: { who: 'The hat seller', art: 'mouse', ask: 'Was there a hat?', vals: { straw: ['a straw hat'], none: ['no hat'] }, say: v => v === 'no hat' ? 'The thief had no hat on.' : 'The thief had a straw hat on.', not: v => v === 'no hat' ? 'The thief had a straw hat on.' : 'The thief had no hat on.' },
    place: { who: 'The boat captain', art: 'penguin', ask: 'Where were they?', vals: { pier: ['the pier'], market: ['the market'], hill: ['the hill'] }, say: v => `I saw the thief at ${v}.`, not: v => `The thief was never at ${v}.` },
    snack: { who: 'The baker', art: 'pig', ask: 'What did they eat?', vals: { fish: ['a fish'], mango: ['a mango'] }, say: v => `The thief dropped ${v}.`, not: v => `The thief can\u2019t stand ${v === 'a fish' ? 'fish' : 'mangoes'}.` }
  };
  const KEYS = Object.keys(TRAIT), LOOT = [['the harbor lantern', 'lamp'], ['the golden shell', 'chest'], ['the mayor\u2019s cake', 'cocoa'], ['the ship\u2019s bell', 'bell'], ['the treasure map', 'chest'], ['the festival flag', 'pennant']];
  function newCase(n) {
    const ids = shuffle(Object.keys(D.BLOOKS).filter(b => !b.startsWith('ninja') && D.BLOOKS[b].pack !== 'arcade' && !['sheep', 'mouse', 'penguin', 'pig', 'goldchick'].includes(b))).slice(0, 8), used = new Set(), sus = [];
    ids.forEach(id => { let t; do { t = {}; KEYS.forEach(k => { t[k] = pick(Object.keys(TRAIT[k].vals)); }); } while (used.has(Object.values(t).join())); used.add(Object.values(t).join()); sus.push({ id, t, out: false }); });
    return { n, sus, thief: pick(sus).id, clues: [], loot: LOOT[n % LOOT.length], wrong: 0, done: false };
  }
  QI.caseState = () => ({ ...newCase(rand(0, 5)), solved: 0, asked: 0, pts: 0, num: 1 });
  // each witness knows one thing. Now and then they only remember what the thief was NOT like.
  QI.caseAsk = (c, k) => { const T = TRAIT[k], th = c.sus.find(s => s.id === c.thief), v = th.t[k], opts = Object.keys(T.vals), first = !c.clues.some(x => x.k === k), vague = opts.length > 2 && first && Math.random() < 0.4, nv = vague ? pick(opts.filter(o => o !== v)) : v; const text = vague ? T.not(T.vals[nv][0]) : T.say(T.vals[v][0]); const clue = { k, v: nv, not: vague, text, who: T.who, art: T.art }; c.clues.push(clue); c.asked++; return clue; };
  const fits = (s, cl) => cl.not ? s.t[cl.k] !== cl.v : s.t[cl.k] === cl.v;
  QI.caseLeft = c => c.sus.filter(s => c.clues.every(cl => fits(s, cl)));
  QI.caseAccuse = (c, id) => {
    if (id === c.thief) { const p = Math.max(40, 140 - c.clues.length * 15 - c.wrong * 30); c.done = true; c.solved++; c.pts += p; return { ok: true, p }; }
    c.wrong++; const s = c.sus.find(x => x.id === id); s.out = true; const bad = c.clues.find(cl => !fits(s, cl)); return { ok: false, why: bad ? `The clue said: \u201c${bad.text}\u201d` : 'They have an alibi. You need another clue.' };
  };
  QI.caseNext = c => Object.assign(c, newCase(c.n + 1), { solved: c.solved, asked: c.asked, pts: c.pts, num: c.num + 1 });

  const HAT = `<path d="M12 12Q20 -6 50 -8Q80 -6 88 12Q100 16 112 23Q50 38 -12 23Q0 16 12 12Z" fill="#F3CF86" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M13 13Q50 24 87 13L88 20Q50 31 12 20Z" fill="#D9513F"/>`;
  const scarf = c => `<path d="M14 86Q50 104 86 86L90 98Q50 118 10 98Z" fill="${c}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M66 98L82 92L88 122L70 124Z" fill="${c}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
  const suspect = s => A.blook(s.id, false, 'plain').replace(/^<svg[^>]*>/, '<svg viewBox="-16 -26 132 156" aria-hidden="true">').replace('</svg>', scarf(TRAIT.scarf.vals[s.t.scarf][1]) + (s.t.hat === 'straw' ? `<g transform="translate(9 6) scale(.82)">${HAT}</g>` : '') + '</svg>');
  const PLACE = { pier: 'sail', market: 'stall', hill: 'tree' }, SNACK = { fish: `<svg viewBox="0 0 32 32"><path d="M3 16Q11 5 22 13L29 7V25L22 19Q11 27 3 16Z" fill="#4A9BD6" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="15" r="1.7" fill="${K}"/></svg>`, mango: `<svg viewBox="0 0 32 32"><path d="M8 9Q18 3 25 12Q30 22 20 27Q8 30 5 20Q4 13 8 9Z" fill="#F2A93B" stroke="${K}" stroke-width="2"/><path d="M13 7Q15 2 22 4Q19 8 13 7Z" fill="#55B551" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/></svg>` };
  const label = s => `${D.BLOOKS[s.id].n}: ${TRAIT.scarf.vals[s.t.scarf][0]}, ${TRAIT.hat.vals[s.t.hat][0]}, seen at ${TRAIT.place.vals[s.t.place][0]}, eating ${TRAIT.snack.vals[s.t.snack][0]}`;

  // each clue as a picture too, with a red line through it when the thief is NOT like that
  const CluePic = ({ cl }) => { const no = cl.not || (cl.k === 'hat' && cl.v === 'none'), art = cl.k === 'scarf' ? `<svg viewBox="4 78 92 50">${scarf(TRAIT.scarf.vals[cl.v][1])}</svg>` : cl.k === 'hat' ? `<svg viewBox="-6 -14 112 48">${HAT}</svg>` : cl.k === 'snack' ? SNACK[cl.v] : null;
    return html`<span className="relative w-11 h-9 shrink-0 grid place-items-center" aria-hidden="true">${art ? html`<${QI.Svg} svg=${art} className="w-9 h-9" />` : html`<${QI.Pic} n=${PLACE[cl.v]} size=${34} />`}${no && html`<svg viewBox="0 0 44 36" className="absolute inset-0 w-full h-full"><path d="M5 32L39 4" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M5 32L39 4" stroke="#D9513F" stroke-width="5" stroke-linecap="round"/></svg>`}</span>`; };
  QI.CaseBoard = function CaseBoard({ c, accuse, onAccuse, refresh }) {
    const { sfx } = QI.useApp();
    return html`<div className="card overflow-hidden"><div className="bg-[#2E3A66] text-white p-4 sm:p-5 border-b-[3px] border-ink"><div className="flex items-start justify-between gap-3"><div><p className="text-white/85">Case ${c.num}, ${c.solved} solved</p><h2 className="letter text-3xl leading-none mt-1">Who took ${c.loot[0]}?</h2></div><span className="text-right"><b className="letter text-3xl leading-none block tabular-nums">${c.pts}</b><span className="text-white/85">points</span></span></div>
        <ul className="mt-3 grid gap-1.5">${c.clues.length ? c.clues.map((cl, i) => html`<li key=${i} className="flex items-center gap-2 bg-white text-ink rounded-xl border-[3px] border-ink px-2 py-1 slide-in"><${QI.Blook} id=${cl.art} className="w-9 h-9 shrink-0" /><span className="text-lg leading-tight flex-1 text-left">${cl.text}</span><${CluePic} cl=${cl} /></li>`) : html`<li className="text-lg text-white/90">No clues yet. Get a question right to ask a witness.</li>`}</ul></div>
      <div className=${cx('p-3 sm:p-4 grid grid-cols-4 gap-2 sm:gap-3', accuse ? 'bg-[#FFE9E3]' : 'bg-white')}>${c.sus.map(s => html`<button key=${s.id} type="button" disabled=${c.done && s.id !== c.thief} aria-pressed=${s.out} onClick=${() => { if (accuse) { onAccuse(s.id); return; } if (c.done) return; s.out = !s.out; sfx('pop'); refresh(); }} aria-label=${(accuse ? 'Accuse ' : s.out ? 'Crossed out. ' : '') + label(s)} className=${cx('relative rounded-xl border-[3px] border-ink p-1.5 text-center focus-ring transition active:scale-95', c.done && s.id === c.thief ? 'bg-sun reveal-pop' : s.out ? 'bg-slate-200' : accuse ? 'bg-white hover:bg-[#FFD9CF] accuse-shake' : 'bg-foam hover:bg-[#D0ECEF]')}>
          <span className=${cx('block', s.out && 'opacity-35 grayscale')}><${QI.Svg} svg=${suspect(s)} className="w-full aspect-[132/150] max-h-[104px]" /><span className="flex justify-center gap-1 mt-0.5"><${QI.Pic} n=${PLACE[s.t.place]} size=${26} /><span className="inline-block w-[26px] h-[26px]" dangerouslySetInnerHTML=${{ __html: SNACK[s.t.snack] }}></span></span></span>
          ${s.out && html`<svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true"><path d="M14 14L86 86M86 14L14 86" stroke="#D9513F" stroke-width="7" stroke-linecap="round"/></svg>`}</button>`)}</div>
      <div className="px-4 pb-4 bg-white text-slate-600 flex flex-wrap gap-x-4 gap-y-1 items-center text-base"><span>Seen at:</span>${[['sail', 'pier'], ['stall', 'market'], ['tree', 'hill']].map(([n, l]) => html`<span key=${l} className="flex items-center gap-1"><${QI.Pic} n=${n} size=${22} />${l}</span>`)}<span className="ml-auto">${accuse ? 'Tap the thief.' : 'Tap a suspect to cross them out.'}</span></div></div>`;
  };
  QI.CaseAsk = function CaseAsk({ c, onAsk }) {
    const known = c.clues.filter(x => !x.not).map(x => x.k);
    return html`<${QI.Pick} title="Who will you ask?" sub="Pick someone. They will give you a clue about the thief."><div className="grid sm:grid-cols-2 gap-3">${KEYS.map(k => { const T = TRAIT[k], old = known.includes(k); return html`<button key=${k} type="button" data-say="1" disabled=${old} onClick=${() => onAsk(k)} className=${cx('inked p-2.5 flex items-center gap-3 text-left focus-ring', old ? 'bg-slate-100 opacity-60' : 'bg-foam hover:bg-sun lift')}><${QI.Blook} id=${T.art} className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" /><span><b className="block text-2xl leading-none text-ink">${T.who}</b><span className="block text-lg text-slate-600 leading-tight mt-1">${old ? 'Told you everything' : T.ask}</span></span></button>`; })}</div></${QI.Pick}>`;
  };
  QI.CaseThink = function CaseThink({ c, onName, onNext, accuse, onCancel, refresh }) {
    const { sfx } = QI.useApp();
    const n = c.sus.filter(s => !s.out).length;
    const off = c.sus.filter(s => !s.out && c.clues.some(cl => !fits(s, cl))), last = c.clues[c.clues.length - 1];
    const cross = () => { off.forEach(s => { s.out = true; }); sfx('pop'); refresh(); };
    return html`<${QI.Pick} title=${c.done ? 'Case closed!' : accuse ? 'Tap the thief' : 'Cross them out'} sub=${c.done ? `${D.BLOOKS[c.thief].n} had ${c.loot[0]} all along.` : accuse ? 'Be sure! A wrong guess costs you points.' : `${last ? last.text + ' ' : ''}Tap everyone who doesn\u2019t match.`} foot=${c.done || accuse ? null : `${n} ${n === 1 ? 'suspect' : 'suspects'} left.`}>
      <div className="flex flex-wrap justify-center gap-3">${c.done ? html`<${QI.Btn} kind="yellow" size="lg" onClick=${onNext}>Next case</${QI.Btn}>` : accuse ? html`<${QI.Btn} kind="white" size="lg" onClick=${onCancel}>Wait, go back</${QI.Btn}>` : html`${off.length > 0 && html`<${QI.Btn} kind="white" size="lg" onClick=${cross}>Do it for me</${QI.Btn}>`}<${QI.Btn} kind="yellow" size="lg" onClick=${onNext}>Next question</${QI.Btn}><${QI.Btn} kind="coral" size="lg" onClick=${onName}>Name the thief</${QI.Btn}>`}</div></${QI.Pick}>`;
  };

  /* ================= Tower Up ================= */
  const BW = 132, BH = 34, COL = [['#EF6A4C', '#B8452C'], ['#FFD65C', '#D99E1F'], ['#2C9FA9', '#0F5F69'], ['#F7F1E3', '#CDBF9C'], ['#4A9BD6', '#2A6CA6'], ['#F595AB', '#C9607A'], ['#8BCB5E', '#4E9340']];
  QI.stackState = () => ({ floors: [{ x: 150, w: BW, c: 2 }], live: null, fall: null, perfect: 0, pop: null, n: 0, sway: 0 });
  QI.stackLoad = s => { s.n++; s.live = { t0: performance.now(), side: s.n % 2 ? 1 : -1, w: s.floors[s.floors.length - 1].w, c: s.n % COL.length }; };
  const swing = (l, now, n) => 150 + l.side * Math.cos((now - l.t0) / 1000 * (1.5 + Math.min(1.5, n * 0.09)) * (QI.calm ? 0.6 : 1)) * 112;
  QI.stackDrop = (s, now = performance.now()) => {
    const l = s.live; if (!l) return null; const top = s.floors[s.floors.length - 1], x = swing(l, now, s.floors.length), d = x - top.x, lap = (l.w + top.w) / 2 - Math.abs(d); s.live = null;
    if (lap <= 8) { s.fall = { x, w: l.w, c: l.c, y: s.floors.length, d: Math.sign(d) || 1, k: now }; s.perfect = 0; return { miss: true }; }
    if (Math.abs(d) < 7) { s.perfect++; const w = Math.min(BW, top.w + (s.perfect >= 2 ? 14 : 6)); s.floors.push({ x: top.x, w, c: l.c }); s.pop = { k: now, t: s.perfect > 1 ? `Perfect x${s.perfect}!` : 'Perfect!' }; return { perfect: s.perfect }; }
    const left = Math.max(x - l.w / 2, top.x - top.w / 2), w = Math.min(l.w, top.w, lap); s.floors.push({ x: left + w / 2, w, c: l.c }); s.perfect = 0; const cw = l.w - w; if (cw > 3) s.fall = { x: d > 0 ? x + l.w / 2 - cw / 2 : x - l.w / 2 + cw / 2, w: cw, c: l.c, y: s.floors.length - 1, d: Math.sign(d), k: now }; return { cut: Math.round(cw) };
  };
  QI.stackGust = s => { s.sway = performance.now(); if (s.floors.length > 2) { const t = s.floors.pop(); s.fall = { x: t.x, w: t.w, c: t.c, y: s.floors.length, d: 1, k: performance.now() }; return true; } return false; };
  const floorArt = (w, c, i) => { const [a, b] = COL[c], n = Math.max(0, Math.floor((w - 10) / 24)), gap = n ? w / n : 0; let s = `<rect x="${-w / 2}" y="${-BH}" width="${w}" height="${BH}" rx="3" fill="${a}" stroke="${K}" stroke-width="3"/><rect x="${-w / 2 + 1.5}" y="${-7}" width="${Math.max(0, w - 3)}" height="5.5" fill="${b}"/>`; for (let k = 0; k < n; k++) s += `<rect x="${(-w / 2 + gap * (k + 0.5) - 6).toFixed(1)}" y="${-BH + 7}" width="12" height="13" rx="2" fill="${(k + i) % 3 ? '#DFF3F6' : '#FFF1B8'}" stroke="${K}" stroke-width="2"/>`; return s; };
  /* ================= Classic: everybody on a pillar, and points make it taller ================= */
  const PILLAR = ['#EF6A4C', '#2C9FA9', '#55B551', '#8F6BE0', '#F2A93B', '#3E86D8', '#F0567A', '#9C6A42'];
  const stageArt = `<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="190" fill="#BDE7F5"/><circle cx="352" cy="34" r="17" fill="#FFF1B8" stroke="${K}" stroke-width="3"/><g transform="translate(70 40) scale(.4)">${A.hand.cloud(1)}</g><g transform="translate(236 30) scale(.32)">${A.hand.cloud(2)}</g><path d="M0 164q10 -7 20 0 ${'t20 0 '.repeat(19)} V200 H0Z" fill="#2A86C2" stroke="${K}" stroke-width="3"/></svg>`;
  QI.PillarStage = function PillarStage({ players, val, wide }) {
    const order = players.slice().sort((a, b) => val(b) - val(a)), show = players.length <= 8 ? players : order.filter((p, i) => p.me || i < (players.some(q => q.me) ? 7 : 8)).slice(0, 8), top = Math.max(1, val(order[0])), n = show.length, col = Math.min(92 / n, wide ? 11 : 13), best = val(order[0]) > 0 ? order[0] : null;
    return html`<div className=${cx('relative rounded-2xl overflow-hidden border-[3px] border-ink', wide ? 'aspect-[400/125]' : 'aspect-[400/190] mb-4')} aria-hidden="true"><${QI.Svg} svg=${stageArt} className="absolute inset-0" />
      ${show.map((p, i) => html`<div key=${p.id} className="absolute inset-y-0 flex flex-col items-center justify-end transition-[left] duration-700" style=${{ left: 50 + (i - n / 2) * col + '%', width: col + '%' }}>
        ${p === best && html`<span className="-mb-1 pop-in"><${QI.Pic} n="crown" size=${wide ? 30 : 22} /></span>`}${p.me && p !== best && html`<span className="px-1.5 mb-0.5 rounded-md bg-sun border-2 border-ink text-ink text-sm leading-tight">You</span>`}
        <${QI.Blook} bare=${1} id=${p.blook} className=${cx('aspect-square relative shrink-0', wide ? 'w-[62%]' : p.me ? 'w-[88%] z-[1]' : 'w-[76%]')} />
        <span className="block w-[74%] border-[3px] border-b-0 border-ink rounded-t-lg transition-[height] duration-700 ease-out" style=${{ height: 13 + Math.max(0, val(p)) / top * (wide ? 36 : 42) + '%', background: p.me ? '#FFD65C' : PILLAR[i % 8], boxShadow: 'inset 0 9px 0 rgba(255,255,255,.35)' }}></span></div>`)}</div>`;
  };

  QI.StackBoard = function StackBoard({ s, onDrop }) {
    const ref = useRef(null), cam = useRef(0), raf = useRef(0), drop = useRef(onDrop); drop.current = onDrop;
    useEffect(() => {
      const svg = ref.current, q = n => svg.querySelector('[data-' + n + ']'), tower = q('tower'), crane = q('crane'), fall = q('fall'), pop = q('pop'), sky = q('sky'); let drawn = '';
      const frame = now => {
        const top = s.floors.length, want = Math.max(0, (top - 5) * BH); cam.current += (want - cam.current) * 0.12;
        const sway = s.sway && now - s.sway < 900 ? Math.sin((now - s.sway) / 60) * 5 * (1 - (now - s.sway) / 900) : 0;
        const key = s.floors.map(f => f.x + ',' + f.w).join(); if (key !== drawn) { drawn = key; tower.innerHTML = s.floors.map((f, i) => `<g transform="translate(${f.x.toFixed(1)} ${(-i * BH).toFixed(1)})">${floorArt(f.w, f.c, i)}${i === 0 ? `<rect x="-11" y="-24" width="22" height="24" rx="3" fill="#B5793F" stroke="${K}" stroke-width="2.6"/>` : ''}</g>`).join('') + (() => { const f = s.floors[top - 1]; return `<g transform="translate(${f.x.toFixed(1)} ${(-top * BH + 0).toFixed(1)})"><path d="M0 0V-15" stroke="${K}" stroke-width="3"/><path class="flag" d="M1 -15L17 -10L1 -5Z" fill="#EF6A4C" stroke="${K}" stroke-width="2" stroke-linejoin="round"/></g>`; })(); }
        tower.parentNode.setAttribute('transform', `translate(0 ${(330 + cam.current).toFixed(1)}) rotate(${sway.toFixed(2)} 150 0)`); sky.setAttribute('transform', `translate(0 ${(cam.current * 0.55).toFixed(1)})`);
        if (s.live) { const x = swing(s.live, now, top), y = 330 + cam.current - top * BH - 52; crane.style.display = ''; crane.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); const id = s.live.w + '|' + s.live.c; if (crane.dataset.id !== id) { crane.dataset.id = id; crane.innerHTML = `<rect data-aim="1" x="${-s.live.w / 2 + 1.5}" y="0" width="${s.live.w - 3}" height="52"/><path d="M0 ${-BH - 420}V${-BH - 16}" stroke="${K}" stroke-width="3"/><path d="M${-s.live.w / 2 + 8} ${-BH}L0 ${-BH - 18}L${s.live.w / 2 - 8} ${-BH}" fill="none" stroke="${K}" stroke-width="2.6"/><circle cx="0" cy="${-BH - 18}" r="5" fill="#FFD65C" stroke="${K}" stroke-width="2.6"/>` + floorArt(s.live.w, s.live.c, top); } const aim = crane.querySelector('[data-aim]'), near = Math.abs(x - s.floors[top - 1].x) < 12; if (aim.dataset.on !== String(near)) { aim.dataset.on = String(near); aim.setAttribute('fill', near ? '#2FA84F' : '#FFFFFF'); aim.setAttribute('opacity', near ? '.85' : '.38'); } if (now - s.live.t0 > 9000) drop.current(); } else { crane.style.display = 'none'; crane.dataset.id = ''; }
        const f = s.fall; if (f && now - f.k < 900) { const t = (now - f.k) / 1000; fall.style.display = ''; if (fall.dataset.k !== String(f.k)) { fall.dataset.k = String(f.k); fall.innerHTML = floorArt(f.w, f.c, 1); } fall.setAttribute('transform', `translate(${(f.x + f.d * 60 * t).toFixed(1)} ${(330 + cam.current - f.y * BH + 620 * t * t).toFixed(1)}) rotate(${(f.d * 150 * t).toFixed(1)})`); } else fall.style.display = 'none';
        const p = s.pop; if (p && now - p.k < 900) { const t = (now - p.k) / 900; pop.style.display = ''; pop.textContent = p.t; pop.setAttribute('transform', `translate(150 ${(330 + cam.current - top * BH - 26 - t * 26).toFixed(1)}) scale(${(1 + Math.sin(Math.min(1, t * 3) * Math.PI) * 0.3).toFixed(2)})`); pop.setAttribute('opacity', (1 - t * t).toFixed(2)); } else pop.style.display = 'none';
        raf.current = requestAnimationFrame(frame);
      };
      raf.current = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf.current);
    }, []);
    useEffect(() => { const k = e => { if ((e.key === ' ' || e.key === 'Enter') && s.live && !e.target.closest('input, textarea')) { e.preventDefault(); drop.current(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
    const cloud = (x, y, k, n) => `<g transform="translate(${x} ${y}) scale(${k})">${A.hand.cloud(n)}</g>`;
    return html`<div className="card overflow-hidden"><button type="button" onPointerDown=${e => { if (s.live) { e.preventDefault(); drop.current(); } }} className="block w-full focus-ring touch-manipulation" aria-label=${s.live ? 'Drop the floor' : `Your tower has ${s.floors.length} floors`}>
      <svg ref=${ref} viewBox="0 0 300 400" className="w-full block tower-sky" style=${{ background: '#F9B58E' }}><rect x="-400" width="1100" height="400" fill="#F9B58E"/><rect x="-400" y="-400" width="1100" height="550" fill="#F595AB"/><path d="M-400 148Q-300 132 -200 150T0 150Q70 132 150 150T300 146T500 150T700 146V206Q600 222 500 208T300 208T100 208T-100 208T-400 208Z" fill="#F9A78F"/>
        <g data-sky="1" dangerouslySetInnerHTML=${{ __html: `<circle cx="246" cy="60" r="28" fill="#FFF1B8" stroke="${K}" stroke-width="3"/>` + cloud(58, 58, 0.36, 1) + cloud(196, 126, 0.34, 2) + cloud(70, -10, 0.46, 2) + cloud(230, -130, 0.4, 1) + cloud(60, -260, 0.5, 1) + [[40, -330], [120, -390], [210, -350], [265, -420], [90, -470], [180, -520]].map(([x, y]) => `<path d="M${x} ${y - 5}l1.5 3.5l3.5 1.5l-3.5 1.5l-1.5 3.5l-1.5 -3.5l-3.5 -1.5l3.5 -1.5z" fill="#fff"/>`).join('') }}></g>
        <g><g data-tower="1"></g><g dangerouslySetInnerHTML=${{ __html: `<path d="M-400 6Q150 -20 700 6V120H-400Z" fill="#55B551" stroke="${K}" stroke-width="3"/><path d="M-400 30Q150 8 700 30V140H-400Z" fill="#F7DA94"/><path d="M-400 56Q-340 46 -280 56T-160 56T-40 56T90 56T210 56T330 56T450 56T570 56T700 56V360H-400Z" fill="#1C9BB5" stroke="${K}" stroke-width="3"/>` }}></g></g>
        <g data-fall="1" style=${{ display: 'none' }}></g><g data-crane="1" style=${{ display: 'none' }}></g><text data-pop="1" text-anchor="middle" fontSize="30" fontWeight="900" fontFamily="Londrina Solid, sans-serif" fill="#fff" stroke=${K} strokeWidth="6" paintOrder="stroke" style=${{ display: 'none' }}></text></svg></button>
      <div className="p-3 sm:p-4 border-t-[3px] border-ink flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-ink"><${QI.Pic} n="tower" size=${36} /><b className="letter text-4xl leading-none tabular-nums">${s.floors.length}</b><span className="text-lg text-slate-600">${s.floors.length === 1 ? 'floor' : 'floors'}</span></span><span className="text-lg text-slate-600 text-right leading-tight">${s.live ? 'Tap to drop' : 'Line them up!'}</span></div></div>`;
  };
})();
