/* Class Island: the music. Two tunes from one little band (flute, plucked strings, drums), played note by note, so there
   are no sound files. 'isle' is the bright one, 'ninja' is for Ninja Defense. Only a teacher's page may start it: see
   QI.useMusic in app-core.js. */
(function () {
  QI.tune = (() => {
    let vol = 1, ac = null, out = null, dly = null, NB = null, timer = 0, n = 0, nt = 0, boss = false, style = 'isle'; const cache = {};
    const MODES = { ninja: [[0, 2, 3, 7, 8], 62, 132, 1], isle: [[0, 2, 4, 7, 9], 60, 112, 0.45] }; let SC = MODES.isle[0], RT = 60;
    const mid = d => RT + 12 * Math.floor(d / 5) + SC[((d % 5) + 5) % 5], hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const grid = p => { const o = []; let i = 0; for (const [d, l] of p) { o[i] = [d, l]; i += l; } return o; };
    const GA = grid([[5, 4], [6, 2], [7, 2], [8, 6], [7, 2], [6, 4], [5, 4], [7, 8], [3, 4], [4, 4], [5, 4], [6, 4], [5, 16]]);
    const GB = grid([[8, 4], [9, 2], [8, 2], [7, 4], [6, 4], [7, 6], [6, 2], [5, 8], [4, 4], [5, 4], [6, 4], [8, 4], [7, 16]]);
    const GC = grid([[10, 2], [9, 2], [8, 4], [7, 2], [8, 2], [10, 8], [12, 4], [10, 4], [9, 4], [8, 4], [7, 6], [8, 2], [5, 16]]);
    const KOTO = [0, null, 2, 4, null, 2, 5, 4, 0, null, 2, 4, 7, 5, 4, 2], ROOT = [0, 0, 3, 4], TAI = 'D..kD.D.D..kD.kk', TAI2 = 'D.kkD.k.DDk.D.kk';
    function setup(a) { ac = a; out = ac.createGain(); out.gain.value = 0.0001; const comp = ac.createDynamicsCompressor(); out.connect(comp).connect(ac.destination); dly = ac.createDelay(); dly.delayTime.value = 0.33; const fb = ac.createGain(); fb.gain.value = 0.3; const wet = ac.createGain(); wet.gain.value = 0.32; dly.connect(fb).connect(dly); dly.connect(wet).connect(out); }
    function env(t, v, a, hold, rel, dest) { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, hold)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + rel); g.connect(dest || out); return g; }
    function noise(t, v, d, fq, type) { if (!NB) { NB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = env(t, v, 0.002, 0.004, d); s.buffer = NB; f.type = type || 'highpass'; f.frequency.value = fq; s.connect(f).connect(g); s.start(t, Math.random() * 0.5, d + 0.1); }
    function flute(m, t, d) {
      const f = hz(m), g = env(t, 0.1, 0.05, d * 0.82, 0.16); g.connect(dly); const end = t + d + 0.3;
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(d > 0.35 ? f * 0.014 : f * 0.004, t + Math.min(d, 0.5)); lfo.connect(lg); lfo.start(t); lfo.stop(end);
      for (const [k, a, ty] of [[1, 0.9, 'sine'], [1, 0.2, 'triangle'], [2, 0.16, 'sine'], [3, 0.05, 'sine']]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = ty; q.gain.value = a; o.frequency.setValueAtTime(f * k * 0.95, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.06); lg.connect(o.frequency); o.connect(q).connect(g); o.start(t); o.stop(end); }
      noise(t, 0.03, 0.12, Math.min(6000, f * 2), 'bandpass');
    }
    function koto(m, t, v) {
      let b = cache[m];
      if (!b) { const r = ac.sampleRate, len = Math.floor(r * 1.2), p = Math.max(2, Math.round(r / hz(m))); b = cache[m] = ac.createBuffer(1, len, r); const d = b.getChannelData(0); for (let i = 0; i < p; i++) d[i] = (Math.random() * 2 - 1) * (i < p * 0.3 ? 1 : 0.6); for (let i = p; i < len; i++) d[i] = 0.996 * 0.5 * (d[i - p] + (i - p - 1 >= 0 ? d[i - p - 1] : 0)); let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(d[i])); for (let i = 0; i < len; i++) d[i] = d[i] / pk * Math.min(1, (len - i) / (r * 0.08)); }
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(out); const w = ac.createGain(); w.gain.value = 0.4; g.connect(w).connect(dly); s.start(t);
    }
    function osc(type, m, t, d, v, a = 0.004) { const o = ac.createOscillator(), g = env(t, v, a, d * 0.6, 0.08); o.type = type; o.frequency.value = hz(m); o.connect(g); o.start(t); o.stop(t + d + 0.12); }
    function don(t, v, f = 150) { const o = ac.createOscillator(), g = env(t, v, 0.002, 0.03, 0.38); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.38, t + 0.18); o.connect(g); o.start(t); o.stop(t + 0.5); noise(t, v * 0.25, 0.05, 900, 'lowpass'); }
    function ka(t, v) { const o = ac.createOscillator(), g = env(t, v, 0.001, 0.004, 0.05); o.type = 'square'; o.frequency.setValueAtTime(1150, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.05); o.connect(g); o.start(t); o.stop(t + 0.1); noise(t, v * 0.6, 0.03, 3000); }
    function beat(i0, t, sp) {
      const i = i0 % 16, bar = (i0 >> 4) % 4, sec = (i0 >> 6) % 6, hot = boss || sec === 2 || sec === 3 || sec === 5, root = ROOT[bar];
      const mel = boss ? (sec % 2 ? GC : GB) : [GA, GA, GB, GC, GA, GB][sec], ev = mel[i0 % 64];
      if (ev) { flute(mid(ev[0]), t, ev[1] * sp); if (hot) osc('square', mid(ev[0]) + 12, t, ev[1] * sp * 0.7, 0.014); }
      const k = KOTO[i]; if (k != null) koto(mid(k + root) - 12, t, hot ? 0.2 : 0.26);
      if (i % 4 === 0) osc('triangle', mid(root) - 24, t, sp * 3, hot ? 0.2 : 0.15); else if (hot && i % 4 === 2) osc('triangle', mid(root) - 24, t, sp, 0.13);
      const p = (hot ? TAI2 : TAI)[i], dv = MODES[style][3]; if (p === 'D') don(t, (i % 8 === 0 ? 0.55 : 0.34) * dv, style === 'isle' ? 110 : 150); else if (p === 'k') ka(t, 0.05);
      if (hot && i % 2 === 1) osc('square', mid([5, 7, 8, 10][(i >> 1) % 4] + root) + 12, t, sp * 0.6, 0.018);
      if (hot) noise(t, i % 2 ? 0.012 : 0.026, 0.03, 8000);
      if (i0 % 64 === 0 && i0) noise(t, 0.06, 0.8, 5000);
    }
    return {
      start(a, s = 'isle') {
        if (!a) return; if (s !== style) { style = s; n = 0; boss = false; } SC = MODES[s][0]; RT = MODES[s][1]; if (ac !== a) { if (timer) clearInterval(timer); timer = 0; setup(a); }
        if (timer) return; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.42 * vol, ac.currentTime, 0.3); nt = ac.currentTime + 0.08;
        timer = setInterval(() => { if (document.hidden) { nt = ac.currentTime + 0.1; return; } const sp = 60 / (boss ? 150 : MODES[style][2]) / 4; if (nt < ac.currentTime) nt = ac.currentTime + 0.05; while (nt < ac.currentTime + 0.25) { beat(n, nt, sp); n++; nt += sp; } }, 60);
      },
      volume(v) { vol = v; if (timer) out.gain.setTargetAtTime(0.42 * vol, ac.currentTime, 0.05); },
      get on() { return timer ? style : ''; },
      stop() { if (!timer) return; clearInterval(timer); timer = 0; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); },
      boss(b) { if (b && !boss) n = (Math.floor(n / 64) + 1) * 64; boss = b; },
      reset() { n = 0; boss = false; }
    };
  })();
})();
