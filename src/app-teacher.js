/* Tropiquiz prototype: the teacher's dashboard. */
(function () {
  const { useState, useMemo, useRef } = React;
  const { html, D, A, cx, fmt } = QI;

  const NAV = [['classes', 'Classes', 'School'], ['sets', 'My Sets', 'LayoutGrid'], ['discover', 'Discover', 'Compass'], ['favorites', 'Favorites', 'Star'], ['history', 'History', 'History'], ['stats', 'Stats', 'BarChart3']];
  const FOLDERS = ['All', 'Math', 'Science', 'Social Studies', 'ELA', 'Languages'];
  const modeOf = id => D.MODES.find(m => m.id === id) || D.MODES[0];
  QI.modeOf = modeOf;
  const ago = d => d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
  const acc = p => p.tries ? Math.round(p.right / p.tries * 100) : 0;
  const gameAcc = g => { const r = g.players.reduce((a, p) => a + p.right, 0), t = g.players.reduce((a, p) => a + p.tries, 0); return t ? Math.round(r / t * 100) : 0; };
  QI.gameAcc = gameAcc;

  function ProfileMenu() {
    const { S, up, go, toast } = QI.useApp();
    const [open, setOpen] = useState(false);
    const [prefs, setPrefs] = useState(false), [files, setFiles] = useState(false), [acc, setAcc] = useState(false);
    const name = S.auth.user;
    return html`<div className="relative">
      <${QI.TopChip} onClick=${() => setOpen(o => !o)} expanded=${open} label=${'Your account: ' + name}><${QI.Critter} id="owl" className="w-10 h-10 -my-1" /><span className="hidden sm:block max-w-[160px] truncate">${name}</span><${QI.Icon} n="ChevronDown" size=${18} /></${QI.TopChip}>
      ${open && html`<div className="absolute right-0 mt-2 w-60 card p-2 z-40 pop-in" onMouseLeave=${() => setOpen(false)}>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); up(s => { if (s.on) { s.me.classes = QI.myClasses(s).map(c => c.id); s.auth = { ...s.auth, role: 'student', look: 1 }; } else s.auth = { role: 'student', user: s.me.name, acct: s.auth.acct }; QI.homeClass(s); }); go('play'); toast('Now looking at the student side.'); }}><${QI.Icon} n="Smile" size=${18} />Switch to student view</button>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); setPrefs(true); }}><${QI.Icon} n="Settings" size=${18} />Settings</button>
        <button type="button" className="menu-item" onClick=${() => { setOpen(false); setFiles(true); }}><${QI.Icon} n="Download" size=${18} />Your saved work</button>
        ${S.auth.acct && !S.auth.demo && html`<button type="button" className="menu-item" onClick=${() => { setOpen(false); setAcc(true); }}><${QI.Icon} n="User" size=${18} />Account</button>`}
        <a href="#help" className="menu-item" onClick=${() => setOpen(false)}><${QI.Icon} n="CircleHelp" size=${18} />Help</a>
        <${QI.SavedLine} /><button type="button" className="menu-item text-[#C43D3D]" onClick=${() => { setOpen(false); QI.logOut(up); }}><${QI.Icon} n="LogOut" size=${18} />Log out</button>
      </div>`}
      <${QI.SettingsModal} open=${prefs} onClose=${() => setPrefs(false)} />
      ${acc && S.auth && html`<${QI.AccountModal} onClose=${() => setAcc(false)} />`}
      ${files && html`<${QI.DataModal} onClose=${() => setFiles(false)} />`}
    </div>`;
  }
  QI.TeacherShell = function TeacherShell({ children, title, showSearch }) {
    const { S, up, go } = QI.useApp();
    QI._toast = QI.useApp().toast;
    const [drawer, setDrawer] = useState(false);
    const [mk, setMk] = useState(false), newSet = () => setMk(true);
    QI._newSet = newSet;
    const [make, setMake] = useState(false);
    QI._newClass = () => setMake(true);
    const [give, setGive] = useState(false); QI._giveHw = () => setGive(true);
    const mine = QI.myClasses(S);
    const side = html`<div className="flex flex-col gap-5 min-h-full">
      <button type="button" onClick=${() => { setDrawer(false); go('classes'); }} className="mx-5 focus-ring rounded-xl w-fit" aria-label="Tropiquiz home"><${QI.Logo} light /></button>
      <div className="px-4"><${QI.Btn} kind="yellow" size="lg" icon="Plus" onClick=${() => { setDrawer(false); newSet(); }} className="w-full">Create a set</${QI.Btn}></div>
      <nav className="grid gap-1 px-3" aria-label="Teacher">${NAV.map(([r, n, ic]) => html`<button key=${r} type="button" onClick=${() => { setDrawer(false); go(r); }} aria-current=${S.route === r ? 'page' : undefined} className=${cx('side-item', S.route === r && 'side-on')}><${QI.Pic} n=${ic} size=${28} />${n}</button>`)}</nav>
      <${QI.SideClasses} list=${mine} active=${S.route === 'class' ? S.cls.id : null} onOpen=${id => { setDrawer(false); up(s => QI.setClass(s, id)); go('class'); }} onAdd=${() => { setDrawer(false); setMake(true); }} addLabel="New class" />
    </div>`;
    return html`<div className="min-h-full lg:pl-64">
      <aside aria-label="Menu" className="side hidden lg:block fixed inset-y-0 left-0 w-64 py-6 overflow-y-auto no-bar">${side}</aside>
      ${drawer && html`<div className="lg:hidden fixed inset-0 z-50 fade-in" style=${{ background: 'rgba(30,32,52,.5)' }} onMouseDown=${e => { if (e.target === e.currentTarget) setDrawer(false); }}><aside className="side w-[min(86vw,300px)] h-full py-6 overflow-y-auto slide-in" role="dialog" aria-modal="true" aria-label="Menu">${side}</aside></div>`}
      <${ClassForm} open=${make} onClose=${() => setMake(false)} />
      <${QI.NewSet} open=${mk} onClose=${() => setMk(false)} />
      ${give && html`<${AssignModal} pick set=${S.sets[0]} onClose=${() => setGive(false)} />`}
      <header className="bar bar-wave sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3 flex items-center gap-3">
          <button type="button" className="lg:hidden w-12 h-12 rounded-2xl bg-white border border-slate-200 grid place-items-center focus-ring" onClick=${() => setDrawer(true)} aria-label="Open menu"><${QI.Icon} n="Menu" /></button>
          ${showSearch ? html`<label className="relative flex-1 max-w-xl"><span className="sr-only">Search</span><${QI.Icon} n="Search" className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" /><input type="search" value=${S.ctx.q || ''} onInput=${e => up(s => { s.ctx.q = e.target.value; })} placeholder=${innerWidth < 640 ? 'Search' : S.route === 'discover' ? 'Search ready-made sets' : 'Search my question sets'} className="w-full h-12 pl-12 pr-4 rounded-2xl bg-white border border-slate-200 font-semibold text-ink placeholder:text-slate-500 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15" /></label>` : html`<span className="flex-1 font-display font-bold text-xl text-ink truncate lg:invisible" aria-hidden="true">${title}</span>`}
          <div className="ml-auto flex items-center gap-2"><${ProfileMenu} /></div>
        </div>
        ${showSearch && html`<div className="max-w-[1400px] mx-auto px-4 sm:px-8 pb-3 flex gap-2 overflow-x-auto no-bar" role="group" aria-label="Subjects">
          ${FOLDERS.map(f => html`<button key=${f} type="button" aria-pressed=${(S.ctx.folder || 'All') === f} onClick=${() => up(s => { s.ctx.folder = f; })} className=${cx('chip', (S.ctx.folder || 'All') === f && 'chip-on')}>${f !== 'All' && html`<${QI.Icon} n=${D.SUBJECTS[f].icon} size=${16} />`}${f}</button>`)}
        </div>`}
      </header>
      <main key=${S.route} className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-10 pb-12 page-in">${children}</main>
    </div>`;
  };

  /* ---------- classes ---------- */
  const CICONS = ['Calculator', 'FlaskConical', 'BookOpen', 'Globe', 'Palette', 'Music', 'Languages', 'Rocket', 'Leaf', 'School'];
  const CCOLS = [['#18808A', 'Sea'], ['#0F5F69', 'Deep sea'], ['#2A74B0', 'Sky'], ['#E9AE36', 'Gold'], ['#2C9FA9', 'Palm'], ['#8A5A2B', 'Wood'], ['#B8452C', 'Coral'], ['#3F4659', 'Night']];
  function ClassForm({ open, onClose, edit }) {
    const { S, up, go, sfx, toast } = QI.useApp();
    const [busy, setBusy] = useState(false), [name, setName] = useState(''), [icon, setIcon] = useState('Calculator'), [color, setColor] = useState(CCOLS[1][0]), [theme, setTheme] = useState('tropical'), [err, setErr] = useState('');
    React.useEffect(() => { if (open) { setErr(''); setName(edit ? edit.name : ''); setIcon(edit ? edit.icon : 'Calculator'); setColor(edit ? edit.color : CCOLS[1][0]); setTheme(edit ? edit.theme || 'tropical' : 'tropical'); } }, [open]);
    const save = async e => {
      e.preventDefault(); const n = name.trim().replace(/[<>"&]/g, ''); if (busy) return;
      if (n.length < 2) { sfx('bad'); setErr('Give the class a name.'); return; }
      if (edit) { up(s => { Object.assign(s.cls, { name: n, icon, color, theme }); }); toast('Class updated.', 'good'); onClose(); return; }
      if (S.on) { setErr(''); setBusy(true); const r = await QI.Cloud.newClass({ name: n, icon, color, theme }); setBusy(false); if (r.err) { sfx('bad'); setErr(r.err); return; } sfx('win'); toast(`${n} is ready. The class code is ${r.code}.`, 'good'); go('class', { ctab: 'island' }); onClose(); return; }
      const id = 'c' + Date.now(), code = QI.newClassCode(S);
      up(s => { s.classes.push({ id, owner: QI.ownerKey(s), teacher: s.auth.user, name: n, icon, color, theme, posts: [], asks: [], decos: [], code, built: [], current: 'windmill', bricks: 0, need: 500, reward: '', roster: [] }); QI.setClass(s, id); });
      sfx('win'); toast(`${n} is ready. The class code is ${code}.`, 'good'); go('class'); onClose();
    };
    return html`<${QI.Modal} open=${open} onClose=${onClose} title=${edit ? 'Edit class' : 'New class'}>
      <form onSubmit=${save} className="grid gap-5">
        <label className="field" htmlFor="cname">Class name<input id="cname" value=${name} maxLength="28" onInput=${e => { setName(e.target.value); setErr(''); }} placeholder="3rd Period Math" autoComplete="off" /></label>
        <div><div className="font-bold text-ink mb-2">Picture</div><div className="grid grid-cols-5 gap-2">${CICONS.map(i => html`<button key=${i} type="button" aria-label=${i.replace(/([a-z])([A-Z])/g, '$1 $2')} aria-pressed=${icon === i} onClick=${() => setIcon(i)} className=${cx('h-12 rounded-xl grid place-items-center focus-ring', icon === i ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')} style=${icon === i ? { background: color } : null}><${QI.Icon} n=${i} size=${24} /></button>`)}</div></div>
        <div><div className="font-bold text-ink mb-2">Color</div><div className="grid grid-cols-8 gap-2">${CCOLS.map(([c, n]) => html`<button key=${c} type="button" aria-label=${n} aria-pressed=${color === c} onClick=${() => setColor(c)} className="h-11 rounded-xl grid place-items-center text-white focus-ring" style=${{ background: c }}>${color === c && html`<${QI.Icon} n="Check" size=${22} />`}</button>`)}</div></div>
        <div><div className="font-bold text-ink mb-2">Island</div><div className="grid grid-cols-4 gap-2">${D.ISLES.map(i => html`<button key=${i.id} type="button" aria-pressed=${theme === i.id} onClick=${() => setTheme(i.id)} className=${cx('rounded-xl overflow-hidden border-[3px] focus-ring text-center', theme === i.id ? 'border-brand' : 'border-transparent')}><${QI.Svg} svg=${A.miniIsland({ n: 'island', xp: 1100, theme: i.id, critter: 'owl', items: [] })} className="w-full aspect-[120/84]" /><span className="block text-sm font-bold text-ink py-1">${i.n}</span></button>`)}</div></div>
        ${err && html`<p role="alert" className="text-[#C43D3D] font-bold">${err}</p>`}
        <${QI.Btn} kind="purple" size="lg" type="submit" className="w-full">${busy ? 'One moment\u2026' : edit ? 'Save' : 'Make the class'}</${QI.Btn}>
      </form></${QI.Modal}>`;
  }
  const NoClass = () => html`<div className="card p-8 max-w-xl mx-auto text-center grid gap-4 justify-items-center"><${QI.Svg} svg=${A.itemSvg('palm')} className="w-20 h-28" /><h2 className="font-display font-bold text-2xl text-ink">Make your first class</h2><p className="text-slate-600 font-semibold">You get a class code to share. Students join once and stay in all year, and the class grows an island together.</p><${QI.Btn} kind="purple" size="lg" icon="Plus" onClick=${() => QI._newClass()}>New class</${QI.Btn}></div>`;
  QI.Classes = function Classes() {
    const { S, up, go } = QI.useApp();
    const mine = QI.myClasses(S);
    return html`<${QI.TeacherShell} title="Classes">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5"><h1 className="letter text-[40px] sm:text-[52px] leading-none text-ink">Your classes</h1>${mine.length > 0 && html`<${QI.Btn} kind="purple" icon="Plus" onClick=${() => QI._newClass()}>New class</${QI.Btn}>`}</div>
      <${QI.MoveOnline} />${mine.length ? html`<${QI.Desk} /><${QI.StartList} />` : html`<${QI.StartList} /><${QI.Desk} />`}
      ${mine.length ? html`<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">${mine.map(c => html`<${QI.ClassCard} key=${c.id} c=${c} onOpen=${() => { up(s => QI.setClass(s, c.id)); go('class'); }} foot=${html`<span className="text-ink">Code <span className="font-display tracking-wider">${c.code}</span></span>`} />`)}</div>` : (S.startOff || {})[QI.ownerKey(S)] ? html`<${NoClass} />` : ''}
      <${QI.NeedsLook} /><${QI.Archived} />
    </${QI.TeacherShell}>`;
  };

  function AssignModal({ set: set0, pick, onClose }) {
    const { S, up, toast, sfx } = QI.useApp();
    const [own, setOwn] = useState(false), [sid, setSid] = useState((S.sets[0] || {}).id), set = pick ? QI.findSet(S, sid) : set0;
    const mine = QI.myClasses(S), [cls, setCls] = useState(S.cls.id || (mine[0] && mine[0].id) || '');
    const [mode, setMode] = useState('any'), [goal, setGoal] = useState(10), [aim, setAim] = useState(null);
    const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return QI.localDate(d); }, [open, setOpen] = useState('now'), [openDay, setOpenDay] = useState(iso(1)), [days, setDays] = useState(3), [dueDay, setDueDay] = useState(iso(7));
    if (!set && !own) return null;
    const from = open === 'now' ? iso(0) : open === 'tom' ? iso(1) : openDay || iso(0), after = n => { const d = new Date(from + 'T12:00'); d.setDate(d.getDate() + n); return QI.localDate(d); }, due = days === 'day' ? dueDay : after(days), bad = !due || due < from;
    const nice = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }), goalText = aim === null ? (own ? '' : set.aim || '') : aim;
    const save = () => { if (bad) { sfx('bad'); toast('The due date has to come after the day it opens.', 'bad'); return; } const n = own ? 'Water your garden' : set.title; up(s => { s.assign.unshift({ id: QI.newId(s, 'a'), setId: own ? null : set.id, title: n, mode: own ? 'garden' : mode, due, goal, cls, at: Date.now(), ...(from > iso(0) ? { open: from } : {}), ...(goalText.trim() ? { aim: goalText.trim() } : {}) }); }); sfx('win'); toast(`${from > iso(0) ? `Scheduled for ${nice(from)}` : 'Assigned'}: \u201c${n}\u201d for ${(mine.find(c => c.id === cls) || {}).name}.`, 'good'); onClose(); };
    return html`<${QI.Modal} open onClose=${onClose} title="Give homework" footer=${html`<${QI.Btn} kind="white" onClick=${onClose}>Cancel</${QI.Btn}><${QI.Btn} kind="purple" icon="CalendarDays" disabled=${!cls} onClick=${save}>${from > iso(0) ? 'Schedule it' : 'Assign'}</${QI.Btn}>`}>
      <div className="grid gap-5">
        <${QI.Seg} label="What kind" value=${own} onChange=${setOwn} options=${[[false, 'A question set'], [true, 'Their own mistakes']]} />
        ${own ? html`<p className="text-slate-600">Everyone gets a different one: the questions they missed before, the ones they\u2019re about to forget first. If someone has nothing to fix, they get a mix from this class\u2019s homework.</p>` : pick ? html`<label className="field" htmlFor="aset">Question set<select id="aset" value=${sid} onChange=${e => { setSid(e.target.value); setAim(null); }}>${S.sets.concat(S.discover).map(x => html`<option key=${x.id} value=${x.id}>${x.title}</option>`)}</select></label>` : html`<p className="text-slate-600">Students play <b className="text-ink">${set.title}</b> on their own, any time before it\u2019s due.</p>`}
        ${mine.length ? html`<label className="field" htmlFor="acls">Class<select id="acls" value=${cls} onChange=${e => setCls(e.target.value)}>${mine.map(c => html`<option key=${c.id} value=${c.id}>${c.name}</option>`)}</select></label>` : html`<p className="font-bold text-[#C43D3D]">Make a class first, then you can give it homework.</p>`}
        <label className="field" htmlFor="aaim">Learning goal (optional)<input id="aaim" maxLength="90" value=${goalText} placeholder="I can add fractions with different bottoms" onInput=${e => setAim(e.target.value)} /><span className="text-sm text-slate-600">Students see this at the top of the homework.</span></label>
        ${!own && html`<div><div className="font-bold text-ink mb-2">Game mode</div><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">${[QI.ANYMODE, QI.CALM].concat(D.MODES.filter(m => !['lava', 'boss'].includes(m.id))).map(m => html`<button key=${m.id} type="button" aria-pressed=${mode === m.id} onClick=${() => setMode(m.id)} className=${cx('h-12 rounded-2xl border-2 font-display font-semibold flex items-center gap-2 px-3 focus-ring text-left leading-tight text-sm', mode === m.id ? 'border-brand bg-brand/5 text-brand' : 'border-slate-200 text-slate-600')}><${QI.Pic} n=${m.icon} size=${26} />${m.n}</button>`)}</div></div>`}
        <div><div className="font-bold text-ink mb-2">Opens</div><${QI.Seg} label="Opens" value=${open} onChange=${setOpen} options=${[['now', 'Right away'], ['tom', 'Tomorrow'], ['day', 'Pick a day']]} />${open === 'day' && html`<label className="field mt-2" htmlFor="aopen"><span className="sr-only">Day it opens</span><input id="aopen" type="date" min=${iso(0)} value=${openDay} onInput=${e => setOpenDay(e.target.value)} /></label>`}</div>
        <div><div className="font-bold text-ink mb-2">Due</div><${QI.Seg} label="Due" value=${days} onChange=${setDays} options=${[[1, 'Next day'], [3, '3 days'], [7, '1 week'], ['day', 'Pick a day']]} />${days === 'day' && html`<label className="field mt-2" htmlFor="adue"><span className="sr-only">Day it\u2019s due</span><input id="adue" type="date" min=${from} value=${dueDay} onInput=${e => setDueDay(e.target.value)} /></label>`}<p className=${cx('text-sm mt-1.5', bad ? 'text-[#C43D3D] font-bold' : 'text-slate-600')}>${bad ? 'The due date has to come after the day it opens.' : `Due ${nice(due)}.`}</p></div>
        <div><div className="font-bold text-ink mb-2">Questions to answer</div><${QI.Seg} label="Questions to answer" value=${goal} onChange=${setGoal} options=${[[5, '5'], [10, '10'], [20, '20']]} /></div>
        <p className="text-sm text-slate-600">${S.on ? 'Students get it on their own devices, and you see what they answered.' : 'Without an online account, homework only reaches students who use this same browser. For practice on their own devices, use Share on the set and send the link.'}</p>
      </div>
    </${QI.Modal}>`;
  }

  function SetCard({ set, kind }) {
    const { up, go, toast, sfx } = QI.useApp();
    const [assign, setAssign] = useState(false), [menu, setMenu] = useState(false), [share, setShare] = useState(false), [del, setDel] = useState(false), [tool, setTool] = useState(null), pick = t => () => { setMenu(false); setTool(t); };
    const dup = () => { setMenu(false); up(s => { const c = QI.clone(set); c.id = 's' + Date.now(); c.title = (c.title + ' copy').slice(0, 60); c.fav = false; c.edited = 0; c.plays = 0; s.sets.splice(s.sets.findIndex(x => x.id === set.id) + 1, 0, c); }); sfx('pop'); toast('Copy made.', 'good'); };
    const remove = () => { up(s => { s.sets = s.sets.filter(x => x.id !== set.id); s.assign = s.assign.filter(a => a.setId !== set.id); }); toast(`\u201c${set.title}\u201d was deleted.`); };
    const sub = D.SUBJECTS[set.subject] || D.SUBJECTS.Math;
    const fav = () => { sfx('pop'); up(s => { const t = s.sets.find(x => x.id === set.id) || s.discover.find(x => x.id === set.id); t.fav = !t.fav; }); };
    const copy = () => { up(s => { const c = QI.clone(set); c.id = 's' + Date.now(); c.fav = false; c.edited = 0; c.plays = 0; delete c.author; s.sets.unshift(c); }); toast(`Added \u201c${set.title}\u201d to My Sets.`, 'good'); };
    return html`<article className="card relative flex flex-col group">
      <div className="relative h-36 overflow-hidden rounded-t-[17px] border-b-[3px] border-ink" style=${{ background: set.color }}>
        <${QI.Cover} set=${set} className="absolute inset-0" />
        <button type="button" onClick=${fav} aria-pressed=${!!set.fav} aria-label=${set.fav ? 'Remove from favorites' : 'Add to favorites'} className="absolute right-3 top-3 w-10 h-10 rounded-xl bg-white border-[3px] border-ink hover:bg-foam grid place-items-center text-ink focus-ring">${set.fav ? html`<${QI.Pic} n="star" size=${26} />` : html`<${QI.Icon} n="Star" size=${19} />`}</button>
        <span className="absolute left-4 bottom-3 inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-white text-ink text-[15px] font-bold border-2 border-ink">${set.questions.length} questions</span>
      </div>
      ${kind !== 'discover' && html`<div className="absolute right-3 top-14 z-10"><button type="button" aria-label=${'More for ' + set.title} aria-expanded=${menu} onClick=${() => setMenu(m => !m)} className="w-10 h-10 rounded-xl bg-white border-[3px] border-ink hover:bg-foam grid place-items-center text-ink focus-ring"><${QI.Icon} n="Menu" size=${20} /></button>${menu && html`<div className="absolute right-0 mt-1 w-56 card p-2 pop-in" onMouseLeave=${() => setMenu(false)}><button type="button" className="menu-item" onClick=${dup}><${QI.Icon} n="Copy" size=${18} />Make a copy</button><button type="button" className="menu-item" onClick=${pick('folder')}><${QI.Icon} n="Folder" size=${18} />Put in a folder</button><button type="button" className="menu-item" onClick=${pick('merge')}><${QI.Icon} n="Combine" size=${18} />Combine sets</button><button type="button" className="menu-item" onClick=${pick('print')}><${QI.Icon} n="Printer" size=${18} />Print</button><button type="button" className="menu-item" onClick=${() => { setMenu(false); QI.saveFile(QI.csvSlug(set.title) + '.csv', '\ufeff' + QI.setCSV(set), 'text/csv'); toast('Saved. Look in your Downloads.', 'good'); }}><${QI.Icon} n="Download" size=${18} />Save as spreadsheet</button><button type="button" className="menu-item" onClick=${() => go('cards', { study: { setId: set.id } })}><${QI.Icon} n="Layers" size=${18} />Flashcards</button><button type="button" className="menu-item !text-[#C43D3D]" onClick=${() => { setMenu(false); setDel(true); }}><${QI.Icon} n="Trash2" size=${18} />Delete</button></div>`}</div>
      <${QI.Modal} open=${del} onClose=${() => setDel(false)} title="Delete this set?" footer=${html`<${QI.Btn} kind="white" onClick=${() => setDel(false)}>Keep it</${QI.Btn}><${QI.Btn} kind="coral" onClick=${remove}>Delete</${QI.Btn}>`}><p className="text-slate-600 font-semibold">\u201c${set.title}\u201d and any homework that uses it will be gone. Past reports stay.</p></${QI.Modal}>`}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="min-w-0"><h2 className="font-display font-bold text-lg text-ink leading-snug truncate" title=${set.title}>${set.title}</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-2"><${QI.Pill} color=${sub.color}><${QI.Icon} n=${sub.icon} size=${14} />${set.subject}</${QI.Pill}><span className="text-sm text-slate-600 font-semibold">${kind === 'discover' ? D.gradeText(set) : `Edited ${ago(set.edited || 0)}`}</span></div>
        </div>
        <div className="mt-auto grid gap-1.5"><div className="flex gap-1.5">
          <${QI.Btn} kind="yellow" icon="Play" className="flex-1 !px-2" onClick=${() => go('hostSelect', { hostSetId: set.id })}>Host</${QI.Btn}>
          <${QI.Btn} kind="white" className="flex-1 !px-2" onClick=${() => go('soloSelect', { soloSetId: set.id })} label=${'Solo or preview ' + set.title}>Solo</${QI.Btn}>
          </div><div className="flex gap-1.5"><${QI.Btn} kind="white" icon="Share2" className="flex-1 !px-2" onClick=${() => setShare(true)} label=${'Share ' + set.title}>Share</${QI.Btn}>
          <${QI.Btn} kind="white" icon="CalendarDays" onClick=${() => setAssign(true)} label=${'Assign ' + set.title + ' as homework'} className="!px-2.5" />
          ${kind === 'discover' ? html`<${QI.Btn} kind="white" icon="Copy" onClick=${copy} label=${'Add ' + set.title + ' to My Sets'} className="!px-2.5" />` : html`<${QI.Btn} kind="white" icon="Pencil" onClick=${() => go('edit', { editId: set.id })} label=${'Edit ' + set.title} className="!px-2.5" />`}
        </div></div>
      </div>
      ${tool === 'folder' && html`<${QI.FolderModal} set=${set} onClose=${() => setTool(null)} />`}${tool === 'merge' && html`<${QI.MergeModal} set=${set} onClose=${() => setTool(null)} />`}${tool === 'print' && html`<${QI.PrintModal} set=${set} onClose=${() => setTool(null)} />`}
      ${share && html`<${QI.ShareSet} set=${set} onClose=${() => setShare(false)} />`}
      ${assign && html`<${AssignModal} set=${set} onClose=${() => setAssign(false)} />`}
    </article>`;
  }

  function filterSets(S, list) {
    const q = (S.ctx.q || '').trim().toLowerCase(), f = S.ctx.folder || 'All';
    return list.filter(s => (f === 'All' || s.subject === f) && D.inBand(s, S.ctx.band || 'any') && (!q || s.title.toLowerCase().includes(q) || s.subject.toLowerCase().includes(q)));
  }
  const Bands = () => { const { S, up } = QI.useApp(), band = S.ctx.band || 'any'; return html`<div className="flex gap-2 overflow-x-auto no-bar mb-5" role="group" aria-label="Grades">${D.BANDS.map(([id, n]) => html`<button key=${id} type="button" aria-pressed=${band === id} onClick=${() => up(s => { s.ctx.band = id; })} className=${cx('chip', band === id && 'chip-on')}>${n}</button>`)}</div>`; };
  QI.MySets = function MySets() {
    const { S, up, go } = QI.useApp();
    const sort = S.ctx.sort || 'recent', list = filterSets({ ...S, ctx: { ...S.ctx, band: 'any' } }, S.ctx.dir ? S.sets.filter(s => s.folder === S.ctx.dir) : S.sets).slice().sort((a, b) => sort === 'az' ? a.title.localeCompare(b.title) : sort === 'most' ? b.questions.length - a.questions.length : 0);
    return html`<${QI.TeacherShell} showSearch>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div><h1 className="font-display font-bold text-3xl text-ink">My Sets</h1><p className="text-slate-600 font-semibold mt-1">${S.sets.length} question sets, ${S.sets.reduce((a, s) => a + s.questions.length, 0)} questions</p></div>
        <div className="flex items-center gap-2"><label className="sr-only" htmlFor="sortby">Sort sets</label><select id="sortby" value=${sort} onChange=${e => { const v = e.target.value; up(s => { s.ctx.sort = v; }); }} className="h-12 px-3 rounded-xl bg-white border-2 border-slate-200 font-bold text-ink focus-ring"><option value="recent">Newest first</option><option value="az">A to Z</option><option value="most">Most questions</option></select><${QI.Btn} kind="purple" icon="Plus" onClick=${() => QI._newSet()}>New set</${QI.Btn}></div>
      </div>
      <${QI.FolderRow} />
      ${list.length ? html`<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 stagger">${list.map(s => html`<${SetCard} key=${s.id} set=${s} kind="mine" />`)}</div>` : html`<${QI.Empty} title="No sets match">Try another word, or pick All above.</${QI.Empty}>`}
    </${QI.TeacherShell}>`;
  };
  QI.Discover = function Discover() {
    const { S } = QI.useApp();
    const list = filterSets(S, S.discover);
    return html`<${QI.TeacherShell} showSearch>
      <div className="mb-6"><h1 className="font-display font-bold text-3xl text-ink">Discover</h1><p className="text-slate-600 font-semibold mt-1">${S.discover.length} ready-made sets. Host them as they are, or add a copy to My Sets and change it.</p></div>
      <${Bands} />
      ${list.length ? html`<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 stagger">${list.map(s => html`<${SetCard} key=${s.id} set=${s} kind="discover" />`)}</div>` : html`<${QI.Empty} title="No sets match">Try another word, or pick All above.</${QI.Empty}>`}
    </${QI.TeacherShell}>`;
  };
  QI.Favorites = function Favorites() {
    const { S } = QI.useApp();
    const list = filterSets({ ...S, ctx: { ...S.ctx, band: 'any' } }, S.sets.concat(S.discover).filter(s => s.fav));
    return html`<${QI.TeacherShell} showSearch>
      <div className="mb-6"><h1 className="font-display font-bold text-3xl text-ink">Favorites</h1><p className="text-slate-600 font-semibold mt-1">Star a set to keep it here.</p></div>
      ${list.length ? html`<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 stagger">${list.map(s => html`<${SetCard} key=${s.id} set=${s} kind=${s.author ? 'discover' : 'mine'} />`)}</div>` : html`<${QI.Empty} icon="Star" title="No favorites yet">Tap the star on any set to add it here.</${QI.Empty}>`}
    </${QI.TeacherShell}>`;
  };

  QI.Report = function Report({ game, onClose }) {
    if (!game) return null;
    const ps = game.players.slice().sort((a, b) => b.score - a.score), avg = gameAcc(game), m = modeOf(game.mode);
    const help = ps.filter(p => p.tries >= 3 && acc(p) < 60), hard = game.qs.slice().sort((a, b) => a.pct - b.pct).slice(0, 5);
    return html`<${QI.Modal} open=${!!game} onClose=${onClose} title=${game.title} wide>
      <div className="grid gap-6">
        <div className="flex flex-wrap gap-2"><${QI.Pill} color=${m.color}><${QI.Icon} n=${m.icon} size=${14} />${m.n}</${QI.Pill}><${QI.Pill} color="#64748B"><${QI.Icon} n="CalendarDays" size=${14} />${new Date(game.date + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</${QI.Pill}></div>
        <div className="grid grid-cols-3 gap-3">${[['Users', 'Players', ps.length, '#18808A'], ['Target', 'Class accuracy', avg + '%', avg >= 75 ? '#18808A' : '#C43D3D'], ['ListChecks', 'Questions', game.qs.length, '#18808A']].map(([ic, l, v, c]) => html`<div key=${l} className="rounded-2xl bg-slate-50 p-4"><span style=${{ color: c }}><${QI.Icon} n=${ic} /></span><div className="font-display font-bold text-2xl text-ink mt-1">${v}</div><div className="text-sm text-slate-600 font-semibold">${l}</div></div>`)}</div>
        ${help.length > 0 && html`<div className="rounded-2xl bg-coral/10 p-4"><div className="font-display font-bold text-[#C43D3D] flex items-center gap-2"><${QI.Icon} n="Hand" size=${18} />Might need help</div><p className="text-ink mt-1">${help.map(p => `${p.n} (${acc(p)}%)`).join(', ')} got fewer than 60% right.</p></div>`}
        <div><h3 className="font-display font-bold text-lg text-ink mb-2">Students</h3>
          <div className="grid gap-1.5">${ps.map((p, i) => html`<div key=${p.id} className="grid grid-cols-[28px_40px_minmax(0,1fr)_minmax(0,1.2fr)_52px] items-center gap-3 py-1.5">
            <span className="font-display font-bold text-slate-600 text-center">${i + 1}</span><${QI.Critter} id=${p.critter} className="w-10 h-10" /><span className="font-bold text-ink truncate">${p.n}</span><${QI.Bar} pct=${acc(p)} color=${acc(p) >= 75 ? '#18808A' : acc(p) >= 60 ? '#E9AE36' : '#C43D3D'} label=${p.n + ' accuracy'} /><span className="text-right font-bold text-ink tabular-nums">${acc(p)}%</span></div>`)}</div></div>
        <div><h3 className="font-display font-bold text-lg text-ink mb-2">Hardest questions</h3>
          <div className="grid gap-3">${hard.map((h, i) => html`<div key=${i}><div className="flex justify-between gap-3 text-sm font-bold"><span className="text-ink">${h.q}</span><span className=${h.pct < 60 ? 'text-[#C43D3D]' : 'text-slate-600'}>${h.pct}% right</span></div><div className="mt-1"><${QI.Bar} pct=${h.pct} color=${h.pct < 60 ? '#C43D3D' : '#18808A'} h="h-2.5" label=${'Question ' + (i + 1)} /></div></div>`)}</div></div>
        <div className="flex flex-wrap items-center gap-3"><${QI.Btn} kind="white" icon="Download" onClick=${() => QI.saveReport(game)}>Save as a spreadsheet</${QI.Btn}>${!game.live && html`<p className="text-slate-600">This is a sample game with made-up students.</p>`}</div>
      </div>
    </${QI.Modal}>`;
  };
  QI.History = function History() {
    const { S, up } = QI.useApp();
    const mine = QI.myClasses(S), nameOf = id => (mine.find(c => c.id === (id || 'c1')) || {}).name, sizeOf = id => Math.max(1, ((mine.find(c => c.id === (id || 'c1')) || {}).roster || []).length);
    const games = S.history.filter(g => g.cls === null || nameOf(g.cls)).sort((a, b) => b.date.localeCompare(a.date)), hws = S.assign.filter(a => nameOf(a.cls));
    const open = games.find(g => g.id === S.ctx.reportId);
    return html`<${QI.TeacherShell} title="History and reports">
      <div className="mb-6"><h1 className="font-display font-bold text-3xl text-ink">History and reports</h1><p className="text-slate-600 font-semibold mt-1">Homework you\u2019ve assigned, and every game you host with a report for each one.</p></div>
      ${hws.length > 0 && html`<section className="mb-6"><h2 className="font-display font-bold text-xl text-ink mb-3 flex items-center gap-2"><${QI.Icon} n="CalendarDays" />Homework</h2><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">${hws.map(a => { const m = QI.hwMode(a.mode), due = new Date(a.due + 'T12:00'); return html`<div key=${a.id} className="card p-4 grid gap-3"><div className="flex items-start gap-3"><${QI.Pic} n=${m.icon} size=${40} className="shrink-0" /><div className="min-w-0 flex-1"><div className="font-display font-bold text-ink truncate">${a.title}</div><div className="text-sm text-slate-600 font-semibold">${nameOf(a.cls)}, ${a.goal} questions, due ${due.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div></div><button type="button" className="icon-btn hover:!text-[#C43D3D]" aria-label=${'Remove homework ' + a.title} onClick=${() => up(s => { s.assign = s.assign.filter(x => x.id !== a.id); })}><${QI.Icon} n="Trash2" size=${18} /></button></div><div><div className="flex justify-between text-sm font-bold mb-1"><span className="text-ink">${Math.min(QI.handedIn(S, a.id).length, sizeOf(a.cls))} of ${sizeOf(a.cls)} students done</span><span className="text-slate-600">${Math.round(Math.min(1, QI.handedIn(S, a.id).length / sizeOf(a.cls)) * 100)}%</span></div><${QI.Bar} pct=${Math.min(1, QI.handedIn(S, a.id).length / sizeOf(a.cls)) * 100} color=${m.color} label=${a.title + ' progress'} /></div></div>`; })}</div></section>`}
      ${!games.length && html`<${QI.Empty} icon="History" title="No games yet">Host a game and its report shows up here.</${QI.Empty}>`}
      <ul className="md:hidden grid gap-3 stagger">${games.map(g => { const m = modeOf(g.mode), a = gameAcc(g); return html`<li key=${g.id}><button type="button" onClick=${() => up(s => { s.ctx.reportId = g.id; })} className="card w-full p-4 flex items-center gap-3 text-left lift focus-ring active:scale-[.98]">
        <${QI.Pic} n=${m.icon} size=${44} className="shrink-0" />
        <span className="flex-1 min-w-0"><span className="block font-display font-bold text-ink truncate">${g.title}</span><span className="block text-sm text-slate-600 font-semibold">${new Date(g.date + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${m.n}, ${g.players.length} players</span></span>
        <span className=${cx('font-display font-bold tabular-nums text-lg', a >= 75 ? 'text-leaf' : a >= 60 ? 'text-[#8A6100]' : 'text-[#D04242]')}>${a}%</span><span className="text-slate-600"><${QI.Icon} n="ChevronRight" size=${20} /></span>
      </button></li>`; })}</ul>
      <div className=${cx('card overflow-hidden hidden', games.length && 'md:block')}><div className="overflow-x-auto"><table className="w-full text-left">
        <thead><tr className="text-sm text-slate-600 border-b border-slate-100">${['Date', 'Set', 'Game mode', 'Players', 'Accuracy', ''].map(h => html`<th key=${h} className="px-3 xl:px-5 py-3 font-bold whitespace-nowrap">${h || html`<span className="sr-only">Report</span>`}</th>`)}</tr></thead>
        <tbody>${games.map(g => { const m = modeOf(g.mode), a = gameAcc(g); return html`<tr key=${g.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
          <td className="px-3 xl:px-5 py-3 font-semibold text-slate-600 whitespace-nowrap">${new Date(g.date + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
          <td className="px-3 xl:px-5 py-3 font-bold text-ink">${g.title}<span className="block text-sm font-semibold text-slate-600">${nameOf(g.cls)}</span></td>
          <td className="px-3 xl:px-5 py-3"><${QI.Pill} color=${m.color}><${QI.Icon} n=${m.icon} size=${14} />${m.n}</${QI.Pill}></td>
          <td className="px-3 xl:px-5 py-3 font-bold text-ink tabular-nums">${g.players.length}</td>
          <td className="px-3 xl:px-5 py-3"><span className=${cx('font-bold tabular-nums', a >= 75 ? 'text-leaf' : a >= 60 ? 'text-[#8A6100]' : 'text-[#C43D3D]')}>${a}%</span></td>
          <td className="px-3 xl:px-5 py-3 text-right"><${QI.Btn} kind="white" size="sm" icon="BarChart3" onClick=${() => up(s => { s.ctx.reportId = g.id; })}>Report</${QI.Btn}></td></tr>`; })}</tbody>
      </table></div></div>
      <${QI.Report} game=${open} onClose=${() => up(s => { s.ctx.reportId = null; })} />
    </${QI.TeacherShell}>`;
  };

  // the questions a class missed most in its last eight games, worst first
  QI.reteach = (S, games) => { const m = {}; games.slice(-8).forEach(g => { const set = S.sets.concat(S.discover).find(s => s.id === g.setId); (g.qs || []).forEach(q => { const src = set && set.questions.find(x => x.q === q.q && (!q.right || QI.rightOf(x) === q.right)); if (!src || !QI.playable(src)) return; const k = QI.keyOf(src), r = m[k] = m[k] || { src, set, sum: 0, n: 0 }; r.sum += q.pct; r.n++; }); }); return Object.values(m).map(r => ({ ...r, pct: Math.round(r.sum / r.n) })).filter(r => r.pct < 75).sort((a, b) => a.pct - b.pct); };
  QI.Stats = function Stats() {
    const ctx = QI.useApp(), { S, up, toast, sfx, go } = ctx;
    const games = S.history.filter(g => (g.cls || 'c1') === S.cls.id), answered = games.reduce((a, g) => a + g.players.reduce((b, p) => b + p.tries, 0), 0);
    const avg = Math.round(games.reduce((a, g) => a + gameAcc(g), 0) / Math.max(1, games.length));
    const weeks = Array.from({ length: 8 }, (_, i) => { const end = new Date(); end.setDate(end.getDate() - i * 7); const start = new Date(end); start.setDate(end.getDate() - 7); const n = games.filter(g => { const d = new Date(g.date + 'T12:00'); return d > start && d <= end; }).length; return { label: i === 0 ? 'This week' : i === 1 ? 'Last week' : `${i} wks ago`, n }; }).reverse();
    const maxW = Math.max(1, ...weeks.map(w => w.n));
    const bySub = Object.keys(D.SUBJECTS).map(sub => { const gs = games.filter(g => (QI.findSet(S, g.setId) || {}).subject === sub); return { sub, n: gs.length, a: gs.length ? Math.round(gs.reduce((x, g) => x + gameAcc(g), 0) / gs.length) : null }; }).filter(x => x.a !== null);
    // from the same numbers as the class report below, so the two can never disagree
    const top = QI.classRows(S).filter(r => r.f.acc !== null).map(r => ({ ...r.st, acc: r.f.acc / 100 })).sort((a, b) => b.acc - a.acc), again = QI.reteach(S, games), subj = again[0] && again[0].set.subject;
    const makeSet = host => { const id = 's' + Date.now(), qs = again.slice(0, 10).map(r => QI.clone(r.src)); up(s => { s.sets.unshift({ id, title: `${S.cls.name} review`.slice(0, 60), subject: subj, color: D.SUBJECTS[subj].color, icon: D.SUBJECTS[subj].icon, edited: 0, plays: 0, fav: false, questions: qs }); }); if (host) QI.hostGame(ctx, id, 'classic', S.cls.id); else { sfx('win'); toast(`${qs.length} questions saved in My Sets.`, 'good'); go('sets'); } };
    if (!S.cls.id) return html`<${QI.TeacherShell} title="Stats"><h1 className="font-display font-bold text-3xl text-ink mb-5">Stats</h1><${NoClass} /></${QI.TeacherShell}>`;
    return html`<${QI.TeacherShell} title="Stats">
      <div className="mb-4"><h1 className="letter text-[40px] sm:text-[52px] leading-none text-ink">Stats</h1><p className="text-slate-600 font-bold mt-1">${S.cls.name}</p></div>
      <${QI.ClassPicker} />
      <div className="grid gap-4 grid-cols-2 xl:grid-cols-4 stagger">
        <${QI.Stat} icon="Gamepad2" label="Games hosted" value=${games.length} color="#18808A" /><${QI.Stat} icon="Users" label="Students" value=${S.roster.length} color="#18808A" /><${QI.Stat} icon="ListChecks" label="Questions answered" value=${fmt(answered)} color="#F2B632" /><${QI.Stat} icon="Target" label="Average accuracy" value=${games.length ? avg + '%' : '\u2013'} color="#2ECC71" />
      </div>
      ${again.length >= 4 && html`<section className="card p-5 sm:p-6 mt-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><${QI.Pic} n="fix" size=${46} /><div><h2 className="font-display font-bold text-2xl text-ink">Teach these again</h2><p className="text-slate-600">What this class missed most ${games.length === 1 ? 'in its last game' : `in its last ${Math.min(8, games.length)} games`}.</p></div></div><div className="flex flex-wrap gap-2"><${QI.Btn} kind="yellow" icon="Play" onClick=${() => makeSet(true)}>Host a review</${QI.Btn}><${QI.Btn} kind="white" onClick=${() => makeSet(false)}>Save as a set</${QI.Btn}></div></div>
        <ol className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">${again.slice(0, 6).map(r => html`<li key=${QI.keyOf(r.src)} className="flex items-center gap-3"><span className=${cx('w-14 shrink-0 text-2xl tabular-nums text-right', r.pct < 50 ? 'text-[#C43D3D]' : 'text-[#8A6100]')}>${r.pct}%</span><span className="min-w-0 leading-tight"><b className="block text-lg text-ink">${r.src.q}</b><span className="text-slate-600">${QI.rightOf(r.src)}</span></span></li>`)}</ol></section>`}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr] mt-5">
        <section className="card p-6"><h2 className="font-display font-bold text-xl text-ink">Games per week</h2>
          <div className="mt-5 h-52 flex items-end gap-3">${weeks.map(w => html`<div key=${w.label} className="flex-1 h-full flex flex-col justify-end items-center gap-2 min-w-0"><span className="font-display font-bold text-ink tabular-nums">${w.n}</span><div className="w-full rounded-t-xl bg-brand transition-[height] duration-500" style=${{ height: (w.n / maxW * 78 + 4) + '%', opacity: w.n ? 1 : 0.25 }}></div><span className="text-[14px] font-bold text-slate-600 text-center leading-tight">${w.label}</span></div>`)}</div></section>
        <section className="card p-6"><h2 className="font-display font-bold text-xl text-ink">Accuracy by subject</h2>
          <div className="mt-4 grid gap-4">${!bySub.length && html`<p className="text-slate-600">Host a game with this class to see how each subject is going.</p>`}${bySub.map(x => html`<div key=${x.sub}><div className="flex justify-between font-bold text-sm"><span className="text-ink flex items-center gap-2"><span style=${{ color: D.SUBJECTS[x.sub].color }}><${QI.Icon} n=${D.SUBJECTS[x.sub].icon} size=${16} /></span>${x.sub}</span><span className="text-slate-600">${x.a}%, ${x.n} ${x.n === 1 ? 'game' : 'games'}</span></div><div className="mt-1.5"><${QI.Bar} pct=${x.a} color=${D.SUBJECTS[x.sub].color} label=${x.sub} /></div></div>`)}</div></section>
      </div>
      <${QI.ClassReport} />
      <div className=${cx('grid grid-cols-1 gap-5 lg:grid-cols-2 mt-5', !top.length && 'hidden')}>
        <section className="card p-6"><h2 className="font-display font-bold text-xl text-ink">Top students by accuracy</h2>
          <ol className="mt-3 grid gap-1">${top.slice(0, 6).map((s, i) => html`<li key=${s.id} className="flex items-center gap-3 py-1.5"><span className="w-6 text-center font-display font-bold text-slate-600">${i + 1}</span><${QI.Critter} id=${s.critter} className="w-10 h-10" /><span className="font-bold text-ink flex-1">${s.n}</span><span className="font-display font-bold text-leaf tabular-nums">${Math.round(s.acc * 100)}%</span></li>`)}</ol></section>
        <section className="card p-6"><h2 className="font-display font-bold text-xl text-ink">Could use some help</h2>
          <ol className="mt-3 grid gap-1">${!top.some(s => s.acc < 0.75) && html`<li className="text-lg text-slate-600">${top.length ? 'Everyone is getting at least three out of four right.' : 'Shows up after the first game or homework.'}</li>`}${top.filter(s => s.acc < 0.75).reverse().slice(0, 4).map(s => html`<li key=${s.id} className="flex items-center gap-3 py-1.5"><${QI.Critter} id=${s.critter} className="w-10 h-10" /><span className="font-bold text-ink flex-1">${s.n}</span><span className="font-display font-bold text-[#C43D3D] tabular-nums">${Math.round(s.acc * 100)}%</span></li>`)}</ol>
          <p className="text-sm text-slate-600 mt-3">Try a Classic game with these students, or give them easier questions for a while.</p></section>
      </div>
    </${QI.TeacherShell}>`;
  };

  QI.ClassIsland = function ClassIsland() {
    const { S, up, go, toast, sfx } = QI.useApp();
    const openRef = useRef(null);
    const list = QI.classList(S);
    const copyCode = async () => { try { await navigator.clipboard.writeText(S.cls.code); toast('Class code copied.', 'good'); } catch (e) { toast('The class code is ' + S.cls.code); } };
    const newCode = async () => { let c = null; if (S.on) { const r = await QI.Cloud.newCode(S.cls.id); if (r.err) { sfx('bad'); toast(r.err, 'bad'); return; } c = r.code; } else { c = QI.newClassCode(S); up(s => { s.cls.code = c; }); } sfx('pop'); toast('New class code: ' + c + '. Students already in the class stay in.'); };
    const [play, setPlay] = useState(false); const [edit, setEdit] = useState(false), [del, setDel] = useState(false), [hw, setHw] = useState(false);
    const tab = S.ctx.ctab || 'island', setTab = v => { sfx('pop'); up(s => { s.ctx.ctab = v; s.ctx.hwId = null; s.ctx.stu = null; }); };
    const putAway = () => { up(s => { s.cls.archived = true; QI.homeClass(s); }); sfx('pop'); toast(`${c.name} is put away. You can bring it back from Classes.`); go('classes'); };
    const visit = i => { if (openRef.current) openRef.current(i); };
    const c = S.cls;
    if (!c.id) return html`<${QI.TeacherShell} title="Classes"><${NoClass} /></${QI.TeacherShell}>`;
    const remove = () => { setDel(false); up(s => { const id = s.cls.id; QI.setClass(s, null); s.classes = s.classes.filter(x => x.id !== id); s.assign = s.assign.filter(a => (a.cls || 'c1') !== id); QI.homeClass(s); }); sfx('pop'); toast(`${c.name} was deleted.`); go('classes'); };
    const codeCard = html`<section className="card p-5 grid gap-3">
            <h2 className="font-display font-bold text-xl text-ink">Class code</h2>
            <div className="flex items-center gap-2 flex-wrap"><span className="h-14 px-5 rounded-2xl bg-brand/10 text-brand font-display font-bold text-3xl tracking-[0.18em] grid place-items-center">${S.cls.code}</span>
              <${QI.Btn} kind="white" size="sm" icon="Copy" onClick=${copyCode}>Copy</${QI.Btn}><${QI.Btn} kind="white" size="sm" icon="RefreshCw" onClick=${newCode}>New code</${QI.Btn}></div>
            <p className="text-sm text-slate-600">${S.on ? 'Students make an account on their own device, tap Join a class and type this code. They only do it once.' : QI.Cloud.known() ? 'This code only works in this browser. Make an account to get one that works on every device.' : 'For now, class codes only work in this browser, so students on their own devices can’t use one yet. To play with them today, host a game and share its Game ID, or share a set by link.'}</p>
          </section>`;
    return html`<${QI.TeacherShell} title=${c.name}>
      <${QI.ClassPicker} />
      <div className="inked text-white px-4 sm:px-7 py-4 sm:py-5 flex flex-wrap items-center gap-x-4 gap-y-3 mb-5" style=${{ background: c.color }}>
        <${QI.Pic} n=${c.icon} size=${56} className="shrink-0" />
        <div className="flex-1 min-w-[180px]"><h1 className="ink-text letter text-[36px] sm:text-[48px] leading-none">${c.name}</h1><p className="text-lg mt-1.5">${list.length} ${list.length === 1 ? 'student' : 'students'}</p></div>
        <div className="flex gap-2 max-sm:w-full"><${QI.Btn} kind="yellow" icon="Play" className="max-sm:flex-1 max-sm:!px-2" onClick=${() => setPlay(true)}>Host a game</${QI.Btn}><${QI.Btn} kind="white" icon="CalendarDays" className="max-sm:flex-1 max-sm:!px-2" onClick=${() => setHw(true)}>Give homework</${QI.Btn}></div>
      </div>
      ${hw && html`<${AssignModal} pick set=${S.sets[0]} onClose=${() => setHw(false)} />`}
      <${QI.Modal} open=${play} onClose=${() => setPlay(false)} wide title=${'Host a game for ' + c.name}><${QI.Desk} bare /></${QI.Modal}>
      <${ClassForm} open=${edit} onClose=${() => setEdit(false)} edit=${c} />
      <${QI.Modal} open=${del} onClose=${() => setDel(false)} title=${'Delete ' + c.name + '?'} footer=${html`<${QI.Btn} kind="white" onClick=${() => setDel(false)}>Keep it</${QI.Btn}><${QI.Btn} kind="coral" onClick=${remove}>Delete class</${QI.Btn}>`}><p className="text-slate-600 font-semibold">The class\u2019s island, its homework and its code are removed for everyone. Students keep their own islands and characters. This can\u2019t be undone.</p></${QI.Modal}>
      <div className="tabs tabs-3 tabs-5 !flex mb-5 w-full sm:!w-fit" role="group" aria-label="Class pages">${[['island', 'Island'], ['voyage', 'Voyage'], ['homework', 'Homework'], ['students', 'Students'], ['setup', 'Setup']].map(([v, n]) => html`<button key=${v} type="button" aria-pressed=${tab === v} onClick=${() => setTab(v)} className="flex-1 sm:flex-none !px-2 sm:!px-6 focus-ring">${n}</button>`)}</div>
      ${tab === 'voyage' && html`<${QI.VoyageTab} key=${c.id} />`}
      ${tab === 'homework' && html`<${QI.HomeworkTab} key=${c.id} onGive=${() => setHw(true)} />`}
      ${tab === 'students' && html`<${QI.StudentsTab} key=${c.id} />`}
      ${tab === 'setup' && html`<div className="grid gap-5 lg:grid-cols-2 items-start">
        ${codeCard}
        <section className="card p-5 grid gap-3"><div><h2 className="font-display font-bold text-xl text-ink">When can students build?</h2><p className="text-slate-600">This covers building and the hiding crabs. They can always visit classmates.</p></div><${QI.Seg} label="When can students build?" value=${S.cls.buildRule || 'always'} onChange=${v => { up(s => { s.cls.buildRule = v; }); toast(v === 'earned' ? 'Building opens after 5 right answers each day.' : 'Building is always open.', 'good'); }} options=${[['always', 'Any time'], ['earned', 'After 5 right a day']]} /></section>
        <section className="card p-5"><label className="field" htmlFor="rw">Reward when the build is done<input id="rw" value=${S.cls.reward} maxLength="60" onInput=${e => up(s => { s.cls.reward = e.target.value; })} placeholder="10 minutes of extra recess" /></label></section>
        <section className="card p-5 grid gap-3 justify-items-start"><h2 className="font-display font-bold text-xl text-ink">Name, color and island</h2><${QI.Btn} kind="white" icon="Pencil" onClick=${() => setEdit(true)}>Edit class</${QI.Btn}></section>
        <section className="card p-5 grid gap-3 justify-items-start"><h2 className="font-display font-bold text-xl text-ink">Done with this class?</h2><p className="text-slate-600 font-semibold">Put it away at the end of the year. Everything is kept, and you can bring it back.</p><div className="flex flex-wrap gap-2"><${QI.Btn} kind="white" onClick=${putAway}>Put away</${QI.Btn}><${QI.Btn} kind="white" className="!text-[#C43D3D]" icon="Trash2" onClick=${() => setDel(true)}>Delete class</${QI.Btn}></div></section>
      </div>`}
      <div className=${cx('grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr] items-start', tab !== 'island' && 'hidden')}>
        <div className="grid gap-7 min-w-0"><div className="card p-3"><div className="rounded-2xl overflow-hidden border-[3px] border-ink"><${QI.IslandWorld} list=${list} cls=${S.cls} openRef=${openRef} /></div><p className="text-sm text-slate-600 font-semibold px-2 pt-3">Click an island to visit it. Islands grow with every right answer, all year.</p></div>${list.length > 0 && html`<div className="hidden xl:block"><${QI.Progress} list=${list} onVisit=${visit} /></div>`}</div>
        <div className="grid gap-5 content-start">
          ${codeCard}
          <${QI.ClassGoal} />
          <${QI.IdeaInbox} />
          <${QI.AskInbox} />
          <${QI.ClassBoard} list=${list} />
          <${QI.ClassBuild} />
          <${QI.Landmarks} />
          ${list.length > 0 && html`<div className="xl:hidden"><${QI.Progress} list=${list} onVisit=${visit} /></div>`}
        </div>
      </div>
    </${QI.TeacherShell}>`;
  };
})();
