/* Class Island: the shared animations. Everything here is short (a fifth to three quarters of a second), starts
   from something the person did, never blocks a click, and is skipped in Calm mode or when the device asks for
   less motion. */
(function () {
  const still = () => QI.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate;
  const INK = '#2B2A3A';
  const layer = (html, css) => { const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;z-index:95;pointer-events:none;' + css; d.innerHTML = html; document.body.append(d); return d; };

  /* a yellow wave washes up over the page, the page changes behind it, and the wave rolls away */
  const crest = flip => `<svg viewBox="0 0 1200 60" preserveAspectRatio="none" style="display:block;width:100%;height:60px;${flip ? 'transform:scaleY(-1)' : ''}"><path d="M-10 64 V34 Q90 4 200 30 T420 28 T640 32 T860 26 T1080 32 T1230 26 V64Z" fill="#FFD65C" stroke="${INK}" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>`;
  const wave = () => layer(`${crest(false)}<div style="flex:1;background:#FFD65C;margin:-2px 0"></div>${crest(true)}`, 'left:0;right:0;top:-60px;bottom:-60px;display:flex;flex-direction:column;overflow:hidden;');
  const away = d => { const a = d.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-104%)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }); a.onfinish = () => d.remove(); setTimeout(() => d.remove(), 900); };
  let busy = false;
  QI.wipe = then => {
    if (still() || busy) { then(); return; }
    busy = true; const d = wave();
    d.animate([{ transform: 'translateY(104%)' }, { transform: 'translateY(0)' }], { duration: 240, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'forwards' });
    setTimeout(() => { busy = false; then(); setTimeout(() => away(d), 60); }, 240);
  };
  QI.washIn = () => { if (!still()) away(wave()); };

  /* little stars jump out of a right answer */
  const STAR = `<svg viewBox="-13 -13 26 26" width="100%" height="100%"><path d="M0 -11 L3.4 -3.6 L11 -3 L5 2.4 L7 10.4 L0 6 L-7 10.4 L-5 2.4 L-11 -3 L-3.4 -3.6Z" fill="#FFD65C" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
  QI.burst = (el, n = 9) => {
    if (!el || still()) return; const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.random() * 0.4, r = b.width * 0.42 + 26 + Math.random() * 34, s = 20 + Math.random() * 16, d = layer(STAR, `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;`);
      const X = Math.cos(a) * r, Y = Math.sin(a) * (b.height * 0.5 + 34);
      d.animate([{ transform: 'translate(0,0) scale(.3)', opacity: 1 }, { transform: `translate(${X}px,${Y}px) scale(1) rotate(${a * 60}deg)`, opacity: 1, offset: 0.6, easing: 'ease-in' }, { transform: `translate(${X * 1.08}px,${Y + 26}px) scale(.5) rotate(${a * 90}deg)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }).onfinish = () => d.remove();
      setTimeout(() => d.remove(), 1200);
    }
  };

  /* coins you just earned fly up to the counter at the top. The last tap is where they start. */
  let tap = null; addEventListener('pointerdown', e => { tap = [e.clientX, e.clientY, Date.now()]; }, { capture: true, passive: true });
  const COIN = `<svg viewBox="0 0 24 24" width="100%" height="100%"><circle cx="12" cy="12" r="10" fill="#FFD65C" stroke="${INK}" stroke-width="2.2"/><path d="M12 7.5 V16.5" stroke="#A87400" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  QI.flyCoins = (to, won) => {
    if (!to || still()) return; const t = to.getBoundingClientRect(); if (!t.width) return;
    const fresh = tap && Date.now() - tap[2] < 6000, x = fresh ? tap[0] : innerWidth / 2, y = fresh ? tap[1] : innerHeight * 0.6, n = Math.min(10, 3 + Math.round(won / 12)), s = 26;
    for (let i = 0; i < n; i++) {
      const d = layer(COIN, `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;`), sx = (Math.random() - 0.5) * 120, sy = (Math.random() - 0.5) * 70 - 20, X = t.left + t.width / 2 - x, Y = t.top + t.height / 2 - y;
      const a = d.animate([{ transform: 'translate(0,0) scale(.4)' }, { transform: `translate(${sx}px,${sy}px) scale(1.1)`, offset: 0.35, easing: 'cubic-bezier(.6,0,.8,.6)' }, { transform: `translate(${X}px,${Y}px) scale(.6)` }], { duration: 640, delay: i * 45, easing: 'cubic-bezier(.2,.9,.4,1)', fill: 'both' });
      a.onfinish = () => { d.remove(); if (i === 0) to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-2deg)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' }); };
      setTimeout(() => d.remove(), 2200);
    }
  };
})();

/* Hover boil: point at a button and it plays three slightly different drawings of itself, on a loop, like a cartoon.
   The words, size and place stay the same. The three drawings are in app.src.css (and app-home.js for the hand-drawn buttons). */
(function () {
  const FRAME = 230;
  let el = null, t = 0, k = 0;
  const still = () => QI.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = () => { clearInterval(t); t = 0; if (el) { el.removeAttribute('data-boil'); el.removeAttribute('data-wide'); } el = null; };
  const step = () => { if (!el || !el.isConnected || el.disabled) { off(); return; } k = k % 3 + 1; el.setAttribute('data-boil', k); };
  const on = b => { if (b === el) return; off(); if (!b || still()) return; el = b; k = 1; if (b.offsetWidth > 260) b.setAttribute('data-wide', ''); step(); t = setInterval(step, FRAME); };
  const find = e => { const b = e.target.closest && e.target.closest('button, a[href], [role="button"], summary'); return b && !b.disabled ? b : null; };
  addEventListener('pointerover', e => { if (e.pointerType !== 'touch') on(find(e)); });
  document.documentElement.addEventListener('pointerleave', off);
  // the same for someone moving through the page with the keyboard
  addEventListener('focusin', e => { const b = find(e); if (b && b.matches(':focus-visible')) on(b); });
  addEventListener('focusout', e => { if (el && e.target === el && !el.matches(':hover')) off(); });
})();
