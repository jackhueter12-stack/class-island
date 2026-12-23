/* Class Island: the picture icons. Drawn for this site on one 32-unit grid with one ink line, a flat fill and one
   lighter mark, so a coin, a hut and a trophy all look like they came out of the same box. Small line icons (arrows,
   a trash can, a close cross) still come from icons.js, because at 16 pixels a picture is only noise. */
(function () {
  const K = '#2B2A3A', Y = '#FFD65C', S = '#2C9FA9', D = '#0F5F69', W = '#FFFFFF', R = '#EF6A4C', G = '#55B551', GD = '#2F8F45', B = '#B5793F', BL = '#4A9BD6', SA = '#F7DA94', P = '#9A78D6', GR = '#C5CEDA', PK = '#F595AB';
  const st = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const f = (d, c) => `<path d="${d}" fill="${c}" ${st}/>`, l = (d, c = K, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st}/>`, r = (x, y, w, h, q, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}" ${st}/>`, n = (d, c) => `<path d="${d}" fill="${c}"/>`, dot = (x, y, q, c = K) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}"/>`;
  const star = (x, y, R1, c) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R1 * 0.48 : R1; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return f(d + 'Z', c); };
  const P1 = {
    hut: f('M6 15V27H26V15', '#FBEBC4') + r(13, 19, 6.5, 8, 1, B) + f('M2.5 16.5L16 4L29.5 16.5L25 18L20.5 15.5L16 18L11.5 15.5L7 18Z', R) + l('M12 9.5L10 12M20 9.5L22 12', '#B5452C', 1.6),
    isle: f('M3 24Q4 19 16 19Q28 19 29 24Q27 29 16 29Q5 29 3 24Z', SA) + f('M7 22Q9 18 16 18Q23 18 25 22Q21 25 16 25Q10 25 7 22Z', G) + f('M14.5 21Q17 15 15 9L17.5 8.5Q19.5 15 17.5 21.5Z', B) + f('M16 9Q9 4 5 10Q10 9 13 11Q9 12 9 16Q14 14 16 10Q19 14 24 15Q23 11 19.5 10.5Q23 8 27 10Q24 3 16 9Z', GD),
    pad: f('M9 9H23C28 9 30 15 30 20C30 26 25 26.5 22 22H10C7 26.5 2 26 2 20C2 15 4 9 9 9Z', S) + l('M10.5 13V18M8 15.5H13', W, 2.4) + dot(21, 17.4, 1.7, Y) + dot(24.4, 14.2, 1.7, Y) + dot(21, 12.6, 1.4, R),
    paw: f('M5.5 14L4.5 5.5L11.5 9.5Q16 8 20.5 9.5L27.5 5.5L26.5 14Q29 19 26 23.5Q22.5 28 16 28Q9.5 28 6 23.5Q3 19 5.5 14Z', '#F28B3C') + n('M7 22Q10 27 16 27Q22 27 25 22Q20 20 16 23Q12 20 7 22Z', '#FFF5E6') + dot(11.5, 17.5, 1.7) + dot(20.5, 17.5, 1.7) + n('M14 21H18L16 23.4Z', K),
    stall: r(5, 14, 22, 14, 1.5, '#FBEBC4') + r(8, 19, 16, 4.5, 1, B) + f('M3 13L6 5H26L29 13Q27.5 16.5 24.6 16.5Q21.8 16.5 20.3 13.5Q18.8 16.5 16 16.5Q13.2 16.5 11.7 13.5Q10.2 16.5 7.4 16.5Q4.5 16.5 3 13Z', R) + n('M11.7 13.5L12.8 6H19.2L20.3 13.5Q18.8 15.5 16 15.5Q13.2 15.5 11.7 13.5Z', W) + l('M11.7 13.5L12.8 5.5M20.3 13.5L19.2 5.5', K, 1.6),
    badge: f('M10 17L6 29L11.5 27L15 31L16 20Z', BL) + f('M22 17L26 29L20.5 27L17 31L16 20Z', BL) + o(16, 12, 10, Y) + star(16, 12.4, 6, W),
    school: r(4, 14, 24, 14, 1.5, '#FBEBC4') + f('M9.5 14V28H22.5V14L16 8Z', '#FFF5DE') + f('M8 15.5L16 7.5L24 15.5', 'none') + r(13.4, 20, 5.2, 8, 1, B) + r(6, 18, 2.6, 4, .5, BL) + r(23.4, 18, 2.6, 4, .5, BL) + o(16, 15.5, 2, W) + l('M16 7.5V2.5') + f('M16 2.5L22 4L16 6Z', R),
    cards: `<g transform="rotate(-10 14 16)">${r(5, 6, 16, 20, 2.5, S)}</g><g transform="rotate(7 18 17)">${r(10, 6, 16, 21, 2.5, W)}${l('M13.5 12H22.5M13.5 16.5H22.5M13.5 21H19', GR, 2.2)}</g>`,
    spyglass: `<g transform="rotate(-32 16 16)">${r(2.5, 12.5, 9, 7, 1.5, B)}${r(11, 11, 9, 10, 1.5, Y)}${r(19.5, 9, 9.5, 14, 2, B)}${l('M22 9.5V22.5', Y, 2)}</g>`,
    star: star(16, 17, 13, Y) + l('M11 14.5L15 13.5', W, 2),
    hour: f('M9 5H23V8Q23 12.5 18 16Q23 19.5 23 24V27H9V24Q9 19.5 14 16Q9 12.5 9 8Z', '#DFF3F6') + n('M11 25.6Q11 21 16 19Q21 21 21 25.6Z', Y) + n('M12 10H20Q18.5 13.5 16 15Q13.5 13.5 12 10Z', Y) + r(6.5, 3, 19, 3.6, 1.6, B) + r(6.5, 25.6, 19, 3.6, 1.6, B),
    chart: l('M4 28.5H28.5') + r(5.5, 18, 5.6, 10, 1.4, S) + r(13.2, 11.5, 5.6, 16.5, 1.4, Y) + r(20.9, 5, 5.6, 23, 1.4, R),
    coin: o(16, 16, 12.5, Y) + `<circle cx="16" cy="16" r="8.6" fill="none" stroke="#C8901C" stroke-width="2"/>` + l('M16 11.5V20.5', '#A87400', 3.2),
    xp: f('M16 2.5L20 10L28.5 7.5L25.5 15.5L31 21.5L22.8 22.8L20.5 30L16 24.5L11.5 30L9.2 22.8L1 21.5L6.5 15.5L3.5 7.5L12 10Z', Y) + o(16, 17, 5, W),
    bell: f('M16 4Q24 5 24 14Q24 20 27.5 23H4.5Q8 20 8 14Q8 5 16 4Z', Y) + f('M12.5 23.5Q13 28 16 28Q19 28 19.5 23.5Z', R) + l('M12 11Q12.5 8.5 14.5 7.8', W, 2) + dot(16, 3.4, 1.8),
    flame: f('M16 2.5Q18 8 22.5 12.5Q27 17 25.5 22.5Q23.5 29.5 16 29.5Q8.5 29.5 6.5 22.5Q5.5 17 9 13Q10.5 16 12.5 16Q12 9 16 2.5Z', '#F28B3C') + n('M16.2 14Q20.5 18.5 20.4 22.4Q20 27 16 27Q12 27 11.6 22.8Q11.7 20 14 18Q16 16.5 16.2 14Z', Y),
    gift: r(5, 14, 22, 14, 1.5, S) + r(3.5, 9.5, 25, 6, 1.5, S) + n('M14 10.5H18V27H14Z', Y) + l('M14 10V28M18 10V28', K, 1.6) + f('M16 9.5Q10 9.5 9 6Q9.5 2.5 13 4Q15.5 5.5 16 9.5Q16.5 5.5 19 4Q22.5 2.5 23 6Q22 9.5 16 9.5Z', R),
    cup: l('M8.5 7H4.5Q4 14 10 15.5M23.5 7H27.5Q28 14 22 15.5', K, 2.4) + f('M8 4H24Q24.5 17 16 19Q7.5 17 8 4Z', Y) + f('M14 18.5H18V24H14Z', Y) + r(9.5, 23.5, 13, 5, 1.5, B) + l('M12 7.5Q12 12 14 14.5', W, 2),
    clock: o(16, 17.5, 11.5, W) + l('M16 17.5V10.5M16 17.5L20.5 20', D, 2.6) + dot(16, 17.5, 1.5, R) + l('M7.5 6L4.5 9M24.5 6L27.5 9M16 6V3', K, 2.6),
    target: o(16, 16, 13, W) + `<circle cx="16" cy="16" r="9" fill="${R}"/><circle cx="16" cy="16" r="5.4" fill="${W}"/><circle cx="16" cy="16" r="2.4" fill="${R}"/>` + l('M16 16L26 6', K, 2.4) + f('M24.5 3L25 7L29 7.5L26.5 10L22.5 9.5L22 5.5Z', Y),
    book: f('M16 8Q10 4.5 3.5 6V25.5Q10 24 16 27.5Q22 24 28.5 25.5V6Q22 4.5 16 8Z', W) + n('M4.7 7Q10 6 15 9V25.6Q10 23 4.7 24.2Z', '#E4F4F4') + l('M16 8V27.5') + l('M7 11.5Q10 11.2 12.7 12.6M7 16Q10 15.7 12.7 17.1M19.3 12.6Q22 11.2 25 11.5M19.3 17.1Q22 15.7 25 16', S, 2),
    pack: l('M11.5 7Q11.5 2.5 16 2.5Q20.5 2.5 20.5 7', K, 2.6) + f('M6 14Q6 6 16 6Q26 6 26 14V25Q26 28.5 22.5 28.5H9.5Q6 28.5 6 25Z', R) + r(9.5, 17.5, 13, 8, 2, Y) + l('M9.5 20.5H22.5', K, 1.6) + l('M11 12H21', '#B5452C', 2),
    crew: o(9, 12, 5, '#F28B3C') + o(23, 12, 5, S) + f('M2.5 27Q2.5 18.5 9 18.5Q13 18.5 14 21M29.5 27Q29.5 18.5 23 18.5Q19 18.5 18 21', GR) + o(16, 13.5, 5.8, Y) + f('M7.5 29Q7.5 20.5 16 20.5Q24.5 20.5 24.5 29Z', BL),
    map: f('M3.5 7.5L11.5 4.5L20.5 7.5L28.5 4.5V24.5L20.5 27.5L11.5 24.5L3.5 27.5Z', SA) + n('M12.4 5.8L19.6 8.2V26L12.4 23.6Z', '#EBC572') + l('M11.5 4.5V24.5M20.5 7.5V27.5', K, 1.6) + l('M6 20Q8 14 12 16T19 13', GD, 2.2) + l('M22.5 11.5L26 15M26 11.5L22.5 15', R, 2.6),
    hammer: `<g transform="rotate(38 16 16)">${r(14, 11, 4.4, 19, 2, B)}${f('M6 4.5H23L26.5 8L23 12.5H9.5Q6 12.5 6 9Z', GR)}</g>`,
    leaf: f('M5 27Q2 10 15 6Q22 4 28 4Q29 18 21 24Q14 29 7 25', G) + l('M5 28Q10 17 21 11', K, 2) + l('M12 19V13.5M15.5 15.5H21', K, 1.6),
    key: o(10.5, 11, 7.5, Y) + o(10.5, 11, 2.6, W) + f('M15.5 14.5L28 26L25.5 28.5L22.5 26L20.5 28L18 25.5L20 23.5L13 17Z', Y),
    bolt: f('M18.5 2.5L6 18H14L11.5 29.5L26 12.5H17.5Z', Y),
    gem: f('M9 5H23L29 13L16 28.5L3 13Z', BL) + n('M9.8 6.4L12 12.4L16 6.4Z', '#BFE0F5') + l('M3 13H29M9 5L12 13L16 28.5L20 13L23 5', K, 1.6),
    swords: l('M8 24L24.5 5.5', GR, 4.4) + l('M24 24L7.5 5.5', GR, 4.4) + l('M5.5 20L12 26.5M26.5 20L20 26.5', B, 3.4) + l('M8 24L4.5 27.5M24 24L27.5 27.5', K, 3.4) + l('M9.6 22.3L24.5 5.5M22.4 22.3L7.5 5.5', W, 1.4),
    sail: f('M17 3.5Q27 9 27 19.5H17Z', W) + f('M14 6.5Q6.5 12 6 19.5H14Z', R) + l('M15.5 2.5V22', K, 2.4) + f('M3 21.5H29Q26.5 28.5 21 28.5H10.5Q5 28.5 3 21.5Z', B),
    volcano: f('M3 28L12 11H20L29 28Z', '#7A5B60') + n('M11.6 12L9.8 17.4Q12 19 12.6 16.4Q13.4 22 15.6 21Q17.8 19.6 18.2 15.6Q20.4 19 22 17L20.4 12Z', '#F2672E') + l('M12 11H20', K) + l('M16 8Q13.5 5.5 16 3M20.5 7.5Q19 5.5 21 4M11.5 7.5Q10 6 11.5 4', R, 2.2) + l('M3 28L12 11M20 11L29 28M3 28H29'),
    lens: l('M19.5 20L27.5 28', K, 6.4) + l('M20 20.5L27 27.5', B, 3) + o(13, 13, 9.5, '#DFF3F6') + l('M8 12.5Q8.7 8.7 12.3 8', W, 2.4),
    tower: f('M12 9H20L22.5 28.5H9.5Z', W) + n('M11.6 12.6H20.4L20.9 17H11.1ZM10.6 21H21.5L22 25.4H10Z', R) + l('M12 9H20L22.5 28.5H9.5Z') + r(11.5, 4.8, 9, 4.6, 1, Y) + f('M10.5 5L16 1.5L21.5 5Z', R) + l('M23.5 6L28 4.5M23.5 8L28 9.5M8.5 6L4 4.5M8.5 8L4 9.5', '#D99E1F', 2),
    gear: f('M13.4 2.8H18.6L19.4 6.4L22.4 7.7L25.6 5.8L29 10L26.4 12.8L26.9 16L30 18L28 23L24.4 22.6L22 24.8L22 28.6L16.8 29.6L14.8 26.4L11.5 25.8L8.5 28L4.4 24.8L5.8 21.3L4.2 18.3L1.6 16.5L2.8 11.5L6.5 11.3L8.6 8.7L8.4 5Z', GR) + o(16, 16, 4.6, W),
    flip: r(3, 8, 16, 19, 2.5, Y) + r(13, 5, 16, 19, 2.5, W) + l('M17.5 11H25M17.5 15.5H22.5', S, 2.2) + dot(8, 17.5, 1.6),
    dice: r(5, 5, 22, 22, 5, W) + dot(11, 11, 2.1, R) + dot(21, 21, 2.1, R) + dot(16, 16, 2.1, R) + dot(21, 11, 2.1, R) + dot(11, 21, 2.1, R),
    cal: r(4, 6.5, 24, 21.5, 3, W) + n('M5 9.5Q5 7.5 7 7.5H25Q27 7.5 27 9.5V12.6H5Z', R) + l('M4 13H28') + l('M10.5 4V9M21.5 4V9', K, 2.6) + n('M9 16.5H13V20H9ZM19 16.5H23V20H19ZM9 22H13V25.4H9Z', GR) + l('M14.5 22.5L17 25L23.5 20', GD, 2.8),
    hand: f('M9 17V8.5Q9 6.5 10.8 6.5Q12.6 6.5 12.6 8.5V5.5Q12.6 3.5 14.4 3.5Q16.2 3.5 16.2 5.5V7Q16.2 5 18 5Q19.8 5 19.8 7V9.5Q19.8 7.8 21.5 7.8Q23.2 7.8 23.2 9.8V20Q23.2 28.5 15.5 28.5Q10.5 28.5 8 23.5L4.8 17.5Q4 15.6 5.6 14.8Q7.2 14.2 8 15.6Z', Y) + l('M12.6 8.5V14M16.2 7V14M19.8 9.5V14.5', K, 1.7),
    brush: `<g transform="rotate(40 16 16)">${r(13.4, 1.5, 5.2, 15, 2.4, B)}${r(12, 15, 8, 4.5, 1, GR)}${f('M12 19.5H20Q21.5 25 16 31Q10.5 25 12 19.5Z', S)}</g>`,
    tree: f('M14.5 20L14 29H18L17.5 20Z', B) + f('M7 20Q2.5 17 5.5 12.5Q5.5 7 11 7Q14 1.5 19.5 4.5Q26 5 25.5 11Q30 15.5 25.5 20Q16 24 7 20Z', GD) + n('M8.5 13Q8.5 9 12.5 9Q14.5 5.5 18 6.8Q17.5 11 13.5 11.5Q12 14.6 8.5 13Z', G),
    path: f('M10 28.5Q4 21 13 17Q20 14 12.5 9.5Q9.5 7 13 3.5H18Q15.5 7 19 9.5Q27 15 19 19Q13.5 22 20.5 28.5Z', SA) + n('M3 8.5L6 4.5L8 8.5ZM24 6L27 3L28.5 6.5ZM24 25L27 21.5L29 25Z', G) + l('M12.5 13L16 13.4M14.5 19.8L18 18M12 24.5L15.8 24.4', '#C99B4B', 2),
    drop: f('M16 3Q25.5 14 25.5 20Q25.5 29 16 29Q6.5 29 6.5 20Q6.5 14 16 3Z', BL) + l('M11 20.5Q11.5 24.5 15 25', W, 2.4),
    roof: f('M3 21L16 6L29 21L24 22.5L20 19.5L16 22.5L12 19.5L8 22.5Z', R) + l('M11 13.5L9 17M16 10.5V15M21 13.5L23 17', '#B5452C', 2) + l('M7.5 25H24.5', B, 3),
    lock: l('M10 15V10.5Q10 4 16 4Q22 4 22 10.5V15', K, 5.6) + l('M10 15V10.5Q10 4 16 4Q22 4 22 10.5V15', GR, 2.4) + r(6, 14, 20, 14.5, 3, Y) + dot(16, 20, 2.2) + l('M16 21V24.5', K, 2.4),
    chat: f('M4 6.5H28V22H16L9.5 28V22H4Z', W) + dot(10.5, 14.3, 1.8, S) + dot(16, 14.3, 1.8, S) + dot(21.5, 14.3, 1.8, S),
    plus: o(16, 16, 12.5, S) + l('M16 10V22M10 16H22', W, 3.6),
    ok: o(16, 16, 12.5, G) + l('M10 16.5L14.3 21L22.5 11.5', W, 3.8),
    pencil: `<g transform="rotate(42 16 16)">${r(12, 1.5, 8, 5, 1.5, PK)}${r(12, 6, 8, 16, 0.5, Y)}${f('M12 22H20L16 30Z', '#FBEBC4')}${n('M14.6 27.2H17.4L16 30Z', K)}${l('M16 7.5V20.5', '#D99E1F', 1.8)}</g>`,
    crown: f('M4 24L3 9L10.5 15L16 5L21.5 15L29 9L28 24Z', Y) + r(4, 23.5, 24, 4.6, 1.5, Y) + dot(16, 19, 2, R) + dot(9.5, 20, 1.5, S) + dot(22.5, 20, 1.5, S),
    team: f('M6 28V5.5H17L15 9.5L17 13.5H8', R) + l('M6 4V29', K, 2.6) + f('M20 29V13H29L27.5 16L29 19H22', S) + l('M20 12V29', K, 2.6),
    fix: o(16, 16, 12.5, W) + l('M10 13.5Q12.5 9 17 9.5Q22 10.5 22.5 16M22 18.5Q19.5 23 15 22.5Q10 21.5 9.5 16', S, 3) + n('M19 14.5H26L22.5 19.5ZM13 17.5H6L9.5 12.5Z', S),
    smile: o(16, 16, 12.5, Y) + dot(11.5, 14, 1.8) + dot(20.5, 14, 1.8) + l('M10.5 19Q16 25 21.5 19', K, 2.4),
    calc: r(6, 3, 20, 26, 3, S) + r(9.5, 6.5, 13, 5.5, 1, '#DFF3F6') + [0, 1, 2].map(i => [0, 1, 2].map(j => dot(11 + i * 5, 16.4 + j * 4.4, 1.7, i === 2 && j === 2 ? R : W)).join('')).join(''),
    pie: o(15, 17, 11.5, Y) + f('M15 17V5.5A11.5 11.5 0 0 1 25 22.7Z', R) + f('M18.5 13V2A11 11 0 0 1 29 13Z', S) + l('M15 17L6.5 24.6', K, 2),
    flask: f('M12.5 4H19.5V12L27 25Q28.5 28.5 25 28.5H7Q3.5 28.5 5 25L12.5 12Z', '#DFF3F6') + n('M9 20H23L26 25.4Q26.6 27.4 24.8 27.4H7.2Q5.4 27.4 6 25.4Z', G) + dot(13, 23.6, 1.4, W) + dot(18, 21.8, 1, W) + dot(19.6, 25, 1.2, W) + l('M10.8 4H21.2', K, 3),
    planet: o(16, 16, 8.6, '#F2A93B') + n('M8.4 13.6Q16 17 23.8 12.4L24.4 15.4Q16 20 7.6 17Z', '#D9823F') + l('M9 21.5Q0 25.5 3 27.5Q8 30 20 22T29.5 6.5Q28 3 21.5 7.8', K, 4.4) + l('M9 21.5Q0 25.5 3 27.5Q8 30 20 22T29.5 6.5Q28 3 21.5 7.8', S, 1.8) + dot(5.5, 7, 1.2) + dot(26.5, 26.5, 1.2),
    globe: o(16, 14, 10.5, BL) + n('M9 8Q14 4 17 7Q16 11 12 12Q11 16 7.5 15.5Q5 12 9 8ZM17 13Q23 10 25.6 14Q24 20 19 22.5Q15.5 19 17 13Z', G) + `<circle cx="16" cy="14" r="10.5" fill="none" ${st}/>` + l('M27 7Q31 16 24 23.5Q17 28 9 25', K, 2.4) + l('M16 26.5V29.5M10.5 29.5H21.5', K, 2.8),
    abc: r(3, 4, 12, 12, 2, R) + r(17, 4, 12, 12, 2, Y) + r(10, 16.5, 12, 12, 2, S) + l('M6.4 13L9 7L11.6 13M7.4 11H10.6M20.5 7V13H23.4Q25.6 11.6 23.6 10Q25 7.4 22.8 7H20.5M18.4 20.6Q14.6 18.6 13.4 22.4Q14 26 18.4 24.6', K, 1.9),
    palette: f('M16 4Q29 4.5 29 15Q28.5 20.5 22.5 19.5Q18.5 19.5 20 23.5Q20.5 28.5 15 28Q3 26.5 3 16Q4 4.5 16 4Z', '#EBC590') + dot(10, 12, 2.2, R) + dot(16.5, 9, 2.2, Y) + dot(23, 12.4, 2.2, S) + dot(9, 19, 2.2, G),
    music: l('M12 24V7L26 4V20.5', K, 3) + f('M12 7L26 4V9L12 12Z', S) + `<ellipse cx="8.5" cy="24.5" rx="4.4" ry="3.5" fill="${R}" ${st}/><ellipse cx="22.5" cy="21" rx="4.4" ry="3.5" fill="${R}" ${st}/>`,
    bulb: f('M16 3Q25.5 3.5 25.5 12.5Q25.5 17 21 20.5V23H11V20.5Q6.5 17 6.5 12.5Q6.5 3.5 16 3Z', Y) + r(11, 22.5, 10, 6, 2, GR) + l('M13 13L16 16L19 13M16 16V22', '#B57F17', 1.8) + l('M11 8.5Q12.4 6.6 14.6 6.2', W, 2),
    fish: f('M3 16Q10 5.5 21 13L28.5 7.5V24.5L21 19Q10 26.5 3 16Z', BL) + f('M12 10.6Q15 4 19 5Q18.4 9 17.6 11.6Z', S) + dot(8.6, 15, 1.7) + l('M13.6 12.8Q15.4 16 13.6 19.2', K, 1.6),
    dino: f('M4 28V19Q4 11 12 12Q14 4.5 22 4.5Q29 4.5 29 10Q29 13.5 24 13.5H20Q22 18 21 22V28H16.5V24H11V28Z', G) + n('M5.4 17L3.4 13L8 13.6L8.6 9.8L12.2 12.2L13.4 7.6L16 9Z', GD) + dot(22.6, 8.4, 1.6) + l('M24 13.4H28', K, 1.6),
    rocket: f('M16 2Q24 9 23 21H9Q8 9 16 2Z', W) + f('M9 15L3.5 23L9.4 22ZM23 15L28.5 23L22.6 22Z', R) + o(16, 12.5, 3.2, BL) + f('M12.5 21.5H19.5L16 30Z', '#F2A93B'),
    face: o(16, 12, 7.5, Y) + f('M3.5 29.5Q3.5 19.5 16 19.5Q28.5 19.5 28.5 29.5Z', S) + dot(13.4, 11.8, 1.3) + dot(18.6, 11.8, 1.3)
  };
  window.QI_PICS_ART = P1;
  // which picture stands for each of the old line icons
  const MAP = { House: 'hut', Home: 'hut', TreePalm: 'isle', Gamepad2: 'pad', Package: 'paw', Store: 'stall', User: 'face', Users: 'crew', LayoutGrid: 'cards', Compass: 'spyglass', Star: 'star', History: 'hour', BarChart3: 'chart', TrendingUp: 'chart', Coins: 'coin', Award: 'badge', Bell: 'bell', Flame: 'flame', Gift: 'gift', Trophy: 'cup', Timer: 'clock', Target: 'target', BookOpen: 'book', Map: 'map', Hammer: 'hammer', Leaf: 'leaf', KeyRound: 'key', Zap: 'bolt', Gem: 'gem', Swords: 'swords', Sailboat: 'sail', Settings: 'gear', Layers: 'flip', Dices: 'dice', CalendarDays: 'cal', Hand: 'hand', Lock: 'lock', RefreshCw: 'fix', Smile: 'smile', Check: 'ok', CircleCheck: 'ok', Crown: 'crown', ListChecks: 'book', School: 'school', GraduationCap: 'school', Sparkles: 'xp', Medal: 'badge', Pencil: 'pencil', Search: 'lens', Building2: 'tower', Calculator: 'calc', PieChart: 'pie', FlaskConical: 'flask', Orbit: 'planet', Globe: 'globe', SpellCheck: 'abc', Languages: 'chat', Palette: 'palette', Music: 'music', Lightbulb: 'bulb', Fish: 'fish', Footprints: 'dino', Clock: 'clock', Rocket: 'rocket', Info: 'bulb', Image: 'palette', UserPlus: 'crew', Eye: 'spyglass' , Shuffle: 'dice', MessageCircle: 'chat', Flag: 'team', Castle: 'tower', PenLine: 'pencil', Mail: 'chat', TriangleAlert: 'bulb', CloudLightning: 'bolt', Lock: 'lock' };
  const svg = n => { const id = P1[n] ? n : MAP[n]; return id ? `<svg viewBox="0 0 32 32" aria-hidden="true" overflow="visible">${P1[id]}</svg>` : ''; };

  /* a badge: a rope ring in wood, silver or gold around a colored disc, with one picture in it */
  const RING = { wood: ['#B5793F', '#8A5A2B'], silver: ['#D5DCE6', '#97A3B4'], gold: ['#FFD65C', '#D99E1F'], none: ['#D5DCE6', '#B9C3D0'] };
  function badge(pic, tier = 'gold', bg = S, off) {
    const [a, b] = RING[off ? 'none' : tier]; let rope = ''; for (let i = 0; i < 20; i++) { const t = i / 20 * Math.PI * 2, x = 40 + Math.cos(t) * 32.5, y = 40 + Math.sin(t) * 32.5; rope += `<path d="M${(x - Math.cos(t + 0.9) * 4.6).toFixed(1)} ${(y - Math.sin(t + 0.9) * 4.6).toFixed(1)}L${(x + Math.cos(t + 0.9) * 4.6).toFixed(1)} ${(y + Math.sin(t + 0.9) * 4.6).toFixed(1)}" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/>`; }
    const id = P1[pic] ? pic : MAP[pic] || 'star';
    return `<svg viewBox="0 0 80 84" aria-hidden="true">${off ? '' : `<path d="M22 58L14 81L25 77L33 83L38 62Z" fill="${R}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M58 58L66 81L55 77L47 83L42 62Z" fill="${R}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`}<circle cx="40" cy="40" r="37" fill="${a}" stroke="${K}" stroke-width="3"/>${rope}<circle cx="40" cy="40" r="27" fill="${off ? '#EEF2F6' : bg}" stroke="${K}" stroke-width="2.6"/><g transform="translate(20 20) scale(1.25)" ${off ? 'opacity=".32" style="filter:grayscale(1)"' : ''}>${P1[id]}</g></svg>`;
  }
  window.QI_PICS = { svg, badge, id: n => P1[n] ? n : MAP[n], has: n => !!(P1[n] || MAP[n]), all: Object.keys(P1) };
})();
