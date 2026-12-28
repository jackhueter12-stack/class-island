/* Class Island: fast ways to make a question set, plus questions written by students. */
(function () {
  const { useState } = React;
  const { html, D, cx } = QI;
  const mc = (q, a, extra) => ({ q, a: a.concat(['', '', '', '']).slice(0, 4), c: 0, t: 20, img: null, type: 'mc', x: '', lv: 1, ...extra });
  const blank = () => mc('', []);
  QI.blankQ = blank;

  /* turn pasted lines into questions: "question [tab] answer [tab] wrong [tab] wrong" */
  QI.parseList = text => {
    const rows = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const cut = l.includes('\t') ? '\t' : l.includes('|') ? '|' : l.includes(';') ? ';' : / - /.test(l) ? ' - ' : ','; const p = l.split(cut).map(x => x.trim()); return cut === ',' && p.length > 5 ? [p.slice(0, -1).join(', '), p[p.length - 1]] : p; }).filter(p => p.length >= 2 && p[0] && p[1]).slice(0, 100);
    const answers = [...new Set(rows.map(r => r[1]))];
    return rows.map(r => {
      const given = r.slice(2, 5).filter(x => x && x !== r[1]); if (given.length) return mc(r[0].slice(0, 180), [r[1], ...given].map(x => x.slice(0, 80)));
      const others = QI.shuffle(answers.filter(x => x !== r[1])).slice(0, 3);
      return others.length >= 2 ? mc(r[0].slice(0, 180), [r[1], ...others].map(x => x.slice(0, 80))) : { ...mc(r[0].slice(0, 180), [r[1].slice(0, 80)]), type: 'short' };
    });
  };
  /* math facts, with wrong answers that are the mistakes people really make */
  QI.mathFacts = ({ op, lo, hi, n, type }) => {
    const seen = {}, out = []; let guard = 0;
    while (out.length < n && guard++ < 600) {
      let a = QI.rand(lo, hi), b = QI.rand(lo, hi), r, s, near;
      if (op === '-' && b > a) [a, b] = [b, a];
      if (op === '\u00f7') { if (b === 0) continue; r = a; a = r * b; s = `${a} \u00f7 ${b} = ?`; near = [r + 1, r - 1, r + 2, b === r ? r + 3 : b]; }
      else { r = op === '+' ? a + b : op === '-' ? a - b : a * b; s = `${a} ${op === '-' ? '\u2212' : op} ${b} = ?`; near = op === '\u00d7' ? [r + a, r - a, r + b, r - b, a + b] : [r + 1, r - 1, r + 10, r - 10, r + 2]; }
      if (seen[s]) continue; seen[s] = 1;
      const bad = [...new Set(near.filter(x => x !== r && x >= 0))]; let k = 3; while (bad.length < 3) { if (r + k !== r && !bad.includes(r + k)) bad.push(r + k); k++; }
      out.push(type === 'short' ? { ...mc(s, [String(r)]), type: 'short' } : mc(s, [String(r), ...QI.shuffle(bad).slice(0, 3).map(String)]));
    }
    return out;
  };

  const STARTS = [['blank', 'Pencil', 'Start from scratch', 'Write each question yourself.'], ['paste', 'Copy', 'Paste a list', 'Bring words and answers from Quizlet, a spreadsheet or your notes.'], ['csv', 'Upload', 'Open a spreadsheet', 'A .csv file from Google Sheets or Excel.'], ['math', 'Calculator', 'Math facts maker', 'Pick an operation and numbers, and it writes the questions.'], ['bank', 'Layers', 'Pick from other sets', 'Mix questions from sets you already have.'], ['tf', 'CircleCheck', 'True or false', 'Ten empty true or false questions to fill in.'], ['order', 'ListChecks', 'Put in order', 'Steps, dates, sizes or sentences to sort.']];
  QI.NewSet = function NewSet({ open, onClose, onAdd }) {
    const { S, up, go, sfx } = QI.useApp();
    const [step, setStep] = useState(onAdd ? 'pick' : 'pick'), [text, setText] = useState(''), [m, setM] = useState({ op: '\u00d7', lo: 2, hi: 12, n: 15, type: 'mc' }), [sel, setSel] = useState({}), [find, setFind] = useState('');
    const close = () => { setStep('pick'); setText(''); setSel({}); setFind(''); onClose(); };
    const done = (questions, patch = {}) => {
      if (!questions.length) { sfx('bad'); return; } sfx('win');
      if (onAdd) { onAdd(questions); close(); return; }
      up(s => { s.ctx.draft = { id: 's' + Date.now(), title: '', subject: 'Math', color: '#18808A', icon: 'Calculator', edited: 0, plays: 0, fav: false, questions, ...patch }; }); go('edit', { editId: 'new' }); close();
    };
    const pasted = step === 'paste' ? QI.parseList(text) : [], all = S.sets.concat(S.discover), ft = find.trim().toLowerCase();
    const bank = step === 'bank' ? all.flatMap(s => s.questions.map((q, i) => ({ id: s.id + ':' + i, s, q }))).filter(b => QI.playable(b.q) && (!ft || b.q.q.toLowerCase().includes(ft) || b.s.title.toLowerCase().includes(ft))) : [], picked = Object.keys(sel).filter(k => sel[k]);
    const num = (k, l, lo, hi) => html`<label className="field" htmlFor=${'mf' + k}>${l}<input id=${'mf' + k} type="number" min=${lo} max=${hi} value=${m[k]} onInput=${e => setM({ ...m, [k]: Math.max(lo, Math.min(hi, +e.target.value || 0)) })} /></label>`;
    return html`<${QI.Modal} open=${open} onClose=${close} wide title=${step === 'pick' ? (onAdd ? 'Add questions' : 'New question set') : STARTS.find(s => s[0] === step)[2]}>
      ${step === 'pick' && html`<div className="grid gap-3 sm:grid-cols-2">${STARTS.filter(s => !(onAdd && s[0] === 'blank')).map(([k, ic, n, t]) => html`<button key=${k} type="button" onClick=${() => { sfx('pop'); if (k === 'blank') done([blank()]); else if (k === 'tf') done(Array.from({ length: onAdd ? 5 : 10 }, () => ({ ...mc('', ['True', 'False']), type: 'tf' }))); else if (k === 'order') done(Array.from({ length: onAdd ? 1 : 4 }, () => ({ ...mc('', ['', '', '', '']), type: 'order', t: 60 }))); else setStep(k); }} className="card p-4 flex items-center gap-4 text-left lift focus-ring"><${QI.Pic} n=${{ Copy: "cal", Upload: "chart", Layers: "cards", ListChecks: "path", CircleCheck: "ok" }[ic] || ic} size=${46} /><span><span className="block font-display font-bold text-lg text-ink">${n}</span><span className="block text-sm font-semibold text-slate-600">${t}</span></span></button>`)}</div>`}
      ${step === 'paste' && html`<div className="grid gap-4"><p className="text-slate-600 font-semibold">One question per line: the question, then the answer. Put a tab, a comma or a | between them. If you add wrong answers after the right one, they\u2019re used. If not, wrong answers come from the rest of your list.</p>
        <label className="sr-only" htmlFor="paste">Your list</label><textarea id="paste" rows="8" value=${text} onInput=${e => setText(e.target.value)} placeholder=${'photosynthesis | how plants make food\nhabitat | where an animal lives\npredator | an animal that hunts'} className="w-full rounded-xl border-2 border-slate-300 p-4 font-semibold outline-none focus:border-brand"></textarea>
        ${text.trim() && html`<div><p className="font-bold text-ink mb-2">${pasted.length ? `${pasted.length} ${pasted.length === 1 ? 'question' : 'questions'} found` : 'No questions found yet. Check there\u2019s something between the question and the answer.'}</p><ul className="grid gap-1.5">${pasted.slice(0, 4).map((q, i) => html`<li key=${i} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold"><b className="text-ink">${q.q}</b> <span className="text-leaf">${q.a[0]}</span> <span className="text-slate-600">${q.a.slice(1).filter(Boolean).join(', ')}</span></li>`)}</ul></div>`}
        <div className="flex gap-3 justify-end"><${QI.Btn} kind="white" onClick=${() => setStep('pick')}>Back</${QI.Btn}><${QI.Btn} kind="purple" disabled=${!pasted.length} onClick=${() => done(pasted, { subject: 'ELA', color: '#F2B632', icon: 'BookOpen' })}>${onAdd ? 'Add them' : 'Make the set'}</${QI.Btn}></div></div>`}
      ${step === 'csv' && html`<${QI.CsvStep} add=${!!onAdd} onBack=${() => setStep('pick')} onDone=${(qs, patch) => done(qs, patch)} />`}
      ${step === 'math' && html`<div className="grid gap-5"><div><div className="font-bold text-ink mb-2">Operation</div><div className="grid grid-cols-4 gap-2">${[['+', 'Add'], ['-', 'Subtract'], ['\u00d7', 'Multiply'], ['\u00f7', 'Divide']].map(([o, n]) => html`<button key=${o} type="button" aria-pressed=${m.op === o} onClick=${() => setM({ ...m, op: o })} className=${cx('h-20 rounded-2xl font-display font-bold focus-ring', m.op === o ? 'bg-brand text-white' : 'bg-slate-100 text-ink hover:bg-slate-200')}><span className="block text-3xl leading-none">${o === '-' ? '\u2212' : o}</span><span className="text-sm">${n}</span></button>`)}</div></div>
        <div className="grid grid-cols-3 gap-3">${num('lo', 'Smallest number', 0, 99)}${num('hi', 'Biggest number', 1, 100)}${num('n', 'How many', 4, 50)}</div>
        <${QI.Seg} label="Answer type" value=${m.type} onChange=${v => setM({ ...m, type: v })} options=${[['mc', 'Pick the answer'], ['short', 'Type the answer']]} />
        <div className="flex gap-3 justify-end"><${QI.Btn} kind="white" onClick=${() => setStep('pick')}>Back</${QI.Btn}><${QI.Btn} kind="purple" onClick=${() => done(QI.mathFacts({ ...m, lo: Math.min(m.lo, m.hi), hi: Math.max(m.lo, m.hi) }), { title: { '+': 'Addition', '-': 'Subtraction', '\u00d7': 'Multiplication', '\u00f7': 'Division' }[m.op] + ' facts', subject: 'Math' })}>${onAdd ? 'Add them' : 'Make the set'}</${QI.Btn}></div></div>`}
      ${step === 'bank' && html`<div className="grid gap-4"><label className="relative block"><span className="sr-only">Search questions</span><${QI.Icon} n="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" /><input type="search" value=${find} onInput=${e => setFind(e.target.value)} placeholder="Search questions or sets" className="w-full h-12 pl-12 pr-4 rounded-xl border-2 border-slate-300 font-semibold outline-none focus:border-brand" /></label>
        <ul className="grid gap-1.5 max-h-[45vh] overflow-y-auto">${bank.slice(0, 80).map(b => html`<li key=${b.id}><label className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-2.5 cursor-pointer hover:bg-slate-200"><input type="checkbox" className="w-5 h-5 accent-[#18808A] shrink-0" checked=${!!sel[b.id]} onChange=${() => setSel({ ...sel, [b.id]: !sel[b.id] })} /><span className="min-w-0 flex-1"><span className="block font-bold text-ink">${b.q.q}</span><span className="block text-sm font-semibold text-slate-600">${QI.rightOf(b.q)}, from ${b.s.title}</span></span></label></li>`)}${!bank.length && html`<li className="text-slate-600 font-semibold p-3">No questions match.</li>`}</ul>
        <div className="flex gap-3 justify-end items-center"><span className="font-bold text-slate-600 mr-auto">${picked.length} picked</span><${QI.Btn} kind="white" onClick=${() => setStep('pick')}>Back</${QI.Btn}><${QI.Btn} kind="purple" disabled=${!picked.length} onClick=${() => done(picked.map(id => { const [sid, i] = id.split(':'); return QI.clone(all.find(s => s.id === sid).questions[+i]); }))}>${onAdd ? 'Add them' : 'Make the set'}</${QI.Btn}></div></div>`}
    </${QI.Modal}>`;
  };

  /* ---------- questions written by students, checked by the teacher before anyone plays them ---------- */
  QI.WriteQuestion = function WriteQuestion({ open, onClose }) {
    const { S, up, sfx, toast } = QI.useApp();
    const [q, setQ] = useState(''), [a, setA] = useState(['', '', '', '']);
    const mine = (S.cls.ideas || []).filter(i => i.who === S.me.name), waiting = mine.filter(i => i.st === 'new').length;
    const send = e => { e.preventDefault(); if (q.trim().length < 5 || !a[0].trim() || !a[1].trim()) { sfx('bad'); toast('Write the question, the right answer and at least one wrong one.', 'bad'); return; } up(s => { s.cls.ideas = s.cls.ideas || []; s.cls.ideas.unshift({ id: QI.newId(s, 'i'), who: s.me.name, critter: s.me.critter, q: q.trim(), a: a.map(x => x.trim()), at: Date.now(), st: 'new' }); }); setQ(''); setA(['', '', '', '']); sfx('win'); toast(`Sent to ${S.cls.teacher} to check.`, 'good'); };
    return html`<${QI.Modal} open=${open} onClose=${onClose} title="Write a question"><form onSubmit=${send} className="grid gap-4"><p className="text-slate-600 font-semibold">Writing a good question is one of the best ways to learn something. If your teacher uses yours, you get 5 of each material and 10 coins.</p>
      <label className="field" htmlFor="wq">Question<textarea id="wq" rows="2" maxLength="180" className="!h-auto py-3" value=${q} onInput=${e => setQ(e.target.value)}></textarea></label>
      ${a.map((x, i) => html`<label key=${i} className="field" htmlFor=${'wa' + i}>${i === 0 ? 'Right answer' : `Wrong answer ${i}${i > 1 ? ' (optional)' : ''}`}<input id=${'wa' + i} value=${x} maxLength="80" autoComplete="off" onInput=${e => setA(a.map((y, k) => k === i ? e.target.value : y))} /></label>`)}
      <${QI.Btn} kind="purple" size="lg" type="submit" disabled=${waiting >= 3}>${waiting >= 3 ? 'Three are waiting to be checked' : 'Send it'}</${QI.Btn}></form>
      ${mine.length > 0 && html`<ul className="grid gap-2 mt-5">${mine.slice(0, 6).map(i => html`<li key=${i.id} className="rounded-xl bg-slate-100 px-4 py-3 flex items-center gap-3"><span className="flex-1 font-bold text-ink break-words">${i.q}</span><span className=${cx('text-sm font-bold shrink-0', i.st === 'yes' ? 'text-leaf' : 'text-slate-600')}>${i.st === 'yes' ? 'In the class set' : i.st === 'no' ? 'Not used' : 'Waiting'}</span></li>`)}</ul>`}</${QI.Modal}>`;
  };
  QI.IdeaInbox = function IdeaInbox() {
    const { S, up, sfx, toast } = QI.useApp();
    const list = (S.cls.ideas || []).filter(i => i.st === 'new'); if (!list.length) return null;
    const use = i => { up(s => {
      const it = s.cls.ideas.find(x => x.id === i.id); it.st = 'yes'; const id = 'cls-' + s.cls.id; let set = s.sets.find(x => x.id === id);
      if (!set) { set = { id, title: s.cls.name + ': our questions', subject: Object.keys(s.cls.marks || {}).sort((a, b) => s.cls.marks[b] - s.cls.marks[a])[0] || 'Math', color: s.cls.color, icon: s.cls.icon, edited: 0, plays: 0, fav: false, questions: [] }; s.sets.unshift(set); }
      set.questions.push(mc(it.q, it.a, { by: it.who }));
      if (QI.inClass(s, s.cls.id) && s.me.name === it.who) { s.me.tokens += 10; Object.keys(D.MATS).forEach(m => { s.me.mats[m] += 5; }); }
    }); sfx('win'); toast(`Added to \u201c${S.cls.name}: our questions\u201d.`, 'good'); };
    return html`<section className="card p-5"><h2 className="font-display font-bold text-xl text-ink">Written by students <span className="text-[#C43D3D]">${list.length}</span></h2><ul className="mt-3 grid gap-4">${list.map(i => html`<li key=${i.id} className="flex gap-3"><${QI.Critter} id=${i.critter} className="w-10 h-10 shrink-0" /><div className="flex-1 min-w-0"><p className="text-sm font-semibold text-slate-600">${i.who}</p><p className="font-bold text-ink break-words">${i.q}</p><p className="text-sm font-semibold break-words"><span className="text-leaf">${i.a[0]}</span> <span className="text-slate-600">${i.a.slice(1).filter(Boolean).join(', ')}</span></p><div className="flex gap-2 mt-2"><${QI.Btn} kind="green" size="sm" onClick=${() => use(i)}>Use it</${QI.Btn}><${QI.Btn} kind="white" size="sm" onClick=${() => { up(s => { s.cls.ideas.find(x => x.id === i.id).st = 'no'; }); sfx('pop'); }}>Not this one</${QI.Btn}></div></div></li>`)}</ul></section>`;
  };
})();
