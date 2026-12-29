/* Tropiquiz: the front page and the look-around pages behind it. The front page is one picture that fills the screen:
   the name, the two buttons, the Game ID sign and the island. What a class can grow, the world map, the games, the
   teacher tools and the characters each have a page of their own (#see-...), so nobody has to scroll past them to play. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx } = QI, H = A.hand, INK = '#2B2A3A', SKY = '#FFD65C', SEA = '#18808A', DEEP = '#0A434D', SAND = '#F3CF86', GRASS = '#5FAF4C';

  /* draws a shape the exact size of what's inside it, so the line never stretches */
  QI.Hand = function Hand({ draw, className, children, style }) {
    const ref = useRef(null), [z, setZ] = useState(null);
    useEffect(() => { const el = ref.current, m = () => setZ([el.offsetWidth, el.offsetHeight]); m(); if (!window.ResizeObserver) return; const o = new ResizeObserver(m); o.observe(el); return () => o.disconnect(); }, []);
    return html`<div ref=${ref} className=${cx('relative', className)} style=${style}>${z && html`<svg width=${z[0]} height=${z[1]} className="absolute inset-0 overflow-visible pointer-events-none" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: draw(z[0], z[1]) }}></svg>`}<div className="relative">${children}</div></div>`;
  };
  const boil = (pts, fill, o) => [1, 2, 3].map(n => { const R = H.rng(o.seed * 7 + n); return `<g class="bf${n}">${H.S(n === 1 ? pts : pts.map(([x, y]) => [x + (R() - 0.5) * 2.6, y + (R() - 0.5) * 2.4]), fill, { ...o, seed: o.seed + (n - 1) * 5 })}</g>`; }).join('');
  QI.HBtn = function HBtn({ c = '#18808A', big, children, onClick, type = 'button', label, className }) {
    const { sfx } = QI.useApp(), light = ['#FFFFFF', '#FFFBEF', SKY].includes(c);
    return html`<button type=${type} aria-label=${label} onClick=${e => { sfx('click'); onClick && onClick(e); }} className=${cx('hbtn shrink-0', className)}><${QI.Hand} draw=${(w, h) => boil([[13, 3], [w * 0.5, 1.5], [w - 13, 4], [w - 3, 14], [w - 2.5, h * 0.5], [w - 4, h - 14], [w - 14, h - 3], [w * 0.5, h - 1.5], [12, h - 4], [3, h - 13], [2.5, h * 0.5], [4, 13]], c, { seed: String(children).length + 3, w: 3.8, a: 1, line: INK })}><span className=${cx('letter flex items-center justify-center gap-2 whitespace-nowrap', big ? 'h-[58px] sm:h-16 px-3 sm:px-7 text-[25px] sm:text-[30px]' : 'h-12 px-4 sm:px-5 text-[21px] sm:text-[23px]', light ? 'text-ink' : 'text-white')}>${children}</span></${QI.Hand}></button>`;
  };
  /* the things in the top bar: blue cut-outs with an inked edge */
  QI.TopChip = function TopChip({ onClick, label, title, children, className, expanded }) {
    return html`<button type="button" onClick=${onClick} aria-label=${label} title=${title} aria-expanded=${expanded} className=${cx('hbtn', className)}><${QI.Hand} draw=${(w, h) => boil([[12, 3], [w * 0.5, 1.5], [w - 12, 4], [w - 3, 13], [w - 2.5, h * 0.5], [w - 4, h - 13], [w - 13, h - 3], [w * 0.5, h - 1.5], [11, h - 4], [3, h - 12], [2.5, h * 0.5], [4, 12]], SEA, { seed: Math.round(w) + 1, w: 3.4, a: 0.9, line: INK })}><span className="letter h-12 px-3 flex items-center gap-2 text-white text-[21px] leading-none tabular-nums whitespace-nowrap">${children}</span></${QI.Hand}></button>`;
  };
  const useWide = q => { const [w, setW] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return w; };
  /* lettering: each word sits a little differently, like it was painted one at a time */
  const Lettered = ({ text, seed = 3 }) => { const R = H.rng(seed); return text.split(' ').map((w, i) => html`<${React.Fragment} key=${i}><span className="inline-block" style=${{ transform: `rotate(${((R() - 0.5) * 2.6).toFixed(2)}deg) translateY(${((R() - 0.5) * 0.07).toFixed(3)}em)` }}>${w}</span> </${React.Fragment}>`); };
  const pal = id => ({ theme: id || 'tropical' });
  const who = (x, y, w, id) => `<g class="hop" style="transform-box:fill-box">${A.critterAt(x, y, w, id)}</g>`;

  /* a wooden sign on two posts, standing in its own patch of sand */
  /* the wooden sign on its own little beach. part: the time of day, so it gets dark when the island does. row: one low, wide board */
  const Sign = ({ children, part, row }) => { const mix = part && QI.skyMix(part), lit = s => mix ? `<g filter="url(#sign-light)">${s}</g>` : s;
    return html`<div className=${cx('relative w-full', !row && 'max-w-[470px]')}>${mix && html`<svg width="0" height="0" className="absolute" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<filter id="sign-light" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix values="${mix[0]} 0 0 0 0 0 ${mix[1]} 0 0 0 0 0 ${mix[2]} 0 0 0 0 0 1 0"/></filter>` }}></svg>`}${row ? html`<svg viewBox="0 0 660 70" className="absolute left-0 right-0 -bottom-[30px] w-full overflow-visible" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: lit(`<ellipse cx="112" cy="62" rx="34" ry="7" fill="#BDEDF1"/><ellipse cx="548" cy="62" rx="34" ry="7" fill="#BDEDF1"/>` + H.S([[100, 0], [124, 0], [124, 62], [101, 62]], '#A8713C', { hard: true }) + H.S([[536, 0], [560, 0], [559, 62], [537, 62]], '#A8713C', { hard: true, seed: 5 })) }}></svg>` : html`<svg viewBox="0 0 470 130" className="absolute left-0 right-0 -bottom-[78px] w-full overflow-visible" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: lit(H.at(235, 84, 1, H.isle(222, 34, { bare: true, seed: 9 })) + H.S([[78, -10], [98, -10], [100, 84], [80, 86]], '#A8713C', { hard: true }) + H.S([[366, -10], [386, -10], [384, 86], [364, 84]], '#A8713C', { hard: true, seed: 5 }) + H.at(420, 86, 0.8, H.S(H.ring(0, -6, 15, 10, 9, 0.1, 2), '#E98A7C')) + H.tuft(60, 88, 1.1)) }}></svg>`}
    <${QI.Hand} draw=${(w, h) => lit(H.plank(w, h, '#D29A5B', 4, { board: h / 2.02, grain: [[0.68, 0.09], [0.3, 0.92], [0.62, 0.94]] }))}><div className=${row ? 'px-7 pt-4 pb-5 grid grid-cols-[190px_1fr] gap-5 items-center text-left [&>p]:!mb-0 [&>p]:leading-tight' : 'px-6 sm:px-8 pt-5 pb-7'}>${children}</div></${QI.Hand}></div>`; };

  /* ---------- front page ---------- */
  function heroArt(wide) {
    const isl = (x, y) => H.at(x, y, 1, H.isle(338, 104, { seed: 4 })) + H.at(x - 225, y - 22, 1.75, H.palm(4)) + H.at(x + 168, y - 52, 1.28, H.hut()) + H.at(x - 20, y - 66, 1.05, H.tent())
      + [[-168, 26, 'turtle', 104], [-70, 8, 'fox', 124], [48, 18, 'panda', 126], [150, 34, 'chick', 98], [248, 12, 'penguin', 104], [-10, 76, 'bunny', 112]].map(([a, b, id, w]) => who(x + a, y + b, w, id)).join('');
    if (!wide) return `<svg viewBox="0 0 760 500" overflow="visible" aria-hidden="true">${H.at(660, 120, 1.05, H.boat('#FFD65C'))}${isl(392, 342)}${[[560, 150], [690, 250], [40, 420], [560, 480]].map(([a, b]) => H.wave(a, b, 1.2, '#7FCBD0')).join('')}</svg>`;
    // tablets and small laptops: the island beside the words, not under them
    if (wide === 'mid') return `<svg viewBox="0 0 1024 780" preserveAspectRatio="xMaxYMax slice" class="w-full h-full" aria-hidden="true">${H.at(884, 170, 0.78, H.sun())}${H.at(676, 214, 0.72, H.cloud(2))}${H.at(960, 330, 0.62, H.cloud(1))}<g transform="translate(-400 520)">${H.seaTop(1500, 340, SEA, 3, DEEP)}</g>${H.at(566, 548, 0.5, H.isle(90, 22, { seed: 7 }) + H.at(10, -8, 1.15, H.lighthouse()))}${H.at(794, 600, 0.68, isl(0, 0))}${H.at(610, 722, 0.72, H.boat('#FFD65C'))}${[[760, 742], [986, 700], [900, 540]].map(([a, b], i) => H.wave(a, b, 1 + (i % 3) * 0.2, '#7FCBD0')).join('')}</svg>`;
    return `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" class="w-full h-full" aria-hidden="true">${H.at(1130, 246, 0.9, H.sun())}${H.at(1340, 268, 1, H.cloud(1))}${H.at(735, 316, 0.72, H.cloud(2))}${H.at(1405, 420, 0.7, H.cloud(3))}
      <g transform="translate(0 530)">${H.seaTop(1440, 300, SEA, 3, DEEP)}</g>
      ${H.at(742, 566, 0.62, H.isle(90, 22, { seed: 7 }) + H.at(10, -8, 1.15, H.lighthouse()))}${H.at(672, 726, 0.95, H.boat('#FFD65C'))}
      ${H.at(1064, 648, 0.9, isl(0, 0))}${[[540, 690], [1392, 610], [1330, 770], [900, 776], [60, 600], [330, 690]].map(([a, b], i) => H.wave(a, b, 1 + (i % 3) * 0.2, '#7FCBD0')).join('')}</svg>`;
  }
  const LINES = { treasure: 'Swim up with the gold, or dive a little deeper?', trek: 'Safe trail or risky trail? Watch your supplies.', race: 'Go steady, or wait for the big wave.', tower: 'Post ninjas and guard the lanterns.', lava: 'Climb the rocks. The lava is right behind you.', boss: 'The whole class against one big boss.', hack: 'Read the clues. Crack the code. Open the safe.', case: 'Question witnesses. Name the thief.', stack: 'Drop each floor straight, or lose the edges.', town: 'Good neighbors make a big town.', lab: 'Water and cold make ice. What does lava and water make?', cup: 'Three quick races, and nobody gets knocked out.', peek: 'What’s hiding back there? Guess early for more points.', classic: 'Questions, points, go.' };

  /* ---------- a year in one class: drag it, or let it play ---------- */
  const MONTHS = ['September', 'October', 'November', 'December', 'January', 'February', 'March', 'April', 'May', 'June'], TOTAL = [0, 140, 380, 720, 1060, 1500, 1980, 2520, 3100, 3800], LV = [1, 2, 3, 4, 4, 5, 6, 6, 7, 8];
  const GOT = ['An empty beach and three friends.', 'Trees grow. The first hut goes up.', 'A pier, and a boat to go with it.', 'There\u2019s a hill now, and a treehouse.', 'New year, new campfire.', 'A bridge to a second island.', 'A waterfall! Nobody saw that coming.', 'A cottage for the whole crew.', 'A lookout across the bay.', 'A mountain, a rainbow and a class that did it together.'];
  const ADD = [['tent'], ['palm', 'hut'], ['flowers'], ['treehouse'], ['campfire'], ['statue'], ['pond'], ['cottage'], ['bench'], ['windmill']], POS = { tent: [0.05, -0.42], palm: [-0.62, -0.3], hut: [-0.86, 0.12], flowers: [0.34, 0.02], treehouse: [0.42, -0.52], campfire: [0.62, 0.52], statue: [-0.32, -0.16], pond: [-0.5, 0.5], cottage: [0.84, 0.06], bench: [-0.1, 0.2], windmill: [-0.36, -0.62] }, CREW = ['fox', 'bunny', 'panda', 'chick', 'turtle', 'penguin'];
  function Year() {
    const { sfx } = QI.useApp(), [m, setM] = useState(0), [auto, setAuto] = useState(false), box = React.useRef(null), touched = React.useRef(false);
    useEffect(() => { if (!window.IntersectionObserver) return; const o = new IntersectionObserver(es => { if (es[0].isIntersecting && !touched.current) { setAuto(true); o.disconnect(); } }, { threshold: 0.45 }); o.observe(box.current); return () => o.disconnect(); }, []);
    useEffect(() => { if (!auto) return; if (m >= 9) { setAuto(false); return; } const t = setTimeout(() => setM(x => x + 1), QI.calm ? 0 : 1250); return () => clearTimeout(t); }, [auto, m]);
    const scene = useMemo(() => A.islandScene({ tier: LV[m], seed: 7, items: ADD.slice(0, m + 1).flat().map(id => ({ id, pos: POS[id] })), critters: [], wide: true }), [m]);
    const set = v => { touched.current = true; setAuto(false); setM(v); };
    return html`<section ref=${box} className="relative" style=${{ background: SAND }}><div className="max-w-6xl mx-auto px-5 pt-14 pb-24 text-ink">
      <h2 className="letter text-[44px] sm:text-[72px] leading-[.95]"><${Lettered} text="Watch a class grow" seed=${14} /></h2>
      <p className="text-xl mt-3 max-w-2xl">Every right answer adds land, and wood, stone and shells to build with. Drag through the school year to see what one class can make.</p>
      <div className="inked-frame mt-7 relative"><div key=${LV[m]} className="fade-in"><${QI.LiveIsland} scene=${scene} crew=${CREW.slice(0, 2 + Math.ceil(m / 2.4))} part="day" weather="clear" className="aspect-[400/290] sm:aspect-[400/220]" inner="sm:!w-[80%] sm:mx-auto" /></div>
        <div className="absolute z-[62] right-3 top-3 sm:right-5 sm:top-5 inked bg-white px-4 py-2"><b className="letter block text-[28px] sm:text-[42px] leading-none">${MONTHS[m]}</b><span className="block text-base sm:text-lg tabular-nums">${QI.fmt ? TOTAL[m].toLocaleString() : TOTAL[m]} right answers</span></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-6 items-center"><${QI.HBtn} onClick=${() => { if (auto) { setAuto(false); return; } touched.current = true; if (m >= 9) setM(0); setAuto(true); }}>${auto ? 'Pause' : m >= 9 ? 'Watch again' : 'Play the year'}</${QI.HBtn}>
        <label className="block"><span className="sr-only">Month of the school year</span><input type="range" min="0" max="9" step="1" value=${m} onInput=${e => { set(+e.target.value); sfx('tick'); }} aria-valuetext=${`${MONTHS[m]}, ${TOTAL[m]} right answers`} className="year-range w-full" /><span className="flex justify-between text-base sm:text-lg mt-1" aria-hidden="true">${MONTHS.map((x, i) => html`<span key=${x} className=${cx('w-0 flex justify-center', i === m ? 'font-bold' : 'opacity-70')}>${x.slice(0, 3)}</span>`)}</span></label></div>
      <p className="letter text-[26px] sm:text-[34px] leading-tight mt-5 min-h-[2.4em] sm:min-h-0" role="status">${GOT[m]}</p>
    </div></section>`;
  }

  /* ---------- the world map, with three real questions to try ---------- */
  const TRY = [['7 \u00d7 8 = ?', ['56', '54', '63'], 0], ['Which planet is called the Red Planet?', ['Venus', 'Mars', 'Jupiter'], 1], ['Which word is a verb?', ['Quick', 'Table', 'Jump'], 2], ['1/2 + 1/4 = ?', ['3/4', '2/6', '1/8'], 0], ['What do plants need to make food?', ['Moonlight', 'Sand', 'Sunlight'], 2], ['Which ocean is the biggest?', ['Pacific', 'Atlantic', 'Arctic'], 0]];
  const SUN = '#FFD65C';
  function World() {
    const { sfx } = QI.useApp(), [v, setV] = useState({ open: 1, pct: 0, q: 0, no: null, land: null }), R = D.REGIONS, to = R[v.open], done = !to;
    const pick = i => { const q = TRY[v.q % TRY.length]; if (i !== q[2]) { sfx('bad'); setV({ ...v, no: i }); return; } const pct = v.pct + 50; if (pct >= 100) { sfx('fanfare'); setV({ open: v.open + 1, pct: 0, q: v.q + 1, no: null, land: R[v.open] }); } else { sfx('good'); setV({ ...v, pct, q: v.q + 1, no: null, land: null }); } }, q = TRY[v.q % TRY.length];
    return html`<section className="relative text-ink" style=${{ background: SUN }}><div className="max-w-6xl mx-auto px-5 pt-14 pb-24">
      <h2 className="letter text-[44px] sm:text-[72px] leading-[.95]"><${Lettered} text="One ship for the whole class" seed=${17} /></h2>
      <p className="text-xl mt-3 max-w-2xl">When a class plays, every question anyone tries puts wind in the sails. Reach a new region and it opens for everybody. There\u2019s no time limit, so nobody can hold the class back.</p>
      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] items-start"><${QI.WorldChart} open=${R.slice(0, v.open).map(r => r.id)} to=${to ? to.id : null} pct=${v.pct} still />
        <div className="inked !border-4 bg-white p-5" aria-live="polite">${v.land ? html`<p className="letter text-[34px] leading-none">Land! ${v.land.n}</p><p className="text-lg leading-snug mt-1.5">${v.land.d}</p><div className="flex gap-2 mt-3">${v.land.pets.map(id => html`<span key=${id} className="flex-1 rounded-xl border-[3px] border-ink p-1.5 text-center" style=${{ background: A.themeOf(v.land.id).top }}><${QI.Svg} svg=${A.itemSvg('p_' + id)} className="w-full h-16 qi-hop-in" label=${D.pet(id).n} /></span>`)}</div><p className="text-lg mt-2.5">These three live here. They move in when you build what they like.</p>` : html`<p className="letter text-[34px] leading-none">${done ? 'You sailed everywhere!' : `Sail to ${to.n}`}</p><p className="text-lg mt-1.5">${done ? 'A real class takes most of a year to do that.' : 'Get two right and you\u2019re there.'}</p>`}
          ${done ? html`<div className="mt-4"><${QI.HBtn} c="#FFFFFF" onClick=${() => setV({ open: 1, pct: 0, q: 0, no: null, land: null })}>Start over</${QI.HBtn}></div>` : html`<div className="mt-4 pt-4 border-t-[3px] border-ink/15"><p className="text-2xl font-bold leading-tight">${q[0]}</p><div className="grid gap-2 mt-3">${q[1].map((a, i) => html`<button key=${v.q + a} type="button" disabled=${v.no === i} onClick=${() => pick(i)} className=${cx('rounded-xl border-[3px] border-ink px-4 py-2.5 text-left text-xl font-bold focus-ring transition-transform enabled:hover:-translate-y-0.5', v.no === i ? 'bg-slate-200 text-slate-600 line-through' : i === 0 ? 'bg-[#0F6470] text-white' : i === 1 ? 'bg-sun' : 'bg-[#2674AE] text-white')}>${a}</button>`)}</div>${v.no !== null && html`<p className="text-lg mt-2">Not that one. Try another.</p>`}</div>`}</div></div>
      <ul className="mt-9 grid gap-x-8 gap-y-5 sm:grid-cols-3">${[['kt3', 'Buildings that grow', 'A tent turns into a hut, then a cottage, then a villa. Every kind of building does something for your island.'], ['p_fennec', `${D.PETS.length} animals`, 'Each comes with a true fact, and there\u2019s no luck involved. You always know how to find the next one.'], ['g_flower_math', 'A garden of mistakes', 'Miss a question and it\u2019s planted. Get it right on four different days and it flowers.']].map(([pic, t, d]) => html`<li key=${t} className="flex gap-4 items-center"><${QI.Svg} svg=${A.itemSvg(A.itemIds().includes(pic) ? pic : 'p_hermit')} className="w-24 h-24 shrink-0" /><span><b className="letter block text-[27px] leading-none">${t}</b><span className="block text-lg leading-snug mt-1">${d}</span></span></li>`)}</ul>
    </div></section>`;
  }

  /* ---------- the games ---------- */
  const COUNT = { 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen', 16: 'Sixteen' }, WIDE = [0, 7];
  function Games({ tryAs }) {
    return html`<section className="relative text-white seabg"><div className="max-w-6xl mx-auto px-5 pt-12 sm:pt-16 pb-24">
      <h2 className="letter text-[44px] sm:text-[72px] leading-[.95] text-white"><${Lettered} text=${`${COUNT[D.MODES.length] || D.MODES.length} games. Same questions.`} seed=${9} /></h2>
      <p className="text-xl mt-3">Write one question set and it works in all of them.</p>
      <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">${D.MODES.map((m, i) => html`<li key=${m.id} className=${cx('inked !border-4 overflow-hidden group', WIDE.includes(i) && 'lg:col-span-2', i === D.MODES.length - 1 && i % 2 === 0 && 'max-lg:col-span-2')} style=${{ background: m.color }}><div className=${cx('relative overflow-hidden border-b-4 border-ink')}><div className="transition-transform duration-300 group-hover:scale-105"><${QI.Svg} svg=${A.modeArt(m.id)} className=${cx('w-full mode-crop', WIDE.includes(i) ? 'aspect-[368/202] lg:aspect-[2.02/.93]' : 'aspect-[368/202] lg:aspect-[1/.93]')} /></div><h3 className="absolute left-2.5 sm:left-4 bottom-1.5 letter text-white ink-text text-[23px] sm:text-[33px] leading-none -rotate-2">${m.n}</h3></div><p className="px-3 sm:px-4 py-2.5 sm:py-3 text-base sm:text-lg leading-snug text-white">${LINES[m.id]}</p></li>`)}</ul>
      <div className="mt-9"><${QI.HBtn} big c="#FFD65C" onClick=${() => tryAs('student')}>Play one now</${QI.HBtn}></div></div>
      <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-[52px] sm:h-[70px]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<path d="M0 34C120 12 210 48 340 34S560 8 700 30 960 58 1090 34 1330 16 1440 36V72H0Z" fill="#FFFFFF"/><path d="M0 46C120 26 210 60 340 46S560 20 700 42 960 68 1090 46 1330 28 1440 48V72H0Z" fill="#E4F4F4"/>` }}></svg></section>`;
  }

  /* ---------- for teachers: three little screens, drawn from the real thing ---------- */
  function Teach({ tryAs }) {
    const Screen = ({ n, t, d, children }) => html`<li className="flex flex-col"><div className="inked !border-4 bg-white h-[248px] overflow-hidden relative">${children}</div><h3 className="letter text-[28px] sm:text-[32px] leading-none mt-4"><span className="inline-grid place-items-center w-9 h-9 rounded-full bg-sun border-[3px] border-ink text-xl mr-2 align-middle">${n}</span>${t}</h3><p className="text-lg leading-snug mt-2">${d}</p></li>`;
    const ans = [['56', '#0F6470', '#fff'], ['54', '#FFD65C', INK], ['63', '#F0805C', INK], ['48', '#2A86C2', '#fff']];
    return html`<section className="relative text-ink" style=${{ background: '#E4F4F4' }}><div className="max-w-6xl mx-auto px-5 pt-14 pb-20">
      <h2 className="letter text-[44px] sm:text-[72px] leading-[.95]"><${Lettered} text="For teachers, it\u2019s quick" seed=${21} /></h2>
      <ol className="mt-8 grid gap-9 md:grid-cols-3">
        <${Screen} n="1" t="Add your questions" d="Paste a list, use the math facts maker, or copy a set from Discover."><div className="p-4"><p className="text-slate-600 text-base">Multiplication Facts</p><p className="text-center text-[30px] font-bold leading-tight my-3">What is 7 \u00d7 8?</p><div className="grid grid-cols-2 gap-2">${ans.map(([a, c, t], i) => html`<span key=${a} className="rounded-xl border-[3px] border-ink px-3 py-2 text-2xl font-bold flex justify-between items-center" style=${{ background: c, color: t }}>${a}${i === 0 && html`<${QI.Icon} n="Check" size=${22} />`}</span>`)}</div></div></${Screen}>
        <${Screen} n="2" t="Pick a game" d="Play live with a Game ID on your board, give it as homework, or run it from one screen with no devices."><${QI.Svg} svg=${A.modeArt('case')} className="w-full h-full mode-crop" /><span className="absolute left-4 top-3 inked bg-white px-3 py-1 text-xl">Game ID <b className="tabular-nums">482 913</b></span><span className="absolute left-3 bottom-2 letter text-white ink-text text-[34px] -rotate-2">Detective Cove</span></${Screen}>
        <${Screen} n="3" t="See who\u2019s stuck" d="Read every answer. The most-missed questions are on top, with the mistake people made."><ul className="p-4 grid gap-2.5">${[['chick', 'Leo', 40, '#C43D3D'], ['fox', 'Noah', 60, '#E9AE36'], ['bunny', 'Maya', 80, '#2F8A4B'], ['pig', 'Jordan', 90, '#2F8A4B']].map(([b, nm, v, c]) => html`<li key=${nm} className="flex items-center gap-3 text-xl"><${QI.Critter} id=${b} className="w-11 h-11 shrink-0" /><span className="w-16">${nm}</span><span className="flex-1 h-4 rounded-full bg-slate-200 border-2 border-ink overflow-hidden"><span className="block h-full" style=${{ width: v + '%', background: c }}></span></span><b className="w-12 text-right tabular-nums">${v}%</b></li>`)}</ul></${Screen}></ol>
      <div className="flex flex-wrap items-center gap-4 mt-10"><${QI.HBtn} big onClick=${() => tryAs('teacher')}>Try it as a teacher</${QI.HBtn}><p className="text-lg">No account needed. It opens a sample class.</p></div>
    </div></section>`;
  }
  /* everybody lined up, tall ones at the back */
  function photo(per) {
    const back = ['ship', 'cabinet', 'cow', 'bear', 'bug', 'claw', 'ninjapanda', 'slime', 'wolf', 'panda', 'pad', 'deer', 'tiger', 'ninjawolf'], ids = back.concat(Object.keys(D.CRITTERS).filter(k => !back.includes(k))), rows = Math.ceil(ids.length / per), W = per * 98 + 60, gap = 92, top = 130, Ht = top + rows * gap + 50, R = H.rng(12); let s = `<path d="M-900 ${top - 20}Q${W * 0.3} ${top - 74} ${W * 0.6} ${top - 38}T${W + 900} ${top - 20}V${Ht + 400}H-900Z" fill="${GRASS}"/>` + H.stroke(`M-900 ${top - 20}Q${W * 0.3} ${top - 74} ${W * 0.6} ${top - 38}T${W + 900} ${top - 20}`, INK, 4);
    for (let r = 0; r < rows; r++) { const y = top + r * gap + 40; if (r < rows - 1) s += H.B(24, y - 8, W - 48, 20, '#C98B4E', { seed: r + 3 }); ids.slice(r * per, r * per + per).forEach((id, i) => { s += who(78 + i * 98 + (r % 2 ? 14 : -8) + (R() - 0.5) * 16, y + (R() - 0.5) * 10, 116 + R() * 12, id); }); }
    return `<svg viewBox="0 0 ${W} ${Ht}" class="w-full overflow-visible" aria-hidden="true">${s}</svg>`;
  }
  const Photo = ({ per }) => { const pic = useMemo(() => photo(per), [per]); return html`<div className="mt-6" dangerouslySetInnerHTML=${{ __html: pic }}></div>`; };
  const useTry = () => { const { up, go, sfx } = QI.useApp(); return r => { sfx('win'); try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) { } QI._seen && QI._seen(); up(s => { QI.sampleMe(s); s.auth = r === 'teacher' ? { role: 'teacher', user: 'Ms. Rivera' } : { role: 'student', user: 'Maya' }; if (r === 'student') s.me.name = s.me.name || 'Maya'; QI.homeClass(s); }); go(r === 'teacher' ? 'classes' : 'play'); }; };
  const RULES = [['help', 'Help'], ['about', 'About'], ['terms', 'Terms'], ['privacy', 'Privacy'], ['access', 'Accessibility']];

  QI.Landing = function Landing() {
    const [auth, setAuth] = useState(null), big = useWide('(min-width: 1240px)'), wide = useWide('(min-width: 860px)'), sm = useWide('(max-width: 640px)'), tryAs = useTry();
    const hero = useMemo(() => heroArt(wide && !big ? 'mid' : wide), [wide, big]);
    return html`<main className="home front relative overflow-x-clip text-ink flex flex-col" style=${{ background: SKY }}>
      ${wide && html`<div className="absolute inset-0 overflow-hidden" dangerouslySetInnerHTML=${{ __html: hero }}></div>`}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 pt-5 flex items-center justify-between gap-3"><${QI.Logo} small=${sm} />
        <div className="flex items-center gap-2 sm:gap-4">${wide && html`<a href="#see-islands" className="letter whitespace-nowrap text-[23px] h-12 px-3 flex items-center underline-offset-4 decoration-[3px] hover:underline hfocus">Look around</a>`}<button type="button" onClick=${() => setAuth('login')} className="letter whitespace-nowrap text-[23px] h-12 px-1.5 sm:px-3 underline-offset-4 decoration-[3px] hover:underline hfocus">Log in</button><${QI.HBtn} c="#FFFFFF" onClick=${() => setAuth('signup')}>Sign up</${QI.HBtn}></div></header>
      <div className="front-words relative z-10 w-full max-w-6xl mx-auto px-5 pointer-events-none"><div className="max-w-[560px] max-xl:max-w-[500px] pointer-events-auto">
        <h1 className="letter leading-[.92]"><${Lettered} text="Quiz games for" seed=${5} /><br /><${Lettered} text="the whole class" seed=${8} /></h1>
        <p className="front-line text-xl sm:text-2xl leading-snug max-w-[470px]">Pick some questions, share the Game ID, and everyone plays on their own device.</p>
        <div className="front-go flex flex-wrap gap-2 sm:gap-3"><${QI.HBtn} big onClick=${() => tryAs('teacher')}>I\u2019m a teacher</${QI.HBtn}><${QI.HBtn} big c="#FFFFFF" onClick=${() => tryAs('student')}>I\u2019m a student</${QI.HBtn}></div>
        <${Sign}><p className="letter text-[28px] mb-2">Got a Game ID?</p><${QI.JoinBox} hand /></${Sign}>
      </div></div>
      ${!wide && html`<div className="relative -mt-[86px] pt-[86px] flex-1"><svg viewBox="0 0 800 90" preserveAspectRatio="none" className="absolute inset-x-0 top-0 w-full h-[74px]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.seaTop(800, 100, SEA, 6, DEEP) }}></svg><div className="absolute inset-x-0 top-[72px] bottom-0" style=${{ background: SEA }}></div><div className="relative max-w-[760px] mx-auto" dangerouslySetInnerHTML=${{ __html: hero }}></div></div>`}
      <nav aria-label="More pages" className="relative z-10 mt-auto text-white" style=${wide ? null : { background: SEA }}><div className="max-w-6xl mx-auto px-5 py-3 flex flex-wrap items-center justify-center sm:justify-start gap-x-5 text-lg">${!wide && html`<a href="#see-islands" className="letter text-2xl w-full text-center py-2 underline underline-offset-4 decoration-2 hfocus">Look around</a>`}${RULES.map(([k, n]) => html`<a key=${k} href=${'#' + k} className="py-1.5 hover:underline hfocus">${n}</a>`)}</div></nav>
      <${QI.AuthModal} open=${!!auth} startMode=${auth || 'login'} onClose=${() => setAuth(null)} />
    </main>`;
  };

  /* ---------- look around: one page for each thing worth seeing ---------- */
  function Cast({ onMake }) {
    const sm = useWide('(max-width: 640px)');
    return html`<section className="relative overflow-hidden" style=${{ background: SKY }}><div className="relative max-w-6xl mx-auto px-5 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-5"><div><h2 className="letter text-[44px] sm:text-[72px] leading-[.95]"><${Lettered} text="Class photo" seed=${31} /></h2><p className="text-xl mt-2">All ${Object.keys(D.CRITTERS).length} characters. You start with three and find the rest.</p></div><${QI.HBtn} big onClick=${onMake}>Make your class</${QI.HBtn}></div>
      <${Photo} per=${sm ? 6 : 14} /></div></section>`;
  }
  QI.SEE = { 'see-islands': ['Islands', Year, SAND], 'see-map': ['World map', World, SUN], 'see-games': ['Games', Games, SEA], 'see-teachers': ['For teachers', Teach, '#E4F4F4'], 'see-characters': ['Characters', Cast, SKY] };
  QI.LookAround = function LookAround({ id, onBack, signedIn }) {
    const [auth, setAuth] = useState(null), sm = useWide('(max-width: 640px)'), tryAs = useTry(), [name, Body, bg] = QI.SEE[id], tabs = useRef(null);
    useEffect(() => { document.title = 'Tropiquiz: ' + name; window.scrollTo({ top: 0 }); const on = tabs.current && tabs.current.querySelector('[aria-current]'); if (on) tabs.current.scrollLeft = on.offsetLeft - (tabs.current.clientWidth - on.offsetWidth) / 2; }, [id]);
    return html`<main className="home min-h-screen overflow-x-clip text-ink flex flex-col" style=${{ background: bg }}>
      <div className="relative z-[2]" style=${{ background: SKY }}><header className="max-w-6xl mx-auto px-5 pt-5 flex items-center justify-between gap-3"><button type="button" onClick=${onBack} className="hfocus" aria-label="Tropiquiz home"><${QI.Logo} small=${sm} /></button>
        ${signedIn ? html`<${QI.HBtn} c="#FFFFFF" onClick=${onBack}>Back</${QI.HBtn}>` : html`<div className="flex items-center gap-2 sm:gap-4"><button type="button" onClick=${() => setAuth('login')} className="letter whitespace-nowrap text-[23px] h-12 px-1.5 sm:px-3 underline-offset-4 decoration-[3px] hover:underline hfocus">Log in</button><${QI.HBtn} c="#FFFFFF" onClick=${() => setAuth('signup')}>Sign up</${QI.HBtn}></div>`}</header>
        <nav ref=${tabs} aria-label="Look around" className="max-w-6xl mx-auto px-5 pt-4 pb-10 flex gap-2.5 overflow-x-auto no-bar relative">${Object.keys(QI.SEE).map(k => html`<a key=${k} href=${'#' + k} aria-current=${k === id ? 'page' : undefined} className=${cx('inked shrink-0 px-4 py-1.5 text-xl whitespace-nowrap focus-ring', k === id ? 'bg-[#18808A] text-white' : 'bg-white text-ink')}>${QI.SEE[k][0]}</a>`)}</nav></div>
      <div className="relative z-[3] flex-1 flex flex-col [&>section]:flex-1">${bg !== SKY && html`<svg viewBox="0 0 1440 50" preserveAspectRatio="none" className="absolute inset-x-0 -top-[24px] w-full h-[26px] z-[1]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<path d="M-10 30Q80 10 190 26T420 22T640 30T880 20T1120 30T1450 18V56H-10Z" fill="${bg === SUN ? SKY : bg}" stroke="${INK}" stroke-width="4" vector-effect="non-scaling-stroke"/>` }}></svg>`}<${Body} key=${id} tryAs=${tryAs} onMake=${() => signedIn ? onBack() : setAuth('signup')} /></div>
      <footer className="relative z-[2] text-white" style=${{ background: '#0F5F69' }}><nav aria-label="Rules" className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-lg">${RULES.concat([['contact', 'Contact'], ['news', 'What\u2019s new']]).map(([k, n]) => html`<a key=${k} href=${'#' + k} className="py-1 hover:underline hfocus">${n}</a>`)}<span className="sm:ml-auto">\u00a9 2026 Tropiquiz</span></nav></footer>
      <${QI.AuthModal} open=${!!auth} startMode=${auth || 'login'} onClose=${() => setAuth(null)} />
    </main>`;
  };

  QI.Sign = Sign;
})();
