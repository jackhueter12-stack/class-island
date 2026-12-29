/* Tropiquiz: what every game screen is made of. The game fills the whole screen and the question sits on it, at the
   bottom. Or the question fills the screen and cuts to the game when you've answered: the teacher picks for a hosted
   game, and anyone can switch with the button at the top. Classic always does it the second way.
   Also here: "Do you know how to play?", asked before a game starts. */
(function () {
  const { useState, useEffect, useRef, useLayoutEffect } = React, { html, D, A, cx, fmt } = QI;

  /* how big the stage is, and how much of it the question covers. d: height of the panel at the bottom */
  QI.useStage = () => {
    const body = useRef(null), dock = useRef(null), [z, setZ] = useState({ w: innerWidth, H: Math.max(300, innerHeight - 64), d: 190 });
    useLayoutEffect(() => {
      const f = () => { const b = body.current; if (!b) return; const w = b.clientWidth, H = b.clientHeight, d = dock.current ? dock.current.offsetHeight : 0; setZ(o => o.w === w && o.H === H && Math.abs(o.d - d) < 10 ? o : { w, H, d }); };
      f(); if (!window.ResizeObserver) { addEventListener('resize', f); const t = setInterval(f, 400); return () => { removeEventListener('resize', f); clearInterval(t); }; }
      const ro = new ResizeObserver(f); ro.observe(body.current); if (dock.current) ro.observe(dock.current); return () => ro.disconnect();
    }, []);
    // a phone held sideways is too short to stack them, so there the question goes beside the game
    const side = z.H < 400 && z.w > 540, w = side ? z.w * 0.44 : z.w, h = side ? z.H : Math.max(140, z.H - z.d);
    // the biggest box of this shape that fits above the question
    const fit = (ratio, max = 9999, pad = 12) => { const W = Math.min(max, w - pad * 2, (h - pad * 2) * ratio), hh = W / ratio; return { position: 'absolute', width: W, height: hh, left: (w - W) / 2, top: Math.max(pad, (h - hh) / 2) }; };
    return { body, dock, w, h, H: z.H, side, fit };
  };

  QI.StageHud = ({ items }) => html`<div className="absolute left-3 top-3 sm:left-4 sm:top-4 z-[6] flex flex-wrap gap-2 pointer-events-none max-w-[62%]">${items.filter(Boolean).map(([l, v, hot]) => html`<span key=${l} className=${cx('inked px-3 py-1.5 leading-none text-ink', hot === 'sun' ? 'bg-sun' : hot ? 'bg-coral !text-white' : 'bg-white')}><span className="block text-sm sm:text-base">${l}</span><b key=${String(v)} className="block letter text-2xl sm:text-3xl leading-none tabular-nums mt-0.5 bump">${typeof v === 'number' ? fmt(v) : v}</b></span>`)}</div>`;
  /* who's ahead, small and out of the way. Always shows you */
  QI.LeadMini = ({ players, val, unit }) => {
    if (QI.Net.role === 'player' && QI.Net.opt.pv) return null;
    const all = players.slice().sort((a, b) => val(b) - val(a)), me = all.findIndex(p => p.me), rows = all.slice(0, 5); if (me > 4) rows[4] = all[me];
    return html`<div className="hidden lg:block absolute right-4 top-4 z-[6] w-[238px] inked bg-white p-1.5 pointer-events-none" aria-label="Who is ahead"><ol>${rows.map(p => html`<li key=${p.id} className=${cx('flex items-center gap-2 rounded-lg px-1.5 h-9 text-ink', p.me && 'bg-sun')}><span className="w-5 text-center text-base tabular-nums">${all.indexOf(p) + 1}</span><${QI.Critter} bare=${1} id=${p.critter} className="w-7 h-7 shrink-0" /><span className="flex-1 min-w-0 truncate text-[15px]">${p.me ? 'You' : p.n}</span><b className="tabular-nums text-base">${fmt(Math.round(val(p)))}</b></li>`)}</ol></div>`;
  };
  // where you are, for small screens that have no room for the list
  QI.RankChip = ({ players, val }) => { if (QI.Net.role === 'player' && QI.Net.opt.pv) return null; const n = players.length, r = players.slice().sort((a, b) => val(b) - val(a)).findIndex(p => p.me) + 1; return n > 1 && html`<span className="lg:hidden absolute right-3 top-3 z-[6] inked bg-sun text-ink px-3 py-1.5 leading-none pointer-events-none"><span className="block text-sm">Place</span><b key=${r} className="block letter text-2xl leading-none tabular-nums mt-0.5 bump">${r}<span className="text-base"> of ${n}</span></b></span>`; };

  /* ---------- directions ---------- */
  /* asks first. Yes: straight in. No: one direction at a time, with Next and Skip. start="cards" goes to the directions */
  QI.KnowHow = function KnowHow({ mode, onDone, start = 'ask', live, last = 'Play', who }) {
    const m = QI.modeOf(mode), steps = QI.howSteps(mode, live), [at, setAt] = useState(start === 'ask' ? -1 : 0), box = useRef(null), { sfx } = QI.useApp();
    useEffect(() => { const b = box.current && box.current.querySelector('[data-main]'); b && b.focus({ preventScroll: true }); }, [at]);
    const next = () => { sfx('pop'); if (at >= steps.length - 1) onDone(); else setAt(at + 1); }, s = steps[at];
    return ReactDOM.createPortal(html`<div ref=${box} className="fixed inset-0 z-[70] grid place-items-center p-4 overflow-y-auto fade-in" style=${{ background: 'rgba(12,60,68,.82)' }} role="dialog" aria-modal="true" aria-label=${at < 0 ? `Do you know how to play ${m.n}?` : `How to play ${m.n}`}>
      <div key=${at} className="w-full max-w-[560px] inked !border-4 bg-white text-ink text-center overflow-hidden pop-in">
        ${at < 0 ? html`<div className="h-[190px] sm:h-[230px] border-b-4 border-ink overflow-hidden relative"><${QI.Svg} svg=${A.modeArt(mode)} className="w-full h-full mode-crop" /></div><div className="p-5 sm:p-7"><h2 className="letter text-[34px] sm:text-[44px] leading-none">Do you know how to play ${m.n}?</h2><div className="grid grid-cols-2 gap-3 mt-6"><button type="button" data-main="1" onClick=${() => { sfx('pop'); onDone(); }} className="btn btn-yellow !h-[72px] !text-3xl focus-ring w-full">Yes</button><button type="button" onClick=${() => { sfx('pop'); setAt(0); }} className="btn btn-white !h-[72px] !text-3xl focus-ring w-full">No</button></div></div>`
        : html`<div className="p-5 sm:p-7"><div className="flex items-center justify-between gap-3 text-lg text-slate-600"><span>${m.n}</span><button type="button" onClick=${() => QI.say(s[1])} className="inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-slate-100 font-bold text-sm focus-ring"><${QI.Icon} n="Volume2" size=${16} />Read aloud</button></div>
          <span className="mx-auto mt-4 grid place-items-center w-40 h-40 sm:w-48 sm:h-48 rounded-[2.2rem] border-4 border-ink" style=${{ background: ['#CDEBF5', '#FFF1C4', '#D9F2CF', '#E3DBFA'][at % 4] }}><${QI.Pic} n=${s[0]} size=${120} /></span>
          <p className="text-[26px] sm:text-[32px] leading-tight mt-5 min-h-[2.5em] grid place-items-center [text-wrap:balance]">${s[1]}</p>
          <div className="flex justify-center gap-2 mt-3" role="img" aria-label=${`${at + 1} of ${steps.length}`}>${steps.map((_, i) => html`<i key=${i} className="w-3.5 h-3.5 rounded-full border-[3px] border-ink" style=${{ background: i <= at ? '#FFD65C' : '#fff' }}></i>`)}</div>
          <div className="grid grid-cols-[auto_1fr] gap-3 mt-5"><button type="button" data-esc="1" onClick=${() => { sfx('pop'); onDone(); }} className="btn btn-white !h-16 !px-7 !text-2xl focus-ring">Skip</button><button type="button" data-main="1" onClick=${next} className="btn btn-yellow !h-16 !text-2xl focus-ring">${at === steps.length - 1 ? last : 'Next'}</button></div></div>`}
      </div></div>`, document.body);
  };
})();
