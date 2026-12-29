/* Tropiquiz: the plaza in the middle of a class island. The class builds it together with materials,
   goes over questions people missed, reads teacher posts, and students can ask the teacher something. */
(function () {
  const { useState, useMemo } = React;
  const { html, D, A, cx } = QI;
  const KINDS = ['Worked hard', 'Helped a classmate', 'Great question', 'Kind words', 'Didn\u2019t give up'];
  const ago = at => { const d = Math.floor((Date.now() - at) / 86400000); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };
  const isT = S => S.auth && S.auth.role === 'teacher';

  /* materials in a row: what something costs, or what you have */
  QI.Mats = function Mats({ m, have, size = 'w-6 h-6', all }) {
    return html`<span className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5">${Object.keys(D.MATS).filter(k => all || m[k]).map(k => html`<span key=${k} className=${cx('inline-flex items-center gap-0.5 font-display font-bold tabular-nums', have && (have[k] || 0) < m[k] ? 'text-[#C43D3D]' : 'text-ink')} title=${D.MATS[k].n}><${QI.Svg} svg=${A.matSvg(k)} className=${size} label=${D.MATS[k].n} />${m[k] || 0}</span>`)}</span>`;
  };

  /* ---------- class build ---------- */
  function GiveModal({ open, onClose }) {
    const { S, up, sfx, toast } = QI.useApp();
    const c = S.cls, me = S.me, gifts = Object.keys(me.deco || {}).filter(k => me.deco[k] > 0 && !QI.isStatue(k));
    const give = (k, n) => { sfx('coin'); up(s => { const q = Math.min(n, s.me.mats[k] || 0); s.me.mats[k] -= q; QI.addBricks(s, s.cls.id, q * 2); QI.quest(s, 'give', q); }); };
    const put = id => { sfx('pop'); up(s => { s.me.deco[id]--; s.cls.decos.push({ id, by: s.me.name }); QI.tellClass(s, s.cls.id, { gift: id }); s.cls.decos = s.cls.decos.slice(-6); }); toast(`Your ${D.thing(id).n.toLowerCase()} is on your class\u2019s island now.`, 'good'); };
    return html`<${QI.Modal} open=${open} onClose=${onClose} title="Help build">
      <div className="grid gap-6">
        ${c.current ? html`<div><div className="flex items-center gap-4"><${QI.Svg} svg=${A.itemSvg(c.current)} className="w-20 h-28 shrink-0" /><div className="flex-1 min-w-0"><div className="font-display font-bold text-xl text-ink">${D.BUILDS[c.current]}</div><p className="text-slate-600 font-semibold">${c.need - c.bricks} bricks to go. One material makes 2 bricks.</p><div className="mt-2"><${QI.Bar} pct=${c.bricks / c.need * 100} color="#F2A93B" h="h-4" label="Class build" /></div></div></div>
          <div className="grid gap-2 mt-4">${Object.keys(D.MATS).map(k => { const n = me.mats[k] || 0; return html`<div key=${k} className="flex items-center gap-3 rounded-xl bg-slate-100 p-2.5"><${QI.Svg} svg=${A.matSvg(k)} className="w-9 h-9" /><span className="flex-1 font-bold text-ink">${D.MATS[k].n}<span className="block text-sm font-semibold text-slate-600">You have ${n}</span></span>${[1, 5].map(q => html`<${QI.Btn} key=${q} kind=${q === 5 ? 'purple' : 'white'} size="sm" disabled=${n < q} label=${`Give ${q} ${D.MATS[k].n.toLowerCase()}`} onClick=${() => give(k, q)}>Give ${q}</${QI.Btn}>`)}</div>`; })}</div></div>` : html`<p className="font-bold text-slate-600">Everything is built! You can still add decorations.</p>`}
        <div><h3 className="font-display font-bold text-lg text-ink">Add a decoration</h3>
          ${gifts.length ? html`<p className="text-slate-600 text-sm font-semibold mb-2">It moves from your collection to your class\u2019s island. The newest 6 stay up.</p><div className="grid grid-cols-3 sm:grid-cols-4 gap-2">${gifts.map(id => html`<button key=${id} type="button" onClick=${() => put(id)} className="rounded-xl bg-slate-100 hover:bg-slate-200 p-2 text-center focus-ring"><${QI.Svg} svg=${A.itemSvg(id)} className="w-12 h-16 mx-auto" /><span className="block text-sm font-bold text-ink leading-tight">${D.thing(id).n}</span></button>`)}</div>` : html`<p className="text-slate-600 text-sm font-semibold">You don\u2019t have any to give. Decoration packs are in the Market.</p>`}</div>
      </div></${QI.Modal}>`;
  }
  function NextModal({ open, onClose }) {
    const { S, up, sfx } = QI.useApp();
    const left = QI.nextBuilds(S.cls);
    return html`<${QI.Modal} open=${open} onClose=${onClose} title="What should the class build?"><p className="text-slate-600 font-semibold mb-4">Bricks you already have carry over.</p><div className="grid grid-cols-2 sm:grid-cols-3 gap-3">${left.map(b => html`<button key=${b} type="button" aria-pressed=${S.cls.current === b} onClick=${() => { sfx('pop'); up(s => { s.cls.current = b; if (s.cls.bricks >= s.cls.need) s.cls.bricks = 0; QI.classPick(s, { current: b }); }); onClose(); }} className=${cx('rounded-2xl p-3 text-center border-2 focus-ring', S.cls.current === b ? 'border-brand bg-brand/5' : 'border-slate-200 hover:border-slate-300')}><${QI.Svg} svg=${A.itemSvg(b)} className="w-20 h-28 mx-auto" /><span className="font-display font-bold text-ink">${D.BUILDS[b]}</span></button>`)}</div></${QI.Modal}>`;
  }
  QI.ClassBuild = function ClassBuild() {
    const { S, up, sfx, toast } = QI.useApp();
    const [open, setOpen] = useState(false);
    const c = S.cls, t = isT(S);
    return html`<section className="card p-5">
      <div className="flex gap-4">${c.current && html`<${QI.Svg} svg=${A.itemSvg(c.current)} className="w-16 h-24 shrink-0" />`}<div className="flex-1 min-w-0"><h2 className="font-display font-bold text-xl text-ink">${c.current ? 'Building: ' + D.BUILDS[c.current] : 'Every building is as big as it gets'}</h2>
        ${c.current && html`<div className="mt-2"><${QI.Bar} pct=${c.bricks / c.need * 100} color="#F2A93B" h="h-4" label="Class build" /></div><p className="text-sm text-slate-600 font-semibold mt-1.5">${c.bricks} of ${c.need} bricks${t ? '' : '. You get wood, stone and shells for right answers, and each one makes 2 bricks'}</p>`}
        ${c.reward && html`<p className="text-sm font-bold text-ink mt-1">When it\u2019s done: ${c.reward}</p>`}</div></div>
      <div className="flex flex-wrap gap-2 mt-4">${t ? html`<${QI.Btn} kind="white" size="sm" onClick=${() => setOpen(true)}>Change the build</${QI.Btn}><${QI.Btn} kind="white" size="sm" icon="Plus" onClick=${() => { up(s => QI.addBricks(s, s.cls.id, 40)); sfx('coin'); toast('Added 40 bonus bricks.'); }}>40 bonus bricks</${QI.Btn}>` : html`<${QI.Btn} kind="purple" icon="Hammer" className="w-full" onClick=${() => setOpen(true)}>Give materials</${QI.Btn}>`}</div>
      ${t ? html`<${NextModal} open=${open} onClose=${() => setOpen(false)} />` : html`<${GiveModal} open=${open} onClose=${() => setOpen(false)} />`}
    </section>`;
  };

  /* ---------- board: teacher posts and shout-outs ---------- */
  function PostModal({ open, onClose, list }) {
    const { S, up, sfx, toast } = QI.useApp();
    const [kind, setKind] = useState('post'), [text, setText] = useState(''), [to, setTo] = useState(''), [why, setWhy] = useState(KINDS[0]);
    const who = to || (list[0] && list[0].n) || '';
    const send = e => {
      e.preventDefault(); const m = kind === 'post' ? text.trim() : why; if (!m || (kind === 'shout' && !who)) { sfx('bad'); return; }
      up(s => { s.cls.posts.unshift({ id: QI.newId(s, 'p'), kind, to: kind === 'shout' ? who : '', text: m, at: Date.now() }); s.cls.posts = s.cls.posts.slice(0, 30); if (kind === 'shout' && QI.inClass(s, s.cls.id) && s.me.name === who) s.me.tokens += 5; });
      sfx('win'); toast(kind === 'post' ? 'Posted to the class.' : `Shout-out sent to ${who}, with 5 coins.`, 'good'); setText(''); onClose();
    };
    return html`<${QI.Modal} open=${open} onClose=${onClose} title="Post to the class"><form onSubmit=${send} className="grid gap-4">
      <${QI.Seg} label="Kind of post" value=${kind} onChange=${setKind} options=${[['post', 'Message'], ['shout', 'Shout-out']]} />
      ${kind === 'post' ? html`<label className="field" htmlFor="pmsg">Message<textarea id="pmsg" rows="3" maxLength="200" className="!h-auto py-3" value=${text} onInput=${e => setText(e.target.value)} placeholder="Quiz on Friday!"></textarea></label>`
        : list.length ? html`<label className="field" htmlFor="pto">Student<select id="pto" value=${who} onChange=${e => setTo(e.target.value)}>${list.map(s => html`<option key=${s.id} value=${s.n}>${s.n}</option>`)}</select></label><div><div className="font-bold text-ink mb-2">For</div><div className="flex flex-wrap gap-2">${KINDS.map(k => html`<button key=${k} type="button" aria-pressed=${why === k} onClick=${() => setWhy(k)} className=${cx('chip', why === k && 'chip-on')}>${k}</button>`)}</div></div><p className="text-sm text-slate-600 font-semibold">The whole class sees it, and the student gets 5 coins.</p>` : html`<p className="font-semibold text-slate-600">Nobody has joined yet.</p>`}
      <${QI.Btn} kind="purple" size="lg" type="submit" disabled=${kind === 'shout' && !list.length}>${kind === 'post' ? 'Post' : 'Send shout-out'}</${QI.Btn}>
    </form></${QI.Modal}>`;
  }
  QI.ClassBoard = function ClassBoard({ list }) {
    const { S, up } = QI.useApp();
    const [open, setOpen] = useState(false), [more, setMore] = useState(false);
    const t = isT(S), posts = S.cls.posts || [], show = more ? posts : posts.slice(0, 3);
    return html`<section className="card p-5"><div className="flex items-center justify-between gap-2"><h2 className="font-display font-bold text-xl text-ink">Class board</h2>${t && html`<${QI.Btn} kind="white" size="sm" icon="Plus" onClick=${() => setOpen(true)}>Post</${QI.Btn}>`}</div>
      ${posts.length ? html`<ul className="mt-3 grid gap-3">${show.map(p => { const s = p.kind === 'shout' && list.find(x => x.n === p.to); return html`<li key=${p.id} className="flex gap-3 items-start">${s ? html`<${QI.Critter} id=${s.critter} className="w-10 h-10 shrink-0" />` : html`<${QI.Pic} n=${p.kind === 'shout' ? 'Star' : 'Bell'} size=${40} className="shrink-0" />`}<div className="flex-1 min-w-0"><p className="font-bold text-ink break-words">${p.kind === 'shout' ? `${p.to}: ${p.text}` : p.text}</p><p className="text-sm text-slate-600 font-semibold">${p.kind === 'shout' ? 'Shout-out, +5 coins' : S.cls.teacher}, ${ago(p.at)}</p></div>${t && html`<button type="button" className="icon-btn !w-8 !h-8" aria-label="Remove post" onClick=${() => up(s => { s.cls.posts = s.cls.posts.filter(x => x.id !== p.id); })}><${QI.Icon} n="X" size=${16} /></button>`}</li>`; })}</ul>${posts.length > 3 && html`<button type="button" onClick=${() => setMore(m => !m)} className="mt-2 py-2 font-bold text-brand underline underline-offset-2 focus-ring rounded">${more ? 'Show less' : `Show all ${posts.length}`}</button>`}` : html`<p className="text-slate-600 mt-2">${t ? 'Post a reminder or give someone a shout-out.' : 'Nothing posted yet.'}</p>`}
      ${t && html`<${PostModal} open=${open} onClose=${() => setOpen(false)} list=${list} />`}
    </section>`;
  };

  /* ---------- ask the teacher: only the student and their teacher see it ---------- */
  function AskModal({ open, onClose }) {
    const { S, up, sfx, toast } = QI.useApp();
    const [q, setQ] = useState('');
    const mine = (S.cls.asks || []).filter(a => a.who === S.me.name);
    const send = e => { e.preventDefault(); const m = q.trim(); if (m.length < 3) { sfx('bad'); return; } up(s => { s.cls.asks.unshift({ id: QI.newId(s, 'q'), who: s.me.name, critter: s.me.critter, q: m, at: Date.now(), a: '' }); }); setQ(''); sfx('join'); toast('Sent to ' + S.cls.teacher + '.', 'good'); };
    return html`<${QI.Modal} open=${open} onClose=${onClose} title=${'Ask ' + S.cls.teacher}><form onSubmit=${send} className="grid gap-3"><label className="field" htmlFor="askq">Your question<textarea id="askq" rows="3" maxLength="240" className="!h-auto py-3" value=${q} onInput=${e => setQ(e.target.value)} placeholder="I got stuck on the one about\u2026"></textarea></label><p className="text-sm text-slate-600 font-semibold">Only your teacher can see this.</p><${QI.Btn} kind="purple" size="lg" type="submit">Send</${QI.Btn}></form>
      ${mine.length > 0 && html`<ul className="grid gap-3 mt-5">${mine.map(a => html`<li key=${a.id} className="rounded-xl bg-slate-100 p-3"><p className="font-bold text-ink break-words">${a.q}</p>${a.a ? html`<p className="mt-2 text-ink break-words"><b className="text-[#0F5F69]">${S.cls.teacher}:</b> ${a.a}</p>` : html`<p className="text-sm text-slate-600 font-semibold mt-1">Waiting for an answer</p>`}</li>`)}</ul>`}
    </${QI.Modal}>`;
  }
  QI.AskInbox = function AskInbox() {
    const { S, up, sfx, toast } = QI.useApp();
    const [txt, setTxt] = useState({});
    const asks = S.cls.asks || [], open = asks.filter(a => !a.a);
    const reply = (e, a) => { e.preventDefault(); const m = (txt[a.id] || '').trim(); if (!m) { sfx('bad'); return; } up(s => { const x = s.cls.asks.find(x => x.id === a.id); x.a = m; x.aat = Date.now(); }); sfx('join'); toast(`Answered ${a.who}.`, 'good'); };
    return html`<section className="card p-5"><h2 className="font-display font-bold text-xl text-ink">Questions for you${open.length > 0 && html` <span className="text-[#C43D3D]">${open.length}</span>`}</h2>
      ${open.length ? html`<ul className="mt-3 grid gap-4">${open.map(a => html`<li key=${a.id} className="flex gap-3"><${QI.Critter} id=${a.critter} className="w-10 h-10 shrink-0" /><form onSubmit=${e => reply(e, a)} className="flex-1 min-w-0"><p className="text-ink break-words"><b>${a.who}</b> ${a.q}</p><div className="flex gap-2 mt-2"><input aria-label=${'Answer ' + a.who} value=${txt[a.id] || ''} maxLength="240" onInput=${e => { const v = e.target.value; setTxt(t => ({ ...t, [a.id]: v })); }} placeholder="Write an answer" className="w-0 flex-1 h-10 px-3 rounded-xl border-2 border-slate-200 font-semibold outline-none focus:border-brand" /><${QI.Btn} kind="purple" size="sm" type="submit">Send</${QI.Btn}></div></form></li>`)}</ul>` : html`<p className="text-slate-600 mt-2">No new questions. Students can ask from the plaza.</p>`}</section>`;
  };

  /* what you can do once you fly to the plaza */
  QI.PlazaBar = function PlazaBar() {
    const { S, up, go, sfx, toast } = QI.useApp();
    const [m, setM] = useState(null);
    const rev = useMemo(() => QI.reviewSet(S, S.cls.id), [S.cls.id, S.history.length]);
    const review = () => { if (rev.questions.length < 4) { sfx('bad'); toast('Nothing to review yet. Missed questions show up here after a class game.'); return; } up(s => { s.ctx.reviewSet = rev; s.ctx.game = { setId: 'review', mode: 'classic', solo: true, back: 'class', cls: s.cls.id }; }); go('game'); };
    if (isT(S)) return html`<div className="flex flex-wrap gap-2"><${QI.Btn} kind="yellow" size="sm" icon="Target" onClick=${review}>Play the missed questions</${QI.Btn}></div>`;
    const c = S.cls, n = rev.questions.length, sign = (pic, title, text, on, off) => html`<button type="button" className="plaza-btn focus-ring" aria-disabled=${off ? 'true' : undefined} onClick=${on}><span className="w-12 h-12 shrink-0 grid place-items-center">${pic}</span><span className="min-w-0"><span className="block text-xl leading-tight">${title}</span><span className="block text-slate-600 leading-tight">${text}</span></span></button>`, pic = k => html`<${QI.Pic} n=${k} size=${44} />`;
    return html`<div className="grid gap-2.5 sm:grid-cols-2">
      ${c.current ? sign(html`<${QI.Svg} svg=${A.itemSvg(c.current)} className="w-12 h-12" />`, `Help build the ${D.BUILDS[c.current].toLowerCase()}`, `${c.bricks} of ${c.need} bricks so far`, () => { sfx('pop'); setM('give'); }) : sign(pic('gift'), 'Give a decoration', 'It goes right here on the plaza', () => { sfx('pop'); setM('give'); })}
      ${sign(pic('target'), 'Play missed questions', n < 4 ? 'None yet. They come from class games' : `${n} tricky ones from class games`, review, n < 4)}
      ${sign(pic('chat'), 'Ask your teacher', `Only ${c.teacher || 'your teacher'} sees it`, () => { sfx('pop'); setM('ask'); })}
      ${sign(pic('pencil'), 'Write a question', 'Good ones go in the class set', () => { sfx('pop'); setM('write'); })}
      <${GiveModal} open=${m === 'give'} onClose=${() => setM(null)} /><${AskModal} open=${m === 'ask'} onClose=${() => setM(null)} /><${QI.WriteQuestion} open=${m === 'write'} onClose=${() => setM(null)} /></div>`;
  };

  /* ---------- how everyone's island is doing ---------- */
  QI.Progress = function Progress({ list, onVisit }) {
    const { S } = QI.useApp();
    const t = isT(S);
    return html`<section><h2 className="font-display font-bold text-2xl text-ink mb-3">Everyone\u2019s islands</h2>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">${list.map((s, i) => { const z = QI.sizeOf(s.xp), r = Math.floor(s.xp / 10); return html`<button key=${s.id} type="button" onClick=${() => onVisit(i)} aria-label=${`Visit ${s.me && !t ? 'your' : s.n + '\u2019s'} island. ${z.name}${t ? `, ${r} right answers` : ''}`} className=${cx('card overflow-hidden text-left lift focus-ring', s.me && !t && '!border-sun')}>
        <${QI.Svg} svg=${A.miniIsland(s)} className="w-full aspect-[120/84]" /><div className="px-3 py-2.5"><div className="font-display font-bold text-ink truncate">${s.me && !t ? s.n + ' (you)' : s.n}</div><div className="text-sm font-semibold text-slate-600">${z.name}</div>${t && html`<div className="text-sm font-semibold text-slate-600">${r} right${s.acc ? `, ${Math.round(s.acc * 100)}% accuracy` : ''}</div>`}</div></button>`; })}</div></section>`;
  };
  QI.MyGrowth = function MyGrowth() {
    const { S, go } = QI.useApp();
    const z = QI.sizeOf(S.me.xp);
    return html`<section className="card p-5"><div className="flex items-baseline justify-between gap-2"><h2 className="font-display font-bold text-xl text-ink">My island: ${z.name}</h2></div>
      <div className="mt-2"><${QI.Bar} pct=${z.pct} color="#18808A" h="h-4" label="Progress to the next island size" /></div>
      <p className="text-sm font-semibold text-slate-600 mt-1.5">${z.next ? `${z.left} more right ${z.left === 1 ? 'answer' : 'answers'} and it grows into a ${z.next}` : 'The biggest island there is!'}</p>
      <div className="flex items-center justify-between gap-2 mt-3"><${QI.Mats} m=${S.me.mats} all size="w-7 h-7" /><${QI.Btn} kind="white" size="sm" onClick=${() => go('island')}>Build on it</${QI.Btn}></div></section>`;
  };
  /* the class game that's open right now */
  QI.GameOn = function GameOn() {
    const { S, up, go, sfx } = QI.useApp();
    const r = QI.classRoom(S, S.cls.id); if (!r) return null;
    const m = QI.modeOf(r.mode), set = QI.findSet(S, r.setId);
    return html`<div className="rounded-2xl bg-sun p-4 sm:px-6 flex flex-wrap items-center gap-4 mb-5" role="status"><${QI.Pic} n=${m.icon} size=${48} className="shrink-0" /><div className="flex-1 min-w-[180px]"><div className="font-display font-bold text-xl text-ink">${S.cls.teacher} is hosting ${m.n}</div><div className="font-bold text-ink">${r.title || set.title}</div></div><${QI.Btn} kind="purple" size="lg" icon="Play" onClick=${() => { sfx('join'); up(s => { s.ctx.joinName = s.me.name; }); go('join', { joinCode: r.code, joinStep: 'critter' }); }}>Join</${QI.Btn}></div>`;
  };
})();
