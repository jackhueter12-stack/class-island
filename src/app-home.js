/* Class Island: the two home pages, drawn as scenes. The front page is one long picture: morning sky, a sea
   chart of the games, the beach, and a class photo. The student home is the same sky, with their classes as
   islands in the water. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx } = QI, H = A.hand, INK = '#2B2A3A', SKY = '#FFD65C', SEA = '#18808A', SAND = '#F3CF86', GRASS = '#5FAF4C';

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
  /* parts further down the page are drawn when you get near them, so the top shows up fast */
  const Later = ({ h, bg, children }) => { const [on, setOn] = useState(!window.IntersectionObserver), ref = React.useRef(null); useEffect(() => { if (on) return; const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setOn(true); o.disconnect(); } }, { rootMargin: '700px' }); o.observe(ref.current); return () => o.disconnect(); }, []); return on ? children : html`<div ref=${ref} style=${{ minHeight: h, background: bg }}></div>`; };
  const useWide = q => { const [w, setW] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q), f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return w; };
  /* lettering: each word sits a little differently, like it was painted one at a time */
  const Lettered = ({ text, seed = 3 }) => { const R = H.rng(seed); return text.split(' ').map((w, i) => html`<${React.Fragment} key=${i}><span className="inline-block" style=${{ transform: `rotate(${((R() - 0.5) * 2.6).toFixed(2)}deg) translateY(${((R() - 0.5) * 0.07).toFixed(3)}em)` }}>${w}</span> </${React.Fragment}>`); };
  const pal = id => ({ theme: id || 'tropical' });
  const who = (x, y, w, id) => `<g class="hop" style="transform-box:fill-box">${A.blookAt(x, y, w, id)}</g>`;

  /* a wooden sign on two posts, standing in its own patch of sand */
  const Sign = ({ children }) => html`<div className="relative max-w-[470px] w-full"><svg viewBox="0 0 470 130" className="absolute left-0 right-0 -bottom-[78px] w-full overflow-visible" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.at(235, 84, 1, H.isle(222, 34, { bare: true, seed: 9 })) + H.S([[78, -10], [98, -10], [100, 84], [80, 86]], '#A8713C', { hard: true }) + H.S([[366, -10], [386, -10], [384, 86], [364, 84]], '#A8713C', { hard: true, seed: 5 }) + H.at(420, 86, 0.8, H.S(H.ring(0, -6, 15, 10, 9, 0.1, 2), '#E98A7C')) + H.tuft(60, 88, 1.1) }}></svg>
    <${QI.Hand} draw=${(w, h) => H.plank(w, h, '#D29A5B', 4, { board: h / 2.02, grain: [[0.68, 0.09], [0.3, 0.92], [0.62, 0.94]] })}><div className="px-6 sm:px-8 pt-5 pb-7">${children}</div></${QI.Hand}></div>`;

  /* ---------- front page ---------- */
  function heroArt(wide) {
    const isl = (x, y) => H.at(x, y, 1, H.isle(338, 104, { seed: 4 })) + H.at(x - 225, y - 22, 1.75, H.palm(4)) + H.at(x + 168, y - 52, 1.28, H.hut()) + H.at(x - 20, y - 66, 1.05, H.tent())
      + [[-168, 26, 'turtle', 104], [-70, 8, 'fox', 124], [48, 18, 'panda', 126], [150, 34, 'chick', 98], [248, 12, 'penguin', 104], [-10, 76, 'bunny', 112]].map(([a, b, id, w]) => who(x + a, y + b, w, id)).join('');
    if (!wide) return `<svg viewBox="0 0 760 500" overflow="visible" aria-hidden="true">${H.at(660, 120, 1.05, H.boat('#FFD65C'))}${isl(392, 342)}${[[560, 150], [690, 250], [40, 420], [560, 480]].map(([a, b]) => H.wave(a, b, 1.2, '#7FCBD0')).join('')}</svg>`;
    // tablets and small laptops: the island beside the words, not under them
    if (wide === 'mid') return `<svg viewBox="0 0 1024 780" preserveAspectRatio="xMaxYMax slice" class="w-full h-full" aria-hidden="true">${H.at(884, 170, 0.78, H.sun())}${H.at(676, 214, 0.72, H.cloud(2))}${H.at(960, 330, 0.62, H.cloud(1))}<g transform="translate(-400 520)">${H.seaTop(1500, 340, SEA, 3, INK)}</g>${H.at(566, 548, 0.5, H.isle(90, 22, { seed: 7 }) + H.at(10, -8, 1.15, H.lighthouse()))}${H.at(794, 600, 0.68, isl(0, 0))}${H.at(610, 722, 0.72, H.boat('#FFD65C'))}${[[520, 690], [760, 742], [986, 700], [900, 540]].map(([a, b], i) => H.wave(a, b, 1 + (i % 3) * 0.2, '#7FCBD0')).join('')}</svg>`;
    return `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" class="w-full h-full" aria-hidden="true">${H.at(1120, 165, 0.95, H.sun())}${H.at(1330, 190, 1.05, H.cloud(1))}${H.at(735, 300, 0.75, H.cloud(2))}${H.at(1405, 420, 0.7, H.cloud(3))}
      <g transform="translate(0 530)">${H.seaTop(1440, 300, SEA, 3, INK)}</g>
      ${H.at(742, 566, 0.62, H.isle(90, 22, { seed: 7 }) + H.at(10, -8, 1.15, H.lighthouse()))}${H.at(672, 726, 0.95, H.boat('#FFD65C'))}
      ${H.at(1064, 648, 0.9, isl(0, 0))}${[[500, 730], [740, 760], [1392, 610], [1330, 770], [860, 782], [60, 600], [30, 750], [300, 770]].map(([a, b], i) => H.wave(a, b, 1 + (i % 3) * 0.2, '#7FCBD0')).join('')}</svg>`;
  }
  const LINES = { treasure: 'Swim up with the gold, or dive a little deeper?', trek: 'Safe trail or risky trail? Watch your supplies.', race: 'Go steady, or wait for the big wave.', tower: 'Post ninjas and guard the lanterns.', lava: 'Climb the rocks. The lava is right behind you.', boss: 'The whole class against one big boss.', hack: 'Read the clues. Crack the code. Open the safe.', case: 'Question witnesses. Name the thief.', stack: 'Drop each floor straight, or lose the edges.', classic: 'Questions, points, go.' };

  /* ---------- a year in one class: drag it, or let it play ---------- */
  const MONTHS = ['September', 'October', 'November', 'December', 'January', 'February', 'March', 'April', 'May', 'June'], TOTAL = [0, 140, 380, 720, 1060, 1500, 1980, 2520, 3100, 3800], LV = [1, 2, 3, 4, 4, 5, 6, 6, 7, 8];
  const GOT = ['An empty beach and three friends.', 'Trees grow. The first hut goes up.', 'A pier, and a boat to go with it.', 'There\u2019s a hill now, and a treehouse.', 'New year, new campfire.', 'A bridge to a second island.', 'A waterfall! Nobody saw that coming.', 'A cottage for the whole crew.', 'A lookout across the bay.', 'A mountain, a rainbow and a class that did it together.'];
  const ADD = [['tent'], ['palm', 'hut'], ['flowers'], ['treehouse'], ['campfire'], ['statue'], ['pond'], ['cottage'], ['bench'], ['windmill']], POS = { tent: [0.05, -0.42], palm: [-0.62, -0.3], hut: [-0.86, 0.12], flowers: [0.62, -0.12], treehouse: [0.42, -0.52], campfire: [0.62, 0.52], statue: [-0.32, -0.16], pond: [-0.5, 0.5], cottage: [0.84, 0.06], bench: [-0.1, 0.2], windmill: [-0.36, -0.62] }, CREW = ['fox', 'bunny', 'panda', 'chick', 'turtle', 'penguin'];
  function Year() {
    const { sfx } = QI.useApp(), [m, setM] = useState(0), [auto, setAuto] = useState(false), box = React.useRef(null), touched = React.useRef(false);
    useEffect(() => { if (!window.IntersectionObserver) return; const o = new IntersectionObserver(es => { if (es[0].isIntersecting && !touched.current) { setAuto(true); o.disconnect(); } }, { threshold: 0.45 }); o.observe(box.current); return () => o.disconnect(); }, []);
    useEffect(() => { if (!auto) return; if (m >= 9) { setAuto(false); return; } const t = setTimeout(() => setM(x => x + 1), QI.calm ? 0 : 1250); return () => clearTimeout(t); }, [auto, m]);
    const scene = useMemo(() => A.islandScene({ tier: LV[m], seed: 7, items: ADD.slice(0, m + 1).flat().map(id => ({ id, pos: POS[id] })), blooks: [], wide: true }), [m]);
    const set = v => { touched.current = true; setAuto(false); setM(v); };
    return html`<section ref=${box} className="relative" style=${{ background: SAND }}><svg viewBox="0 0 1440 50" preserveAspectRatio="none" className="absolute inset-x-0 -top-[36px] w-full h-[38px] z-[1]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<path d="M-10 30Q80 10 190 26T420 22T640 30T880 20T1120 30T1450 18V56H-10Z" fill="${SAND}" stroke="${INK}" stroke-width="4"/>` }}></svg><div className="max-w-6xl mx-auto px-5 pt-14 pb-24 text-ink">
      <h2 className="letter text-[44px] sm:text-[72px] leading-[.95]"><${Lettered} text="Watch a class grow" seed=${14} /></h2>
      <p className="text-xl mt-3 max-w-2xl">Every right answer adds land, and wood, stone and shells to build with. Drag through the school year to see what one class can make.</p>
      <div className="inked-frame mt-7 relative"><div key=${LV[m]} className="fade-in"><${QI.LiveIsland} scene=${scene} crew=${CREW.slice(0, 2 + Math.ceil(m / 2.4))} part="day" weather="clear" className="aspect-[400/290] sm:aspect-[400/220]" inner="sm:!w-[80%] sm:mx-auto" /></div>
        <div className="absolute z-[62] right-3 top-3 sm:right-5 sm:top-5 inked bg-white px-4 py-2"><b className="letter block text-[28px] sm:text-[42px] leading-none">${MONTHS[m]}</b><span className="block text-base sm:text-lg tabular-nums">${QI.fmt ? TOTAL[m].toLocaleString() : TOTAL[m]} right answers</span></div></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-6 items-center"><${QI.HBtn} onClick=${() => { if (auto) { setAuto(false); return; } touched.current = true; if (m >= 9) setM(0); setAuto(true); }}>${auto ? 'Pause' : m >= 9 ? 'Watch again' : 'Play the year'}</${QI.HBtn}>
        <label className="block"><span className="sr-only">Month of the school year</span><input type="range" min="0" max="9" step="1" value=${m} onInput=${e => { set(+e.target.value); sfx('tick'); }} aria-valuetext=${`${MONTHS[m]}, ${TOTAL[m]} right answers`} className="year-range w-full" /><span className="flex justify-between text-base sm:text-lg mt-1" aria-hidden="true">${MONTHS.map((x, i) => html`<span key=${x} className=${cx('w-0 flex justify-center', i === m ? 'font-bold' : 'opacity-70')}>${x.slice(0, 3)}</span>`)}</span></label></div>
      <p className="letter text-[26px] sm:text-[34px] leading-tight mt-5 min-h-[2.4em] sm:min-h-0" role="status">${GOT[m]}</p>
    </div></section>`;
  }

  /* ---------- the games ---------- */
  function Games({ tryAs }) {
    return html`<section className="relative text-white seabg"><svg viewBox="0 0 1440 50" preserveAspectRatio="none" className="absolute inset-x-0 -top-[36px] w-full h-[38px] z-[1]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<path d="M-10 30Q80 10 190 26T420 22T640 30T880 20T1120 30T1450 18V56H-10Z" fill="#18808A" stroke="${INK}" stroke-width="4"/>` }}></svg><div className="max-w-6xl mx-auto px-5 pt-12 sm:pt-16 pb-24">
      <h2 className="letter text-[44px] sm:text-[72px] leading-[.95] text-white"><${Lettered} text="Ten games. Same questions." seed=${9} /></h2>
      <p className="text-xl mt-3">Write one question set and it works in all of them.</p>
      <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">${D.MODES.map((m, i) => html`<li key=${m.id} className=${cx('inked !border-4 overflow-hidden group', (i === 0 || i === 7) && 'lg:col-span-2')} style=${{ background: m.color }}><div className=${cx('relative overflow-hidden border-b-4 border-ink')}><div className="transition-transform duration-300 group-hover:scale-105"><${QI.Svg} svg=${A.modeArt(m.id)} className=${cx('w-full mode-crop', i === 0 || i === 7 ? 'aspect-[368/202] lg:aspect-[2.02/.93]' : 'aspect-[368/202] lg:aspect-[1/.93]')} /></div><h3 className="absolute left-2.5 sm:left-4 bottom-1.5 letter text-white ink-text text-[23px] sm:text-[33px] leading-none -rotate-2">${m.n}</h3></div><p className="px-3 sm:px-4 py-2.5 sm:py-3 text-base sm:text-lg leading-snug text-white">${LINES[m.id]}</p></li>`)}</ul>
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
        <${Screen} n="3" t="See who\u2019s stuck" d="Read every answer. The most-missed questions are on top, with the mistake people made."><ul className="p-4 grid gap-2.5">${[['chick', 'Leo', 40, '#C43D3D'], ['fox', 'Noah', 60, '#E9AE36'], ['bunny', 'Maya', 80, '#2F8A4B'], ['pig', 'Jordan', 90, '#2F8A4B']].map(([b, nm, v, c]) => html`<li key=${nm} className="flex items-center gap-3 text-xl"><${QI.Blook} id=${b} className="w-11 h-11 shrink-0" /><span className="w-16">${nm}</span><span className="flex-1 h-4 rounded-full bg-slate-200 border-2 border-ink overflow-hidden"><span className="block h-full" style=${{ width: v + '%', background: c }}></span></span><b className="w-12 text-right tabular-nums">${v}%</b></li>`)}</ul></${Screen}></ol>
      <div className="flex flex-wrap items-center gap-4 mt-10"><${QI.HBtn} big onClick=${() => tryAs('teacher')}>Try it as a teacher</${QI.HBtn}><p className="text-lg">No account needed. It opens a sample class.</p></div>
    </div></section>`;
  }
  /* everybody lined up, tall ones at the back */
  function photo(per) {
    const back = ['ship', 'cabinet', 'cow', 'bear', 'bug', 'claw', 'ninjapanda', 'slime', 'wolf', 'panda', 'pad', 'deer', 'tiger', 'ninjawolf'], ids = back.concat(Object.keys(D.BLOOKS).filter(k => !back.includes(k))), rows = Math.ceil(ids.length / per), W = per * 98 + 60, gap = 92, top = 130, Ht = top + rows * gap + 50, R = H.rng(12); let s = `<path d="M-900 ${top - 20}Q${W * 0.3} ${top - 74} ${W * 0.6} ${top - 38}T${W + 900} ${top - 20}V${Ht + 400}H-900Z" fill="${GRASS}"/>` + H.stroke(`M-900 ${top - 20}Q${W * 0.3} ${top - 74} ${W * 0.6} ${top - 38}T${W + 900} ${top - 20}`, INK, 4);
    for (let r = 0; r < rows; r++) { const y = top + r * gap + 40; if (r < rows - 1) s += H.B(24, y - 8, W - 48, 20, '#C98B4E', { seed: r + 3 }); ids.slice(r * per, r * per + per).forEach((id, i) => { s += who(78 + i * 98 + (r % 2 ? 14 : -8) + (R() - 0.5) * 16, y + (R() - 0.5) * 10, 116 + R() * 12, id); }); }
    return `<svg viewBox="0 0 ${W} ${Ht}" class="w-full overflow-visible" aria-hidden="true">${s}</svg>`;
  }
  const Photo = ({ per }) => { const pic = useMemo(() => photo(per), [per]); return html`<div className="mt-6" dangerouslySetInnerHTML=${{ __html: pic }}></div>`; };
  QI.Landing = function Landing() {
    const { up, go, sfx } = QI.useApp();
    const [auth, setAuth] = useState(null), big = useWide('(min-width: 1240px)'), wide = useWide('(min-width: 860px)'), sm = useWide('(max-width: 640px)');
    const tryAs = r => { sfx('win'); up(s => { s.auth = r === 'teacher' ? { role: 'teacher', user: 'Ms. Rivera' } : { role: 'student', user: 'Maya' }; if (r === 'student') s.me.name = s.me.name || 'Maya'; QI.homeClass(s); }); go(r === 'teacher' ? 'classes' : 'play'); };
    const hero = useMemo(() => heroArt(wide && !big ? 'mid' : wide), [wide, big]);
    return html`<main className="home min-h-full overflow-x-clip text-ink" style=${{ background: SKY }}>
      <div className="relative" style=${wide ? { minHeight: big ? 880 : 780 } : null}>
        ${wide && html`<div className="absolute inset-0 overflow-hidden" dangerouslySetInnerHTML=${{ __html: hero }}></div>`}
        <header className="relative z-10 max-w-6xl mx-auto px-5 pt-5 flex items-center justify-between gap-3"><${QI.Logo} small=${sm} />
          <div className="flex items-center gap-2 sm:gap-4"><button type="button" onClick=${() => setAuth('login')} className="letter whitespace-nowrap text-[23px] h-12 px-1.5 sm:px-3 underline-offset-4 decoration-[3px] hover:underline hfocus">Log in</button><${QI.HBtn} c="#FFFFFF" onClick=${() => setAuth('signup')}>Sign up</${QI.HBtn}></div></header>
        <div className="relative z-10 max-w-6xl mx-auto px-5 pt-9 pb-[104px] pointer-events-none"><div className="max-w-[560px] max-xl:max-w-[500px] pointer-events-auto">
          <h1 className="letter text-[52px] sm:text-[80px] md:max-xl:text-[72px] leading-[.92]"><${Lettered} text="Quiz games for" seed=${5} /><br /><${Lettered} text="the whole class" seed=${8} /></h1>
          <p className="text-xl sm:text-2xl leading-snug mt-4 mb-5 max-w-[470px]">Pick some questions, share the Game ID, and everyone plays on their own device.</p>
          <div className="flex flex-wrap gap-2 sm:gap-3 mb-7"><${QI.HBtn} big onClick=${() => tryAs('teacher')}>I\u2019m a teacher</${QI.HBtn}><${QI.HBtn} big c="#FFFFFF" onClick=${() => tryAs('student')}>I\u2019m a student</${QI.HBtn}></div>
          <${Sign}><p className="letter text-[28px] mb-2">Got a Game ID?</p><${QI.JoinBox} hand /></${Sign}>
        </div></div>
        ${!wide && html`<div className="relative -mt-[86px] pt-[86px]"><svg viewBox="0 0 800 90" preserveAspectRatio="none" className="absolute inset-x-0 top-0 w-full h-[74px]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.seaTop(800, 100, SEA, 6, INK) }}></svg><div className="absolute inset-x-0 top-[72px] bottom-0" style=${{ background: SEA }}></div><div className="relative max-w-[760px] mx-auto" dangerouslySetInnerHTML=${{ __html: hero }}></div></div>`}
      </div>
      <${Later} h=${1100} bg=${SAND}><${Year} /></${Later}>
      <${Later} h=${1250} bg=${SEA}><${Games} tryAs=${tryAs} /></${Later}>
      <${Later} h=${900} bg="#E4F4F4"><${Teach} tryAs=${tryAs} /></${Later}>
      <section className="relative overflow-hidden" style=${{ background: SKY }}><svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 -top-px w-full h-[40px] sm:h-[60px]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<path d="M0 -4V30C160 52 260 18 420 28S700 58 860 40 1130 14 1260 30 1400 44 1440 34V-4Z" fill="#E4F4F4"/><path d="M-10 30C160 53 260 17 420 28S700 58 860 40 1130 14 1260 30 1400 44 1450 34" fill="none" stroke="${INK}" stroke-width="4"/>` }}></svg><div className="relative max-w-6xl mx-auto px-5 pt-[76px] sm:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-5"><div><h2 className="letter text-[44px] sm:text-[72px] leading-[.95]"><${Lettered} text="Class photo" seed=${31} /></h2><p className="text-xl mt-2">All ${Object.keys(D.BLOOKS).length} characters. You start with three and find the rest.</p></div><${QI.HBtn} big onClick=${() => setAuth('signup')}>Make your class</${QI.HBtn}></div>
        <${Later} h=${sm ? 480 : 430}><${Photo} per=${sm ? 6 : 14} /></${Later}></div>
        <footer className="relative text-white" style=${{ background: '#0F5F69' }}><svg viewBox="0 0 1440 50" preserveAspectRatio="none" className="absolute inset-x-0 -top-[38px] w-full h-[40px]" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<path d="M-10 24Q50 6 110 22T230 22Q300 8 370 24T500 20Q580 4 650 22T790 24Q860 8 930 20T1070 24Q1140 6 1210 22T1330 20Q1390 10 1450 22V56H-10Z" fill="#0F5F69" stroke="${INK}" stroke-width="4"/>` }}></svg>
          <div className="max-w-6xl mx-auto px-5 pt-8 pb-10 grid gap-8 grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]"><div className="col-span-2 md:col-span-1"><${QI.Logo} light /><p className="text-lg mt-3 max-w-sm">Quiz games where the whole class builds something together.</p></div>
            <nav aria-label="Play"><h3 className="letter text-2xl text-sun mb-1">Play</h3><button type="button" className="block text-lg py-1 hover:underline hfocus" onClick=${() => { window.scrollTo({ top: 0, behavior: QI.calm ? 'auto' : 'smooth' }); setTimeout(() => { const g = document.getElementById('gid'); g && g.focus({ preventScroll: true }); }, 500); }}>Type a Game ID</button><button type="button" className="block text-lg py-1 hover:underline hfocus" onClick=${() => tryAs('student')}>Try it as a student</button></nav>
            <nav aria-label="Teach"><h3 className="letter text-2xl text-sun mb-1">Teach</h3><button type="button" className="block text-lg py-1 hover:underline hfocus" onClick=${() => tryAs('teacher')}>Try it as a teacher</button><button type="button" className="block text-lg py-1 hover:underline hfocus" onClick=${() => setAuth('signup')}>Make an account</button><button type="button" className="block text-lg py-1 hover:underline hfocus" onClick=${() => setAuth('login')}>Log in</button></nav>
            <nav aria-label="About"><h3 className="letter text-2xl text-sun mb-1">About</h3>${[["about", "About us"], ["help", "Help"], ["contact", "Contact"], ["news", "What\u2019s new"]].map(([k, n]) => html`<a key=${k} href=${"#" + k} className="block text-lg py-1 hover:underline hfocus">${n}</a>`)}</nav></div>
          <p className="max-w-6xl mx-auto px-5 pb-8 text-base">This is an early version. The classes and students in the samples are made up, and your work stays in this browser.</p>
          <div className="border-t-2 border-white/25"><nav aria-label="Rules" className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-lg"><a href="#terms" className="py-1 hover:underline hfocus">Terms of Service</a><a href="#privacy" className="py-1 hover:underline hfocus">Privacy</a><a href="#access" className="py-1 hover:underline hfocus">Accessibility</a><span className="sm:ml-auto">\u00a9 2026 Class Island</span></nav></div></footer>
      </section>
      <${QI.AuthModal} open=${!!auth} startMode=${auth || 'login'} onClose=${() => setAuth(null)} />
    </main>`;
  };

  QI.Sign = Sign;
})();
