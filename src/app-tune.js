/* Class Island: the music. Two tunes from one little band, played note by note from recordings of real instruments
   (music.mp3, see app-sounds.js). 'isle' has an ocarina, a thumb piano, a low marimba, a cajon and shakers. 'ninja', for
   Ninja Defense, has a Vietnamese zither and a big frame drum. Only a teacher's page may start it: see QI.useMusic in
   app-core.js. */
(function () {
  QI.tune = (() => {
    let vol = 1, ac = null, out = null, wet = null, timer = 0, n = 0, nt = 0, boss = false, style = 'isle';
    const MODES = { ninja: [[0, 2, 3, 7, 8], 62, 132, 1], isle: [[0, 2, 4, 7, 9], 60, 112, 0.45] }; let SC = MODES.isle[0], RT = 60;
    const mid = d => RT + 12 * Math.floor(d / 5) + SC[((d % 5) + 5) % 5], hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const grid = p => { const o = []; let i = 0; for (const [d, l] of p) { o[i] = [d, l]; i += l; } return o; };
    const GA = grid([[5, 4], [6, 2], [7, 2], [8, 6], [7, 2], [6, 4], [5, 4], [7, 8], [3, 4], [4, 4], [5, 4], [6, 4], [5, 16]]);
    const GB = grid([[8, 4], [9, 2], [8, 2], [7, 4], [6, 4], [7, 6], [6, 2], [5, 8], [4, 4], [5, 4], [6, 4], [8, 4], [7, 16]]);
    const GC = grid([[10, 2], [9, 2], [8, 4], [7, 2], [8, 2], [10, 8], [12, 4], [10, 4], [9, 4], [8, 4], [7, 6], [8, 2], [5, 16]]);
    const KOTO = [0, null, 2, 4, null, 2, 5, 4, 0, null, 2, 4, 7, 5, 4, 2], ROOT = [0, 0, 3, 4], TAI = 'D..kD.D.D..kD.kk', TAI2 = 'D.kkD.k.DDk.D.kk';
    function setup(a) { ac = a; out = ac.createGain(); out.gain.value = 0.0001; const comp = ac.createDynamicsCompressor(); out.connect(comp).connect(ac.destination); wet = ac.createGain(); wet.connect(out); const dly = ac.createDelay(), fb = ac.createGain(), back = ac.createGain(); dly.delayTime.value = 0.33; fb.gain.value = 0.28; back.gain.value = 0.22; wet.connect(dly); dly.connect(fb).connect(dly); dly.connect(back).connect(out); }
    // one note from the recording closest to it, sped up or slowed down to be in tune. d: when to let go of it
    const tone = (kit, m, t, v, d, to = out) => { const f = hz(m), all = window.QI_BAND[kit], q = all.reduce((a, b) => Math.abs(Math.log(b[2] / f)) < Math.abs(Math.log(a[2] / f)) ? b : a); QI.playAt(ac, QI.bandBank.ready, q, to, { t: t + Math.random() * 0.006, v: v * (0.92 + Math.random() * 0.16), rate: f / q[2], cut: d || 0 }); };
    const tap = (kit, t, v) => { const all = window.QI_BAND[kit]; QI.playAt(ac, QI.bandBank.ready, all[Math.floor(Math.random() * all.length)], out, { t: t + Math.random() * 0.004, v: v * (0.88 + Math.random() * 0.24) }); };
    function beat(i0, t, sp) {
      const i = i0 % 16, bar = (i0 >> 4) % 4, sec = (i0 >> 6) % 6, hot = boss || sec === 2 || sec === 3 || sec === 5, root = ROOT[bar];
      const mel = boss ? (sec % 2 ? GC : GB) : [GA, GA, GB, GC, GA, GB][sec], ev = mel[i0 % 64];
      const isle = style === 'isle';
      if (ev) { const d = ev[1] * sp; tone(isle ? 'flute' : 'zither', mid(ev[0]), t, isle ? 0.34 : 0.62, isle ? d * 0.92 : 0, wet); if (!isle && ev[1] >= 4) tone('flute', mid(ev[0]), t, 0.13, d * 0.9, wet); if (hot) tone('kalimba', mid(ev[0]) + 12, t, 0.2, 0, wet); }
      const k = KOTO[i]; if (k != null) tone(isle ? 'kalimba' : 'zither', mid(k + root) - 12, t, hot ? 0.3 : 0.36, 0, wet);
      if (i % 4 === 0) tone('bass', mid(root) - 12, t, hot ? 0.75 : 0.6); else if (hot && i % 4 === 2) tone('bass', mid(root) - 12, t, 0.45);
      const p = (hot ? TAI2 : TAI)[i]; if (p === 'D') tap(isle ? 'boom' : 'taiko', t, (i % 8 === 0 ? 0.5 : 0.32) * (isle ? 0.8 : 1.1)); else if (p === 'k') tap(isle ? 'bongo' : 'tok', t, isle ? 0.2 : 0.3);
      if (isle && i % 8 === 4) tap('tok', t, 0.16);
      if (hot && i % 2 === 1) tone('kalimba', mid([5, 7, 8, 10][(i >> 1) % 4] + root), t, 0.13);
      if (isle || hot) tap('shake', t, i % 4 === 2 ? 0.16 : 0.07);
      if (i0 % 64 === 0 && i0) tap('wash', t, 0.22);
    }
    return {
      start(a, s = 'isle') {
        if (!a) return; if (s !== style) { style = s; n = 0; boss = false; } SC = MODES[s][0]; RT = MODES[s][1]; if (ac !== a) { if (timer) clearInterval(timer); timer = 0; setup(a); }
        QI.bandBank.load(); if (timer) return; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.36 * vol, ac.currentTime, 0.3); nt = ac.currentTime + 0.08;
        timer = setInterval(() => { if (document.hidden || !QI.bandBank.ready) { nt = ac.currentTime + 0.1; return; } const sp = 60 / (boss ? 150 : MODES[style][2]) / 4; if (nt < ac.currentTime) nt = ac.currentTime + 0.05; while (nt < ac.currentTime + 0.25) { beat(n, nt, sp); n++; nt += sp; } }, 60);
      },
      volume(v) { vol = v; if (timer) out.gain.setTargetAtTime(0.36 * vol, ac.currentTime, 0.05); },
      get on() { return timer ? style : ''; },
      stop() { if (!timer) return; clearInterval(timer); timer = 0; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); },
      boss(b) { if (b && !boss) n = (Math.floor(n / 64) + 1) * 64; boss = b; },
      reset() { n = 0; boss = false; },
      // writes a stretch of a tune straight onto any audio context, for listening to it or testing it
      write(a, s, from, count) { const keep = [ac, out, wet, style, SC, RT]; style = s; SC = MODES[s][0]; RT = MODES[s][1]; setup(a); out.gain.value = 0.42; const sp = 60 / MODES[s][2] / 4; for (let i = 0; i < count; i++) beat(from + i, 0.05 + i * sp, sp); [ac, out, wet, style, SC, RT] = keep; return count * sp; }
    };
  })();
})();
