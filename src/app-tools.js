/* Class Island: teacher tools. Folders, combining sets, printing, spreadsheets, the QR code for joining, full screen,
   and looking after your account. */
(function () {
  const { useState, useEffect, useRef } = React, { html, D, cx } = QI;

  /* ---------- folders: just a name kept on each set, so an empty folder simply goes away ---------- */
  QI.foldersOf = S => [...new Set(S.sets.map(s => s.folder).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  QI.FolderModal = function FolderModal({ set, onClose }) {
    const { S, up, toast, sfx } = QI.useApp(), [name, setName] = useState(''), all = QI.foldersOf(S);
    const put = f => { up(s => { const x = s.sets.find(y => y.id === set.id); if (x) { if (f) x.folder = f; else delete x.folder; } if (s.ctx.dir && !s.sets.some(y => y.folder === s.ctx.dir)) s.ctx.dir = null; }); sfx('pop'); toast(f ? `Moved to ${f}.` : 'Taken out of the folder.', 'good'); onClose(); };
    const make = e => { e.preventDefault(); const f = name.trim().slice(0, 30); if (f) put(all.find(x => x.toLowerCase() === f.toLowerCase()) || f); };
    return html`<${QI.Modal} open=${true} onClose=${onClose} title="Put it in a folder"><div className="grid gap-4">
      <form onSubmit=${make} className="flex gap-2 items-end"><label className="field flex-1" htmlFor="fd-new">New folder<input id="fd-new" value=${name} maxLength="30" autoComplete="off" onInput=${e => setName(e.target.value)} placeholder="Unit 3" /></label><${QI.Btn} kind="yellow" type="submit" disabled=${!name.trim()}>Make it</${QI.Btn}></form>
      ${all.length > 0 && html`<div className="grid gap-2"><p className="font-bold text-ink">Or pick one you have</p>${all.map(f => html`<button key=${f} type="button" aria-pressed=${set.folder === f} onClick=${() => put(f)} className=${cx('flex items-center gap-3 rounded-xl border-[3px] border-ink px-4 py-3 text-left text-lg font-bold text-ink focus-ring', set.folder === f ? 'bg-sun' : 'bg-white hover:bg-foam')}><${QI.Icon} n="Folder" size=${22} />${f}</button>`)}</div>`}
      ${set.folder && html`<${QI.Btn} kind="white" onClick=${() => put('')}>Take it out of \u201c${set.folder}\u201d</${QI.Btn}>`}</div></${QI.Modal}>`;
  };
  QI.FolderRow = function FolderRow() {
    const { S, up } = QI.useApp(), all = QI.foldersOf(S), on = S.ctx.dir || null; if (!all.length) return null;
    const chip = (v, n, k) => html`<button key=${k} type="button" aria-pressed=${on === v} onClick=${() => up(s => { s.ctx.dir = v; })} className=${cx('chip !flex items-center gap-1.5', on === v && 'chip-on')}>${v && html`<${QI.Icon} n="Folder" size=${17} />`}${n}</button>`;
    return html`<div className="flex gap-2 overflow-x-auto no-bar mb-5" role="group" aria-label="Your folders">${chip(null, 'All sets', '_all')}${all.map(f => chip(f, `${f} (${S.sets.filter(s => s.folder === f).length})`, f))}</div>`;
  };

  /* ---------- combine sets ---------- */
  const same = q => (q.q + '|' + QI.rightOf(q)).toLowerCase().replace(/\s+/g, ' ').trim();
  QI.combine = sets => { const seen = new Set(); return sets.flatMap(s => s.questions).filter(q => { const k = same(q); if (seen.has(k)) return false; seen.add(k); return true; }).map(q => QI.clone(q)); };
  QI.MergeModal = function MergeModal({ set, onClose }) {
    const { S, up, toast, sfx } = QI.useApp(), others = S.sets.filter(s => s.id !== set.id), [sel, setSel] = useState({}), [title, setTitle] = useState((set.title + ' review').slice(0, 60));
    const picked = others.filter(s => sel[s.id]), qs = QI.combine([set].concat(picked)), dup = [set].concat(picked).reduce((n, s) => n + s.questions.length, 0) - qs.length;
    const go = () => { up(s => { const c = QI.clone(set); Object.assign(c, { id: 's' + Date.now(), title: title.trim().slice(0, 60) || 'Combined set', questions: qs, fav: false, edited: 0, plays: 0 }); s.sets.unshift(c); }); sfx('win'); toast(`Made a set with ${qs.length} questions.`, 'good'); onClose(); };
    return html`<${QI.Modal} open=${true} onClose=${onClose} title="Combine sets" footer=${html`<${QI.Btn} kind="white" onClick=${onClose}>Cancel</${QI.Btn}><${QI.Btn} kind="yellow" disabled=${!picked.length} onClick=${go}>Make the set</${QI.Btn}>`}><div className="grid gap-4">
      <p className="text-slate-600 text-lg">Makes one new set out of <b className="text-ink">${set.title}</b> and the ones you pick. The sets you have don\u2019t change.</p>
      <ul className="grid gap-2 max-h-[38vh] overflow-y-auto">${others.map(s => html`<li key=${s.id}><label className="flex items-center gap-3 rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-3 cursor-pointer"><input type="checkbox" checked=${!!sel[s.id]} onChange=${() => setSel({ ...sel, [s.id]: !sel[s.id] })} className="w-6 h-6 accent-[#18808A] shrink-0" /><span className="min-w-0 flex-1 font-bold text-ink text-lg">${s.title}</span><span className="text-slate-600">${s.questions.length}</span></label></li>`)}${!others.length && html`<li className="text-slate-600">You need at least two sets.</li>`}</ul>
      <label className="field" htmlFor="mg-t">Name<input id="mg-t" value=${title} maxLength="60" onInput=${e => setTitle(e.target.value)} /></label>
      <p className="font-bold text-ink" role="status">${picked.length ? `${qs.length} questions${dup ? `, with ${dup} ${dup === 1 ? 'repeat' : 'repeats'} left out` : ''}` : 'Pick at least one more set.'}</p></div></${QI.Modal}>`;
  };

  /* ---------- printing: a worksheet, then the answers on a page of their own ---------- */
  const ABC = 'ABCDEFGH', filled = q => q.a.filter(a => a && a.trim());
  function Paper({ set, mix, answers }) {
    const list = useRef(null);
    if (!list.current) list.current = {};
    const key = mix ? 'm' : 'p'; list.current[key] = list.current[key] || (mix ? QI.shuffle : x => x)(set.questions.filter(QI.playable)).map(q => ({ q, o: QI.isShort(q) ? [] : q.type === 'tf' ? filled(q) : QI.shuffle(filled(q)) }));
    const rows = list.current[key];
    return ReactDOM.createPortal(html`<div id="paper" aria-hidden="true"><header><h1>${set.title}</h1><p>Name <i></i> Date <i className="s"></i></p></header>
      <ol>${rows.map(({ q, o }, i) => html`<li key=${i}><b>${q.q}</b>${q.img && html`<img src=${q.img} alt="" />`}${QI.isShort(q) ? html`<span className="line"></span>` : QI.isOrder(q) ? html`<div className="opts"><em>Number these in order.</em>${o.map((a, k) => html`<span key=${k}><u></u>${a}</span>`)}</div>` : html`<div className="opts">${o.map((a, k) => html`<span key=${k}>${ABC[k]}. ${a}</span>`)}</div>`}</li>`)}</ol>
      ${answers && html`<section className="key"><h1>${set.title}: answers</h1><ol>${rows.map(({ q, o }, i) => html`<li key=${i}>${QI.isShort(q) ? filled(q).join(' or ') : QI.isOrder(q) ? filled(q).join(', then ') : `${ABC[o.indexOf(q.a[q.c])]}. ${q.a[q.c]}`}${q.x ? html`<small>${q.x}</small>` : ''}</li>`)}</ol></section>`}
      <footer>Made with Class Island</footer></div>`, document.body);
  }
  QI.PrintModal = function PrintModal({ set, onClose }) {
    const [mix, setMix] = useState(false), [answers, setAnswers] = useState(true), n = set.questions.filter(QI.playable).length;
    const box = (id, v, f, t) => html`<label className="flex items-center gap-3 text-lg text-ink cursor-pointer" htmlFor=${id}><input id=${id} type="checkbox" checked=${v} onChange=${e => f(e.target.checked)} className="w-6 h-6 accent-[#18808A] shrink-0" />${t}</label>`;
    return html`<${QI.Modal} open=${true} onClose=${onClose} title="Print this set" footer=${html`<${QI.Btn} kind="white" onClick=${onClose}>Close</${QI.Btn}><${QI.Btn} kind="yellow" disabled=${!n} onClick=${() => setTimeout(() => window.print(), 60)}>Print</${QI.Btn}>`}><div className="grid gap-4"><p className="text-lg text-slate-600">A worksheet with ${n} ${n === 1 ? 'question' : 'questions'} and a line for a name. To keep it as a file, pick \u201cSave as PDF\u201d in the print window.</p>
      ${box('pr-k', answers, setAnswers, 'Add an answer key on its own page')}${box('pr-m', mix, setMix, 'Mix up the question order')}</div><${Paper} set=${set} mix=${mix} answers=${answers} /></${QI.Modal}>`;
  };

  /* ---------- spreadsheets ---------- */
  QI.setCSV = set => QI.csvText([['Question', 'Right answer', 'Wrong answer 1', 'Wrong answer 2', 'Wrong answer 3', 'Kind', 'Seconds', 'Why']].concat(set.questions.filter(QI.playable).map(q => {
    const a = filled(q), right = QI.isShort(q) || QI.isOrder(q) ? a[0] : q.a[q.c], rest = QI.isShort(q) || QI.isOrder(q) ? a.slice(1) : a.filter(x => x !== right);
    return [q.q, right, rest[0] || '', rest[1] || '', rest[2] || '', QI.isOrder(q) ? 'order' : QI.isShort(q) ? 'typed' : q.type === 'tf' ? 'true or false' : 'choice', q.t || 20, q.x || ''];
  })));
  QI.readCSV = text => {
    const t = text.replace(/^\ufeff/, ''), first = t.split(/\r?\n/, 1)[0] || '', sep = ['\t', ';', ','].map(c => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0], rows = [];
    let r = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"' && !c) q = true; else if (ch === sep) { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); rows.push(r); r = []; c = ''; } else c += ch; }
    if (c || r.length) { r.push(c); rows.push(r); }
    return rows.map(x => x.map(y => y.trim())).filter(x => x.some(Boolean));
  };
  // Our own template, or any sheet with questions in the first column and the right answer in the second.
  QI.csvToQuestions = text => {
    const rows = QI.readCSV(text), un = s => (s || '').replace(/^\u2019(?=[=+\-@])/, ''), head = rows.length && /^(question|prompt|term|front)/i.test(rows[0][0]) ? rows.shift() : null;
    const at = re => head ? head.findIndex(h => re.test(h)) : -1, k = at(/^(kind|type)/i), s = at(/^(seconds|time)/i), w = at(/^(why|explan)/i), special = [k, s, w].filter(i => i >= 0), answers = [...new Set(rows.map(r => un(r[1])).filter(Boolean))];
    return rows.map(r => {
      const q = un(r[0]).slice(0, 180), a = r.map((v, i) => [un(v), i]).filter(([v, i]) => i > 0 && !special.includes(i) && v).map(([v]) => v.slice(0, 80)); if (!q || !a.length) return null;
      const kind = (k >= 0 ? r[k] : '').toLowerCase(), base = { q, a: a.slice(0, 4), c: 0, t: Math.max(5, Math.min(120, +(s >= 0 && r[s]) || 20)), img: null, type: 'mc', x: (w >= 0 && un(r[w]) || '').slice(0, 300), lv: 1 };
      if (/order/.test(kind) && a.length >= 3) base.type = 'order'; else if (/typ|short/.test(kind)) base.type = 'short'; else if (/true/.test(kind) || a.length === 2 && a.every(x => /^(true|false)$/i.test(x))) { base.type = 'tf'; const v = /^t/i.test(a[0]); base.a = ['True', 'False']; base.c = v ? 0 : 1; }
      else { base.a = [...new Set(base.a)]; if (base.a.length < 2) { const more = QI.shuffle(answers.filter(x => x !== base.a[0])).slice(0, 3); if (more.length >= 2) base.a = base.a.concat(more.map(x => x.slice(0, 80))); else base.type = 'short'; } }
      while (base.a.length < 4) base.a.push('');
      return base;
    }).filter(q => q && QI.playable(q)).slice(0, 200);
  };
  QI.CsvStep = function CsvStep({ onDone, onBack, add }) {
    const { sfx } = QI.useApp(), [got, setGot] = useState(null), [err, setErr] = useState(''), inp = useRef(null);
    const read = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; setErr(''); setGot(null); if (/\.(xlsx?|numbers|ods)$/i.test(f.name)) { sfx('bad'); setErr('That\u2019s a workbook. In Excel or Google Sheets, download it as a .csv file first, then open that.'); return; } if (f.size > 2e6) { sfx('bad'); setErr('That file is too big.'); return; } const qs = QI.csvToQuestions(await f.text()); if (!qs.length) { sfx('bad'); setErr('No questions found in there. Put the question in the first column and the right answer in the second.'); return; } sfx('pop'); setGot({ qs, name: f.name.replace(/\.[a-z]+$/i, '') }); };
    const template = () => QI.saveFile('class-island-template.csv', '\ufeff' + QI.csvText([['Question', 'Right answer', 'Wrong answer 1', 'Wrong answer 2', 'Wrong answer 3', 'Kind', 'Seconds', 'Why'], ['Which planet is closest to the sun?', 'Mercury', 'Venus', 'Mars', 'Earth', 'choice', 20, 'Mercury is the first planet out from the sun.'], ['Whales are fish.', 'False', 'True', '', '', 'true or false', 20, 'Whales are mammals. They breathe air.'], ['What is 7 times 8?', '56', '', '', '', 'typed', 30, '']]), 'text/csv');
    return html`<div className="grid gap-4"><p className="text-slate-600 font-semibold">Works with any .csv file from Google Sheets or Excel. Put the question in the first column, the right answer in the second and wrong answers after that. If there are no wrong answers, they come from the rest of your list.</p>
      <div className="flex flex-wrap gap-3"><input ref=${inp} type="file" accept=".csv,.tsv,.txt,text/csv" onChange=${read} className="sr-only" tabIndex="-1" aria-label="Pick a spreadsheet file" /><${QI.Btn} kind="yellow" onClick=${() => inp.current.click()}>Pick a file</${QI.Btn}><${QI.Btn} kind="white" icon="Download" onClick=${template}>Get the template</${QI.Btn}></div>
      ${err && html`<p role="alert" className="font-bold text-[#C43D3D]">${err}</p>`}
      ${got && html`<div role="status"><p className="font-bold text-ink mb-2">${got.qs.length} ${got.qs.length === 1 ? 'question' : 'questions'} found</p><ul className="grid gap-1.5">${got.qs.slice(0, 4).map((q, i) => html`<li key=${i} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold"><b className="text-ink">${q.q}</b> <span className="text-leaf">${QI.rightOf(q)}</span></li>`)}</ul></div>`}
      <div className="flex gap-3 justify-end"><${QI.Btn} kind="white" onClick=${onBack}>Back</${QI.Btn}><${QI.Btn} kind="purple" disabled=${!got} onClick=${() => onDone(got.qs, { title: got.name.slice(0, 60) })}>${add ? 'Add them' : 'Make the set'}</${QI.Btn}></div></div>`;
  };

  /* ---------- the code phones can point a camera at. The maker loads only when a lobby opens. ---------- */
  const VER = ((document.currentScript || {}).src || '').split('?')[1]; let wait = null;
  const maker = () => wait || (wait = new Promise((ok, no) => { if (window.qrcode) return ok(); const e = document.createElement('script'); e.src = 'vendor/qrcode.min.js' + (VER ? '?' + VER : ''); e.onload = () => ok(); e.onerror = () => { wait = null; no(new Error('offline')); }; document.head.appendChild(e); }));
  QI.qrPath = async text => { await maker(); const q = window.qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < n && q.isDark(y, x + w)) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w - 1; } return { n, d }; };
  QI.QR = function QR({ text, className, label = 'QR code' }) {
    const [q, setQ] = useState(null); useEffect(() => { let on = true; QI.qrPath(text).then(v => on && setQ(v)).catch(() => { }); return () => { on = false; }; }, [text]);
    return q ? html`<svg role="img" aria-label=${label} data-qr viewBox=${`-4 -4 ${q.n + 8} ${q.n + 8}`} shapeRendering="crispEdges" className=${className}><rect x="-4" y="-4" width=${q.n + 8} height=${q.n + 8} fill="#fff" /><path d=${q.d} fill="#000" /></svg>` : html`<span className=${cx('block', className)}></span>`;
  };
  QI.QRModal = function QRModal({ code, onClose }) {
    return html`<${QI.Modal} open=${true} onClose=${onClose} title="Point a camera here"><div className="grid justify-items-center gap-3 text-center"><${QI.QR} text=${QI.Net.link(code)} label="QR code that opens this game" className="w-[min(70vw,58vh)] h-[min(70vw,58vh)]" /><p className="letter text-[44px] leading-none text-ink tabular-nums">${code.slice(0, 3)} ${code.slice(3)}</p><p className="text-lg text-slate-600">It opens this game with the Game ID already filled in.</p></div></${QI.Modal}>`;
  };

  /* ---------- full screen, for the board at the front of the room ---------- */
  QI.FullBtn = function FullBtn({ size = 'sm', tight }) {
    const [on, setOn] = useState(!!document.fullscreenElement); useEffect(() => { const f = () => setOn(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
    if (!document.fullscreenEnabled) return null;
    const flip = () => { const p = on ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p && p.catch && p.catch(() => { }); };
    return html`<span className="hidden sm:block"><${QI.Btn} kind="white" size=${size} icon=${on ? 'Minimize' : 'Maximize'} label=${on ? 'Exit full screen' : 'Full screen'} onClick=${flip}><span className=${tight ? 'hidden xl:inline' : ''}>${on ? 'Exit full screen' : 'Full screen'}</span></${QI.Btn}></span>`;
  };

  /* ---------- your account ---------- */
  QI.AccountModal = ({ onClose }) => { const { S } = QI.useApp(), online = React.useRef(!!S.on).current; return online ? (S.on ? html`<${QI.OnlineAccount} onClose=${onClose} />` : null) : html`<${LocalAccount} onClose=${onClose} />`; };
  function LocalAccount({ onClose }) {
    const { S, up, toast, sfx } = QI.useApp(), k = S.auth.acct, acc = QI.accounts.get(k), was = acc.user, [now, setNow] = useState(''), [name, setName] = useState(was), [first, setFirst] = useState(acc.first || ''), [last, setLast] = useState(acc.last || ''), [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [err, setErr] = useState(''), [del, setDel] = useState(false), [busy, setBusy] = useState(false);
    const bad = m => { sfx('bad'); setErr(m); setBusy(false); };
    const ok = async () => { if (!now) { bad('Type your password first.'); return false; } const r = await QI.accounts.check(k, now); if (r.err) { bad('That password isn\u2019t right.'); return false; } return true; };
    const saveIt = async e => {
      e.preventDefault(); if (busy) return; setErr(''); setBusy(true); const u = name.trim(), fn = first.trim().replace(/\s+/g, ' '), ln = last.trim().replace(/\s+/g, ' '), renamed = u !== was, called = fn !== (acc.first || '') || ln !== (acc.last || '');
      if (!renamed && !pw && !called) return bad('Nothing has changed yet.');
      const no = (called ? QI.badName(fn, ln, acc.role) : '') || (renamed ? QI.badUser(u) : ''); if (no) return bad(no);
      if (pw && pw.length < 4) return bad('Your new password needs at least 4 characters.');
      if (pw !== pw2) return bad('The two new passwords don\u2019t match.');
      if (!await ok()) return;
      const r = await QI.accounts.change(k, { user: u, pw: pw || now, first: fn, last: ln }); if (r.err) return bad('That username or email already has an account.');
      const old = QI.showName(acc), shown = QI.showName(r.ok);
      up(s => { [s.cls].concat(s.classes || []).forEach(c => { if (c && c.owner === k) { c.owner = r.key; c.teacher = shown; } }); if (s.startOff && s.startOff[k]) { s.startOff[r.key] = s.startOff[k]; if (r.key !== k) delete s.startOff[k]; } if (s.me && s.me.name === old) s.me.name = shown; if (s.auth.user === old) s.auth.user = shown; s.auth.acct = r.key; });
      sfx('win'); toast('Saved.', 'good'); onClose();
    };
    const gone = async () => { if (busy) return; setErr(''); setBusy(true); if (!await ok()) return; up(s => { s.classes = (s.classes || []).filter(c => c.owner !== k); QI.signOut(s); QI.homeClass(s); }); setTimeout(() => QI.accounts.remove(k), 0); toast('Your account was deleted.'); onClose(); };
    const f = (id, label, v, set, type, ac) => html`<label className="field min-w-0" htmlFor=${id}>${label}<input id=${id} type=${type} value=${v} maxLength=${ac === 'username' ? 80 : type === 'text' ? 30 : 60} autoComplete=${ac} onInput=${e => set(e.target.value)} /></label>`;
    const shout = err && html`<p role="alert" className="font-bold text-[#C43D3D]">${err}</p>`;
    return html`<${QI.Modal} open=${true} onClose=${onClose} title=${del ? 'Delete this account?' : 'Account'}>${del ? html`<div className="grid gap-4"><p className="text-lg text-ink">This deletes the account <b>${was}</b>, its island and coins, and every class it owns. It can\u2019t be undone. Question sets and game reports stay in this browser. To clear those too, use Erase everything under Your saved work.</p>${f('ac-d', 'Your password', now, setNow, 'password', 'current-password')}${shout}<div className="flex flex-wrap gap-3"><${QI.Btn} kind="coral" onClick=${gone}>Delete it</${QI.Btn}><${QI.Btn} kind="white" onClick=${() => { setDel(false); setErr(''); setNow(''); }}>Keep it</${QI.Btn}></div></div>`
      : html`<form onSubmit=${saveIt} className="grid gap-4"><div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3 [&_input]:w-full [&_input]:min-w-0">${f('ac-f', 'First name', first, setFirst, 'text', 'given-name')}${f('ac-l', acc.role === 'student' ? 'Last name or initial' : 'Last name', last, setLast, 'text', 'family-name')}</div>${f('ac-u', 'Username or email', name, setName, 'text', 'username')}${f('ac-p', 'New password (leave empty to keep yours)', pw, setPw, 'password', 'new-password')}${pw && f('ac-p2', 'New password again', pw2, setPw2, 'password', 'new-password')}<div className="border-t-2 border-slate-200 pt-4">${f('ac-n', 'Your password now', now, setNow, 'password', 'current-password')}</div>${shout}<div className="flex flex-wrap gap-3 items-center"><${QI.Btn} kind="yellow" type="submit">${busy ? 'One moment\u2026' : 'Save changes'}</${QI.Btn}><button type="button" onClick=${() => { setDel(true); setErr(''); setNow(''); }} className="ml-auto font-bold text-[#C43D3D] underline underline-offset-4 px-2 py-2 focus-ring rounded">Delete this account</button></div></form>`}</${QI.Modal}>`;
  }
})();
