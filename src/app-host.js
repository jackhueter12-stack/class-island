/* Tropiquiz prototype: picking a game mode, the lobby, hosting live, and the podium. */
(function () {
  const { useState, useEffect, useRef, useMemo } = React;
  const { html, D, A, cx, fmt, rand, pick } = QI;

  /* one card per game: its own scene, its own color, and the four things a teacher or a student wants to know */
  function ModeCard({ m, on, onPick, action, actionLabel, count }) {
    const fact = (pic, t) => html`<span className="inline-flex items-center gap-1.5 text-lg leading-none"><${QI.Pic} n=${pic} size=${24} />${t}</span>`;
    return html`<article className=${cx('inked !border-4 overflow-hidden flex flex-col transition-transform duration-200 group', on ? '-translate-y-1 ring-4 ring-sun' : 'hover:-translate-y-1')} style=${{ background: m.color }}>
      <button type="button" onClick=${onPick} aria-pressed=${on} className="block text-left focus-ring relative overflow-hidden border-b-4 border-ink" aria-label=${'Choose ' + m.n}>
        <span className="block transition-transform duration-300 group-hover:scale-[1.05]"><${QI.Svg} svg=${A.modeArt(m.id)} className="w-full aspect-[368/202]" /></span>
        <span className="absolute left-4 bottom-2.5 letter text-white ink-text text-[34px] sm:text-[40px] leading-none -rotate-2">${m.n}</span>
      </button>
      <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1 text-white">
        <p className="text-lg leading-snug">${m.d}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-2 mt-auto bg-white !text-ink rounded-xl border-[3px] border-ink px-3 py-2">${fact('clock', `${m.mins} min`)}${fact('smile', m.ages)}${fact('xp', m.skill)}${count ? fact('book', `${count} questions`) : ''}</div>
        <${QI.Btn} kind="yellow" size="lg" icon="Play" className="w-full" onClick=${action}>${actionLabel}</${QI.Btn}>
      </div>
    </article>`;
  }

  // "1 person", "2 people"
  QI.unit = (m, n) => { const u = m.unit.split(' ')[0]; return Math.round(n) !== 1 ? u : u === 'people' ? 'person' : u.length > 3 ? u.replace(/s$/, '') : u; };
  /* how big the question is on student screens. Only for the games that can do both */
  QI.QSize = ({ mode, className }) => { const { S, up } = QI.useApp(), v = S.host.qsize || 'game'; return !['classic', 'tower', 'cup'].includes(mode) && html`<div className=${className}><div className="font-bold text-ink mb-1.5">Question on student screens</div><${QI.Seg} label="Question on student screens" value=${v} onChange=${x => up(s => { s.host.qsize = x; })} options=${[['game', 'On top of the game'], ['full', 'Full screen']]} /><p className="text-base text-slate-600 mt-1.5 leading-snug">${v === 'full' ? 'The question fills the screen, then it cuts to the game. Good when the game is up on your board.' : 'The game fills the screen with the question at the bottom.'}</p></div>`; };

  QI.ModeSelect = function ModeSelect({ solo }) {
    const { S, up, go, sfx } = QI.useApp();
    const set = QI.findSet(S, solo ? S.ctx.soloSetId : S.ctx.hostSetId);
    const [sel, setSel] = useState(S.ctx.lastMode || 'treasure');
    const h = S.host, m = QI.modeOf(sel);
    const goal = h.goal && h.goalMode === sel ? h.goal : m.goal;
    const hwA = solo && S.auth.role === 'student' && S.ctx.soloHw && S.assign.find(a => a.id === S.ctx.soloHw);
    const forCls = S.ctx.quick || !S.cls.id ? 'quick' : S.cls.id;
    const sent = solo && S.ctx.soloSetId === 'shared'; // came from a shared link
    const host = id => { sfx('join'); up(s => { s.ctx.lastMode = id; const code = QI.code6(); s.ctx.host = { setId: set.id, mode: id, code, players: [], queue: 0, cls: forCls === 'quick' ? null : forCls }; QI.openRoom(s, set.id, id, code, s.ctx.host.cls); }); go('lobby'); };
    const play = id => { up(s => { s.ctx.lastMode = id; s.ctx.game = { setId: set.id, mode: id, solo: true, back: sent ? 'shared' : hwA ? S.ctx.soloBack || 'class' : S.auth.role === 'teacher' ? 'sets' : set.id === 'review' ? 'garden' : 'practice', hw: hwA ? hwA.id : undefined }; }); go('game'); };
    const isTeacher = S.auth.role === 'teacher';
    return html`<div className="min-h-full">
      <header className="bar bar-wave sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-3 flex items-center gap-3">
          <${QI.Btn} kind="white" icon="ChevronLeft" onClick=${() => go(sent ? 'shared' : isTeacher ? 'sets' : hwA ? S.ctx.soloBack || 'class' : set.id === 'review' ? 'garden' : 'practice')}>Back</${QI.Btn}>
          <div className="min-w-0 flex-1"><div className="text-sm font-bold text-slate-600">${hwA ? `Homework, ${QI.hwLeft(S, hwA)} questions to go` : solo ? 'Play solo' : 'Host a game'}</div><h1 className="font-display font-bold text-2xl text-ink truncate">${set.title}</h1></div>
          <span className="hidden sm:inline-flex"><${QI.Pill} color=${set.color}>${set.questions.length} Questions</${QI.Pill}></span>
        </div>
      </header>
      <main className=${cx('max-w-[1400px] mx-auto px-4 sm:px-8 py-6 grid gap-6 items-start', !solo && 'xl:grid-cols-[minmax(0,1fr)_360px]')}>
        <section>
          <h2 className="font-display font-bold text-3xl text-ink mb-1">Pick a game mode</h2>
          <p className="text-slate-600 font-semibold mb-5">${solo ? 'Play against computer players to try the set out.' : 'Students play this on their own devices while you show the leaderboard.'}</p>
          ${solo && html`<div className="grid gap-3 sm:grid-cols-2 mb-5">${[['calm', 'Leaf', 'Quiet practice', 'No timer, no rivals. Missed questions come back at the end.', '#18808A', () => go('study', { study: { kind: 'calm', setId: set.id, hw: hwA ? hwA.id : null, back: sent ? 'shared' : hwA ? S.ctx.soloBack || 'class' : isTeacher ? 'sets' : 'practice' } })], ['cards', 'Layers', 'Flashcards', 'Flip through the questions before you play.', '#18808A', () => go('cards', { study: { setId: set.id, back: sent ? 'shared' : undefined } })]].filter(x => !(hwA && x[0] === 'cards')).map(([k, ic, n, t, col, f]) => html`<button key=${k} type="button" onClick=${f} className="card p-4 flex items-center gap-4 text-left lift focus-ring"><${QI.Pic} n=${ic} size=${52} /><span><span className="block font-display font-bold text-xl text-ink">${n}</span><span className="block text-slate-600 text-base">${t}</span></span></button>`)}</div>`}
          ${!solo && html`<button type="button" onClick=${() => go('teams')} className="card p-4 mb-5 w-full flex items-center gap-4 text-left lift focus-ring"><${QI.Pic} n="team" size=${52} /><span><span className="block font-display font-bold text-xl text-ink">Team Islands</span><span className="block text-slate-600 text-base">One screen, no devices. Teams say their answers out loud and build an island each.</span></span></button>`}
          <div className=${cx('grid gap-5 grid-cols-1 sm:grid-cols-2 stagger', solo ? 'xl:grid-cols-3' : '2xl:grid-cols-3')}>${D.MODES.map(md => html`<${ModeCard} key=${md.id} m=${md} count=${set.questions.length} on=${!solo && sel === md.id} onPick=${() => { sfx('pop'); setSel(md.id); }} action=${() => solo ? play(md.id) : host(md.id)} actionLabel=${solo ? 'Play solo' : 'Host Game'} />`)}</div>
        </section>
        ${!solo && html`<aside className="card p-6 xl:sticky xl:top-24 grid gap-2">
          <label className="field pb-4 mb-2 border-b border-slate-100" htmlFor="hcls">Who is playing?<select id="hcls" value=${forCls} onChange=${e => { const v = e.target.value; up(s => { s.ctx.quick = v === 'quick'; if (v !== 'quick') QI.setClass(s, v); }); }}>${QI.myClasses(S).map(c => html`<option key=${c.id} value=${c.id}>${c.name}</option>`)}<option value="quick">Quick Play, no class</option></select><span className="text-sm font-semibold text-slate-600">${forCls === 'quick' ? 'Anyone with the Game ID can join. It doesn\u2019t build an island.' : 'Right answers build this class\u2019s island.'}</span></label>
          <h2 className="font-display font-bold text-xl text-ink flex items-center gap-2"><${QI.Icon} n="Settings" />Host settings</h2>
          <p className="text-sm text-slate-600 font-semibold -mt-1">For ${m.n}</p>
          <div className="mt-3"><${QI.Seg} label="How the game ends" value=${h.end} onChange=${v => up(s => { s.host.end = v; })} options=${[['time', 'Time limit'], ['goal', 'Goal amount']]} /></div>
          ${h.end === 'time' ? html`<label className="field mt-3" htmlFor="mins"><span>Time limit: <b className="text-brand">${h.minutes} ${h.minutes === 1 ? 'minute' : 'minutes'}</b></span><input id="mins" type="range" min="1" max="15" value=${h.minutes} onInput=${e => up(s => { s.host.minutes = +e.target.value; })} className="range" /></label>`
            : html`<label className="field mt-3" htmlFor="goal"><span>First to <b className="text-brand">${fmt(goal)} ${m.unit}</b> wins</span><input id="goal" type="range" min=${Math.round(m.goal * 0.25)} max=${m.goal * 2} step=${Math.max(1, Math.round(m.goal / 20))} value=${goal} onInput=${e => up(s => { s.host.goal = +e.target.value; s.host.goalMode = sel; })} className="range" /></label>`}
          ${(() => { const n = k => set.questions.filter(q => QI.playable(q) && (k === 1 ? (q.lv || 1) < 3 : (q.lv || 1) > 1)).length, a = n(1), b = n(3), all = set.questions.filter(QI.playable).length, can = [[0, `All ${all}`], a >= 4 && a < all && [1, `Easier ${a}`], b >= 4 && b < all && [3, `Harder ${b}`]].filter(Boolean); return can.length > 1 && html`<div className="mt-3"><div className="font-bold text-ink mb-1.5">Questions</div><${QI.Seg} label="Questions" value=${can.some(c => c[0] === h.lv) ? h.lv : 0} onChange=${v => up(s => { s.host.lv = v; })} options=${can} /></div>`; })()}
          <${QI.QSize} mode=${m.id} className="mt-3" />
          <div className="divide-y divide-slate-100 mt-2">
            <${QI.Toggle} id="t-pv" label="Private scores" hint="No leaderboard. Each student sees only their own score, and the board shows how the class does together." on=${!!h.private} onChange=${v => up(s => { s.host.private = v; })} />
            <${QI.Toggle} id="t-rn" label="Random student names" hint="Students get a fun name like SpeedyTaco instead of typing one." on=${h.randomNames} onChange=${v => up(s => { s.host.randomNames = v; })} />
            <${QI.Toggle} id="t-late" label="Allow late joiners" hint="Students can still join after you start." on=${h.late} onChange=${v => up(s => { s.host.late = v; })} />
            <${QI.Toggle} id="t-show" label="Show answers" hint="Show the right answer after each question." on=${h.showAnswers} onChange=${v => up(s => { s.host.showAnswers = v; })} />
            <${QI.Toggle} id="t-rw" label="Island rewards" hint="Students earn coins and XP for their islands." on=${h.rewards} onChange=${v => up(s => { s.host.rewards = v; })} />
          </div>
          <${QI.Btn} kind="teal" size="lg" icon="Play" className="w-full mt-3" onClick=${() => host(sel)}>Host ${m.n}</${QI.Btn}>
        </aside>`}
      </main>
    </div>`;
  };

  /* ---------- lobby ---------- */
  QI.Lobby = function Lobby() {
    const { S, up, go, toast, sfx } = QI.useApp();
    const H = S.ctx.host;
    const [ask, setAsk] = useState(null), [qr, setQr] = useState(false); QI.useMusic(true);
    const set = QI.findSet(S, H && H.setId), m = QI.modeOf(H && H.mode);
    const queue = useMemo(() => { const quick = D.EXTRA_JOINERS.map(([n, b], i) => [n, b, 'x' + i]); return H && H.cls && S.roster.length && sampleCls(H.cls) ? S.roster.map(r => [r.n, r.critter, r.id]) : quick; }, []);
    const N = QI.useNet(ev => { if (ev.t === 'join' && !ev.back) sfx('join'); if (ev.t === 'newcode') up(s => { if (!s.ctx.host) return; const code = QI.code6(); s.ctx.host.code = code; QI.openRoom(s, s.ctx.host.setId, s.ctx.host.mode, code, s.ctx.host.cls); }); });
    useEffect(() => { if (H && !QI.liveRoom(S, H.code)) up(s => QI.openRoom(s, H.setId, H.mode, H.code, H.cls)); if (H) QI.Net.host(H.code, QI.netInfo(S, H), !(N.role === 'host' && N.code === H.code)); }, [H && H.code]);
    // pretend players only come when the teacher asks for them
    const wantBots = !!(H && H.pretend);
    useEffect(() => {
      if (!wantBots) return;
      const t = setInterval(() => {
        up(s => {
          const h = s.ctx.host; if (!h || h.queue >= queue.length) return;
          const [n, b, id] = queue[h.queue]; h.queue++;
          h.players.push({ id, n: s.host.randomNames ? QI.funName() : n, real: n, critter: b });
        });
        sfx('join');
      }, 700);
      return () => clearInterval(t);
    }, [H && H.code, wantBots]);
    if (!H) return html`<${QI.Empty} title="No game is open">Go back to My Sets to host one.</${QI.Empty}>`;
    const copy = async () => { try { await navigator.clipboard.writeText(H.code); toast('Game ID copied.', 'good'); } catch (e) { toast('Copying didn\u2019t work here. The Game ID is ' + H.code + '.'); } };
    const real = N.role === 'host' ? N.here() : [], everyone = real.concat(H.players);
    const kick = id => { const p = everyone.find(x => x.id === id); if (!p) return; if (real.includes(p)) QI.Net.kick(id); else up(s => { s.ctx.host.players = s.ctx.host.players.filter(x => x.id !== id); }); setAsk(null); sfx('pop'); toast(`${p.n} was removed.`); };
    const start = () => { sfx('win'); up(s => { s.ctx.live = { startedAt: Date.now() }; if (s.room) { s.room.status = 'live'; s.room.at = Date.now(); } }); go('live'); };
    const n = everyone.length, site = QI.Net.link('').replace(/^https?:\/\//, '').replace(/\/?(index\.html)?\?game=$/, '');
    const copyLink = async () => { const l = QI.Net.link(H.code); try { await navigator.clipboard.writeText(l); toast('Link copied. It opens this game right away.', 'good'); } catch (e) { toast('Copying didn\u2019t work here. The Game ID is ' + H.code + '.'); } };
    return html`<div className="min-h-[100dvh] relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[330px] sm:h-[300px] border-b-[5px] border-ink" style=${{ background: m.color }} aria-hidden="true"></div>
      <header className="relative max-w-[1300px] mx-auto px-4 sm:px-8 pt-5">
        <div className="flex items-center justify-between gap-3"><${QI.Btn} kind="white" size="sm" icon="X" onClick=${() => { up(s => { s.ctx.host = null; s.room = null; }); go('sets'); }}>End lobby</${QI.Btn}><span className="flex items-center gap-3 min-w-0"><${QI.MusicBtn} size="sm" /><${QI.FullBtn} /><span className="bg-white !text-ink border-[3px] border-ink rounded-xl px-3 py-1 text-lg sm:text-xl leading-tight truncate">${set.title}</span></span></div>
        <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[300px_minmax(0,1fr)_auto] items-center">
          <div className="hidden xl:block relative rounded-2xl border-4 border-ink overflow-hidden"><${QI.Svg} svg=${A.modeArt(H.mode)} className="block w-full aspect-[368/202]" /><b className="ink-text letter absolute left-3 bottom-2 text-3xl leading-none">${m.n}</b></div>
          <div className="bg-white border-4 border-ink rounded-[1.6rem] px-5 sm:px-8 py-4 text-ink text-center xl:flex xl:items-center xl:gap-5 xl:text-left"><button type="button" onClick=${() => setQr(true)} aria-label="Show the QR code bigger" className="hidden xl:block shrink-0 -ml-3 rounded-xl focus-ring"><${QI.QR} text=${QI.Net.link(H.code)} label="QR code that opens this game" className="w-[178px] h-[178px]" /></button><div className="flex-1 min-w-0 text-center">
            <p className="text-lg sm:text-xl text-slate-600 leading-tight">Go to <b className="text-ink break-words">${site}</b> and type this Game ID</p>
            <p className="letter leading-none text-[64px] sm:text-[104px] tabular-nums tracking-[0.05em] whitespace-nowrap" aria-label=${'Game ID ' + H.code.split('').join(' ')}>${H.code.slice(0, 3)} ${H.code.slice(3)}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-lg"><span className="xl:hidden flex items-center gap-1.5"><${QI.Pic} n=${m.icon} size=${26} />${m.n}</span><span className="flex items-center gap-1.5"><${QI.Pic} n=${S.host.end === 'time' ? 'clock' : 'target'} size=${26} />${H.check ? `${H.check} questions` : S.host.end === 'time' ? `${S.host.minutes} minutes` : `First to ${fmt(S.host.goal && S.host.goalMode === H.mode ? S.host.goal : m.goal)} ${m.unit}`}</span><button type="button" onClick=${copy} className="underline underline-offset-4 focus-ring rounded px-1 py-1">Copy Game ID</button><button type="button" onClick=${copyLink} className="underline underline-offset-4 focus-ring rounded px-1 py-1">Copy link</button><button type="button" onClick=${() => setQr(true)} className="xl:hidden underline underline-offset-4 focus-ring rounded px-1 py-1">Show QR code</button></div>
            <p className="mt-1 text-lg flex items-center justify-center gap-2" role="status"><span className=${cx('w-3.5 h-3.5 rounded-full border-2 border-ink', N.state === 'open' ? 'bg-[#5DBB4B]' : N.state === 'offline' ? 'bg-coral' : 'bg-sun')}></span>${N.state === 'open' ? 'Open. Players can join from any device.' : N.state === 'offline' ? 'Can\u2019t get online. Trying again.' : 'Opening the game'}</p>
          </div></div>
          <${QI.Btn} kind="yellow" size="xl" icon="Play" disabled=${!n} onClick=${start} className=${cx('min-w-[220px]', n && 'pulse-big')}>Start game</${QI.Btn}>
        </div>
      </header>
      <main className="relative max-w-[1300px] mx-auto px-4 sm:px-8 pt-8 pb-12">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 mb-6"><h1 className="letter text-[38px] sm:text-[46px] leading-none"><span className="tabular-nums">${n}</span> ${n === 1 ? 'player' : 'players'} here</h1><p className="text-lg text-white/90">${n ? 'Tap a player to remove them.' : 'They show up here as they join.'}</p></div>
        <${QI.LobbyScene} players=${everyone} ask=${ask} setAsk=${setAsk} onKick=${kick} waiting />
        <div className="mt-10 grid justify-items-center gap-3 text-center">${H.players.length ? html`<p className="text-white">${H.players.length} of these players ${H.players.length === 1 ? 'is' : 'are'} pretend, for trying the game out.</p><${QI.Btn} kind="white" size="sm" onClick=${() => { sfx('pop'); up(s => { Object.assign(s.ctx.host, { pretend: false, players: [], queue: 0 }); }); }}>Remove the pretend players</${QI.Btn}>` : html`<p className="text-white">Just trying it out? Fill the lobby with pretend players.</p><${QI.Btn} kind="white" size="sm" onClick=${() => { sfx('pop'); up(s => { s.ctx.host.pretend = true; }); }}>Add pretend players</${QI.Btn}>`}<p className="text-white">Keep this page open while you play. Closing it ends the game.</p></div>
      </main>${qr && html`<${QI.QRModal} code=${H.code} onClose=${() => setQr(false)} />`}
    </div>`;
  };

  /* ---------- live game ---------- */
  let foe = QI.BOSSES ? QI.BOSSES[0] : { it: 'the boss' };   // the boss of the game that's on
  const EVT = {
    trek: p => pick([[`${p.n} took the risky trail`, rand(12, 24)], [`${p.n} reached the next stop`, rand(6, 12)]]),
    town: p => pick([[`${p.n} built a house`, rand(3, 5)], [`${p.n} opened a shop`, rand(3, 6)], [`${p.n} put a park in just the right spot`, rand(5, 8)]]), lab: p => pick([[`${p.n} made ${pick(D.LAB).n.toLowerCase()}`, 20], [`${p.n} is mixing something`, 0]]), cup: p => [`${p.n} is paddling hard`, rand(10, 14)], peek: p => pick([[`${p.n} blew a cloud away`, 0], [`${p.n} is guessing`, 0], [`${p.n} found a picture`, rand(25, 50)]]),
    case: p => pick([[`${p.n} questioned the baker`, 0], [`${p.n} ruled out two suspects`, 0], [`${p.n} solved a case!`, rand(80, 120)]]), stack: p => pick([[`${p.n} added a floor`, 1], [`${p.n} dropped it perfectly`, 1]]),
    treasure: p => pick([[`${p.n} dove deeper`, 0], [`${p.n} swam up with 30 gold`, 30], [`${p.n} swam up with 60 gold`, 60], [`${p.n} went back down`, 0]]),
    race: p => pick([[`${p.n} sailed ahead`, 1], [`${p.n} is waiting for a wave`, 0], [`${p.n} caught a big wave!`, 3]]),
    hack: p => pick([[`${p.n} tried a code`, 0], [`${p.n} worked out a clue`, 0], [`${p.n} opened a safe!`, rand(3, 5) * 20]]),
    tower: p => pick([[`${p.n}\u2019s ninja stopped a toy`, rand(1, 2)], [`${p.n} earned chi`, 1], [`${p.n} rang the gong`, rand(2, 3)]]), lava: p => [`${p.n} jumped to a higher rock`, 1],
    boss: p => pick([[`${p.n} hit ${foe.it}`, 10], [`${p.n} charged up`, 0], [`${p.n} did a charged strike!`, 30]]), classic: p => [`${p.n} got one right`, rand(600, 1000)]
  };
  // the classes that come with the site are made up, so pretend players may use their names. A real class never does
  const sampleCls = id => D.CLASSES.some(c => c.id === id);
  // what a player's page needs to know about the game
  QI.netInfo = (S, H) => { const set = QI.findSet(S, H.setId), m = QI.modeOf(H.mode), h = S.host; return { mode: m.id, title: set.title, set: { ...set, questions: H.check ? set.questions : QI.levelQs(set, h.lv) }, cls: S.on && QI.Cloud.isId(H.cls) ? H.cls : null, opt: { pv: !!h.private || !!H.check, n: H.check || null, rw: h.rewards !== false, show: h.showAnswers !== false, late: h.late !== false, rn: !!h.randomNames, goal: H.check || h.end === 'time' ? null : (h.goal && h.goalMode === m.id ? h.goal : m.goal), qf: h.qsize === 'full' } }; };
  // what the board shows when scores are private: everyone, and what the class has done together
  function Together({ ps, right, check }) {
    if (check) { const done = ps.filter(p => p.tries >= check).length; return html`<div><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-display font-bold text-2xl">Everyone answers ${check} questions</h2><span className="text-xl"><b key=${done} className="letter text-5xl leading-none tabular-nums mr-2 bump inline-block">${done}</b>of ${ps.length} finished</span></div><div className="mt-3"><${QI.Bar} pct=${ps.reduce((a, p) => a + Math.min(check, p.tries), 0) / Math.max(1, ps.length * check) * 100} color="#55B551" h="h-6" label="Answers in" /></div><p className="text-slate-600 text-lg mt-1">It ends when the last person is done.</p><ul className="mt-5 grid gap-x-3 gap-y-4 grid-cols-3 sm:grid-cols-5 xl:grid-cols-6">${ps.map(p => html`<li key=${p.id} className="text-center relative"><span key=${p.tries} className="block qi-hop"><${QI.Critter} id=${p.critter} className="w-16 h-16 mx-auto" /></span>${p.tries >= check && html`<span className="absolute left-1/2 ml-4 -top-1"><${QI.Pic} n="ok" size=${30} /></span>`}<b className="block text-lg leading-tight truncate">${p.n}</b></li>`)}</ul></div>`; }
    const steps = [10, 25, 50, 100, 200, 400, 800, 1600], to = steps.find(x => right < x) || right + 100, from = steps.filter(x => right >= x).pop() || 0;
    return html`<div><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-display font-bold text-2xl">Everyone together</h2><span className="text-xl"><b key=${right} className="letter text-5xl leading-none tabular-nums mr-2 bump inline-block">${right}</b>right answers</span></div><div className="mt-3"><${QI.Bar} pct=${(right - from) / (to - from) * 100} color="#55B551" h="h-6" label="Right answers together" /></div><p className="text-slate-600 text-lg mt-1">${to - right} more to reach ${to}</p>
      <ul className="mt-5 grid gap-x-3 gap-y-4 grid-cols-3 sm:grid-cols-5 xl:grid-cols-6">${ps.map(p => html`<li key=${p.id} className="text-center"><span key=${p.right} className="block qi-hop"><${QI.Critter} id=${p.critter} className="w-16 h-16 mx-auto" /></span><b className="block text-lg leading-tight truncate">${p.n}</b></li>`)}</ul></div>`;
  }
  QI.LiveHost = function LiveHost() {
    const { S, up, go, sfx } = QI.useApp();
    const H = S.ctx.host, m = QI.modeOf(H && H.mode), set0 = QI.findSet(S, H && H.setId), set = useMemo(() => set0 && { ...set0, questions: H.check ? set0.questions : QI.levelQs(set0, S.host.lv) }, []), check = (H && H.check) || 0, pv = !!S.host.private || !!check;
    const timed = !check && S.host.end === 'time', goal = check ? Infinity : S.host.goal && S.host.goalMode === m.id ? S.host.goal : m.goal;
    // bots: pretend players the teacher added. Real players live in QI.Net and are read fresh each time.
    const [bots, setBots] = useState(() => (H ? H.players : []).map(p => { const r = S.roster.find(x => x.id === p.id); return { ...p, acc: r ? r.acc : 0.72, score: 0, right: 0, tries: 0, streak: 0, best: 0, x: 1 }; }));
    const plays = useMemo(() => set.questions.map((q, i) => i).filter(i => QI.playable(set.questions[i])), []);
    const N = QI.useNet(ev => {
      if (ev.t === 'answer') { const i = plays[ev.i]; if (i !== undefined) { qStats[i].t++; if (ev.ok) qStats[i].r++; } if (ev.ok && (ev.p.streak >= 3 && ev.p.streak % 3 === 0 || Math.random() < 0.4)) news(ev.p.streak >= 3 && ev.p.streak % 3 === 0 ? `${ev.p.n} got ${ev.p.streak} in a row!` : `${ev.p.n} got one right`, ev.p.critter); }
      if (ev.t === 'join') news(ev.back ? `${ev.p.n} is back` : `${ev.p.n} joined`, ev.p.critter);
    });
    const news = (msg, critter) => !pv && setFeed(f => [{ id: Math.random(), msg, critter }].concat(f).slice(0, 7));
    const size = useRef(0); if (!size.current) size.current = (H ? H.players.length : 0) + (QI.Net.role === 'host' ? QI.Net.here().length : 0);
    const [left, setLeft] = useState(S.host.minutes * 60);
    const [feed, setFeed] = useState([]);
    const [paused, setPaused] = useState(false);
    QI.useMusic(!paused, m.id === 'tower' ? 'ninja' : 'isle');
    const [qStats] = useState(() => set.questions.map(q => ({ q: q.q, r: 0, t: 0 })));
    const ps = (N.role === 'host' ? N.here() : []).concat(bots), latest = useRef(ps); latest.current = ps;
    const boss = m.id === 'boss' ? (() => { const n0 = Math.max(1, size.current), hit = ps.reduce((a, p) => a + p.score, 0), miss = ps.reduce((a, p) => a + p.tries - p.right, 0), max = timed ? Math.max(240, 150 * n0) : goal; return { max, hp: Math.max(0, max - hit), shield: Math.max(0, Math.min(100, Math.round(100 - (miss - 1.5 * ps.reduce((a, p) => a + (p.fix || 0), 0)) * 100 / (8 * n0)))) }; })() : null;
    const baddie = useMemo(() => QI.bossFor(H.code), [H.code]); foe = baddie;
    const done = useRef(false);
    const finish = (list, won) => {
      if (done.current) return; done.current = true; sfx('win'); size.current = 0;
      const seats = H && H.cls ? (S.cls.id === H.cls ? S.roster : (S.classes.find(c => c.id === H.cls) || {}).roster || []) : [], nameOf = p => (p.u && (seats.find(r => r.id === p.u) || {}).n) || p.n;
      const players = list.map(p => ({ id: p.id, n: nameOf(p), critter: p.critter, right: p.right, tries: p.tries, bot: bots.some(b => b.id === p.id) ? 1 : undefined, best: p.best || 0, score: Math.round(p.score) })).sort((a, b) => b.score - a.score);
      QI.Net.board(pv ? [] : rows(list), timed ? 0 : null, boss); QI.Net.end(rows(list).map(r => ({ id: r.i, n: r.n })), !!won, pv);
      /* Pretend players are for trying a game out. In a real class nothing they do is kept: no report, no wind, no bricks. */
      const real = H && H.cls && sampleCls(H.cls) ? players : players.filter(p => !p.bot), correct = real.reduce((a, p) => a + p.right, 0), hc = H && H.cls || null, same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
      const g = { id: 'g' + Date.now(), date: QI.localDate(new Date()), setId: set.id, title: set.title, mode: m.id, cls: hc, players, qs: qStats.map((x, i) => ({ q: x.q, right: x.right || (set.questions[i] && set.questions[i].q === x.q ? QI.rightOf(set.questions[i]) : undefined), pct: x.t ? Math.round(x.r / x.t * 100) : null })).filter(x => x.pct !== null), live: true, ...(pv ? { pv: 1 } : {}), ...(check ? { check } : {}) };
      up(s => {
        s.room = null; s.ctx.lastGame = g; s.ctx.lastGameId = g.id; s.ctx.bricks = hc ? Math.round(correct / 2) : 0; if (!real.length) return;
        s.history.push({ ...g, players: real }); if (!hc) return;
        QI.addBricks(s, hc, Math.round(correct / 2)); QI.classLearn(s, hc, set.subject, correct);
        const hk = s.cls.id === hc ? s.cls : s.classes.find(x => x.id === hc), wk = QI.weekOf(hk), today = QI.dayNum(); if (!hk.came || hk.came.d !== today) hk.came = { d: today, n: {} };
        real.forEach(p => { const k = p.n.trim().toLowerCase(), first = !hk.came.n[k]; if (p.tries) hk.came.n[k] = 1; QI.sail(s, hc, QI.windFor({ tries: p.tries, right: p.right, fixed: 0, first, subj: set.subject, week: wk }), p.n); });
        // players on their own devices are matched to the class list by name
        (s.cls.id === hc ? s.roster : hk.roster || []).forEach(r => { const pl = real.find(x => x.id === r.id || same(x.n, r.n)); if (pl) { r.xp += pl.right * 10; r.got = { r: ((r.got || {}).r || 0) + pl.right, t: ((r.got || {}).t || 0) + pl.tries }; if (!sampleCls(hc) && r.got.t) r.acc = r.got.r / r.got.t; } });
      });
      go('podium');
    };
    // private scores: nothing about anyone else is sent to a player at all
    const rows = list => list.slice().sort((a, b) => b.score - a.score).map(p => ({ i: p.id, n: p.n, b: p.critter, s: Math.round(p.score), x: p.x === 0 ? 0 : 1 }));
    // the class starts together, then hears the scores and the clock once a second
    const clock = useRef(left); clock.current = left;
    useEffect(() => { if (QI.Net.role === 'host') QI.Net.begin(timed ? left : null); }, []);
    const bossNow = useRef(boss); bossNow.current = boss;
    useEffect(() => { const t = setInterval(() => { if (!done.current && QI.Net.role === 'host') QI.Net.board(pv ? [] : rows(latest.current), timed ? clock.current : null, bossNow.current); }, 1000); return () => clearInterval(t); }, []);
    const hold = () => setPaused(p => { QI.Net.pause(!p); return !p; });
    useEffect(() => {
      if (paused) return;
      const t = setInterval(() => {
        if (timed) setLeft(l => l - 1);
        setBots(prev => { if (!prev.length) return prev;
          const next = prev.map(p => ({ ...p }));
          const ev = [];
          next.forEach(p => {
            if (Math.random() > 0.55) return;
            const qi = rand(0, qStats.length - 1), ok = Math.random() < p.acc;
            p.tries++; qStats[qi].t++; p.x = ok ? 1 : 0; p.streak = ok ? p.streak + 1 : 0; p.best = Math.max(p.best, p.streak); if (!ok) return;
            p.right++; qStats[qi].r++;
            const [msg, val] = (EVT[m.id] || EVT.classic)(p); p.score += val; if (m.id === 'boss' && Math.random() < 0.3) p.fix = (p.fix || 0) + 1;
            if (Math.random() < 0.35) ev.push({ id: Math.random(), msg, critter: p.critter });
          });
          if (ev.length && !pv) setFeed(f => ev.concat(f).slice(0, 7));
          return next;
        });
      }, 1000);
      return () => clearInterval(t);
    }, [paused]);
    useEffect(() => { if (timed && left <= 0) finish(ps, false); }, [left]);
    useEffect(() => { if (boss) { if (boss.hp <= 0) finish(ps, true); else if (boss.shield <= 0) finish(ps, false); } else if (!timed && ps.some(p => p.score >= goal)) finish(ps); });
    // a quick check ends by itself, a moment after the last person answers
    const allIn = !!check && ps.length > 0 && ps.every(p => p.tries >= check || p.on === false) && ps.some(p => p.tries >= check);
    useEffect(() => { if (!allIn) return; const t = setTimeout(() => finish(latest.current), 1800); return () => clearTimeout(t); }, [allIn]);
    if (!H) return null;
    const sorted = ps.slice().sort((a, b) => b.score - a.score), top = Math.max(1, sorted[0] ? sorted[0].score : 1);
    const tries = ps.reduce((a, p) => a + p.tries, 0), right = ps.reduce((a, p) => a + p.right, 0);
    const ROW = 64;
    return html`<div className="min-h-[100dvh] text-white">
      <div className="border-b-[5px] border-ink mb-6" style=${{ background: m.color }}><header className="max-w-[1400px] mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center gap-3">
        <${QI.Pic} n=${m.icon} size=${54} />
        <div className="flex-1 min-w-[9rem]"><h1 className="ink-text letter text-[27px] sm:text-4xl leading-none">${check ? 'Quick check' : m.n}</h1><p className="text-white text-base sm:text-lg mt-1 leading-tight"><span className="whitespace-nowrap">Game ID <b className="tabular-nums">${H.code.slice(0, 3)} ${H.code.slice(3)}</b></span><span className="hidden xl:inline">, ${set.title}</span></p></div>
        <div className="font-display font-bold text-2xl sm:text-4xl tabular-nums flex items-center gap-2 py-1  bg-white text-ink border-[3px] border-ink rounded-2xl px-4 sm:!py-1.5" aria-live="off">${timed ? html`<${QI.Icon} n="Timer" size=${32} />${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}` : check ? html`${check} questions` : html`<${QI.Icon} n="Target" size=${32} />${fmt(goal)} ${m.unit}`}</div>
        <${QI.Btn} kind="white" icon=${paused ? 'Play' : 'Pause'} onClick=${hold}>${paused ? 'Resume' : 'Pause'}</${QI.Btn}>
        <${QI.MusicBtn} tight /><${QI.FullBtn} size="md" tight /><${QI.Btn} kind="coral" icon="Flag" onClick=${() => finish(ps)}>End game</${QI.Btn}>
      </header></div>
      <main className="max-w-[1400px] mx-auto px-4 sm:px-8 pb-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6 content-start min-w-0">${boss && html`<section className="card text-ink p-3 sm:p-4" aria-label=${baddie.n}><${QI.BossBoard} wide boss=${baddie} hp=${boss.hp} max=${boss.max} shield=${boss.shield} out=${boss.hp <= 0 ? 'won' : ''} crew=${ps.map(p => ({ id: p.id, critter: p.critter, n: p.n, hit: null }))} /><div className="grid gap-2.5 mt-3 px-1"><${QI.BossBar} label=${baddie.n} v=${boss.hp} max=${boss.max} color="#D9513F" /><${QI.BossBar} label="Class shield" v=${boss.shield} max=${100} color="#2A86C2" /></div></section>`}
        <section className="card text-ink p-4 sm:p-6">${pv ? html`<${Together} ps=${ps} right=${right} check=${check} />` : html`${!boss && ps.length > 0 && html`${QI.PLUG[m.id] && QI.PLUG[m.id].host ? QI.PLUG[m.id].host(ps, H.code) : html`<${QI.PillarStage} wide players=${ps} val=${p => p.score} />`}`}
          <h2 className=${cx('font-display font-bold text-xl mb-4 flex items-center gap-2', !boss && 'mt-4')}><${QI.Pic} n="cup" size=${32} />Leaderboard</h2>
          <div className="relative" style=${{ height: sorted.length * ROW + 'px' }}>
            ${ps.map(p => { const r = sorted.indexOf(p); return html`<div key=${p.id} className="lb-row absolute inset-x-0 flex items-center gap-3 h-14 px-3 rounded-2xl" style=${{ transform: `translateY(${r * ROW}px)`, background: r === 0 ? '#FFE9A8' : '#EAF6F7' }}>
              <span className=${cx('w-9 h-9 rounded-xl grid place-items-center font-display font-bold shrink-0', r === 0 ? 'bg-sun text-ink' : r === 1 ? 'bg-slate-300 text-ink' : r === 2 ? 'bg-[#E0A26B] text-ink' : 'bg-white')}>${r + 1}</span>
              <${QI.Critter} id=${p.critter} className="w-11 h-11 shrink-0" />
              <span className="font-display font-bold text-lg truncate flex-1 min-w-0 sm:flex-none sm:w-44">${p.n}${p.on === false ? html`<span className="text-slate-600"> (away)</span>` : ''}</span>
              <div className="flex-1 h-4 rounded-full bg-white border-2 border-ink overflow-hidden hidden sm:block"><div className="h-full rounded-full transition-[width] duration-700" style=${{ width: (p.score / top * 100) + '%', background: m.color }}></div></div>
              <span className="font-display font-bold text-lg sm:text-xl tabular-nums sm:w-28 text-right shrink-0">${fmt(p.score)}<span className="text-base text-slate-600"> ${QI.unit(m, p.score)}</span></span>
            </div>`; })}
          </div>`}
        </section></div>
        <aside className="grid gap-4 content-start">
          <div className="card text-ink p-5 grid grid-cols-2 gap-4">${[['Questions answered', tries], ['Class accuracy', tries ? Math.round(right / tries * 100) + '%' : '-'], ['Players', ps.length], H && H.cls ? ['Bricks for the island', Math.round((sampleCls(H.cls) ? ps : ps.filter(p => !bots.some(b => b.id === p.id))).reduce((a, p) => a + p.right, 0) / 2)] : ['Right answers', right]].map(([l, v]) => html`<div key=${l}><div className="font-display font-bold text-3xl tabular-nums">${v}</div><div className="text-slate-600 leading-tight">${l}</div></div>`)}</div>
          <div className=${cx('card text-ink p-5', pv && 'hidden')}><h2 className="font-display font-bold text-xl mb-3">What's happening</h2>
            <ul className="grid gap-2" aria-live="polite">${feed.length ? feed.map(f => html`<li key=${f.id} className="flex items-center gap-2 pop-in"><${QI.Critter} id=${f.critter} className="w-8 h-8 shrink-0" /><span className="text-lg leading-tight">${f.msg}</span></li>`) : html`<li className="text-slate-600">Players are reading their first question.</li>`}</ul></div>
          ${paused && html`<div className="rounded-3xl bg-sun text-ink p-5 font-display font-bold text-xl text-center">Paused</div>`}
        </aside>
      </main>
    </div>`;
  };

  /* a quick check ends here: how each question went, for everyone to see, and who needs help only if the teacher asks */
  function CheckResults({ g, ps }) {
    const { up, go, sfx } = QI.useApp(), [who, setWho] = useState(false), n = ps.length, help = ps.filter(p => p.right / Math.max(1, p.tries) < 0.6).map(p => p.n).sort();
    useEffect(() => { sfx('win'); }, []);
    return html`<div className="min-h-[100dvh] text-white" style=${{ background: '#18727B' }}><div className="max-w-5xl mx-auto px-4 sm:px-8 py-10 grid gap-6"><div><p className="text-xl">${g.title}</p><h1 className="ink-text letter text-5xl sm:text-7xl leading-none mt-1">How we did</h1></div>
      <ol className="grid gap-4">${g.qs.map((q, i) => { const c = q.pct >= 80 ? '#55B551' : q.pct >= 50 ? '#FFD65C' : '#F0805C'; return html`<li key=${i} className="card text-ink p-4 sm:p-5"><div className="flex items-start justify-between gap-4"><p className="text-2xl sm:text-3xl font-bold leading-tight">${q.q}</p><b className="letter text-3xl sm:text-4xl leading-none whitespace-nowrap">${Math.round(q.pct / 100 * n)} of ${n}</b></div><p className="text-xl mt-1.5">Answer: <b>${q.right}</b></p><div className="mt-3"><${QI.Bar} pct=${q.pct} color=${c} h="h-6" label=${`Got it: ${q.q}`} /></div></li>`; })}</ol>
      <div className="flex flex-wrap gap-3"><${QI.Btn} kind="yellow" size="lg" onClick=${() => go('classes')}>Done</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => { up(s => { s.ctx.reportId = g.id; }); go('history'); }}>Full report</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => setWho(w => !w)}>${who ? 'Hide names' : 'Who needs help? (just for you)'}</${QI.Btn}></div>${who && html`<p className="card text-ink p-4 text-xl">${help.length ? `Look in on ${help.join(', ')}.` : 'Everyone got more than half right.'}</p>`}</div></div>`;
  }
  function EveryoneWon({ g, ps }) {
    const { S, up, go, sfx } = QI.useApp(), m = QI.modeOf(g.mode), right = ps.reduce((a, p) => a + (p.right || 0), 0), crew = ps.slice().sort((a, b) => a.n.localeCompare(b.n));
    useEffect(() => { sfx('fanfare'); }, []);
    return html`<div className="min-h-[100dvh] podium-bg text-white relative overflow-hidden" style=${{ background: m.color }}><span className="burst-rays !opacity-10" style=${{ '--rc': '#fff' }} aria-hidden="true"></span><${QI.Confetti} />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-8 pt-10 pb-12 grid gap-8 text-center"><div><p className="text-xl">${m.n}, ${g.title}</p><h1 className="ink-text letter text-5xl sm:text-7xl leading-none mt-2">You all did it!</h1><p className="text-2xl mt-3">${right} right answers, together.</p></div>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-6 stagger">${crew.map(p => html`<li key=${p.id} className="w-24 sm:w-28"><${QI.Critter} bare=${1} id=${p.critter} className="w-20 h-20 sm:w-24 sm:h-24 mx-auto bounce-slow" /><b className="block text-xl truncate mt-1">${p.n}</b></li>`)}</ul>
        <div className="flex flex-wrap gap-3 justify-center"><${QI.Btn} kind="yellow" size="lg" onClick=${() => { up(s => { s.ctx.reportId = g.id; }); go('history'); }}>View report</${QI.Btn}><${QI.Btn} kind="white" size="lg" icon="RefreshCw" onClick=${() => replay({ S, up, go }, g)}>Play again</${QI.Btn}><${QI.Btn} kind="white" size="lg" onClick=${() => go('sets')}>Back to My Sets</${QI.Btn}></div></div></div>`;
  }
  const replay = ({ S, up, go }, g) => { const same = QI.Net.role === 'host' && QI.Net.code, code = same || QI.code6(), H = { setId: g.setId, mode: g.mode, code, players: [], queue: 0, cls: g.cls || null }; if (same) QI.Net.lobby(QI.netInfo(S, H)); up(s => { s.ctx.host = H; QI.openRoom(s, g.setId, g.mode, code, H.cls); }); go('lobby'); };
  QI.Podium = function Podium() {
    const { S, up, go, sfx } = QI.useApp();
    const g = S.ctx.lastGame && S.ctx.lastGame.id === S.ctx.lastGameId ? S.ctx.lastGame : S.history.find(x => x.id === S.ctx.lastGameId);
    const ps = g ? g.players : [], places = Math.min(3, ps.length);
    // The reveal: third, then second, then the winner, with a drumroll before each.
    const [shown, setShown] = useState(QI.calm ? places : 0);
    useEffect(() => {
      if (!g || QI.calm) return; const ts = [];
      const steps = [2, 1, 0].filter(i => ps[i]);
      steps.forEach((_, k) => { ts.push(setTimeout(() => sfx('drum'), 300 + k * 1900)); ts.push(setTimeout(() => { setShown(v => Math.max(v, k + 1)); sfx(k === steps.length - 1 ? 'fanfare' : 'cymbal'); }, 1350 + k * 1900)); });
      return () => ts.forEach(clearTimeout);
    }, [g && g.id]);
    if (!g) return html`<${QI.Empty} title="No game to show">Host a game to see the podium.</${QI.Empty}>`;
    // luck decides some games, so the people who knew the most get named too
    const top = f => ps.slice().sort((a, b) => f(b) - f(a))[0] || {}, most = top(p => p.right || 0), streaky = top(p => p.best || 0);
    if (g.check) return html`<${CheckResults} g=${g} ps=${ps} />`;
    if (g.pv) return html`<${EveryoneWon} g=${g} ps=${ps} />`;
    const m = QI.modeOf(g.mode), order = [1, 0, 2].filter(i => ps[i]);
    const isShown = i => shown >= places - i; // third (i=2) shows first
    const done = shown >= places;
    const hgt = ['h-52 sm:h-60', 'h-40 sm:h-44', 'h-32 sm:h-32'], col = ['#FFD65C', '#C9D1DC', '#E0A26B'];
    const caption = done ? 'Great game!' : shown === places - 1 ? 'And the winner is\u2026' : shown === 0 && places === 3 ? 'In third place\u2026' : 'In second place\u2026';
    return html`<div className="min-h-[100dvh] podium-bg text-white overflow-hidden relative flex flex-col" style=${{ background: m.color }}>
      <span className="burst-rays !opacity-10" style=${{ '--rc': '#fff' }} aria-hidden="true"></span>
      ${done && html`<${QI.Confetti} />`}
      <div className="relative max-w-5xl w-full mx-auto px-4 sm:px-8 pt-8 grid gap-8">
        <div className="text-center min-h-[120px]"><p className="text-white text-xl">${m.n}, ${g.title}</p><h1 key=${caption} className="ink-text letter text-5xl sm:text-7xl leading-none mt-2 pop-in">${caption}</h1>${done && S.ctx.bricks ? html`<p className="mt-3 inline-flex items-center gap-2 px-4 max-w-full min-h-[44px] py-1.5 leading-tight rounded-xl border-[3px] border-ink bg-white text-ink text-lg fade-in"><${QI.Pic} n="hammer" size=${26} />The class added ${S.ctx.bricks} brick${S.ctx.bricks === 1 ? '' : 's'} to the ${S.cls.current || 'island'}</p>` : ''}</div>
        <div className="flex items-end justify-center gap-3 sm:gap-6 min-h-[300px]">
          ${order.map(i => { const p = ps[i], on = isShown(i); return html`<div key=${p.id} className="flex flex-col items-center w-28 sm:w-40">
            ${on ? html`<div className="flex flex-col items-center drop-in w-full">
              ${i === 0 && html`<span className="-mb-3 bump relative z-10"><${QI.Pic} n="crown" size=${60} /></span>`}
              <${QI.Critter} bare=${1} id=${p.critter} className=${cx('bounce-slow', i === 0 ? 'w-28 h-28 sm:w-36 sm:h-36' : 'w-20 h-20 sm:w-28 sm:h-28')} />
              <span className=${cx('font-display font-bold text-center leading-none line-clamp-2 break-words max-w-full mt-1', i === 0 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl')}>${QI.wrapName(p.n)}</span>
              <span className="text-lg text-white tabular-nums">${fmt(p.score)} ${QI.unit(m, p.score)}</span>
            </div>` : html`<div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-ink/25 border-[3px] border-ink/40 grid place-items-center letter text-5xl text-white mb-8">?</div>`}
            <div className=${cx('w-full rounded-t-[1.2rem] mt-2 grid place-items-start justify-center pt-3 letter text-5xl text-ink podium-rise border-4 border-b-0 border-ink relative', hgt[i])} style=${{ background: col[i], animationDelay: (2 - i) * 0.12 + 's' }}><span className="absolute inset-x-0 top-0 h-3 bg-green border-b-4 border-ink rounded-t-[.9rem]" aria-hidden="true"></span><span className="mt-2" style=${{ color: '#2B2A3A', WebkitTextFillColor: '#2B2A3A' }}>${i + 1}</span></div>
          </div>`; })}
        </div>
      </div>
        <${QI.Svg} svg='<svg viewBox="0 0 900 60" preserveAspectRatio="xMidYMin slice"><path d="M-75 16Q-37 0 0 16T75 16T150 16T225 16T300 16T375 16T450 16T525 16T600 16T675 16T750 16T825 16T900 16T975 16V80H-75Z" fill="#2CA7B5" stroke="#0F5F6E" stroke-width="4"/><path d="M60 38q14 -8 28 0t28 0M420 42q14 -8 28 0t28 0M740 36q14 -8 28 0t28 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/></svg>' className="block w-full relative shrink-0 h-14 -mt-8 z-10" />
      <div className="relative z-10 flex-1 bg-[#2CA7B5] -mt-[6px] pb-10"><div className="max-w-5xl mx-auto px-4 sm:px-8 pt-3">
        ${!done && html`<div className="text-center pt-3"><${QI.Btn} kind="white" onClick=${() => { setShown(places); sfx('fanfare'); }}>Skip to the winner</${QI.Btn}></div>`}
        ${done && html`<div className="card p-4 sm:p-6 text-ink rise-in">
          ${ps.length > 2 && most.right > 0 && html`<div className="grid sm:grid-cols-2 gap-3 mb-5">${[['target', 'Most right answers', most, `${most.right} right`], streaky.best > 2 && ['flame', 'Longest streak', streaky, `${streaky.best} in a row`]].filter(Boolean).map(([pic, t, p, v]) => html`<div key=${t} className="inked bg-foam px-4 py-3 flex items-center gap-3"><${QI.Pic} n=${pic} size=${40} /><span className="flex-1 min-w-0 leading-tight"><span className="block text-slate-600">${t}</span><b className="block text-xl truncate">${p.n}</b></span><span className="text-lg tabular-nums shrink-0">${v}</span></div>`)}</div>`}
          ${ps.length > 3 && html`<ol className="grid sm:grid-cols-2 gap-x-8 gap-y-1 stagger" start="4">${ps.slice(3).map((p, k) => html`<li key=${p.id} className="flex items-center gap-3 py-1.5"><span className="w-7 text-center font-display font-bold text-slate-600">${k + 4}</span><${QI.Critter} id=${p.critter} className="w-9 h-9" /><span className="font-bold flex-1 truncate">${p.n}</span><span className="font-display font-bold tabular-nums">${fmt(p.score)}</span></li>`)}</ol>`}
          <div className="flex flex-wrap gap-3 justify-center mt-5">
            ${S.history.some(h => h.id === g.id) ? html`<${QI.Btn} kind="purple" icon="BarChart3" onClick=${() => { up(s => { s.ctx.reportId = g.id; }); go('history'); }}>View report</${QI.Btn}>` : html`<p className="w-full text-center text-slate-600 text-lg">Only pretend players were in this one, so nothing was saved.</p>`}
            <${QI.Btn} kind="teal" icon="RefreshCw" onClick=${() => replay({ S, up, go }, g)}>Play again</${QI.Btn}>
            <${QI.Btn} kind="white" icon="LayoutGrid" onClick=${() => go('sets')}>Back to My Sets</${QI.Btn}>
          </div>
        </div>`}
      </div></div>
    </div>`;
  };
})();
