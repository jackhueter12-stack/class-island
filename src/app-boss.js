/* Boss Battle: four bosses and the picture everybody watches, on student screens and on the teacher's. */
(function () {
  const { html, A, cx } = QI, { useState, useRef, useEffect } = React;
  // it: how sentences name them. sky and sea: where they turn up. shot: what they throw.
  const BOSSES = QI.BOSSES = [
    { id: 'storm', n: 'Storm Cloud', it: 'the storm', bye: 'You blew the storm away.', sky: '#46598A', low: '#6478A8', sea: '#2B6C96', shot: '<path d="M26 2 L8 34 H22 L14 62 L42 24 H27 L34 2Z" fill="#FFD65C" stroke="#8A5200" stroke-width="3.6" stroke-linejoin="round"/>' },
    { id: 'kraken', n: 'Big Squid', it: 'the squid', bye: 'The squid swam home.', sky: '#13606C', low: '#1D7F8C', sea: '#0F5570', shot: '<path d="M25 6 C38 22 44 32 44 42 C44 54 36 60 25 60 C14 60 6 54 6 42 C6 32 12 22 25 6Z" fill="#6C4A9E" stroke="#38215E" stroke-width="3.6"/><ellipse cx="17" cy="42" rx="4" ry="7" fill="#A884DB"/>' },
    { id: 'volcano', n: 'Mount Grumble', it: 'Mount Grumble', bye: 'Mount Grumble went back to sleep.', sky: '#6B3340', low: '#A34C45', sea: '#2F6F86', shot: '<path d="M14 12 L30 6 L44 20 L46 40 L32 56 L14 52 L4 34Z" fill="#96655A" stroke="#4E2C28" stroke-width="3.6" stroke-linejoin="round"/><path d="M16 26 L26 32 L24 42 M32 18 L36 28" fill="none" stroke="#FF8A3D" stroke-width="4.4" stroke-linecap="round"/>' },
    { id: 'yeti', n: 'Snow Giant', it: 'the Snow Giant', bye: 'The Snow Giant went home to cool off.', sky: '#4F86AE', low: '#8DBBD6', sea: '#3F7FA6', shot: '<circle cx="25" cy="34" r="20" fill="#EAF5FC" stroke="#3A6C92" stroke-width="3.6"/><path d="M12 40 A15 15 0 0 0 34 46" fill="none" stroke="#B9D8EA" stroke-width="4" stroke-linecap="round"/>' }
  ];
  let last = -1;
  // online, everyone works it out from the Game ID, so the whole class sees the same boss
  QI.bossFor = code => { if (code) return BOSSES[String(code).replace(/\D/g, '').split('').reduce((a, d) => a + +d, 0) % BOSSES.length]; let i; do i = Math.floor(Math.random() * BOSSES.length); while (i === last); last = i; return BOSSES[i]; };
  const cap = s => s[0].toUpperCase() + s.slice(1); QI.bossSays = b => cap(b.it);

  const STAR = '<svg viewBox="0 0 40 40"><path d="M20 2 L25.4 13.6 L38 15.2 L28.8 24 L31.2 36.6 L20 30.4 L8.8 36.6 L11.2 24 L2 15.2 L14.6 13.6Z" fill="#FFD65C" stroke="#8A5200" stroke-width="3" stroke-linejoin="round"/></svg>';
  const crack = d => `<path d="${d}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const scene = (b, shield) => `<svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice" overflow="visible" aria-hidden="true"><rect x="-1400" y="-800" width="3200" height="1400" fill="${b.sky}"/><path d="M-1400 128 Q-1100 100 -800 126 T-300 116 T0 128 Q50 104 104 124 T214 118 T318 126 T400 112 T760 128 T1200 114 T1800 128 V900 H-1400Z" fill="${b.low}"/>
    <path d="M-1400 206 q10 -7 20 0 ${'t20 0 '.repeat(158)} V1100 H-1400Z" fill="${b.sea}" stroke="#23314F" stroke-width="3"/>${A.land(200, 236, 172, 30, 101)}${A.itemAt(84, 226, 44, 'lighthouse')}${A.itemAt(318, 228, 38, 'windmill')}
    <path d="M14 262 A186 142 0 0 1 386 262" fill="#BDEFF7" fill-opacity="${(0.05 + shield / 100 * 0.13).toFixed(2)}"/><path d="M14 262 A186 142 0 0 1 386 262" fill="none" stroke="#0F5F69" stroke-width="${(3.4 + shield / 100 * 6).toFixed(1)}" opacity=".55"/><path d="M14 262 A186 142 0 0 1 386 262" fill="none" stroke="#8FF0E4" stroke-width="${(1.4 + shield / 100 * 4).toFixed(1)}"/>
    ${shield < 75 ? crack('M92 158 l16 12 l-6 11 l14 8') : ''}${shield < 50 ? crack('M300 154 l-13 14 l8 9 l-15 10 M196 122 l5 14 l-9 9 l6 10') : ''}${shield < 25 ? crack('M40 210 l18 -6 l3 12 l16 -5 M358 206 l-17 -8 l-4 12 M246 132 l-6 14 l9 8') : ''}</svg>`;

  QI.BossBar = ({ label, v, max, color }) => html`<div className="grid grid-cols-[116px_1fr_44px] items-center gap-2 sm:gap-3 text-lg leading-none"><span className="text-ink whitespace-nowrap">${label}</span><${QI.Bar} pct=${max ? v / max * 100 : 100} color=${color} label=${label} /><span className="text-right tabular-nums text-ink">${QI.fmt ? QI.fmt(v) : v}</span></div>`;

  /* crew: [{ id, critter, n, me, hit }]. hit: true, false or null for "hasn't answered yet" */
  QI.BossBoard = function BossBoard({ boss, hp, max, shield, crew, charged, out, wide, box }) {
    const [fx, setFx] = useState(null), was = useRef({ hp, shield }), b = boss;
    useEffect(() => { const o = was.current, d = { hit: Math.max(0, o.hp - hp), att: shield < o.shield, fix: shield > o.shield }; was.current = { hp, shield }; if (o.hp && (d.hit || d.att || d.fix)) setFx({ ...d, k: Date.now() }); }, [hp, shield]);
    const me = crew.find(p => p.me), rest = crew.filter(p => !p.me).slice(0, wide ? 14 : 7), two = rest.length > 8, low = max > 0 && hp / max < 0.34;
    // in front of the class: you. Everybody else stands to the left and right, one step up, one step down.
    const spot = i => { if (me) { const k = i >> 1, side = i % 2 ? 1 : -1; return { left: 50 + side * (14.5 + k * 8), top: k % 2 ? 80 : 85 }; } const row = two ? i % 2 : 0, n = two ? Math.ceil((rest.length - row) / 2) : rest.length, k = two ? i >> 1 : i, step = Math.min(13, 66 / Math.max(1, n)); return { left: 50 + (k - (n - 1) / 2) * step + (two ? (row ? 2.6 : -2.6) : 0), top: two ? (row ? 89 : 78) : 84 }; };
    const from = me ? { '--x': '50%', '--y': '84%' } : { '--x': '50%', '--y': '80%' };
    return html`<div className=${box ? 'absolute' : cx('relative rounded-2xl overflow-hidden border-[3px] border-ink', wide ? 'aspect-[400/220]' : 'aspect-[400/270]')} style=${box} role="img" aria-label=${`${b.n}: ${hp} of ${max || hp} left. The class shield is at ${shield}.`}>
      <${QI.Svg} svg=${scene(b, shield)} className="absolute inset-0" />
      <div key=${'b' + (fx && (fx.hit || fx.att) ? fx.k : 0)} className=${cx('absolute left-1/2 top-[6%] h-[54%] aspect-[178/160] -translate-x-1/2', out === 'won' ? 'boss-gone' : fx && fx.hit ? 'boss-hit' : fx && fx.att && 'boss-lunge')}><div className="float blink w-full h-full" style=${{ animationDuration: low ? '1.4s' : '3.2s' }}><${QI.Svg} svg=${A.foes.svg(b.id, true, '-39 -56 178 160')} className="w-full h-full" /></div></div>
      ${rest.map((p, i) => { const s = spot(i); return html`<div key=${p.id} className="absolute -translate-x-1/2 -translate-y-1/2" style=${{ left: s.left + '%', top: s.top + '%', width: wide ? '6.6%' : '9.4%', zIndex: s.top > 82 ? 1 : 0 }}><div key=${fx ? fx.k : 0} className=${cx(p.hit === true && fx && 'buddy-yes', p.hit === false && fx && 'buddy-no')}><${QI.Critter} bare=${1} id=${p.critter} className="w-full aspect-square" /></div></div>`; })}
      ${me && html`<div className="absolute left-1/2 top-[84%] w-[14.5%] -translate-x-1/2 -translate-y-1/2 z-[2]"><span className=${cx('absolute left-1/2 -translate-x-1/2 -top-[34%] px-2 rounded-lg border-2 border-ink text-ink text-base leading-tight whitespace-nowrap', charged ? 'bg-white' : 'bg-sun')}>${charged ? 'Charged!' : 'You'}</span>${charged && html`<span className="absolute -inset-[16%] rounded-full border-4 border-[#FFD65C] bg-[#FFD65C]/30 pulse-soft-in"></span>`}<div key=${fx ? fx.k : 0} className=${cx('relative', fx && me.hit === true && 'buddy-yes', fx && me.hit === false && 'buddy-no')}><${QI.Critter} bare=${1} id=${me.critter} className="w-full aspect-square" /></div></div>`}
      ${fx && fx.hit > 0 && html`<div key=${'s' + fx.k} aria-hidden="true">${[0, 1, 2].map(i => html`<span key=${i} className="absolute w-[7%] throw-up" style=${{ ...from, '--x': [50, 28, 72][i] + '%', animationDelay: i * 0.09 + 's' }}><${QI.Svg} svg=${STAR} className="w-full aspect-square" /></span>`)}<span className="absolute left-[68%] top-[10%] letter ink-text text-white text-4xl sm:text-5xl float-up z-[3]">-${fx.hit}</span></div>`}
      ${fx && fx.att && html`<span key=${'a' + fx.k} aria-hidden="true" className="absolute left-1/2 w-[9%] boss-shot z-[3]"><${QI.Svg} svg=${`<svg viewBox="0 0 50 64" overflow="visible">${b.shot}</svg>`} className="w-full aspect-[50/64]" /></span>`}
      ${fx && fx.fix && html`<span key=${'f' + fx.k} aria-hidden="true" className="absolute left-1/2 top-[46%] -translate-x-1/2 letter ink-text text-[#8FF0E4] text-4xl float-up">Shield up!</span>`}
    </div>`;
  };
})();
