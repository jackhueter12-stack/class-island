/* Tropiquiz: the picture icons. Drawn for this site on one 32-unit grid with one ink line, a flat fill and one
   lighter mark, so a coin, a hut and a trophy all look like they came out of the same box. The line is a darker version
   of whatever it goes round, like everything else that's drawn here. Small line icons (arrows,
   a trash can, a close cross) still come from icons.js, because at 16 pixels a picture is only noise. */
(function () {
  const K = '#2B2A3A', Y = '#FFD65C', S = '#2C9FA9', D = '#0F5F69', W = '#FFFFFF', R = '#EF6A4C', G = '#55B551', GD = '#2F8F45', B = '#B5793F', BL = '#4A9BD6', SA = '#F7DA94', P = '#9A78D6', GR = '#C5CEDA', PK = '#F595AB';
  // the line round a shape: the dark that belongs to its color
  const DARK = { [Y]: '#8A5200', [S]: '#0F4F58', [W]: '#46556B', [R]: '#8E2A14', [G]: '#1F6B35', [GD]: '#174A28', [B]: '#6B3F1A', [BL]: '#1F4F86', [SA]: '#8A5F2E', [P]: '#40267E', [GR]: '#46556B', [PK]: '#8E2450', '#FBEBC4': '#8A5F2E', '#FFF5DE': '#8A5F2E', '#DFF3F6': '#24708F' };
  const ink = c => { if (DARK[c]) return DARK[c]; if (!/^#[0-9A-F]{6}$/i.test(c)) return K; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = (v[0] + v[1] + v[2]) / 3, k = m > 190 ? 0.5 : 0.46; return '#' + v.map(q => Math.round(q * k).toString(16).padStart(2, '0')).join(''); };
  const st = c => `stroke="${ink(c)}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"`;
  const f = (d, c) => `<path d="${d}" fill="${c}" ${st(c)}/>`, l = (d, c = K, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st(c)}/>`, r = (x, y, w, h, q, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}" ${st(c)}/>`, n = (d, c) => `<path d="${d}" fill="${c}"/>`, dot = (x, y, q, c = K) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}"/>`;
  // a pole or a handle: a line with a line round it
  const rod = (d, c, w = 2.4) => l(d, ink(c), w + 2.4) + l(d, c, w), set = k => window.QI_SETART.small(k);
  const star = (x, y, R1, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R1 * 0.48 : R1; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return f(d + 'Z', c); };
  const P1 = {
    hut: f('M6 15V27H26V15', '#FBEBC4') + r(13, 19, 6.5, 8, 1, B) + f('M2.5 16.5L16 4L29.5 16.5L25 18L20.5 15.5L16 18L11.5 15.5L7 18Z', R) + l('M12 9.5L10 12M20 9.5L22 12', '#B5452C', 1.6),
    isle: f('M2.6 24.4Q3 19.6 16 19.6Q29 19.6 29.4 24.4Q28 29.4 16 29.4Q4 29.4 2.6 24.4Z', SA) + f('M7 22.6Q8.4 18.8 16 18.8Q23.6 18.8 25 22.6Q22 25.4 16 25.4Q10 25.4 7 22.6Z', G) + f('M14 21.6Q16.6 15.6 15.4 9.4L18.4 9Q19.8 15.6 17.6 21.8Q15.6 22.6 14 21.6Z', B) + f('M16.6 9.6Q8.6 3 3.6 10.4Q8.4 9 11 12.6Q13.4 10 16.6 9.6Z', GD) + f('M16.6 9.6Q24.6 3 29.6 10.4Q24.8 9 22.2 12.6Q19.8 10 16.6 9.6Z', GD) + f('M16.6 9.8Q9.4 10 9.4 17Q12.4 13.4 16.6 9.8Z', G) + f('M16.6 9.8Q23.8 10 23.8 17Q20.8 13.4 16.6 9.8Z', G) + f('M16.6 10Q12.6 3 16.6 1.6Q20.6 3 16.6 10Z', G),
    pad: f('M9 9H23C28 9 30 15 30 20C30 26 25 26.5 22 22H10C7 26.5 2 26 2 20C2 15 4 9 9 9Z', S) + l('M10.5 13V18M8 15.5H13', W, 2.4) + dot(21, 17.4, 1.7, Y) + dot(24.4, 14.2, 1.7, Y) + dot(21, 12.6, 1.4, R),
    paw: f('M5.5 14L4.5 5.5L11.5 9.5Q16 8 20.5 9.5L27.5 5.5L26.5 14Q29 19 26 23.5Q22.5 28 16 28Q9.5 28 6 23.5Q3 19 5.5 14Z', '#F28B3C') + n('M7 22Q10 27 16 27Q22 27 25 22Q20 20 16 23Q12 20 7 22Z', '#FFF5E6') + dot(11.5, 17.5, 1.7) + dot(20.5, 17.5, 1.7) + n('M14 21H18L16 23.4Z', K),
    stall: r(5, 14, 22, 14, 1.5, '#FBEBC4') + r(8, 19, 16, 4.5, 1, B) + f('M3 13L6 5H26L29 13Q27.5 16.5 24.6 16.5Q21.8 16.5 20.3 13.5Q18.8 16.5 16 16.5Q13.2 16.5 11.7 13.5Q10.2 16.5 7.4 16.5Q4.5 16.5 3 13Z', R) + n('M11.7 13.5L12.8 6H19.2L20.3 13.5Q18.8 15.5 16 15.5Q13.2 15.5 11.7 13.5Z', W) + l('M11.7 13.5L12.8 5.5M20.3 13.5L19.2 5.5', '#8E2A14', 1.6),
    badge: f('M10 17L6 29L11.5 27L15 31L16 20Z', BL) + f('M22 17L26 29L20.5 27L17 31L16 20Z', BL) + o(16, 12, 10, Y) + star(16, 12.4, 6, W),
    school: r(3.6, 15, 24.8, 13, 1.5, '#FBEBC4') + f('M9 28V14.6L16 7.6L23 14.6V28Z', '#FFF5DE') + r(13.4, 20.6, 5.2, 7.4, 1, B) + n('M5.4 18.6H7.4V22.4H5.4ZM24.6 18.6H26.6V22.4H24.6Z', BL) + o(16, 15.4, 2, BL) + rod('M16 7.4V3', GR, 1) + f('M16.6 2.4L22 4.2L16.6 6.2Z', R),
    cards: `<g transform="rotate(-10 14 16)">${r(5, 6, 16, 20, 2.5, S)}</g><g transform="rotate(7 18 17)">${r(10, 6, 16, 21, 2.5, W)}${l('M13.5 12H22.5M13.5 16.5H22.5M13.5 21H19', GR, 2.2)}</g>`,
    spyglass: `<g transform="rotate(-32 16 16)">${r(2.5, 12.5, 9, 7, 1.5, B)}${r(11, 11, 9, 10, 1.5, Y)}${r(19.5, 9, 9.5, 14, 2, B)}${l('M22 9.5V22.5', Y, 2)}</g>`,
    star: star(16, 17, 13, Y) + l('M11 14.5L15 13.5', W, 2),
    hour: f('M9 5H23V8Q23 12.5 18 16Q23 19.5 23 24V27H9V24Q9 19.5 14 16Q9 12.5 9 8Z', '#DFF3F6') + n('M11 25.6Q11 21 16 19Q21 21 21 25.6Z', Y) + n('M12 10H20Q18.5 13.5 16 15Q13.5 13.5 12 10Z', Y) + r(6.5, 3, 19, 3.6, 1.6, B) + r(6.5, 25.6, 19, 3.6, 1.6, B),
    chart: l('M4 28.5H28.5', '#46556B') + r(5.5, 18, 5.6, 10, 1.4, S) + r(13.2, 11.5, 5.6, 16.5, 1.4, Y) + r(20.9, 5, 5.6, 23, 1.4, R),
    coin: o(16, 16, 12.5, Y) + `<circle cx="16" cy="16" r="8.6" fill="none" stroke="#C8901C" stroke-width="2"/>` + l('M16 11.5V20.5', '#A87400', 3.2),
    xp: f('M16 2.5L20 10L28.5 7.5L25.5 15.5L31 21.5L22.8 22.8L20.5 30L16 24.5L11.5 30L9.2 22.8L1 21.5L6.5 15.5L3.5 7.5L12 10Z', Y) + o(16, 17, 5, W),
    bell: f('M16 4Q24 5 24 14Q24 20 27.5 23H4.5Q8 20 8 14Q8 5 16 4Z', Y) + f('M12.5 23.5Q13 28 16 28Q19 28 19.5 23.5Z', R) + l('M12 11Q12.5 8.5 14.5 7.8', W, 2) + dot(16, 3.4, 1.8, '#8A5200'),
    flame: f('M16 2.5Q18 8 22.5 12.5Q27 17 25.5 22.5Q23.5 29.5 16 29.5Q8.5 29.5 6.5 22.5Q5.5 17 9 13Q10.5 16 12.5 16Q12 9 16 2.5Z', '#F28B3C') + n('M16.2 14Q20.5 18.5 20.4 22.4Q20 27 16 27Q12 27 11.6 22.8Q11.7 20 14 18Q16 16.5 16.2 14Z', Y),
    gift: r(5, 14, 22, 14, 1.5, S) + r(3.5, 9.5, 25, 6, 1.5, S) + n('M14 10.5H18V27H14Z', Y) + l('M14 10V28M18 10V28', '#8A5200', 1.6) + f('M16 9.5Q10 9.5 9 6Q9.5 2.5 13 4Q15.5 5.5 16 9.5Q16.5 5.5 19 4Q22.5 2.5 23 6Q22 9.5 16 9.5Z', R),
    cup: rod('M8.6 7.4H4.8Q4.6 13.4 10 14.8M23.4 7.4H27.2Q27.4 13.4 22 14.8', Y, 1.6) + f('M8 4H24Q24.5 17 16 19Q7.5 17 8 4Z', Y) + f('M14 18.5H18V24H14Z', Y) + r(9.5, 23.5, 13, 5, 1.5, B) + l('M12 7.5Q12 12 14 14.5', W, 2),
    clock: o(16, 17.5, 11.5, W) + l('M16 17.5V10.5M16 17.5L20.5 20', D, 2.6) + dot(16, 17.5, 1.5, R) + l('M7.5 6L4.5 9M24.5 6L27.5 9M16 6V3', '#46556B', 2.8),
    target: o(16, 16, 13, W) + `<circle cx="16" cy="16" r="9" fill="${R}"/><circle cx="16" cy="16" r="5.4" fill="${W}"/><circle cx="16" cy="16" r="2.4" fill="${R}"/>` + l('M16 16L26 6', K, 2.4) + f('M24.5 3L25 7L29 7.5L26.5 10L22.5 9.5L22 5.5Z', Y),
    book: f('M16 8Q10 4.5 3.5 6V25.5Q10 24 16 27.5Q22 24 28.5 25.5V6Q22 4.5 16 8Z', W) + n('M4.7 7Q10 6 15 9V25.6Q10 23 4.7 24.2Z', '#E4F4F4') + l('M16 8V27.5', '#46556B') + l('M7 11.5Q10 11.2 12.7 12.6M7 16Q10 15.7 12.7 17.1M19.3 12.6Q22 11.2 25 11.5M19.3 17.1Q22 15.7 25 16', S, 2),
    pack: l('M11.5 7Q11.5 2.5 16 2.5Q20.5 2.5 20.5 7', '#8E2A14', 2.6) + f('M6 14Q6 6 16 6Q26 6 26 14V25Q26 28.5 22.5 28.5H9.5Q6 28.5 6 25Z', R) + r(9.5, 17.5, 13, 8, 2, Y) + l('M9.5 20.5H22.5', '#8E2A14', 1.6) + l('M11 12H21', '#B5452C', 2),
    crew: o(9, 12, 5, '#F28B3C') + o(23, 12, 5, S) + f('M2.5 27Q2.5 18.5 9 18.5Q13 18.5 14 21M29.5 27Q29.5 18.5 23 18.5Q19 18.5 18 21', GR) + o(16, 13.5, 5.8, Y) + f('M7.5 29Q7.5 20.5 16 20.5Q24.5 20.5 24.5 29Z', BL),
    map: f('M3.5 7.5L11.5 4.5L20.5 7.5L28.5 4.5V24.5L20.5 27.5L11.5 24.5L3.5 27.5Z', SA) + n('M12.4 5.8L19.6 8.2V26L12.4 23.6Z', '#EBC572') + l('M11.5 4.5V24.5M20.5 7.5V27.5', '#8A5F2E', 1.6) + l('M6 20Q8 14 12 16T19 13', GD, 2.2) + l('M22.5 11.5L26 15M26 11.5L22.5 15', R, 2.6),
    hammer: `<g transform="rotate(38 16 16)">${r(14, 11, 4.4, 19, 2, B)}${f('M6 4.5H23L26.5 8L23 12.5H9.5Q6 12.5 6 9Z', GR)}</g>`,
    leaf: f('M4.6 27.4Q2 11 15 6.4Q22 4 28 4Q29.4 18 21 24Q13.6 29 6.6 25.4', G) + l('M4.6 28Q11 17 22 10.4M12.4 19.4L12 14M16 15.6L21.4 16', '#1F6B35', 1.8),
    key: o(10.5, 11, 7.5, Y) + o(10.5, 11, 2.6, W) + f('M15.5 14.5L28 26L25.5 28.5L22.5 26L20.5 28L18 25.5L20 23.5L13 17Z', Y),
    bolt: f('M18.5 2.5L6 18H14L11.5 29.5L26 12.5H17.5Z', Y),
    gem: f('M9 5H23L29 13L16 28.5L3 13Z', BL) + n('M9.8 6.4L12 12.4L16 6.4Z', '#BFE0F5') + l('M3 13H29M9 5L12 13L16 28.5L20 13L23 5', '#1F4F86', 1.6),
    swords: [-1, 1].map(k => `<g transform="translate(16 16) scale(${k} 1) rotate(43)">${f('M-2 9V-10.4L0 -14L2 -10.4V9Z', '#DCE4EE')}${l('M0 -9V8', '#9AA8BC', 1.4)}${r(-1.7, 9, 3.4, 5.6, 1.6, B)}${r(-5, 7.4, 10, 3.2, 1.5, Y)}</g>`).join(''),
    sail: f('M17.4 3.8Q27 9.4 27 19.4H17.4Z', W) + f('M14 6.6Q6.6 12 6 19.4H14Z', R) + rod('M15.7 2.6V21', B, 1.2) + f('M3 21.5H29Q26.5 28.5 21 28.5H10.5Q5 28.5 3 21.5Z', B) + l('M7 24.8H25', '#8A5A2B', 1.4),
    volcano: f('M3 28L12 11H20L29 28Z', '#7A5B60') + n('M11.6 12L9.8 17.4Q12 19 12.6 16.4Q13.4 22 15.6 21Q17.8 19.6 18.2 15.6Q20.4 19 22 17L20.4 12Z', '#F2672E') + l('M12 11H20', '#4E2C28') + l('M16 8Q13.5 5.5 16 3M20.5 7.5Q19 5.5 21 4M11.5 7.5Q10 6 11.5 4', R, 2.2) + l('M3 28L12 11M20 11L29 28M3 28H29', '#4E2C28'),
    lens: rod('M20 20.6L27 27.6', B, 3.4) + o(13, 13, 9.6, Y) + o(13, 13, 6.6, '#DFF3F6') + l('M9.6 12.4Q10.2 9.8 12.6 9.4', W, 2),
    tower: f('M12 9H20L22.5 28.5H9.5Z', W) + n('M11.6 12.6H20.4L20.9 17H11.1ZM10.6 21H21.5L22 25.4H10Z', R) + l('M12 9H20L22.5 28.5H9.5Z', '#46556B') + r(11.5, 4.8, 9, 4.6, 1, Y) + f('M10.5 5L16 1.5L21.5 5Z', R) + l('M23.5 6L28 4.5M23.5 8L28 9.5M8.5 6L4 4.5M8.5 8L4 9.5', '#D99E1F', 2),
    gear: f('M13.4 2.8H18.6L19.4 6.4L22.4 7.7L25.6 5.8L29 10L26.4 12.8L26.9 16L30 18L28 23L24.4 22.6L22 24.8L22 28.6L16.8 29.6L14.8 26.4L11.5 25.8L8.5 28L4.4 24.8L5.8 21.3L4.2 18.3L1.6 16.5L2.8 11.5L6.5 11.3L8.6 8.7L8.4 5Z', GR) + o(16, 16, 4.6, W),
    flip: r(3, 8, 16, 19, 2.5, Y) + r(13, 5, 16, 19, 2.5, W) + l('M17.5 11H25M17.5 15.5H22.5', S, 2.2) + dot(8, 17.5, 1.6),
    dice: r(5, 5, 22, 22, 5, W) + dot(11, 11, 2.1, R) + dot(21, 21, 2.1, R) + dot(16, 16, 2.1, R) + dot(21, 11, 2.1, R) + dot(11, 21, 2.1, R),
    cal: r(4, 6.5, 24, 21.5, 3, W) + n('M5 9.5Q5 7.5 7 7.5H25Q27 7.5 27 9.5V12.6H5Z', R) + l('M4 13H28', '#46556B') + l('M10.5 4V9M21.5 4V9', '#46556B', 2.6) + n('M9 16.5H13V20H9ZM19 16.5H23V20H19ZM9 22H13V25.4H9Z', GR) + l('M14.5 22.5L17 25L23.5 20', GD, 2.8),
    hand: f('M9 17V8.5Q9 6.5 10.8 6.5Q12.6 6.5 12.6 8.5V5.5Q12.6 3.5 14.4 3.5Q16.2 3.5 16.2 5.5V7Q16.2 5 18 5Q19.8 5 19.8 7V9.5Q19.8 7.8 21.5 7.8Q23.2 7.8 23.2 9.8V20Q23.2 28.5 15.5 28.5Q10.5 28.5 8 23.5L4.8 17.5Q4 15.6 5.6 14.8Q7.2 14.2 8 15.6Z', Y) + l('M12.6 8.5V14M16.2 7V14M19.8 9.5V14.5', '#8A5200', 1.7),
    brush: `<g transform="rotate(40 16 16)">${r(13.4, 1.5, 5.2, 15, 2.4, B)}${r(12, 15, 8, 4.5, 1, GR)}${f('M12 19.5H20Q21.5 25 16 31Q10.5 25 12 19.5Z', S)}</g>`,
    tree: f('M14.5 20L14 29H18L17.5 20Z', B) + f('M7 20Q2.5 17 5.5 12.5Q5.5 7 11 7Q14 1.5 19.5 4.5Q26 5 25.5 11Q30 15.5 25.5 20Q16 24 7 20Z', GD) + n('M8.5 13Q8.5 9 12.5 9Q14.5 5.5 18 6.8Q17.5 11 13.5 11.5Q12 14.6 8.5 13Z', G),
    path: r(3, 3.4, 26, 25.2, 6, G) + n('M12 27.7Q5.6 21 13.6 17.4Q20.6 14.4 14 10.4Q11 8.4 13.4 4.4H19.4Q17.4 7.6 20.4 9.8Q28 15.4 20.4 19.4Q15 22.2 20.6 27.7Z', SA) + n('M6.4 11L8.4 7L10.4 11ZM22.6 25.4L24.6 21.4L26.6 25.4ZM6.6 23.6L8 20.6L9.4 23.6Z', GD) + `<rect x="3" y="3.4" width="26" height="25.2" rx="6" fill="none" stroke="#1F6B35" stroke-width="1.9"/>`,
    drop: f('M16 3Q25.5 14 25.5 20Q25.5 29 16 29Q6.5 29 6.5 20Q6.5 14 16 3Z', BL) + l('M11 20.5Q11.5 24.5 15 25', W, 2.4),
    roof: f('M3 21L16 6L29 21L24 22.5L20 19.5L16 22.5L12 19.5L8 22.5Z', R) + l('M11 13.5L9 17M16 10.5V15M21 13.5L23 17', '#B5452C', 2) + l('M7.5 25H24.5', B, 3),
    lock: l('M10 15V10.5Q10 4 16 4Q22 4 22 10.5V15', '#46556B', 5.6) + l('M10 15V10.5Q10 4 16 4Q22 4 22 10.5V15', GR, 2.4) + r(6, 14, 20, 14.5, 3, Y) + dot(16, 20, 2.2, '#8A5200') + l('M16 21V24.5', '#8A5200', 2.4),
    chat: f('M4 6.5H28V22H16L9.5 28V22H4Z', W) + dot(10.5, 14.3, 1.8, S) + dot(16, 14.3, 1.8, S) + dot(21.5, 14.3, 1.8, S),
    plus: o(16, 16, 12.5, S) + l('M16 10V22M10 16H22', W, 3.6),
    ok: o(16, 16, 12.5, G) + l('M10 16.5L14.3 21L22.5 11.5', W, 3.8),
    todo: r(5, 5.5, 22, 24, 3, B) + r(8.4, 9.4, 15.2, 16.8, 1.6, W) + r(11, 2.8, 10, 5.6, 2, GR) + l('M11 14.4L12.8 16.2L15.6 12.6M11 21L12.8 22.8L15.6 19.2', GD, 2.2) + l('M18.4 14.6H21M18.4 21.2H21', '#9AA8BC', 2.2),
    pencil: `<g transform="rotate(42 16 16)">${r(12, 1.5, 8, 5, 1.5, PK)}${r(12, 6, 8, 16, 0.5, Y)}${f('M12 22H20L16 30Z', '#FBEBC4')}${n('M14.6 27.2H17.4L16 30Z', K)}${l('M16 7.5V20.5', '#D99E1F', 1.8)}</g>`,
    crown: f('M4 24L3 9L10.5 15L16 5L21.5 15L29 9L28 24Z', Y) + r(4, 23.5, 24, 4.6, 1.5, Y) + dot(16, 19, 2, R) + dot(9.5, 20, 1.5, S) + dot(22.5, 20, 1.5, S),
    team: f('M4 29.4Q4 25.6 9 25.6Q14 25.6 14 29.4Z', SA) + rod('M9 27V3.6', B, 1.6) + f('M10.4 4.4Q16 1.6 20 4.6Q24 7.4 29 5V17.6Q24 20 20 17.4Q16 14.4 10.4 17Z', R) + n('M11.4 13.2Q16 11.4 20.4 14.2Q24 16.4 28 14.6V17Q24 18.8 20.4 16.4Q16 13.6 11.4 15.8Z', '#C8472C'),
    fix: o(16, 16, 12.5, W) + l('M10 13.5Q12.5 9 17 9.5Q22 10.5 22.5 16M22 18.5Q19.5 23 15 22.5Q10 21.5 9.5 16', S, 3) + n('M19 14.5H26L22.5 19.5ZM13 17.5H6L9.5 12.5Z', S),
    smile: o(16, 16, 12.5, Y) + dot(11.5, 14, 1.8) + dot(20.5, 14, 1.8) + l('M10.5 19Q16 25 21.5 19', '#5A3600', 2.4),
    calc: set('calc'),
    pie: set('pizza'),
    flask: set('flask'),
    planet: set('saturn'),
    globe: set('globe'),
    abc: set('abc'),
    palette: set('palette'),
    music: set('ukulele'),
    bulb: set('bulb'),
    fish: set('clownfish'),
    dino: set('dino'),
    rocket: set('rocket'),
    face: f('M3.5 29.5Q3.5 19.5 16 19.5Q28.5 19.5 28.5 29.5Z', S) + o(16, 11.6, 8.2, Y) + dot(13, 11, 1.4) + dot(19, 11, 1.4) + l('M13.4 14.6Q16 16.6 18.6 14.6', '#5A3600', 1.5)
  };
  window.QI_PICS_ART = P1;
  // which picture stands for each of the old line icons
  const MAP = { ListTodo: 'todo', House: 'hut', Home: 'hut', TreePalm: 'isle', Gamepad2: 'pad', Package: 'paw', Store: 'stall', User: 'face', Users: 'crew', LayoutGrid: 'cards', Compass: 'spyglass', Star: 'star', History: 'hour', BarChart3: 'chart', TrendingUp: 'chart', Coins: 'coin', Award: 'badge', Bell: 'bell', Flame: 'flame', Gift: 'gift', Trophy: 'cup', Timer: 'clock', Target: 'target', BookOpen: 'book', Map: 'map', Hammer: 'hammer', Leaf: 'leaf', KeyRound: 'key', Zap: 'bolt', Gem: 'gem', Swords: 'swords', Sailboat: 'sail', Settings: 'gear', Layers: 'flip', Dices: 'dice', CalendarDays: 'cal', Hand: 'hand', Lock: 'lock', RefreshCw: 'fix', Smile: 'smile', Check: 'ok', CircleCheck: 'ok', Crown: 'crown', ListChecks: 'book', School: 'school', GraduationCap: 'school', Sparkles: 'xp', Medal: 'badge', Pencil: 'pencil', Search: 'lens', Building2: 'tower', Calculator: 'calc', PieChart: 'pie', FlaskConical: 'flask', Orbit: 'planet', Globe: 'globe', SpellCheck: 'abc', Languages: 'chat', Palette: 'palette', Music: 'music', Lightbulb: 'bulb', Fish: 'fish', Footprints: 'dino', Clock: 'clock', Rocket: 'rocket', Info: 'bulb', Image: 'palette', UserPlus: 'crew', Eye: 'spyglass' , Shuffle: 'dice', MessageCircle: 'chat', Flag: 'team', Castle: 'tower', PenLine: 'pencil', Mail: 'chat', TriangleAlert: 'bulb', CloudLightning: 'bolt' };
  const svg = n => { const id = P1[n] ? n : MAP[n]; return id ? `<svg viewBox="0 0 32 32" aria-hidden="true" overflow="visible">${P1[id]}</svg>` : ''; };

  /* a badge: a rope ring in wood, silver or gold around a colored disc, with one picture in it */
  const RING = { wood: ['#B5793F', '#8A5A2B', '#54301A'], silver: ['#D5DCE6', '#97A3B4', '#46556B'], gold: ['#FFD65C', '#D99E1F', '#8A5200'], none: ['#D5DCE6', '#B9C3D0', '#8391A6'] };
  function badge(pic, tier = 'gold', bg = S, off) {
    const [a, b, k] = RING[off ? 'none' : tier]; let rope = ''; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, x = 40 + Math.cos(t) * 32.5, y = 40 + Math.sin(t) * 32.5; rope += `<path d="M${(x - Math.cos(t + 0.9) * 4.6).toFixed(1)} ${(y - Math.sin(t + 0.9) * 4.6).toFixed(1)}L${(x + Math.cos(t + 0.9) * 4.6).toFixed(1)} ${(y + Math.sin(t + 0.9) * 4.6).toFixed(1)}" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/>`; }
    const id = P1[pic] ? pic : MAP[pic] || 'star';
    return `<svg viewBox="0 0 80 84" aria-hidden="true">${off ? '' : `<path d="M22 58L14 81L25 77L33 83L38 62Z" fill="${R}" stroke="${k}" stroke-width="2.6" stroke-linejoin="round"/><path d="M58 58L66 81L55 77L47 83L42 62Z" fill="${R}" stroke="${k}" stroke-width="2.6" stroke-linejoin="round"/>`}<circle cx="40" cy="40" r="37" fill="${a}" stroke="${k}" stroke-width="3"/>${rope}<circle cx="40" cy="40" r="27" fill="${off ? '#EEF2F6' : bg}" stroke="${k}" stroke-width="2.6"/><g transform="translate(20 20) scale(1.25)" ${off ? 'opacity=".32" style="filter:grayscale(1)"' : ''}>${P1[id]}</g></svg>`;
  }
  window.QI_PICS = { svg, badge, id: n => P1[n] ? n : MAP[n], has: n => !!(P1[n] || MAP[n]), all: Object.keys(P1) };
})();
