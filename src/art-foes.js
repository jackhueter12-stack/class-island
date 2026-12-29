/* Tropiquiz: everyone you play against. They are built from the very same parts as the characters in art-chars.js:
   one oval head, the same plain eyes, a darker outline in the same color, shade under the chin.
   Two things say "this one's trouble":
     the brows   two short slanted lines
     the key     the toys in Ninja Defense all have a gold wind-up key in the same spot
   A drawing is a list of layers, back to front: { d: draws it, a: how it moves, x, y: the joint it turns on }.
   Loaded before art.js, which hands over its pen. Same frame as the characters: middle on x 50, chin on y 94. */
window.QI_FOES = function ({ pen, el, inn, puff, P }) {
  const { HEAD, OVAL, W, ink, head, eyes, oval, nose, cloth, SHADE } = P;
  const brow = (k, w = 4.4) => k.pair(p => p.l('M17 47.4 L33.4 53.6', w));
  const frown = (k, w = 8, y = 76) => k.l(`M${50 - w} ${y} Q50 ${y - w * 0.8} ${50 + w} ${y}`, 3);
  const KEY = { a: 'key', x: 100, y: 62, d: k => { k.ink('#8A5200').rope('M84 62 H103', '#E0A21E', 4.6, 2.8); k.s(el(112, 50.6, 10.4, 11.6), '#FFD65C', '', W).s(el(112, 73.4, 10.4, 11.6), '#FFD65C', '', W).s(el(112.6, 50.6, 3.4, 4.2), '#C98518', '', 2).s(el(112.6, 73.4, 3.4, 4.2), '#C98518', '', 2); } };
  const slit = 'M-4 50.6 Q50 42 104 50.6 V71 Q50 77 -4 71Z';                       // the gap in a ninja hood
  const hood = (k, c, o, skin) => { ink(k, o); head(k, c, `<path d="${slit}" fill="${skin}" stroke="${o}" stroke-width="2.8"/>`); };
  const teeth = 'M28 54 V63.6 L34 71 L39.4 63.6 L44.7 71 L50 63.6 L55.3 71 L60.6 63.6 L66 71 L72 63.6 V54Z';

  const DRAW = {
    /* ---------- Ninja Defense: the wind-up toys ---------- */
    straw: [KEY,
      { a: 'hop', d: k => { ink(k, '#8F5F10');
        k.s('M20 60 L-8 48 L0 58 L-13 63 L0 69 L-7 80 L22 78Z', '#E0B048', '', W);
        head(k, '#F6D27A', '<path d="M22 40 L20 58 M36 34 L35 44 M64 34 L65 44 M78 40 L80 58 M14 74 L20 84 M86 74 L80 84 M38 82 L39 92 M62 82 L61 92" stroke="#D9A940" stroke-width="2.6" fill="none"/>');
        eyes(k); brow(k); k.l('M36 74 H64 M42 70.6 V77.4 M50 70.6 V77.4 M58 70.6 V77.4', 2.8);
        k.ink('#6B3F1A').s('M-7 41 C10 30 32 10 45 -12 C47.6 -15.6 52.4 -15.6 55 -12 C68 10 90 30 107 41 C90 52 10 52 -7 41Z', '#C98B4E', '<path d="M50 -14 V50 M46 -10 L22 48 M54 -10 L78 48 M42 -4 L0 42 M58 -4 L100 42" stroke="#A76B33" stroke-width="2.4" fill="none"/>', W); } }],
    daruma: [
      { a: 'roll', x: 50, y: 60, d: k => { ink(k, '#8E1F1A');
        head(k, '#E8503F', inn('M50 47 C41 36 15 39 14 60 C13.6 76 32 84 50 84 C68 84 86.4 76 86 60 C85 39 59 36 50 47Z', '#FFF1DC') + '<path d="M36 33 Q43 27 50 34 Q57 27 64 33" fill="none" stroke="#FFD65C" stroke-width="3.6" stroke-linecap="round"/>');
        eyes(k); k.ink('#2B2630').pair(p => p.s('M13 52 C17 42 31 42 41 52.4 C32 50 22 50.4 13 52Z', '#3A3541', '', 2.4)); ink(k, '#8E1F1A'); frown(k, 8, 76);
        k.pair(p => p.l('M27 70 Q31 76 37 74', 3.4, '#E0A21E')); } }],
    umb: [KEY,
      { a: 'bob', d: k => { ink(k, '#1F4F86'); head(k, '#7DB2E6', cloth('#FFFFFF', '#1F4F86') + inn(el(50, 40.6, 5), '#E8503F')); eyes(k); brow(k); frown(k); } }],
    umbs: [{ a: 'shield', d: k => { k.ink('#6B3F1A').rope('M2 60 H15', '#C98B4E', 4.4, 2.8);
        k.s('M4 2 C-22 8 -38 30 -40 60 C-38 88 -22 108 4 113 Q-4 100 1 87 Q-6 74 0 60 Q-6 45 1 31 Q-4 16 4 2Z', '#F2604E', '<path d="M-7 0 C-16 20 -19 40 -19 60 C-19 80 -16 98 -7 118 L12 118 V-4Z" fill="#FFE2A8"/><path d="M-40 60 C-30 43 -16 34 1 31 M-40 60 C-28 59 -14 60 0 60 M-40 60 C-30 77 -16 85 1 87" fill="none" stroke="#8E2217" stroke-width="2.4"/>', W); k.ink('#8E2217').l('M4 2 C-22 8 -38 30 -40 60 C-38 88 -22 108 4 113 Q-4 100 1 87 Q-6 74 0 60 Q-6 45 1 31 Q-4 16 4 2Z', W); k.ink('#8A5200').s(el(-41, 60, 4.4), '#FFD65C', '', 2.8); } }],
    kite: [
      { a: 'tail', x: 50, y: 88, d: k => { k.ink('#8E2217').l('M50 88 Q62 98 53 108 Q44 118 55 128', 3).s('M51 104 L41 98 L42 109Z', '#FFD65C', '', 2.4).s('M52 105 L63 100 L61 111Z', '#FFD65C', '', 2.4); } },
      { a: 'none', d: k => { k.ink('#8E2217').s('M50 -44 L122 34 L50 112 L-22 34Z', '#F2604E', inn('M50 -44 L122 34 H50Z M50 112 L-22 34 H50Z', '#FFE2A8') + '<path d="M50 -44 V112 M-22 34 H122" stroke="#8E2217" stroke-width="2.8"/>', W); } },
      { a: 'none', d: k => { hood(k, '#3FA28C', '#14493E', '#F6D3B4'); eyes(k); brow(k); k.l('M40 84 Q50 80 60 84', 2.6); } }],
    shadow: [
      { a: 'none', d: k => { k.ink('#23213A').rope('M70 40 L93 5', '#4A4668', 7, 3).s('M80 12 L101 25 L97.4 31 L76.6 18Z', '#FFD65C', '', 2.8); } }, KEY,
      { a: 'bob', d: k => { hood(k, '#5B5684', '#23213A', '#F6D3B4'); k.ink('#23213A').s('M24 30 Q50 24 76 30 L74 42 Q50 36.6 26 42Z', '#C9D3E0', inn('M34 24 L42 24 L34 46 L28 46Z', '#FFFFFF'), 2.8); eyes(k); brow(k); k.l('M40 84 Q50 80 60 84', 2.6); } }],
    drum: [KEY,
      { a: 'bob', d: k => { ink(k, '#7E1F18'); head(k, '#D9513F', `<path d="${el(50, 60, 36, 27.4)}" fill="#FFF1DC" stroke="#7E1F18" stroke-width="2.8"/>` + inn([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * Math.PI / 6 + 0.26; return el(+(50 + Math.cos(a) * 39.6).toFixed(1), +(60.4 + Math.sin(a) * 30.6).toFixed(1), 2.5); }).join(''), '#FFD65C')); eyes(k); brow(k); k.s('M42 71 C44 73 56 73 58 71 C58.4 77.6 55 80 50 80 C45 80 41.6 77.6 42 71Z', '#7E2F3C', '', 2.6); } },
      { a: 'stickL', x: 14, y: 40, d: k => { k.ink('#6B3F1A').rope('M14 40 L-13 8', '#F6D27A', 5, 2.8).s(el(-15, 5, 7), '#FFFFFF', '', 2.8); } },
      { a: 'stickR', x: 86, y: 40, d: k => { k.ink('#6B3F1A').rope('M86 40 L113 8', '#F6D27A', 5, 2.8).s(el(115, 5, 7), '#FFFFFF', '', 2.8); } }],
    twin: [KEY,
      { a: 'sway', x: 50, y: 94, d: k => { ink(k, '#54303C'); k.s(el(50, 18, 14.5, 12), '#5A4450', '', W); head(k, '#FBE3C4', `<path d="M-4 14 H104 V74 C94 74 87 66 85 52 C70 47 60 42 50 34 C40 42 30 47 15 52 C13 66 6 74 -4 74Z" fill="#5A4450" stroke="#54303C" stroke-width="2.8"/>` + inn('M-4 86 Q50 77 104 86 V100 H-4Z', '#E0567A'));
        eyes(k); brow(k, 3.6); k.s(el(50, 71.4, 4.2, 3.2), '#D9513F', '', 2.4);
        k.ink('#9A1F45'); [0, 72, 144, 216, 288].forEach(a => { const r = (a - 90) * Math.PI / 180; k.s(el(+(76 + Math.cos(r) * 6.6).toFixed(1), +(31 + Math.sin(r) * 6.6).toFixed(1), 5.6), '#F0567A', '', 2.4); }); k.s(el(76, 31, 3.8), '#FFD65C', '', 2.2); } }],
    kettle: [
      { a: 'none', d: k => { k.ink('#3C4E5A').rope('M13 46 C6 4 34 -14 50 -14 C66 -14 94 4 87 46', '#B87C42', 5.6, 3); k.s('M24 72 C6 70 2 50 -12 36 L-1 24 C12 34 18 44 34 46Z', '#7F97A6', '', W).s('M-15 38 C-17 34 -4 20 0 21.6 C3 25 -10 40 -15 38Z', '#A9BDC9', '', W); } }, KEY,
      { a: 'bob', d: k => { ink(k, '#3C4E5A'); head(k, '#8FA8B7', '<path d="M8 82 Q50 94 92 82" stroke="#6D8695" stroke-width="3" fill="none"/>'); eyes(k); brow(k); k.l('M42 71 Q50 77 58 71', 3); k.ink('#1F6B2B').s('M71 66 h7 v7 h7 v7 h-7 v7 h-7 v-7 h-7 v-7 h7z', '#5BC24C', '', 2.8); } },
      { a: 'lid', d: k => { k.ink('#3C4E5A').s(el(50, 14, 7.4), '#FFD65C', '', W).s('M17 36 C18 24 33 19 50 19 C67 19 82 24 83 36 C70 42 30 42 17 36Z', '#A9BDC9', inn('M28 27 Q40 22 52 22 L50 27 Q38 27 28 32Z', '#C9D8E1'), W); } }],
    lion: [KEY,
      { a: 'mane', x: 50, y: 60, d: k => { k.ink('#8A5200').s(puff(50, 55, 53, 45, 13, 1.16, 0.2), '#FFF1DC', '', W); k.s(puff(50, 9, 13, 11, 6, 1.2, 0), '#FFD65C', '', W); } },
      { a: 'bob', d: k => { ink(k, '#8E1F1A'); head(k, '#E8503F', inn('M50 24 L60 36 L50 47 L40 36Z', '#2FA065') + '<path d="M50 24 L60 36 L50 47 L40 36Z" stroke="#8E1F1A" stroke-width="2.4" fill="none"/>'); eyes(k); k.ink('#8A5200').pair(p => p.s('M10 51 C12 38 28 35 42 47.6 C38 50.4 34 49.4 30 48.4 C28 52 22 51 20 48.8 C17 52 13 53 10 51Z', '#FFD65C', '', 2.8)); ink(k, '#8E1F1A'); k.s(OVAL, '#7E2F3C', inn(teeth, '#FFFFFF'), W); k.ink('#8A5200').s('M43 57.4 Q50 53 57 57.4 Q56 64 50 64.4 Q44 64 43 57.4Z', '#FFD65C', '', 2.8); } }],
    boss: [
      { a: 'none', d: k => { k.ink('#1B2346').pair(p => p.s('M24 30 C2 36 -19 58 -27 90 C-10 97 8 94 24 86Z', '#4A5AA0', '<path d="M-24 66 Q0 74 26 62 M-32 82 Q0 90 26 76 M-10 50 Q8 56 26 48" stroke="#FFD65C" stroke-width="3.4" fill="none"/>', W)); } }, { ...KEY, big: 1 },
      { a: 'bob', d: k => { ink(k, '#6E1512'); head(k, '#D9483A', '<path d="M14 74 Q24 72 30 80 M86 74 Q76 72 70 80" stroke="#A82A20" stroke-width="3.4" fill="none"/>'); eyes(k);
        k.s(OVAL, '#5E1414', inn(teeth, '#FFFFFF') + inn('M36 86 L40 74 L44 86Z M56 86 L60 74 L64 86Z', '#FFFFFF'), W);
        k.ink('#8A97AB').pair(p => p.s('M47.6 61.6 C41 59.6 32 68 15 79 C27 80.4 41 76 47.6 68Z', '#FFFFFF', '', 2.8));
        k.ink('#1B2346').s('M4 50 C2 18 24 -2 50 -2 C76 -2 98 18 96 50 Q50 33 4 50Z', '#4A5AA0', '<path d="M50 -4 V44 M30 0 C22 14 20 28 20 48 M70 0 C78 14 80 28 80 48" stroke="#33407C" stroke-width="3.4" fill="none"/>', W);
        k.ink('#8A5200').s('M-1 52 Q50 30 101 52 L98 59 Q50 39.6 2 59Z', '#FFD65C', '', W);
        k.s('M50 35 C28 32 8 8 13 -28 C22 -8 36 2 50 4 C64 2 78 -8 87 -28 C92 8 72 32 50 35Z', '#FFD65C', inn('M50 35 C28 32 8 8 13 -28 C16 4 32 24 50 26 C68 24 84 4 87 -28 C92 8 72 32 50 35Z', '#F0B52E'), W).ink('#8E1F1A').s(el(50, 21, 8.4), '#E8503F', '', 2.8); } },
      { a: 'sword', x: -26, y: 82, d: k => { k.ink('#4A586E').s('M-31 72 C-42 40 -42 4 -28 -34 C-22 2 -20 38 -20 72Z', '#E4EBF3', inn('M-31 74 C-42 40 -42 4 -28 -34 C-31 4 -29 40 -26 74Z', '#C3CEDC'), W); k.ink('#8A5200').s('M-42 71 H-10 V79 H-42Z', '#FFD65C', '', 2.8); k.ink('#6E1512').rope('M-26 82 V98', '#D9483A', 6, 2.8); } }],

    /* ---------- the bosses of Boss Battle ---------- */
    storm: [
      { a: 'puff', x: 50, y: 60, d: k => { ['M4 82 L-12 104 H-2 L-7 122 L15 99 H4 L11 82Z', 'M92 82 L78 101 H88 L84 116 L103 96 H93 L99 82Z'].forEach(b => k.ink('#8A5200').s(b, '#FFD65C', '', W)); k.ink('#3C4967').s('M-12 90 C-38 90 -42 58 -18 53 C-26 24 4 6 24 17 C32 -12 72 -14 82 13 C108 4 130 28 119 53 C142 58 138 90 112 90Z', '#8E9DBD', inn('M-40 74 C0 86 100 86 140 74 V100 H-40Z', '#7C8BAD') + inn('M-22 60 C-16 46 0 44 8 52 C-4 50 -14 54 -22 60Z M30 16 C36 0 58 -4 66 6 C52 2 40 6 30 16Z', '#A9B6D1'), W); } },
      { a: 'none', d: k => { ink(k, '#3C4967'); eyes(k); brow(k, 5); k.s(OVAL, '#3A3157', inn(teeth, '#FFFFFF'), W); } }],
    kraken: [
      { a: 'armL', x: 14, y: 84, d: k => { k.ink('#7A1F48').rope('M22 88 C-8 92 -34 74 -30 44 C-28 26 -8 24 -8 38 C-8 46 -18 46 -18 40', '#E8708F', 11, 3.2); k.f(el(-16, 82, 2.6) + el(-25, 70, 2.6) + el(-29.6, 56, 2.6), '#FFC4D2'); } },
      { a: 'armR', x: 86, y: 84, d: k => { k.ink('#7A1F48').rope('M78 88 C108 92 134 74 130 44 C128 26 108 24 108 38 C108 46 118 46 118 40', '#E8708F', 11, 3.2); k.f(el(116, 82, 2.6) + el(125, 70, 2.6) + el(129.6, 56, 2.6), '#FFC4D2'); } },
      { a: 'none', d: k => { ink(k, '#7A1F48'); k.s('M50 -36 C66 -22 82 6 86 34 C98 44 102 62 97 76 C91 91 72 97 50 97 C28 97 9 91 3 76 C-2 62 2 44 14 34 C18 6 34 -22 50 -36Z', '#E8708F', SHADE() + inn(el(38, 2, 5, 6.4) + el(58, -8, 4, 5) + el(64, 14, 5.6, 6.8) + el(45, 22, 3.6, 4.4) + el(16, 74, 3) + el(25, 81, 2.4) + el(84, 74, 3) + el(75, 81, 2.4), '#CF4F74'), W); eyes(k); brow(k, 5); k.s(OVAL, '#5E1838', inn(teeth, '#FFFFFF'), W); } }],
    volcano: [
      { a: 'smoke', x: 50, y: -10, d: k => { k.ink('#5F5660').s(puff(36, -30, 13, 10, 6, 1.2), '#B9AFB9', '', W).s(puff(62, -38, 16, 12, 7, 1.2), '#CFC6CF', '', W); } },
      { a: 'none', d: k => { ink(k, '#4E2C28'); k.s('M32 -14 Q50 -8 68 -14 C80 14 104 48 116 90 C80 100 20 100 -16 90 C-4 48 20 14 32 -14Z', '#96655A', inn('M96 40 L116 90 L92 96 C94 74 92 56 84 36Z', '#7C4F46'), W);
        k.ink('#9A2E0C').s('M31 -15 C40 -21 60 -21 69 -15 C73 -4 78 8 82 18 C82 28 74 28 73 20 C71 12 66 14 66 24 C66 40 54 40 54 26 C54 16 46 16 45 24 C44 32 35 32 35 22 C35 14 28 14 26 22 C24 28 16 26 19 17 C23 6 28 -6 31 -15Z', '#FF8A3D', inn('M36 -17 C44 -20 56 -20 64 -17 C66 -10 62 -4 50 -4 C38 -4 34 -10 36 -17Z', '#FFD65C'), W);
        ink(k, '#4E2C28'); eyes(k); brow(k, 5); k.s(OVAL, '#7A1F10', inn('M30 80 C36 72 42 78 50 73 C58 78 64 72 70 80 V90 H30Z', '#FF8A3D') + inn(teeth, '#FFFFFF'), W); } }],
    yeti: [
      { a: 'puff', x: 50, y: 60, d: k => { k.ink('#3A6C92').pair(p => p.s('M24 26 C8 22 -4 8 -2 -14 C10 -8 26 2 34 16Z', '#F3E3BE', '<path d="M-4 0 Q8 2 14 -6 M4 14 Q16 14 22 4" stroke="#3A6C92" stroke-width="2.4" fill="none"/>', W)); k.s(puff(50, 54, 55, 45, 15, 1.13, 0.1), '#F2F9FE', inn('M-20 74 C10 104 90 104 120 74 V120 H-20Z', '#D3E7F5') + '<path d="M38 12 q6 8 12 1 M54 14 q6 7 11 0" stroke="#BBD8EA" stroke-width="3" fill="none" stroke-linecap="round"/>', W); } },
      { a: 'none', d: k => { ink(k, '#3A6C92'); k.f('M50 40 C41 28 12 32 8 57 C6 78 28 91 50 91 C72 91 94 78 92 57 C88 32 59 28 50 40Z', '#A8D3EF').f('M9 66 C14 82 32 91 50 91 C68 91 86 82 91 66 C82 78 66 84 50 84 C34 84 18 78 9 66Z', '#8CC4E8'); eyes(k); brow(k, 5); k.s(OVAL, '#234A6B', inn(teeth, '#FFFFFF'), W); k.pair(p => p.s('M20 88 L27 109 L34 91Z', '#CBE9FA', '', 2.8)); k.s('M43 92 L50 116 L57 92Z', '#CBE9FA', '', 2.8); } }],

    /* ---------- one for each of the other games that has somebody in the way ---------- */
    lava: [   // Lava Climb: comes up with the lava
      { a: 'puff', x: 50, y: 90, d: k => { k.ink('#9A2E0C').s('M4 62 C-6 42 6 30 10 14 C18 22 21 26 22 32 C24 14 36 4 40 -14 C51 -4 55 8 55 18 C60 12 64 8 66 0 C76 10 78 22 78 32 C83 28 87 24 89 16 C97 32 106 44 96 62Z', '#FFB03A', '', W); } },
      { a: 'none', d: k => { ink(k, '#9A2E0C'); head(k, '#FF7A38', inn(el(26, 40, 6, 4.4) + el(36, 35, 2.6, 2), '#FFC06A')); eyes(k); brow(k); k.s('M37 67 C42 70 58 70 63 67 C64 78 58 82.4 50 82.4 C42 82.4 36 78 37 67Z', '#7A1F10', inn(el(50, 83, 8, 5), '#FFD65C'), W); } }],
    puffer: [ // Treasure Dive: bumps you when you miss, and the gold goes everywhere
      { a: 'none', d: k => { ink(k, '#8A5200'); let d = ''; for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 14, b = a + Math.PI / 14, p = (r, q, s) => `${(50 + Math.cos(q) * r * s).toFixed(1)} ${(60 + Math.sin(q) * r * 0.8).toFixed(1)}`; d += (i ? 'L' : 'M') + p(58, a, 1) + ' L' + p(44, b, 1) + ' '; } k.s(d + 'Z', '#FFE08A', '', W); k.pair(p => p.s('M8 62 C-8 50 -18 56 -20 64 C-18 74 -6 78 10 72Z', '#FF9A2B', '', W)); } },
      { a: 'none', d: k => { ink(k, '#8A5200'); head(k, '#FFC63A', inn('M-4 80 C16 66 84 66 104 80 V100 H-4Z', '#FFF6DC') + inn(el(34, 40, 4, 3) + el(50, 35, 3.4, 2.6) + el(66, 40, 4, 3), '#E0921E')); eyes(k); brow(k); k.s(el(50, 72, 6.4, 5.4), '#7E2F3C', '', W); } }],
    safe: [   // Code Breaker: the safe that won't open
      { a: 'none', d: k => { const o = '#33405C'; k.ink(o).pair(p => p.s('M12 88 H30 V99 H12Z', '#53627F', '', W)); ink(k, o);
        k.s('M14 -6 H86 C93 -6 98 -1 98 6 V82 C98 89 93 94 86 94 H14 C7 94 2 89 2 82 V6 C2 -1 7 -6 14 -6Z', '#7F91B0', inn('M-2 82 H102 V100 H-2Z', '#677896'), W); } },
      { a: 'door', x: 12, y: 44, d: k => { const o = '#33405C'; ink(k, o);
        k.s('M19 4 H81 C86 4 89 7 89 12 V76 C89 81 86 84 81 84 H19 C14 84 11 81 11 76 V12 C11 7 14 4 19 4Z', '#A9B9D2', inn('M8 74 H92 V90 H8Z', '#93A4BF') + inn('M14 7 H34 L17 34 V7Z', '#C3D0E4'), W);
        k.f([[19.4, 12.4], [80.6, 12.4], [19.4, 75.6], [80.6, 75.6]].map(([x, y]) => el(x, y, 2.5)).join(''), o);
        k.eyes(35, 21, 4.4); k.pair(p => p.l('M20 22.6 L35.4 28.6', 4.4)); k.ink('#8A5200').rope('M50 39 V71 M34 55 H66', '#FFD65C', 4, 2.8).s(el(50, 55, 9.6), '#FFD65C', inn(el(50, 55, 3.6), '#C98518'), W); } }],
    safeOpen: [
      { a: 'none', d: k => { const o = '#33405C'; k.ink(o).pair(p => p.s('M12 88 H30 V99 H12Z', '#53627F', '', W)); ink(k, o);
        k.s('M14 -6 H86 C93 -6 98 -1 98 6 V82 C98 89 93 94 86 94 H14 C7 94 2 89 2 82 V6 C2 -1 7 -6 14 -6Z', '#7F91B0', inn('M-2 82 H102 V100 H-2Z', '#677896'), W).s('M17 6 H83 V82 H17Z', '#33405C', '', W);
        k.ink('#8A5200'); [[34, 74], [50, 76], [66, 74], [42, 65], [58, 65], [50, 56]].forEach(([x, y]) => k.s(el(x, y, 10, 7), '#FFD65C', inn(el(x - 2, y - 1.6, 5, 2.6), '#FFEFA8'), 2.8)); } },
      { a: 'none', d: k => { ink(k, '#33405C'); k.s('M85 2 L122 -8 C126 -8 128 -6 128 -2 V88 C128 93 126 95 122 95 L85 86Z', '#A9B9D2', inn('M80 74 L130 82 V100 H80Z', '#93A4BF'), W); k.f(el(99, 32, 3.4, 4.8) + el(116, 31, 3.4, 5), '#231F29'); k.l('M99 48 Q108 58 117 48', 3); } }]
  };

  const cache = {};
  // [{ s: the drawing, a, x, y }], back to front
  const layers = id => cache[id] || (cache[id] = DRAW[id].map((q, i) => { const k = pen(false, `f${id}${i}`); q.d(k); return { ...q, s: k.done() }; }));
  // one picture. With move on, each layer gets a class so the page can bring it to life.
  const svg = (id, move, box = '-40 -46 180 180', more = '') => `<svg viewBox="${box}" overflow="visible" aria-hidden="true">${id.split('+').flatMap(layers).map(q => move && q.a !== 'none' ? `<g class="fz fz-${q.a}" style="transform-origin:${q.x === undefined ? 50 : q.x}px ${q.y === undefined ? 94 : q.y}px">${q.s}</g>` : q.s).join('')}${more}</svg>`;
  return { layers, svg, has: id => !!DRAW[id] };
};
