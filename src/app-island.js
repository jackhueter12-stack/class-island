/* Tropiquiz: the living island. The land and buildings are one drawing (art.js); this file puts everything that
   moves on top of it: the time of day, the weather, animals out for a walk, gulls, a building site, and the moment an
   island grows. All of it stops in Calm mode, when the device asks for less motion, and when the tab is hidden. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, A, D, cx } = QI;
  const still = () => QI.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sky ---------- */
  // the same light on things that stand outside the picture, like the Quick Play sign
  QI.skyMix = part => { const t = SKY[part]; if (!t) return null; const n = parseInt(t[0].slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => 1 - (1 - v / 255) * t[1]); };
  const SKY = { day: null, dawn: ['#FFE0C2', 0.55], dusk: ['#FFB98F', 0.75], night: ['#4C5FA8', 0.82] };
  QI.partOfDay = (S, h = new Date().getHours()) => { const want = S && S.me.island.sky; if (want && want !== 'auto') return want; return h < 5 || h >= 20 ? 'night' : h < 7 ? 'dawn' : h >= 18 ? 'dusk' : 'day'; };
  // the weather is the same for everyone on the same day: mostly fine, sometimes rain, and snow in the winter months
  QI.weatherOf = S => { const w = S && S.me.island.weather; if (w && w !== 'auto') return w; const n = QI.dayNum ? QI.dayNum() : 0, r = ((n * 9301 + 49297) % 233280) / 233280, m = new Date().getMonth(); return r < 0.62 ? 'clear' : r < 0.82 ? 'cloudy' : m === 11 || m < 2 ? 'snow' : 'rain'; };

  const gull = `<svg viewBox="-20 -10 40 20" overflow="visible"><path class="flap" d="M-17 -3Q-9 -9 0 1Q9 -9 17 -3Q8 -4 0 5Q-8 -4 -17 -3Z" fill="#fff" stroke="#46556B" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const rain = (() => { let s = ''; for (let i = 0; i < 46; i++) { const x = (i * 71) % 400, y = (i * 113) % 300; s += `<path d="M${x} ${y}l-3.4 13" stroke="#DDF3F9" stroke-width="2" stroke-linecap="round" opacity=".85"/>`; } return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">${s}<g transform="translate(0 -300)">${s}</g></svg>`; })();
  const snow = (() => { let s = ''; for (let i = 0; i < 44; i++) s += `<circle cx="${(i * 83) % 400}" cy="${(i * 137) % 300}" r="${1.4 + (i % 4) * 0.7}" fill="#fff"/>`; return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">${s}<g transform="translate(0 -300)">${s}</g></svg>`; })();
  const site = `<svg viewBox="-30 -62 60 70" overflow="visible"><path d="M-22 4V-46M22 4V-46M-26 -14H26M-26 -34H26M-22 -14L22 -34" stroke="#8A5A2B" stroke-width="4" stroke-linecap="round"/><path d="M-22 4V-46M22 4V-46M-26 -14H26M-26 -34H26" stroke="#C98B4E" stroke-width="1.8" stroke-linecap="round"/><g class="hammering"><path d="M0 -6L15 -22" stroke="#6B3F1A" stroke-width="6" stroke-linecap="round"/><path d="M0 -6L15 -22" stroke="#B5793F" stroke-width="3" stroke-linecap="round"/><path d="M8 -30L23 -17L17 -11L3 -24Z" fill="#C5CEDA" stroke="#46556B" stroke-width="2.2" stroke-linejoin="round"/></g></svg>`;
  const puff = `<svg viewBox="-20 -20 40 40" overflow="visible"><path d="M-14 8Q-20 -2 -10 -6Q-8 -16 2 -13Q14 -14 13 -3Q19 6 9 9Q-2 13 -14 8Z" fill="#F4EBDD" stroke="#A8946F" stroke-width="2"/></svg>`;

  /* ---------- an animal out for a walk ---------- */
  const SAYS = ['Nice island!', 'I like it here.', 'Is that a crab?', 'What should we build next?', 'You got this!', 'Hop hop.', 'The sea is warm today.', 'I found a shell!', 'Want to play a game?', 'Look how big it is now!'];
  function Walker({ id, who, own, spot: place = -1, i, at, size, sleepy, dance }) {
    const { sfx } = QI.useApp();
    const pet = id.startsWith('p_') && D.pet(id.slice(2)), name = pet ? pet.n : D.CRITTERS[id].n;
    const home = [[0.08, 0.72], [-0.46, 0.74], [0.6, 0.72], [-0.14, 1.12], [-0.92, 0.34], [0.98, 0.3], [0.34, 1.04], [-0.62, 1.02], [0.34, 0.4]][(place < 0 ? i : place) % 9];
    const spot = () => [home[0] + (Math.random() - 0.5) * 0.42, home[1] + (Math.random() - 0.5) * 0.3];
    const [p, setP] = useState(home), [go, setGo] = useState(0), [say, setSay] = useState(''), ref = useRef(null), last = useRef(home);
    useEffect(() => {
      if (sleepy || still()) return;
      let t; const step = () => { t = setTimeout(() => { if (!document.hidden) { const n = spot(), d = Math.hypot(n[0] - last.current[0], n[1] - last.current[1]); last.current = n; setGo(700 + d * 1500); setP(n); } step(); }, 2600 + Math.random() * 4200 + i * 500); }; step(); return () => clearTimeout(t);
    }, [sleepy, id]);
    useEffect(() => { if (!go) return; const t = setTimeout(() => setGo(0), go); return () => clearTimeout(t); }, [p]);
    useEffect(() => { if (!say) return; const t = setTimeout(() => setSay(''), 2200); return () => clearTimeout(t); }, [say]);
    const [x, y] = at(p[0], p[1]), poke = () => { sfx('pop'); setSay(own ? own[Math.floor(Math.random() * own.length)] : sleepy ? 'Zzz...' : pet && Math.random() < 0.5 ? `I came from ${D.region(pet.region).n}.` : SAYS[Math.floor(Math.random() * SAYS.length)]); if (ref.current && !still()) ref.current.animate([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(-6deg)' }, { transform: 'translateY(0) scale(1.08,.9)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.7,.4,1)' }); };
    return html`<button type="button" onClick=${poke} aria-label=${who === 'you' ? 'Your character' : who ? `Say hello to ${who}` : `Say hello to the ${name.toLowerCase()}`} className="absolute focus-ring rounded-full" style=${{ left: x + '%', top: y + '%', width: size + '%', transform: 'translate(-50%,-86%)', zIndex: 10 + Math.round(y), transition: go ? `left ${go}ms linear, top ${go}ms linear` : 'none' }}>
      <span className="absolute left-[12%] right-[12%] bottom-[8%] h-[13%] rounded-full bg-black/15"></span>
      <span ref=${ref} className="block"><span className=${cx('block', dance ? 'dancing' : go ? 'walking' : 'breathing', sleepy && 'eyes-shut')} style=${{ animationDelay: -i * 0.7 + 's' }}>${pet ? html`<${QI.Svg} svg=${A.itemSvg(id)} className="w-full aspect-square" />` : html`<${QI.Critter} bare=${1} id=${id} className="w-full aspect-square" />`}</span></span>
      ${sleepy && html`<span className="absolute left-[74%] -top-[12%] letter text-white text-lg sm:text-xl zzz" aria-hidden="true">z</span>`}
      ${say && html`<span className="absolute left-1/2 bottom-[96%] w-[280px] -ml-[140px] flex justify-center pointer-events-none" role="status"><span className="whitespace-nowrap bg-white border-[3px] border-ink rounded-xl px-2.5 py-1 text-ink text-base sm:text-lg leading-none pop-in">${say}</span></span>`}
    </button>`;
  }

  /* scene: what art.js drew. crew: animal ids, or { id, who, say, spot } for somebody with a name. among: anything else that stands between them. works: index of a thing being built right now. */
  QI.LiveIsland = function LiveIsland({ scene, crew = [], works, className, part, weather, items = [], fill, inner, spot, mine, children, among, quiet, dance }) {
    const lit = part === 'night' || part === 'dusk', tint = SKY[part], g = scene.geo, box = useRef(null);
    const lamps = useMemo(() => !lit ? [] : items.map((it, j) => ({ it, j })).filter(({ it }) => A.HOUSES.concat(['campfire', 'lamp', 'lighthouse', 'tent', 'lantern', 'cabinet']).includes(it.id)).map(({ it, j }) => { const [u, v] = it.pos || A.SLOTS[j % A.SLOTS.length]; return [scene.at(u, v), it.id === 'campfire' ? 15 : 11]; }), [lit, items, scene]);
    return html`<div ref=${box} className=${cx('relative overflow-hidden', className)} style=${{ background: scene.sea }}>
      <div className=${spot ? 'absolute z-0' : cx('relative z-0', fill ? 'h-full mx-auto aspect-[400/270]' : 'w-full aspect-[400/270]', inner)} style=${spot}>
        <${QI.Svg} svg=${scene.svg} className="absolute inset-0 w-full h-full" />
        ${crew.map(c => typeof c === 'string' ? { id: c } : c).map(({ id, who, say, spot: place }, i) => html`<${Walker} key=${who || id} id=${id} who=${who} own=${say} spot=${place} i=${i} at=${scene.at} size=${Math.min(11.5, g.rx * (id.startsWith('p_') ? 0.044 : i ? 0.052 : 0.064))} sleepy=${part === 'night' && i > 0} dance=${dance} />`)}
        ${among}
        ${works && html`<div key=${works.k} className="absolute z-[60] pointer-events-none build-site" style=${{ left: works.at[0] + '%', top: works.at[1] + '%', width: '13%' }}><div dangerouslySetInnerHTML=${{ __html: site }}></div>${[0, 1, 2].map(k => html`<span key=${k} className="absolute w-[44%] dust" style=${{ left: [-20, 32, 78][k] + '%', bottom: '-8%', animationDelay: 0.75 + k * 0.05 + 's' }} dangerouslySetInnerHTML=${{ __html: puff }}></span>`)}</div>`}
      </div>
      ${(weather === 'cloudy' || weather === 'rain' || weather === 'snow') && html`<div className="absolute inset-0 pointer-events-none z-[55]" aria-hidden="true"><span className="cloud-shade" style=${{ top: '18%' }}></span><span className="cloud-shade" style=${{ top: '58%', animationDelay: '-24s', width: '34%' }}></span></div>`}
      ${tint && html`<div className="absolute inset-0 pointer-events-none z-[56]" style=${{ background: tint[0], opacity: tint[1], mixBlendMode: 'multiply' }} aria-hidden="true"></div>`}
      ${lamps.length > 0 && html`<div className="absolute inset-0 pointer-events-none z-[57]" aria-hidden="true"><div className=${spot ? 'absolute' : cx('relative', fill ? 'h-full mx-auto aspect-[400/270]' : 'w-full aspect-[400/270]', inner)} style=${spot}>${lamps.map(([[x, y], w], k) => html`<span key=${k} className="absolute lamp-light" style=${{ left: x + '%', top: y - 4 + '%', width: w + '%', animationDelay: -k * 0.6 + 's' }}></span>`)}</div></div>`}
      ${weather === 'rain' && html`<div className="absolute inset-0 pointer-events-none z-[58] fall-rain" dangerouslySetInnerHTML=${{ __html: rain }} aria-hidden="true"></div>`}
      ${weather === 'snow' && html`<div className="absolute inset-0 pointer-events-none z-[58] fall-snow" dangerouslySetInnerHTML=${{ __html: snow }} aria-hidden="true"></div>`}
      ${!quiet && part !== 'night' && weather !== 'rain' && html`<div className="absolute inset-0 pointer-events-none z-[59]" aria-hidden="true"><span className="gull" dangerouslySetInnerHTML=${{ __html: gull }}></span><span className="gull gull-2" dangerouslySetInnerHTML=${{ __html: gull }}></span></div>`}
      ${mine && html`<div className="absolute inset-0 z-[60] pointer-events-none [&_button]:pointer-events-auto"><div className=${spot ? 'absolute' : cx('relative', fill ? 'h-full mx-auto aspect-[400/270]' : 'w-full aspect-[400/270]', inner)} style=${spot}><${QI.MedalTaps} scene=${scene} /><${QI.DigSpot} scene=${scene} /></div></div>`}
      ${children}
    </div>`;
  };

  /* ---------- the moment an island grows ---------- */
  QI.GrowthMoment = function GrowthMoment({ show, onClose }) {
    const { S, go, sfx } = QI.useApp(), [done, setDone] = useState(false);
    useEffect(() => { const t = setTimeout(() => { setDone(true); sfx('fanfare'); }, still() ? 0 : 1500); return () => clearTimeout(t); }, []);
    const base = { theme: S.me.theme, style: S.me.island.style, items: S.me.island.items, critters: [S.me.critter], seed: 7 }, a = A.islandScene({ ...base, tier: show.from }), b = A.islandScene({ ...base, tier: show.to }), shut = onClose;
    const gained = A.GAINS.slice(show.from, show.to);
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[78] grid place-items-center p-4 bg-[#0F5F69] overflow-hidden fade-in" role="dialog" aria-modal="true" aria-label="Your island grew">
      <span className="burst-rays" style=${{ '--rc': '#18808A' }} aria-hidden="true"></span>
      ${done && html`<${QI.Confetti} n=${70} />`}
      <div className="relative w-full max-w-[720px] text-center text-white"><h2 className="letter text-5xl sm:text-7xl leading-none">${done ? 'Your island grew!' : 'Something is happening...'}</h2>
        <div className="inked-frame mt-5 relative"><div className=${done ? 'reveal-pop' : 'rumble'}><${QI.Svg} svg=${done ? b.svg : a.svg} className="w-full aspect-[400/270]" /></div></div>
        ${done && html`<div className="slide-in"><p className="letter text-3xl sm:text-4xl mt-5 text-sun">${A.SIZES[show.to - 1][1]}</p><ul className="mt-1 text-xl">${gained.map(x => html`<li key=${x}>${x}</li>`)}</ul><div className="flex flex-wrap justify-center gap-3 mt-5"><${QI.Btn} kind="yellow" size="lg" onClick=${() => { shut(); go('island'); }}>Go and look</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${shut}>Keep going</${QI.Btn}></div></div>`}
      </div></div>`, document.body);
  };

  /* ---------- picture icons and badges ---------- */
  QI.Pic = function Pic({ n, size = 28, className = '' }) { return window.QI_PICS.has(n) ? html`<span className=${cx('inline-block shrink-0', className)} style=${{ width: size, height: size }} aria-hidden="true" dangerouslySetInnerHTML=${{ __html: window.QI_PICS.svg(n) }}></span>` : html`<${QI.Icon} n=${n} size=${size} className=${className} />`; };
  QI.Badge = function Badge({ pic, tier, bg, off, className }) { return html`<span className=${cx('inline-block shrink-0', className)} aria-hidden="true" dangerouslySetInnerHTML=${{ __html: window.QI_PICS.badge(pic, tier, bg, off) }}></span>`; };

  /* the cover of a question set: its picture on a patch of sand, in a sea of the set's own color */
  QI.Cover = function Cover({ set, className }) {
    const c = set.color || '#18808A', n = [...String(set.title)].reduce((a, x) => a + x.charCodeAt(0), 0), mix = (k, w) => `color-mix(in srgb, ${c} ${k}%, ${w})`, puff = (x, y, k) => html`<path transform=${`translate(${x} ${y}) scale(${k})`} d="M-26 8C-40 8 -40 -9 -27 -10C-26 -26 -5 -30 1 -17C14 -25 29 -14 25 -4C36 -2 35 8 25 8Z" fill="#fff" fill-opacity=".8"/>`;
    if (set.cover) return html`<img src=${set.cover} alt="" className=${cx('w-full h-full object-cover', className)} />`;
    return html`<span className=${cx('block relative w-full h-full overflow-hidden', className)} style=${{ background: mix(36, '#fff') }} aria-hidden="true"><svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full">${puff(48 + n % 5 * 5, 44 + n % 3 * 8, 0.9)}${puff(270 - n % 4 * 6, 34 + n % 5 * 6, 0.72)}
      <path d=${n % 2 ? 'M-10 100Q14 88 38 100T86 100T134 100T182 100T230 100T278 100T330 100V160H-10Z' : 'M-10 98Q10 110 34 98T82 98T130 98T178 98T226 98T274 98T330 98V160H-10Z'} style=${{ fill: c, stroke: mix(58, '#101C28') }} stroke-width="3" stroke-linejoin="round"/>
      <path d="M16 122q9 -5 18 0t18 0M262 116q9 -5 18 0t18 0M36 142q7 -4 14 0t14 0M250 140q7 -4 14 0t14 0" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M72 133C72 119 112 113 161 113C211 113 250 120 250 133C250 147 210 153 160 153C110 153 72 147 72 133Z" style=${{ fill: mix(45, '#fff') }}/><path d="M84 134C84 122 118 117 161 117C205 117 238 122 238 134C238 146 204 149 161 149C117 149 84 146 84 134Z" fill="#D9A95B"/><path d="M85 131.6C85 121 119 116.6 161 116.6C204 116.6 237 121 237 131.6C237 142 203 145 161 145C118 145 85 142 85 131.6Z" fill="#F7DA94"/></svg><span className="absolute left-1/2 bottom-[9%] -translate-x-1/2 h-[80%] aspect-square cover-pic" dangerouslySetInnerHTML=${{ __html: window.QI_SETART.svg(window.QI_SETART.of(set)) }}></span></span>`;
  };

  /* ---------- restyling your island ---------- */
  QI.LookShop = function LookShop() {
    const { S, up, sfx, toast } = QI.useApp(), me = S.me, lvl = QI.levelOf(me.xp), st = me.island.style || {};
    const pick = (k, [id, n, lv]) => { if (lv > lvl) { sfx('bad'); toast(`${n} opens at level ${lv}.`, 'bad'); return; } sfx('pop'); up(s => { s.me.island.style = { ...(s.me.island.style || {}), [k]: id }; }); };
    const row = (k, l) => html`<div key=${k}><h3 className="flex items-center gap-2 text-xl text-ink font-bold mb-2"><${QI.Pic} n=${l.pic} size=${28} />${l.n}</h3><div className="grid grid-cols-5 gap-1.5" role="group" aria-label=${l.n}>${l.opts.map(op => { const on = (st[k] || l.opts[0][0]) === op[0], shut = op[2] > lvl; return html`<button key=${op[0]} type="button" aria-pressed=${on} onClick=${() => pick(k, op)} className="focus-ring rounded-lg text-center group"><span className=${cx('relative block mx-auto w-11 h-11 rounded-xl border-[3px] border-ink transition-transform group-hover:-translate-y-0.5', on && 'ring-4 ring-sun')} style=${{ background: op[3], opacity: shut ? 0.45 : 1 }}>${shut && html`<span className="absolute inset-0 grid place-items-center"><${QI.Pic} n="lock" size=${24} /></span>`}</span><span className="block text-sm leading-tight text-ink mt-1">${shut ? 'Level ' + op[2] : op[1]}</span></button>`; })}</div></div>`;
    const seg = (key, title, opts) => html`<label className="field" htmlFor=${'lk-' + key}>${title}<select id=${'lk-' + key} value=${me.island[key] || 'auto'} onChange=${e => up(s => { s.me.island[key] = e.target.value; })}>${opts.map(([v, n]) => html`<option key=${v} value=${v}>${n}</option>`)}</select></label>`;
    return html`<div className="grid gap-5">${Object.keys(A.LOOKS).map(k => row(k, A.LOOKS[k]))}<div className="grid grid-cols-2 gap-3">${seg('sky', 'Time of day', [['auto', 'Real time'], ['day', 'Day'], ['dusk', 'Sunset'], ['night', 'Night']])}${seg('weather', 'Weather', [['auto', 'Surprise me'], ['clear', 'Sunny'], ['cloudy', 'Cloudy'], ['rain', 'Rain'], ['snow', 'Snow']])}</div><p className="text-slate-600">Looks are free. New ones open as you level up.</p></div>`;
  };
})();
