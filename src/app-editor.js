/* Class Island prototype: question set creator and editor. */
(function () {
  const { useState, useRef } = React;
  const { html, D, cx } = QI;
  const COLORS = [['#18808A', 'Sea'], ['#0F5F69', 'Deep sea'], ['#2A74B0', 'Sky'], ['#8A63C7', 'Violet'], ['#E9AE36', 'Gold'], ['#2F8A4B', 'Palm'], ['#D2553A', 'Coral'], ['#2B3A55', 'Night']];
  const ICONS = D.ICONS = ['Calculator', 'PieChart', 'FlaskConical', 'Orbit', 'Globe', 'Map', 'BookOpen', 'SpellCheck', 'Languages', 'Palette', 'Music', 'Lightbulb', 'Fish', 'Footprints', 'Clock', 'Rocket'];
  const blankQ = () => QI.blankQ();
  const issues = q => { const out = []; if (!q.q.trim()) out.push('Add the question'); if (q.type === 'order') { if (q.a.filter(a => a.trim()).length < 3) out.push('Add at least 3 things'); return out; } if (q.type === 'short') { if (!q.a[0] || !q.a[0].trim()) out.push('Add the answer'); return out; } if (q.a.filter(a => a.trim()).length < 2) out.push('Add at least 2 answers'); if (!q.a[q.c] || !q.a[q.c].trim()) out.push('The correct answer is empty'); return out; };
  const KINDS = [['mc', 'Multiple choice'], ['tf', 'True or false'], ['short', 'Type the answer'], ['order', 'Put in order']];
  const setKind = (x, k) => { x.type = k; if (k === 'tf') { x.a = ['True', 'False']; x.c = Math.min(x.c, 1); } else { if (x.a[0] === 'True' && x.a[1] === 'False') x.a = ['', '', '', '']; const r = x.a[x.c] || ''; if (k === 'short') { x.a = [r]; x.c = 0; } else if (k === 'order') { while (x.a.length < 3) x.a.push(''); x.c = 0; } else { x.a = x.a.slice(0, 4); while (x.a.length < 4) x.a.push(''); } } };

  function shrink(file, max = 640) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82)); }; img.onerror = rej; img.src = r.result; };
      r.onerror = rej; r.readAsDataURL(file);
    });
  }

  function QCard({ q, i, n, set, onDup, onDel, onMove }) {
    const file = useRef(null);
    const { toast } = QI.useApp();
    const probs = issues(q);
    const onFile = async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; if (!f.type.startsWith('image/')) { toast('That file isn\u2019t an image.', 'bad'); return; } try { const url = await shrink(f); set(x => { x.img = url; }); } catch (err) { toast('Couldn\u2019t read that image.', 'bad'); } };
    return html`<article id=${'q-' + i} className="card p-4 sm:p-6 grid gap-4 scroll-mt-28 min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="h-9 px-3 rounded-xl bg-brand text-white font-display font-bold grid place-items-center">Question ${i + 1}</span>
        ${probs.length ? html`<span className="inline-flex items-center gap-1 text-sm font-bold text-[#7A5600]"><${QI.Icon} n="Info" size=${16} />${probs[0]}</span>` : html`<span className="inline-flex items-center gap-1 text-sm font-bold text-leaf"><${QI.Icon} n="CircleCheck" size=${16} />Ready</span>`}
        <label className="sr-only" htmlFor=${'k' + i}>Question type</label><select id=${'k' + i} value=${q.type || 'mc'} onChange=${e => { const v = e.target.value; set(x => setKind(x, v)); }} className="h-10 px-3 rounded-xl bg-slate-100 font-bold text-ink focus-ring cursor-pointer">${KINDS.map(([v, n]) => html`<option key=${v} value=${v}>${n}</option>`)}</select>
        <label className="sr-only" htmlFor=${'l' + i}>Difficulty</label><select id=${'l' + i} value=${q.lv || 1} title="Hard questions give extra XP and materials" onChange=${e => { const v = +e.target.value; set(x => { x.lv = v; }); }} className="h-10 px-3 rounded-xl bg-slate-100 font-bold text-ink focus-ring cursor-pointer"><option value="1">Easy</option><option value="2">Medium</option><option value="3">Hard</option></select>
        <div className="ml-auto flex items-center gap-1.5">
          <label className="sr-only" htmlFor=${'t' + i}>Time limit</label>
          <span className="relative"><${QI.Icon} n="Timer" size=${16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" /><select id=${'t' + i} value=${q.t} onChange=${e => set(x => { x.t = +e.target.value; })} className="h-10 pl-9 pr-3 rounded-xl bg-slate-100 font-bold text-ink focus-ring cursor-pointer">${[5, 10, 20, 30, 60, 90].map(s => html`<option key=${s} value=${s}>${s} seconds</option>`)}</select></span>
          <button type="button" className="icon-btn" onClick=${() => onMove(-1)} disabled=${i === 0} aria-label="Move up"><${QI.Icon} n="ArrowUp" size=${18} /></button>
          <button type="button" className="icon-btn" onClick=${() => onMove(1)} disabled=${i === n - 1} aria-label="Move down"><${QI.Icon} n="ArrowDown" size=${18} /></button>
          <button type="button" className="icon-btn" onClick=${onDup} aria-label="Duplicate question"><${QI.Icon} n="Copy" size=${18} /></button>
          <button type="button" className="icon-btn hover:!text-[#C43D3D]" onClick=${onDel} disabled=${n === 1} aria-label="Delete question"><${QI.Icon} n="Trash2" size=${18} /></button>
        </div>
      </div>
      <label className="sr-only" htmlFor=${'qt' + i}>Question ${i + 1}</label>
      <textarea id=${'qt' + i} rows="2" maxLength="180" value=${q.q} onInput=${e => set(x => { x.q = e.target.value; })} placeholder="Type your question here" className="w-full rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-brand focus:bg-white outline-none px-5 py-4 font-display font-bold text-xl sm:text-2xl text-ink text-center resize-none placeholder:text-slate-500"></textarea>
      ${q.img ? html`<div className="relative w-fit mx-auto"><img src=${q.img} alt="Question image" className="max-h-48 rounded-2xl" /><button type="button" onClick=${() => set(x => { x.img = null; })} className="absolute -top-2 -right-2 w-9 h-9 rounded-full bg-coral text-white grid place-items-center shadow focus-ring" aria-label="Remove image"><${QI.Icon} n="X" size=${18} /></button></div>`
        : html`<button type="button" onClick=${() => file.current.click()} className="w-full sm:w-auto sm:mx-auto flex items-center justify-center gap-2 h-20 sm:px-16 rounded-2xl border-2 border-dashed border-slate-200 text-slate-600 font-bold hover:border-brand hover:text-brand focus-ring"><${QI.Icon} n="Image" />Add an image (optional)</button>`}
      <input ref=${file} type="file" accept="image/*" className="hidden" onChange=${onFile} />
      ${q.type === 'order' ? html`<div className="grid gap-2"><p className="font-bold text-ink">Write them in the right order. Students see them mixed up.</p>${q.a.map((a, k) => html`<div key=${k} className="flex items-center gap-2"><span className="w-10 h-10 shrink-0 rounded-full border-[3px] border-ink bg-sun grid place-items-center text-lg">${k + 1}</span><label className="sr-only" htmlFor=${'a' + i + k}>Number ${k + 1}</label><input id=${'a' + i + k} value=${a} maxLength="60" onInput=${e => { const v = e.target.value; set(x => { x.a[k] = v; }); }} placeholder=${k ? 'Then' : 'First'} className="flex-1 min-w-0 h-12 px-4 rounded-xl border-2 border-slate-300 font-bold text-lg outline-none focus:border-brand" />${q.a.length > 3 && html`<button type="button" className="icon-btn !h-12" aria-label=${'Remove number ' + (k + 1)} onClick=${() => set(x => { x.a.splice(k, 1); })}><${QI.Icon} n="X" size=${18} /></button>`}</div>`)}${q.a.length < 6 && html`<button type="button" onClick=${() => set(x => { x.a.push(''); })} className="w-fit py-2 font-bold text-brand underline underline-offset-2 focus-ring rounded">Add another</button>`}</div>` : q.type === 'short' ? html`<div className="grid gap-2"><p className="font-bold text-ink">Answers that count as right</p>${q.a.map((a, k) => html`<div key=${k} className="flex gap-2"><label className="sr-only" htmlFor=${'a' + i + k}>Accepted answer ${k + 1}</label><input id=${'a' + i + k} value=${a} maxLength="60" onInput=${e => { const v = e.target.value; set(x => { x.a[k] = v; }); }} placeholder=${k ? 'Another way to say it' : 'The answer'} className="flex-1 min-w-0 h-12 px-4 rounded-xl border-2 border-slate-300 font-bold text-lg outline-none focus:border-brand" />${k > 0 && html`<button type="button" className="icon-btn !h-12" aria-label="Remove this answer" onClick=${() => set(x => { x.a.splice(k, 1); })}><${QI.Icon} n="X" size=${18} /></button>`}</div>`)}${q.a.length < 5 && html`<button type="button" onClick=${() => set(x => { x.a.push(''); })} className="w-fit py-2 font-bold text-brand underline underline-offset-2 focus-ring rounded">Add another way to say it</button>`}<p className="text-sm text-slate-600 font-semibold">Capital letters, extra spaces and accents don\u2019t matter.</p></div>` : html`<div className="grid sm:grid-cols-2 gap-3">
        ${q.a.map((a, k) => html`<div key=${k} className="answer-box" style=${{ '--c': QI.ANS[k].c, '--d': QI.ANS[k].d }}>
          <span className="ans-shape shrink-0"><${QI.Icon} n=${QI.ANS[k].shape} size=${18} stroke=${3} /></span>
          <label className="sr-only" htmlFor=${'a' + i + k}>${QI.ANS[k].name} answer</label>
          <input id=${'a' + i + k} value=${a} maxLength="80" readOnly=${q.type === 'tf'} onInput=${e => set(x => { x.a[k] = e.target.value; })} placeholder=${k < 2 ? `Answer ${k + 1}` : `Answer ${k + 1} (optional)`} className="flex-1 min-w-0 h-11 bg-transparent outline-none font-bold text-lg placeholder:opacity-70" />
          <button type="button" onClick=${() => set(x => { x.c = k; })} aria-pressed=${q.c === k} aria-label=${q.c === k ? 'This is the correct answer' : 'Mark as the correct answer'} className=${cx('w-10 h-10 shrink-0 rounded-full grid place-items-center border-[3px] transition focus-ring', q.c === k ? 'bg-white text-leaf border-white scale-110' : 'border-white/70 text-transparent hover:text-white/70')}><${QI.Icon} n="Check" size=${22} stroke=${3.4} /></button>
        </div>`)}
      </div>`}
      <label className="field" htmlFor=${'x' + i}>Why it\u2019s right <span className="text-sm font-semibold text-slate-600">Students see this after they answer. Optional, but it helps a lot.</span><input id=${'x' + i} value=${q.x || ''} maxLength="200" onInput=${e => { const v = e.target.value; set(x => { x.x = v; }); }} /></label>
    </article>`;
  }

  QI.Editor = function Editor() {
    const { S, up, go, toast, sfx } = QI.useApp();
    const editId = S.ctx.editId;
    const orig = editId !== 'new' && S.sets.find(s => s.id === editId);
    const [d, setD] = useState(() => orig ? QI.clone(orig) : S.ctx.draft && editId === 'new' ? QI.clone(S.ctx.draft) : { id: 's' + Date.now(), title: '', subject: 'Math', color: '#18808A', icon: 'Calculator', edited: 0, plays: 0, fav: false, questions: [blankQ()] });
    const [err, setErr] = useState(''), [more, setMore] = useState(false), start = useRef(JSON.stringify(d)), [leave, setLeave] = useState(false);
    const back = () => { if (JSON.stringify(d) !== start.current) setLeave(true); else go('sets'); };
    const coverFile = useRef(null);
    const upd = fn => setD(p => { const n = QI.clone(p); fn(n); return n; });
    const setQ = i => fn => upd(x => fn(x.questions[i]));
    const bad = d.questions.filter(q => issues(q).length).length;
    const save = (thenHost) => {
      if (!d.title.trim()) { setErr('Give your set a title.'); sfx('bad'); document.getElementById('set-title').focus(); return; }
      const clean = { ...d, title: d.title.trim(), edited: 0 };
      up(s => { const k = s.sets.findIndex(x => x.id === d.id); if (k >= 0) s.sets[k] = clean; else s.sets.unshift(clean); s.ctx.draft = null; });
      sfx('win'); toast(bad ? `Saved. ${bad} ${bad === 1 ? 'question needs' : 'questions need'} a fix before ${bad === 1 ? 'it shows' : 'they show'} up in games.` : 'Set saved!', bad ? 'info' : 'good');
      if (thenHost) go('hostSelect', { hostSetId: d.id }); else go('sets');
    };
    const addQ = () => { upd(x => { x.questions.push(blankQ()); }); sfx('pop'); setTimeout(() => { const el = document.getElementById('q-' + d.questions.length); el && el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el && el.querySelector('textarea').focus({ preventScroll: true }); }, 60); };
    const onCover = async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f || !f.type.startsWith('image/')) return; const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const k = Math.min(1, 800 / img.width), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); upd(x => { x.cover = c.toDataURL('image/jpeg', 0.8); }); }; img.src = r.result; }; r.readAsDataURL(f); };
    return html`<div className="min-h-full">
      <header className="bar bar-wave sticky top-0 z-30">
        <div className="max-w-[1300px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3">
          <${QI.Btn} kind="white" icon="ChevronLeft" onClick=${back}>My Sets</${QI.Btn}>
          <h1 className="sr-only">Edit question set</h1><label className="sr-only" htmlFor="set-title">Set title</label>
          <input id="set-title" value=${d.title} maxLength="60" onInput=${e => { setErr(''); upd(x => { x.title = e.target.value; }); }} placeholder="Untitled set" className=${cx('flex-1 min-w-[180px] h-12 px-4 rounded-2xl font-display font-bold text-2xl text-ink outline-none focus:bg-slate-50 placeholder:text-slate-300', err && 'ring-4 ring-coral/30')} />
          <span className="text-sm font-bold text-slate-600 hidden md:block">${d.questions.length} ${d.questions.length === 1 ? 'question' : 'questions'}${bad ? `, ${bad} to fix` : ''}</span>
          <${QI.Btn} kind="green" icon="Check" onClick=${() => save(false)}>Save</${QI.Btn}>
          <${QI.Btn} kind="teal" icon="Play" onClick=${() => save(true)}>Save and host</${QI.Btn}>
        </div>
        ${err && html`<p className="max-w-[1300px] mx-auto px-6 pb-2 text-[#C43D3D] font-bold" role="alert">${err}</p>`}
      </header>
      <main className="max-w-[1300px] mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)] items-start [&>*]:min-w-0">
        <aside className="grid gap-5 lg:sticky lg:top-24">
          <section className="card overflow-hidden">
            <div className="relative h-36" style=${{ background: d.color }}>
              <${QI.Cover} set=${d} className="absolute inset-0" />
              <span className="absolute left-4 bottom-3 h-7 px-2.5 rounded-full bg-white border-2 border-ink text-ink text-[15px] font-bold inline-flex items-center">${d.questions.length} questions</span>
            </div>
            <div className="p-5 grid gap-4">
              <div><div className="text-sm font-bold text-slate-600 mb-2">Cover color</div><div className="flex flex-wrap gap-2">${COLORS.map(([c, cn]) => html`<button key=${c} type="button" onClick=${() => upd(x => { x.color = c; })} aria-pressed=${d.color === c} aria-label=${'Color ' + cn} className=${cx('w-9 h-9 rounded-xl border-[3px] border-ink focus-ring transition', d.color === c && 'ring-4 ring-offset-2 ring-ink/20 scale-110')} style=${{ background: c }}></button>`)}</div></div>
              <div><div className="text-sm font-bold text-slate-600 mb-2">Icon</div><div className="grid grid-cols-6 sm:grid-cols-9 lg:grid-cols-6 gap-2">${ICONS.map(ic => html`<button key=${ic} type="button" onClick=${() => upd(x => { x.icon = ic; x.cover = null; })} aria-pressed=${d.icon === ic} aria-label=${'Icon: ' + ic.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()} className=${cx('aspect-square rounded-xl grid place-items-center focus-ring transition active:scale-90', d.icon === ic ? 'bg-brand text-white' : 'bg-slate-100 text-slate-600 hover:text-ink')}><${QI.Pic} n=${ic} size=${28} /></button>`)}</div></div>
              <div className="flex gap-2"><${QI.Btn} kind="white" size="sm" icon="Upload" onClick=${() => coverFile.current.click()} className="flex-1">Cover image</${QI.Btn}>${d.cover && html`<${QI.Btn} kind="white" size="sm" icon="X" onClick=${() => upd(x => { x.cover = null; })} label="Remove cover image" className="!px-3" />`}</div>
              <input ref=${coverFile} type="file" accept="image/*" className="hidden" onChange=${onCover} />
              <label className="field" htmlFor="subj">Subject<select id="subj" value=${d.subject} onChange=${e => upd(x => { x.subject = e.target.value; })}>${Object.keys(D.SUBJECTS).map(s => html`<option key=${s}>${s}</option>`)}</select></label>
              <label className="field" htmlFor="aim">Learning goal (optional)<input id="aim" maxLength="90" value=${d.aim || ''} placeholder="I can\u2026" onInput=${e => upd(x => { x.aim = e.target.value; })} /></label>
            </div>
          </section>
          <section className="card p-4 hidden lg:block"><div className="font-display font-bold text-ink px-1 mb-2">Questions</div>
            <ol className="grid gap-1 max-h-[40vh] overflow-y-auto">${d.questions.map((q, i) => html`<li key=${i}><a href=${'#q-' + i} onClick=${e => { e.preventDefault(); document.getElementById('q-' + i).scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-50 focus-ring"><span className=${cx('w-7 h-7 rounded-lg grid place-items-center text-sm font-bold shrink-0', issues(q).length ? 'bg-sun/40 text-[#8A6100]' : 'bg-brand/10 text-brand')}>${i + 1}</span><span className="truncate text-sm font-semibold text-ink">${q.q || 'Empty question'}</span></a></li>`)}</ol>
          </section>
        </aside>
        <div className="grid gap-5">
          ${d.questions.map((q, i) => html`<${QCard} key=${i} q=${q} i=${i} n=${d.questions.length} set=${setQ(i)}
            onDup=${() => { upd(x => { x.questions.splice(i + 1, 0, QI.clone(x.questions[i])); }); sfx('pop'); }}
            onDel=${() => upd(x => { x.questions.splice(i, 1); })}
            onMove=${dir => upd(x => { const [m] = x.questions.splice(i, 1); x.questions.splice(i + dir, 0, m); })} />`)}
          <button type="button" onClick=${addQ} className="h-20 rounded-3xl border-[3px] border-dashed border-brand/40 text-brand font-display font-bold text-xl flex items-center justify-center gap-2 hover:bg-brand/5 focus-ring"><${QI.Icon} n="Plus" size=${26} />Add a question</button>
          <${QI.Btn} kind="white" size="lg" icon="Layers" onClick=${() => setMore(true)}>Add many at once</${QI.Btn}>
        </div>
        <${QI.NewSet} open=${more} onClose=${() => setMore(false)} onAdd=${qs => { upd(x => { x.questions = x.questions.filter(q => q.q.trim() || q.a.some(a => a && a.trim() && a !== 'True' && a !== 'False')).concat(qs); }); toast(`Added ${qs.length} questions.`, 'good'); }} />
        <${QI.Modal} open=${leave} onClose=${() => setLeave(false)} title="Leave without saving?" footer=${html`<${QI.Btn} kind="white" onClick=${() => { up(s => { s.ctx.draft = null; }); go('sets'); }}>Don\u2019t save</${QI.Btn}><${QI.Btn} kind="purple" onClick=${() => { setLeave(false); save(false); }}>Save</${QI.Btn}>`}><p className="text-slate-600 font-semibold">You\u2019ve changed this set since you opened it.</p></${QI.Modal}>
      </main>
    </div>`;
  };
})();
