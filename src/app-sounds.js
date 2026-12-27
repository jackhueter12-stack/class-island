/* Class Island: plays the sound effects. They're recordings of real instruments (marimba, thumb piano, wood blocks,
   shakers, claps), all in one small file, sounds.mp3. tools/make-sounds.py is how they were made.
   A sound with more than one take never plays the same one twice in a row. */
(function () {
  const get = f => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
  // unpacking a file doesn't need the speakers, so it can happen before anyone has touched the page
  const unpack = raw => new Promise((yes, no) => { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(1, 1, 44100), p = c.decodeAudioData(raw, yes, no); p && p.then && p.then(yes, no); });
  // some browsers add a sliver of silence at the front of an mp3. There's a tick .02 seconds in, so find it and line up
  const lineUp = b => { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * 0.2); for (let i = 0; i < n; i++) if (Math.abs(d[i]) > 0.25) return i / b.sampleRate - 0.02; return 0; };
  const bank = file => { let job = null, got = null; const load = () => job || (job = get(file).then(unpack).then(b => (got = { b, off: Math.max(0, lineUp(b)) })).catch(() => { setTimeout(() => { job = null; }, 20000); return null; })); return { load, get ready() { return got; } }; };
  const F = window.QI_SOUND_FILES || [], fx = QI.soundBank = bank(F[0]); QI.bandBank = bank(F[1]);

  /* plays one recording out of a bank. rate: 2 is an octave higher */
  QI.playAt = (ac, k, [at, len], out, { t = 0, v = 1, rate = 1, cut = 0 } = {}) => {
    const s = ac.createBufferSource(), g = ac.createGain(), w = t || ac.currentTime, d = Math.min(len, cut ? (cut + 0.12) * rate : len); s.buffer = k.b; s.playbackRate.value = rate; g.gain.setValueAtTime(v, w);
    if (cut && cut * rate < len) { g.gain.setValueAtTime(v, w + cut); g.gain.linearRampToValueAtTime(0, w + cut + 0.1); }
    s.connect(g).connect(out); s.start(w, at + k.off, d); return s;
  };

  const LOUD = 1.5, FREE = { click: 1, tick: 1, dig: 1, land: 1, splash: 1, n_throw: 1, n_hit: 1, n_clang: 1, n_die: 1, whoosh: 1 }, was = {}, last = {}; let live = 0, run = 0, ranAt = 0, bus = null, busOf = null;
  QI.playSound = k => {
    const M = window.QI_SOUNDS || {}, takes = M[k]; if (!takes) return; const b = fx.ready; if (!b) { fx.load(); return; }
    const ac = QI.audioCtx(); if (!ac) return; const now = performance.now(); if (now - (last[k] || -999) < 45 || live > 18) return; last[k] = now;
    if (busOf !== ac) { bus = ac.createDynamicsCompressor(); bus.threshold.value = -10; bus.ratio.value = 6; bus.attack.value = 0.002; bus.release.value = 0.12; bus.connect(ac.destination); busOf = ac; }
    let i;
    // right answers climb: each one in a row starts a little higher. A miss, or a long break, starts over
    if (k === 'good') { if (now - ranAt > 90000) run = 0; i = Math.min(run, takes.length - 1); run = run >= takes.length - 1 ? takes.length - 2 : run + 1; ranAt = now; }
    else { if (k === 'bad') run = 0; i = Math.floor(Math.random() * takes.length); if (takes.length > 1 && i === was[k]) i = (i + 1) % takes.length; }
    was[k] = i; live++; const s = QI.playAt(ac, b, takes[i], bus, { v: LOUD * QI.vol, rate: FREE[k] ? 0.96 + Math.random() * 0.08 : 1 }); s.onended = () => { live--; };
  };
  // fetched once the page has settled, so it never slows the first screen down
  const soon = () => setTimeout(() => { try { if (JSON.parse(localStorage.getItem('quest-island-proto-v1') || '{}').sound !== false) fx.load(); } catch (e) { fx.load(); } }, 900);
  document.readyState === 'complete' ? soon() : addEventListener('load', soon);
})();
