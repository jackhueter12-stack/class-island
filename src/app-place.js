/* Class Island: every page is somewhere. Each place has its own scenery at the top and its own ground color. */
(function () {
  const { useMemo, useLayoutEffect } = React;
  const { html, A, D, cx } = QI, K = '#2B2A3A', H = A.hand;
  const st = `stroke="${K}" stroke-width="4" stroke-linejoin="round"`;
  const wave = (y, c, k = 0) => { let d = `M-20 ${y}`; for (let x = -20; x < 1420; x += 60) d += `q15 ${-9 + k} 30 0t30 0`; return `<path d="${d}V260H-20Z" fill="${c}" ${st}/>`; };
  const hill = (x, y, rx, ry, c) => `<path d="M${x - rx} 260Q${x - rx * 0.6} ${y - ry} ${x} ${y - ry}T${x + rx} 260Z" fill="${c}" ${st}/>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${H.cloud(1)}</g>`;
  const boat = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -8V-92" ${st} fill="none"/><path d="M5 -88Q52 -56 56 -18H5Z" fill="${c}" ${st}/><path d="M-6 -78Q-34 -48 -38 -18H-6Z" fill="#fff" ${st}/><path d="M-56 -8H62Q54 22 30 22H-28Q-48 22 -56 -8Z" fill="#B5793F" ${st}/></g>`;
  const awning = (x, y, w, a, b) => { const n = 6, c = w / n; let s = `<rect x="${x + 8}" y="${y}" width="${w - 16}" height="120" fill="#8A5530" ${st}/><rect x="${x + 18}" y="${y + 40}" width="${w - 36}" height="26" fill="#F3CF86" ${st}/>`; for (let i = 0; i < n; i++) s += `<path d="M${x + i * c} ${y - 34}H${x + (i + 1) * c}V${y + 8}Q${x + (i + 0.5) * c} ${y + 26} ${x + i * c} ${y + 8}Z" fill="${i % 2 ? b : a}" ${st}/>`; return s + `<path d="M${x} ${y - 34}H${x + w}" ${st}/>`; };
  const fruit = (x, y, cs) => cs.map((c, i) => `<circle cx="${x + i * 17}" cy="${y}" r="10" fill="${c}" stroke="${K}" stroke-width="3"/>`).join('');

  const PLACES = {
    market: { sky: '#FFC46B', ground: '#A94C2C', draw: b => `<circle cx="700" cy="92" r="46" fill="#FFF1B8" ${st}/>` + wave(150, '#2CA7B5') + `<path d="M-10 190H1420V270H-10Z" fill="#A94C2C" ${st}/>` + awning(820, 96, 160, '#EF5B4C', '#fff') + fruit(852, 132, ['#EF5B4C', '#FFD65C', '#55B551', '#F2A93B', '#EF5B4C', '#FFD65C']) + awning(1010, 96, 160, '#2C9FA9', '#FFD65C') + fruit(1042, 132, ['#4A9BD6', '#F595AB', '#4A9BD6', '#F595AB', '#FFD65C', '#55B551']) + awning(1200, 96, 160, '#55B551', '#fff') + A.itemAt(780, 206, 56, 'palm') + A.blookAt(900, 214, 62, 'pig') + A.blookAt(1090, 214, 62, 'octopus') + A.blookAt(1272, 214, 62, 'duck') },
    blooks: { sky: '#BDE7F0', ground: '#2B7A46', draw: b => cloud(620, 60, 0.8) + cloud(1180, 46, 0.6) + hill(700, 170, 420, 60, '#8BCB5E') + hill(1240, 170, 330, 80, '#69B84E') + [0, 1, 2, 3, 4, 5].map(i => A.itemAt(690 + i * 128, 176 + (i % 2) * 6, 58, i % 3 === 1 ? 'pines' : 'tree')).join('') + b.slice(0, 6).map((id, i) => A.blookAt(760 + i * 112, 212 - (i % 2) * 8, 84, id)).join('') + `<path d="M-10 196Q200 184 420 198T900 196T1420 194V270H-10Z" fill="#2B7A46" ${st}/>` },
    practice: { sky: '#A9DDF3', ground: '#1F67A6', draw: b => cloud(560, 58, 0.7) + cloud(1230, 70, 0.8) + wave(148, '#4A9BD6') + `<g transform="translate(1010 172)">${H.isle(120, 26, { seed: 4 })}</g>` + A.itemAt(1040, 172, 84, 'lighthouse') + A.itemAt(950, 176, 54, 'palm') + A.blookAt(1000, 184, 58, b[0] || 'fox') + boat(780, 164, 0.72, '#FFD65C') + boat(1270, 172, 0.9, '#EF6A4C') + wave(196, '#1F67A6', 2) },
    profile: { ground: '#40508F' },
    // games: just the ground, in a color that fits the game
    ...Object.fromEntries(Object.entries({ treasure: '#1B7486', trek: '#2B7A46', race: '#1F67A6', tower: '#3B4180', lava: '#7C2F24', boss: '#444A6B', hack: '#0D4C55', case: '#34406E', stack: '#9C4458', classic: '#18727B', calm: '#2A7563', cards: '#3B4180' }).map(([k, c]) => ['g-' + k, { ground: c }]))
  };
  QI.placeOf = r => PLACES[r];

  // the ground runs behind the whole page
QI.Ground = function Ground({ route }) { useLayoutEffect(() => { const p = PLACES[route], b = document.body; b.classList.toggle('ground', !!p); b.style.backgroundColor = p ? p.ground : ''; return () => { b.classList.remove('ground'); b.style.backgroundColor = ''; }; }, [route]); return null; };
  // your animal keeps you company while you study, on a small island under the question
  const SAY = { think: ['Take your time.', 'No clock here.', 'I can wait.', 'Think it through.'], yes: ['Yes!', 'You got it!', 'I knew you knew.', 'Nice one!'], no: ['Tricky one. It comes back later.', 'That\u2019s how we learn.', 'We\u2019ll get it next time.'], flip: ['Did you get it?', 'How did you do?'] };
  QI.Buddy = function Buddy({ mood = 'think', n = 0 }) {
    const { S } = QI.useApp(), id = S.auth && S.auth.role === 'student' ? S.me.blook : 'owl', l = SAY[mood], svg = useMemo(() => `<svg viewBox="-170 -96 340 140" overflow="visible" aria-hidden="true">${H.isle(150, 30, { seed: 5 })}<g transform="translate(-92 -6) scale(.62)">${A.itemSvg('palm').replace('<svg', '<svg x="-46" y="-128" width="92" height="128"')}</g><g transform="translate(96 0) scale(.6)">${A.itemSvg('campfire').replace('<svg', '<svg x="-36" y="-92" width="72" height="96"')}</g></svg>`, []);
    return html`<div className="relative mx-auto w-[300px] sm:w-[360px] mt-4 sm:mt-8" aria-hidden="true"><${QI.Svg} svg=${svg} className="w-full" /><span key=${mood + n} className=${cx('absolute left-1/2 bottom-[27%] -translate-x-1/2 w-[27%]')}><span className=${cx('block', mood === 'yes' ? 'buddy-yes' : mood === 'no' ? 'buddy-no' : 'breathing')}><${QI.Blook} bare=${1} id=${id} className="w-full aspect-square" /></span></span><span key=${'s' + mood + n} className="absolute -inset-x-6 bottom-[92%] flex justify-center"><span className="whitespace-nowrap bg-white border-[3px] border-ink rounded-xl px-3 py-1.5 text-ink text-lg leading-none pop-in">${l[n % l.length]}</span></span></div>`;
  };
  // the scenery at the top, with the page's name on it
  QI.PlaceTop = function PlaceTop({ place, title, children }) {
    const { S } = QI.useApp(), p = PLACES[place], mine = Object.keys(S.me.owned).filter(k => S.me.owned[k] > 0), crew = [S.me.blook].concat(mine.filter(k => k !== S.me.blook));
    const svg = useMemo(() => `<svg viewBox="0 0 1400 210" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><rect width="1400" height="260" fill="${p.sky}"/>${p.draw(crew)}</svg>`, [place, crew.join()]);
    return html`<div className="relative -mt-10 mb-7 h-[172px] sm:h-[210px]"><div className="absolute inset-y-0 left-1/2 -translate-x-1/2 place-wide overflow-hidden" style=${{ background: p.sky }}><${QI.Svg} svg=${svg} className="absolute inset-x-0 bottom-0 w-full h-[104px] sm:h-[78%] xl:h-full" /></div>
      <h1 className="ink-text letter absolute left-0 top-7 sm:top-auto sm:bottom-12 text-[50px] sm:text-[60px] xl:text-[76px] leading-none">${title}</h1>${children}</div>`;
  };
})();
