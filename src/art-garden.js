/* Class Island: the review garden. Every question you miss is planted here. A plant has four sizes before it flowers,
   one for each time you get it right, and every subject has its own flower. Same pen as the island things. */
(function () {
  const TH = window.QI_THINGS, { C, s, rp, el, puff, fl, ln, g, bloom } = TH.K;
  const mound = (w = 15) => s(`M${-w} 0C${-w + 1} -6 ${w - 1} -6 ${w} 0Q0 2.4 ${-w} 0Z`, C.soil, { in: fl(el(-6, -1.8, 1.1, 0.8) + el(5, -2.4, 1.1, 0.8), C.soil[3]) });
  const stem = (h, bend = 0) => ln(`M0 -3Q${bend} ${-h * 0.5} 0 ${-h}`, C.leaf[2], 4.6) + ln(`M0 -3Q${bend} ${-h * 0.5} 0 ${-h}`, C.leaf[0], 2.3);
  const leafL = (y, k = 1) => g(0, y, k, s('M0 0C-3 -8 -11 -10 -15 -7C-13 0 -6 3 0 0Z', C.leaf, { w: 1.5, in: ln('M0 0Q-7 -2 -12 -5.6', C.leaf[2], 1) })), leafR = (y, k = 1) => g(0, y, k, s('M0 0C3 -8 11 -10 15 -7C13 0 6 3 0 0Z', C.leaf, { w: 1.5, in: ln('M0 0Q7 -2 12 -5.6', C.leaf[2], 1) }));
  const bud = (y, c, k = 1) => g(0, y, k, s('M-5.4 2C-8 -6 -3 -12 0 -14C3 -12 8 -6 5.4 2Q0 5 -5.4 2Z', c, { w: 1.7, rgt: 2 }) + s('M-6 3C-7 -2 -5 -4 -3.4 -4.6L0 -1L3.4 -4.6C5 -4 7 -2 6 3Q0 7 -6 3Z', C.leaf, { w: 1.5 }));
  const petals = (n, r, w, c, turn = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360 / n + turn).toFixed(1)})">${s(`M0 0C${-w} ${-r * 0.35} ${-w} ${-r} 0 ${-r}C${w} ${-r} ${w} ${-r * 0.35} 0 0Z`, c, { w: 1.5 })}</g>`).join('');
  // one flower for each subject, drawn around (0, 0)
  const F = {
    math: () => petals(11, 15, 4.4, C.gold) + s(el(0, 0, 7), C.brown, { w: 1.7, in: fl([[-3, -2], [0, -4], [3, -1], [-1, 1], [2.4, 3], [-3, 3]].map(([x, y]) => el(x, y, 0.9)).join(''), C.brown[3]) }),
    science: () => s('M-12 7C-13 -8 -7 -15 0 -15C7 -15 13 -8 12 7L6 3L0 9L-6 3Z', C.blue, { w: 1.8, rgt: 5, in: ln('M-5 -8Q-7 -2 -7 2M4 -8Q6 -2 6 2', C.blue[1], 1.6) }) + ln('M0 9V12', C.gold[2], 3.4) + ln('M0 9V12', C.gold[0], 1.8) + s('M-5 -13Q0 -19 5 -13Q0 -10 -5 -13Z', C.leaf, { w: 1.4 }),
    ela: () => s('M-11 -12C-6 -10 -4 -12 0 -17C4 -12 6 -10 11 -12C14 0 9 9 0 9C-9 9 -14 0 -11 -12Z', C.red, { w: 1.8, rgt: 4, in: ln('M-4.6 -11.4Q-4 -2 0 2Q4 -2 4.6 -11.4', C.red[2], 1.5) }),
    social: () => petals(8, 14.5, 5, C.white) + s(el(0, 0, 5.6), C.gold, { w: 1.6 }),
    langs: () => petals(5, 15, 7.4, C.violet) + petals(5, 8, 3.4, C.pink, 36) + s(el(0, 0, 3.2), C.gold, { w: 1.3 })
  }, BUD = { math: 'gold', science: 'blue', ela: 'red', social: 'white', langs: 'violet' };
  const T = { g_seed: () => mound() + s('M-1 -4C-4 -7 -3 -12 0 -13.6C3 -12 4 -7 1 -4Z', C.brown, { w: 1.4, in: ln('M0 -11V-7', C.brown[3], 1) }), g_sprout: () => mound() + stem(13) + leafL(-11, 0.72) + leafR(-11, 0.72) };
  Object.keys(F).forEach(k => {
    T['g_bud_' + k] = () => mound() + stem(26) + leafL(-9, 0.86) + leafR(-13, 0.86) + bud(-26, C[BUD[k]], 0.74);
    T['g_open_' + k] = () => mound() + stem(33) + leafL(-9) + leafR(-15) + g(0, -36, 0.62, F[k]());
    T['g_flower_' + k] = () => mound() + stem(38) + leafL(-9) + leafR(-16) + g(0, -43, 1.02, F[k]());
  });
  T.g_can = () => ln('M-13 -20C-24 -26 -25 -4 -13 -5', C.teal[2], 5) + ln('M-13 -20C-24 -26 -25 -4 -13 -5', C.teal[0], 2.6) + s(rp([[10, -10], [24, -24], [27, -21], [12, -3]], 1), C.teal, { w: 1.7 }) + s(rp([[20, -27], [31, -20], [29, -17], [18, -24]], 1), C.gold, { w: 1.6 }) + s('M-14 -22H11L13 -1Q13 0 11.6 0H-14.6Q-16 0 -16 -1Z', C.teal, { rgt: 4, low: -5, in: fl('M-20 -17H20V-13H-20Z', C.gold[0]) }) + s(rp([[-15, -25], [12, -25], [12, -21], [-15, -21]], 1), C.teal, { w: 1.6 });
  TH.add(T, []);
  window.QI_GARDEN = { Math: 'math', Science: 'science', ELA: 'ela', 'Social Studies': 'social', Languages: 'langs' };
})();
