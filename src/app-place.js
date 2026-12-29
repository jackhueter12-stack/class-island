/* Tropiquiz: every page is somewhere. Each place has its own scenery at the top and its own ground color. */
(function () {
  const { useMemo, useLayoutEffect } = React;
  const { html, A, D, cx } = QI, H = A.hand;
  const st = c => `stroke="${H.dk(c, 0.52)}" stroke-width="4" stroke-linejoin="round"`;
  const wave = (y, c, k = 0) => { let d = `M-20 ${y}`; for (let x = -20; x < 1420; x += 60) d += `q15 ${-9 + k} 30 0t30 0`; return `<path d="${d}V260H-20Z" fill="${c}" ${st(c)}/>`; };
  const hill = (x, y, rx, ry, c) => `<path d="M${x - rx} 260Q${x - rx * 0.6} ${y - ry} ${x} ${y - ry}T${x + rx} 260Z" fill="${c}" ${st(c)}/>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${H.cloud(1)}</g>`;
  // the same sailboat and market stall that stand on islands, in other colors
  const dye = (svg, from, to) => { const a = window.QI_THINGS.C; return a[from].reduce((s, h, i) => s.split(h).join(a[to][i]), svg); };
  const boat = (x, y, s, c) => dye(A.itemAt(x, y + 14 * s, 118 * s, 'boat'), 'gold', c), stall = (x, y, w, c) => dye(A.itemAt(x, y, w, 'market'), 'teal', c);

  const PLACES = {
    market: { sky: '#FFC46B', ground: '#A94C2C', draw: b => `<circle cx="700" cy="92" r="46" fill="#FFF1B8" stroke="#B9771A" stroke-width="4"/>` + wave(150, '#2CA7B5') + `<path d="M-10 190H1420V270H-10Z" fill="#A94C2C" ${st('#A94C2C')}/>` + stall(900, 200, 158, 'red') + stall(1090, 200, 158, 'teal') + stall(1280, 200, 158, 'leaf') + A.itemAt(770, 200, 66, 'palm') + A.critterAt(820, 206, 60, 'pig') + A.critterAt(995, 206, 60, 'octopus') + A.critterAt(1185, 206, 60, 'duck') },
    characters: { sky: '#BDE7F0', ground: '#2B7A46', draw: b => cloud(620, 60, 0.8) + cloud(1180, 46, 0.6) + hill(700, 170, 420, 60, '#8BCB5E') + hill(1240, 170, 330, 80, '#69B84E') + [0, 1, 2, 3, 4, 5].map(i => A.itemAt(690 + i * 128, 176 + (i % 2) * 6, 58, i % 3 === 1 ? 'pines' : 'tree')).join('') + b.slice(0, 6).map((id, i) => A.critterAt(850 + i * 98, 212 - (i % 2) * 8, 84, id)).join('') + `<path d="M-10 196Q200 184 420 198T900 196T1420 194V270H-10Z" fill="#2B7A46" ${st('#2B7A46')}/>` },
    practice: { sky: '#A9DDF3', ground: '#1F67A6', draw: b => cloud(560, 58, 0.7) + cloud(1230, 70, 0.8) + wave(148, '#4A9BD6') + `<g transform="translate(1010 172)">${H.isle(120, 26, { seed: 4 })}</g>` + A.itemAt(1040, 172, 84, 'lighthouse') + A.itemAt(950, 176, 54, 'palm') + A.critterAt(1000, 184, 58, b[0] || 'fox') + boat(780, 164, 0.72, 'gold') + boat(1270, 172, 0.9, 'red') + wave(196, '#1F67A6', 2) },
    todo: { sky: '#FFD98A', ground: '#18727B', draw: b => cloud(600, 60, 0.7) + cloud(1230, 52, 0.7) + wave(148, '#2CA7B5') + `<g transform="translate(1040 178)">${H.isle(210, 34, { seed: 6 })}</g>` + A.itemAt(920, 176, 62, 'palm') + A.itemAt(1050, 182, 112, 'board') + A.itemAt(1172, 180, 58, 'mailbox') + A.critterAt(986, 196, 66, b[0] || 'fox') + A.critterAt(1118, 198, 62, 'owl') + boat(730, 166, 0.66, 'red') + wave(198, '#18727B', 2) },
    garden: { sky: '#BDE7F0', ground: '#2B7A46', draw: b => cloud(600, 56, 0.8) + cloud(1210, 44, 0.6) + hill(760, 170, 420, 56, '#8BCB5E') + hill(1270, 170, 320, 70, '#69B84E') + A.itemAt(1290, 186, 150, 'farm2') + ['math', 'ela', 'social', 'science', 'langs', 'math'].map((k, i) => A.itemAt(850 + i * 52, 200, 48, 'g_flower_' + k)).join('') + A.critterAt(1190, 208, 82, b[0] || 'bunny') + `<path d="M-10 196Q200 184 420 198T900 196T1420 194V270H-10Z" fill="#2B7A46" ${st('#2B7A46')}/>` },
    profile: { ground: '#40508F' },
    // games: just the ground, in a color that fits the game
    ...Object.fromEntries(Object.entries({ treasure: '#1B7486', trek: '#2B7A46', race: '#1F67A6', tower: '#3B4180', lava: '#7C2F24', boss: '#444A6B', hack: '#0D4C55', case: '#34406E', stack: '#9C4458', town: '#2B7A46', lab: '#4B3E86', cup: '#1F67A6', peek: '#2A74B0', classic: '#18727B', calm: '#2A7563', cards: '#3B4180' }).map(([k, c]) => ['g-' + k, { ground: c }]))
  };
  QI.placeOf = r => PLACES[r];

  // the ground runs behind the whole page
QI.Ground = function Ground({ route }) { useLayoutEffect(() => { const p = PLACES[route], b = document.body; b.classList.toggle('ground', !!p); b.style.backgroundColor = p ? p.ground : ''; return () => { b.classList.remove('ground'); b.style.backgroundColor = ''; }; }, [route]); return null; };
  // your animal keeps you company while you study, on a small island under the question
  const SAY = { think: ['Take your time.', 'No clock here.', 'I can wait.', 'Think it through.'], yes: ['Yes!', 'You got it!', 'I knew you knew.', 'Nice one!'], no: ['Tricky one. It comes back later.', 'That\u2019s how we learn.', 'We\u2019ll get it next time.'], flip: ['Did you get it?', 'How did you do?'] };
  QI.Buddy = function Buddy({ mood = 'think', n = 0 }) {
    const { S } = QI.useApp(), id = S.auth && S.auth.role === 'student' ? S.me.critter : 'owl', l = SAY[mood], svg = useMemo(() => `<svg viewBox="-170 -96 340 140" overflow="visible" aria-hidden="true">${H.isle(150, 30, { seed: 5 })}<g transform="translate(-92 -6) scale(.62)">${A.itemSvg('palm').replace('<svg', '<svg x="-46" y="-128" width="92" height="128"')}</g><g transform="translate(96 0) scale(.6)">${A.itemSvg('campfire').replace('<svg', '<svg x="-36" y="-92" width="72" height="96"')}</g></svg>`, []);
    return html`<div className="relative mx-auto w-[300px] sm:w-[360px] mt-4 sm:mt-8" aria-hidden="true"><${QI.Svg} svg=${svg} className="w-full" /><span key=${mood + n} className=${cx('absolute left-1/2 bottom-[27%] -translate-x-1/2 w-[27%]')}><span className=${cx('block', mood === 'yes' ? 'buddy-yes' : mood === 'no' ? 'buddy-no' : 'breathing')}><${QI.Critter} bare=${1} id=${id} className="w-full aspect-square" /></span></span><span key=${'s' + mood + n} className="absolute -inset-x-6 bottom-[92%] flex justify-center"><span className="whitespace-nowrap bg-white border-[3px] border-ink rounded-xl px-3 py-1.5 text-ink text-lg leading-none pop-in">${l[n % l.length]}</span></span></div>`;
  };
  // the scenery at the top, with the page's name on it
  QI.PlaceTop = function PlaceTop({ place, title, children }) {
    const { S } = QI.useApp(), p = PLACES[place], mine = Object.keys(S.me.owned).filter(k => S.me.owned[k] > 0), crew = [S.me.critter].concat(mine.filter(k => k !== S.me.critter));
    const svg = useMemo(() => `<svg viewBox="0 0 1400 210" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><rect width="1400" height="260" fill="${p.sky}"/>${p.draw(crew)}</svg>`, [place, crew.join()]);
    return html`<div className="relative -mt-10 mb-7 h-[172px] sm:h-[210px]"><div className="absolute inset-y-0 left-1/2 -translate-x-1/2 place-wide overflow-hidden" style=${{ background: p.sky }}><${QI.Svg} svg=${svg} className="absolute inset-x-0 bottom-0 w-full h-[104px] sm:h-[78%] xl:h-full" /></div>
      <h1 className="ink-text letter absolute left-0 top-7 sm:top-auto sm:bottom-12 text-[50px] sm:text-[60px] xl:text-[76px] leading-none">${title}</h1>${children}</div>`;
  };
})();
