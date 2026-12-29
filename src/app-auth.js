/* Tropiquiz: the Game ID box, log in and sign up. Accounts are online (app-cloud.js). If the online database can't be
   used at all, an account stays in this browser, the way it was before. */
(function () {
  const { useState, useMemo, useEffect } = React;
  const { html, D, A, cx } = QI;

  // what's going on while a player waits, so nobody stares at a button
  function JoinWait() {
    const [s, setS] = useState(0); useEffect(() => { const a = setTimeout(() => setS(1), 2500), b = setTimeout(() => setS(2), 9000); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
    return html`<p role="status" className="flex gap-3 items-center bg-white rounded-2xl px-4 py-3 text-ink font-bold text-base pop-in"><span className="w-4 h-4 rounded-full border-[3px] border-ink border-t-transparent animate-spin shrink-0" aria-hidden="true"></span>${['Looking for the game\u2026', 'Connecting to the teacher\u2026', 'Still trying. Some Wi-Fi makes this slow.'][s]}</p>`;
  }
  function JoinBox({ big, hand }) {
    const { S, go, up, sfx } = QI.useApp();
    const [code, setCode] = useState('');
    const [err, setErr] = useState(''), [why, setWhy] = useState(false);
    const [busy, setBusy] = useState(false);
    const enter = async raw => {
      // a class code typed in the game box is an easy mix-up, so it works here too
      const cc = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (/[A-Z]/.test(cc)) { if (cc.length !== 6) { sfx('bad'); setErr('Game IDs have 6 numbers. Class codes look like ISLE42.'); } else if (S.auth && S.auth.role === 'student' && QI._joinClass) { setErr(''); setCode(''); QI._joinClass(cc); } else { sfx('bad'); setErr('That\u2019s a class code. Log in or sign up first, then you can join your class.'); } return; }
      const c = String(raw).replace(/\D/g, '');
      if (c.length !== 6) { sfx('bad'); setErr('Game IDs have 6 numbers.'); return; }
      if (busy) return; setErr(''); setWhy(false); setBusy(true); const no = await QI.Net.find(c); setBusy(false);
      if (no) { sfx('bad'); setErr(QI.Net.WHY[no]); setWhy(no === 'path' || no === 'blocked'); return; }
      up(s => { if (!s.auth) s.auth = { role: 'student', user: 'Guest', guest: true }; });
      go('join', { joinCode: c, joinStep: QI.Net.info.rn ? 'critter' : 'name' });
    };
    const join = e => { e.preventDefault(); enter(code); };
    useEffect(() => { const f = c => { setCode(c.slice(0, 3) + ' ' + c.slice(3)); enter(c); }; QI._enterGame = f; return () => { if (QI._enterGame === f) QI._enterGame = null; }; });
    // a shared link opens the site with the Game ID already filled in
    useEffect(() => { const g = new URLSearchParams(location.search).get('game'); if (g && /^\d{6}$/.test(g) && !QI._linked) { QI._linked = true; try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } setCode(g.slice(0, 3) + ' ' + g.slice(3)); enter(g); } }, []);
    const said = err && html`<p id="gid-err" role="alert" className="flex gap-2 items-start bg-white rounded-2xl px-4 py-3 text-[#B02E22] font-bold text-base pop-in"><${QI.Icon} n="Info" size=${18} className="mt-0.5 shrink-0" /><span>${err}${why && html` <a href="#check" className="underline underline-offset-2 whitespace-nowrap">Check this device</a>`}</span></p>`;
    if (hand) return html`<div className="grid gap-3"><form onSubmit=${join} className="flex gap-3 items-stretch">
      <label className="sr-only" htmlFor="gid">Game ID</label>
      <${QI.Hand} draw=${(w, h) => A.hand.paper(w, h, '#FFFFFF', 7)} className="flex-1 min-w-0"><input id="gid" inputMode="numeric" autoComplete="off" maxLength="7" value=${code} onInput=${e => { setCode(e.target.value.replace(/[^\da-zA-Z ]/g, '')); setErr(''); }} aria-invalid=${!!err} aria-describedby=${err ? 'gid-err' : undefined} placeholder="Game ID" className="letter w-full h-16 px-4 sm:px-5 bg-transparent text-[29px] sm:text-[34px] tracking-[0.06em] text-ink placeholder:text-[#6B6A7A] placeholder:tracking-normal outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#2B2A3A]/25" /></${QI.Hand}>
      <${QI.HBtn} type="submit" c="#18808A" big>${busy ? 'Joining' : 'Join'}</${QI.HBtn}></form>${busy ? html`<${JoinWait} />` : said}</div>`;
    return html`<div className=${cx('grid gap-2', big ? 'max-w-md' : '')}><form onSubmit=${join} className="flex gap-2 p-2 bg-white rounded-2xl border-2 border-slate-300">
      <label className="sr-only" htmlFor="gid">Game ID</label>
      <input id="gid" inputMode="numeric" autoComplete="off" maxLength="7" value=${code} onInput=${e => { setCode(e.target.value.replace(/[^\da-zA-Z ]/g, '')); setErr(''); }} aria-invalid=${!!err} aria-describedby=${err ? 'gid-err' : undefined} placeholder="Game ID" className="w-0 flex-1 min-w-0 h-14 px-4 sm:px-5 rounded-xl bg-white font-display font-bold text-2xl sm:text-3xl tracking-[0.12em] text-ink placeholder:tracking-normal placeholder:text-slate-500 outline-none focus:bg-slate-50" />
      <${QI.Btn} kind="yellow" size="lg" type="submit" className="!mb-1">${busy ? 'Joining' : 'Join'}</${QI.Btn}>
    </form>${busy && html`<${JoinWait} />`}${!busy && err && html`<p id="gid-err" role="alert" className="flex gap-2 items-start bg-white rounded-2xl px-4 py-3 shadow-soft text-[#C43D3D] font-bold text-sm sm:text-base pop-in"><${QI.Icon} n="Info" size=${18} className="mt-0.5 shrink-0" /><span>${err}${why && html` <a href="#check" className="underline underline-offset-2 whitespace-nowrap">Check this device</a>`}</span></p>`}</div>`;
  }
  QI.JoinBox = JoinBox;

  function AuthModal({ open, onClose, startMode = 'login' }) {
    const { up, go, sfx } = QI.useApp();
    const [mode, setMode] = useState(startMode);
    const [role, setRole] = useState('teacher');
    const [user, setUser] = useState(''), [first, setFirst] = useState(''), [last, setLast] = useState('');
    const [pw, setPw] = useState('');
    const [pw2, setPw2] = useState('');
    const [show, setShow] = useState(false);
    const [agree, setAgree] = useState(false);
    const [err, setErr] = useState('');
    React.useEffect(() => { if (open) { setMode(startMode); setErr(''); setPw(''); setPw2(''); } }, [open, startMode]);
    const [busy, setBusy] = useState(false), [net, setNet] = useState(QI.Cloud.known()), [line, setLine] = useState(''), [forgot, setForgot] = useState(false);
    useEffect(() => { let on = true; if (open) { setForgot(false); QI.Cloud.ready().then(r => on && setNet(r)); } return () => { on = false; }; }, [open]);
    const fail = m => { setErr(m); sfx('bad'); };
    const submit = async e => {
      e.preventDefault(); if (busy) return;
      const u = user.trim();
      const fn = first.trim().replace(/\s+/g, ' '), ln = last.trim().replace(/\s+/g, ' ');
      if (!u) return fail('Type your username or email.');
      if (mode === 'signup') { const no = QI.badName(fn, ln, role) || QI.badUser(u); if (no) return fail(no); }
      const online = await (setBusy(true), QI.Cloud.ready()); setBusy(false); setNet(online); const least = online && mode === 'signup' ? 6 : 4;
      if (pw.length < least) return fail(`Your password needs at least ${least} characters.`);
      if (mode === 'signup' && pw !== pw2) return fail('The two passwords don\u2019t match.');
      if (mode === 'signup' && !agree) return fail('Check the box about the Terms and Privacy page first.');
      setBusy(true); setErr('');
      try {
        if (online) {
          const email = u.includes('@') ? u.toLowerCase() : null, taken = 'That ' + (email ? 'email already has an account. Log in instead, or use a different one.' : 'username is taken. Pick another one, or log in instead.');
          let r = mode === 'signup' ? await QI.Cloud.signUp(u, pw, role, fn, ln, setLine) : await QI.Cloud.logIn(u, pw, setLine);
          if (r.err === 'wrong') { // maybe it's an account from before they were online
            const old = await QI.accounts.check(u, pw); if (!old.ok) { setPw(''); return fail('That username and password don\u2019t match. Check the spelling, or sign up first if you\u2019re new.'); }
            const m = pw.length >= 6 ? await QI.goOnline(old.key, pw, setLine) : { err: 'short' }; if (!m.err) { setPw(''); sfx('win'); onClose(); return; }
            setPw(''); enter(old.ok.role, QI.showName(old.ok), old.key, old.ok.me, false); return;
          }
          if (r.err) return fail(r.err === 'taken' ? taken : r.err);
          r = await QI.Cloud.enter(email); if (r.err) return fail(r.err); setPw(''); setPw2(''); sfx('win'); onClose(); return;
        }
        if (mode === 'signup') {
          const r = await QI.accounts.create(u, pw, role, { first: fn, last: ln });
          if (r.err) return fail('That ' + (u.includes('@') ? 'email already has an account. Log in instead, or use a different one.' : 'username is taken. Pick another one, or log in instead.'));
          setPw(''); setPw2(''); enter(role, QI.showName(r.ok), r.key, null, true);
        } else {
          const r = await QI.accounts.check(u, pw);
          if (r.err === 'none') return fail(`There\u2019s no account called \u201c${u}\u201d yet. Check the spelling, or sign up first.`);
          if (r.err) { setPw(''); return fail('That password isn\u2019t right. Try again.'); }
          setPw(''); enter(r.ok.role, QI.showName(r.ok), r.key, r.ok.me, false);
        }
      } finally { setBusy(false); setLine(''); }
    };
    const enter = (r, u, acct, me, isNew) => {
      sfx('win');
      up(s => {
        if (acct) { if (!(s.auth && s.auth.acct)) s.demoMe = s.me; } else QI.sampleMe(s);
        s.auth = acct ? { role: r, user: u, acct } : { role: r, user: u };
        const f = QI.fresh().me;
        if (me) s.me = QI.fixMe({ ...f, classes: undefined, ...me, hw: me.hw || {} });
        else if (isNew) s.me = r === 'student' ? QI.newMe(u) : f;
        else if (r === 'student') s.me.name = u;
        QI.homeClass(s);
      });
      go(r === 'teacher' ? 'classes' : 'play'); onClose();
    };
    const [peek, setPeek] = useState(false), box = React.useRef(null);
    React.useEffect(() => { if (!open) return; const prev = document.activeElement, esc = e => { if (e.key === 'Escape') onClose(); }; addEventListener('keydown', esc); const t = setTimeout(() => { const el = document.getElementById('afn') || document.getElementById('au'); if (el && matchMedia('(min-width: 640px)').matches) el.focus(); }, 350); document.body.style.overflow = 'hidden'; return () => { removeEventListener('keydown', esc); clearTimeout(t); document.body.style.overflow = ''; prev && prev.focus && prev.focus(); }; }, [open]);
    if (!open) return null;
    const H = A.hand, SEA = '#18808A', INK = '#2B2A3A', up2 = mode === 'signup', shut = peek && !show;
    const paper = (w, h, c, seed) => H.paper(w, h, c, seed);
    const roleCard = (r, id, title, sub) => html`<button type="button" onClick=${() => { sfx('pop'); setRole(r); }} aria-pressed=${role === r} className="hbtn flex-1 text-left"><${QI.Hand} draw=${(w, h) => H.S([[12, 3], [w * 0.5, 1.5], [w - 12, 4], [w - 3, 14], [w - 3, h - 14], [w - 13, h - 3], [w * 0.5, h - 1.5], [12, h - 4], [3, h - 13], [4, 14]], role === r ? '#FFD65C' : '#FFFFFF', { seed: r.length, a: 1, w: 3.4, line: INK })}><span className="flex sm:flex-col items-center gap-2 p-3 text-ink"><${QI.Critter} id=${id} className="w-14 h-14 sm:w-20 sm:h-20 shrink-0" /><span className="sm:text-center"><span className="letter block text-[25px] leading-none">${title}</span><span className="block text-base leading-tight mt-1">${sub}</span></span></span></${QI.Hand}></button>`;
    const inp = (id, label, props, extra) => html`<div className="grid gap-1"><label htmlFor=${id} className="letter text-[21px] leading-none">${label}</label><div className="relative"><${QI.Hand} draw=${(w, h) => paper(w, h, '#FFFFFF', id.length + 4)}><input id=${id} ...${props} className="w-full h-[54px] px-4 bg-transparent text-ink text-[21px] placeholder:text-[#6B6A7A] outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#FFD65C]" /></${QI.Hand}>${extra}</div></div>`;
    const crew = [['fox', 0], ['panda', 1], ['chick', 2], ['turtle', 3]];
    return ReactDOM.createPortal(html`<div className="fixed inset-0 z-[60] overflow-y-auto light fade-in" role="dialog" aria-modal="true" aria-label=${up2 ? 'Make an account' : 'Log in'} style=${{ background: '#FFD65C' }}>
      <div className="relative min-h-full overflow-hidden flex flex-col">
        <div className="absolute inset-x-0 bottom-0 h-[46%] pointer-events-none" aria-hidden="true"><svg width="2400" height="30" viewBox="0 0 2400 30" className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%-6px)] sea-sway" dangerouslySetInnerHTML=${{ __html: H.seaTop(2400, 40, SEA, 5, INK) }}></svg><div className="absolute inset-0 seabg"></div></div>
        <svg viewBox="-110 -110 220 220" className="hidden md:block absolute left-[7%] top-[9%] w-44 h-44 sun-turn" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.sun() }}></svg>
        <svg viewBox="-100 -70 200 90" className="hidden md:block absolute right-[8%] top-[12%] w-52 bob" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.cloud(1) }}></svg>
        <svg viewBox="-230 -330 460 460" className="hidden xl:block absolute left-[1%] bottom-[5%] w-[400px] overflow-visible" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.at(0, 0, 1, H.isle(190, 58, { seed: 6 })) + H.at(-60, -8, 1.3, H.palm(4)) + H.at(78, -14, 1.05, H.hut()) }}></svg>
        <svg viewBox="-160 -240 320 330" className="hidden xl:block absolute right-[4%] bottom-[8%] w-[290px] overflow-visible" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: H.at(0, 0, 1, H.isle(118, 34, { seed: 9 })) + H.at(6, -8, 1.35, H.lighthouse()) }}></svg>
        <div className="relative flex items-center justify-between px-5 pt-5 max-w-6xl w-full mx-auto"><button type="button" onClick=${onClose} aria-label="Tropiquiz, back to the front page" className="hfocus"><${QI.Logo} /></button><${QI.HBtn} c="#FFFFFF" onClick=${onClose}>Back</${QI.HBtn}></div>
        <div className="relative flex-1 grid place-items-center px-4 pt-16 pb-12"><div className="w-full max-w-[500px] board-in">
          <div className=${cx('absolute left-1/2 -translate-x-1/2 -top-[62px] sm:-top-[70px] flex', shut && 'eyes-shut')} aria-hidden="true">${crew.map(([id, i]) => html`<span key=${id} className="peek" style=${{ animationDelay: 0.15 + i * 0.07 + 's' }}><${QI.Critter} bare=${1} id=${id} className="w-[84px] h-[84px] sm:w-[98px] sm:h-[98px]" /></span>`)}</div>
          <${QI.Hand} draw=${(w, h) => H.plank(w, h, '#D29A5B', 4, { board: 92, seam: 0.86, grain: [[0.68, 0.03], [0.1, 0.985], [0.6, 0.975]] })}><form onSubmit=${submit} noValidate className="px-6 sm:px-10 pt-8 pb-9 grid gap-4 text-ink">
            <h2 className="letter text-[42px] leading-none text-center">${up2 ? 'Make an account' : 'Welcome back!'}</h2>
            ${up2 && html`<div className="flex flex-col sm:flex-row gap-3">${roleCard('teacher', 'owl', 'I\u2019m a teacher', 'Make sets and run classes')}${roleCard('student', 'fox', 'I\u2019m a student', 'Play and build an island')}</div>`}
            ${up2 && html`<div className="grid grid-cols-2 gap-3">${inp('afn', 'First name', { autoComplete: 'given-name', value: first, onInput: e => setFirst(e.target.value), placeholder: role === 'teacher' ? 'Ana' : 'Maya', maxLength: 30 })}${inp('aln', 'Last name', { autoComplete: 'family-name', value: last, onInput: e => setLast(e.target.value), placeholder: role === 'teacher' ? 'Rivera' : 'R', maxLength: 30, 'aria-describedby': role === 'student' ? 'aln-t' : undefined })}</div>${role === 'student' && html`<p id="aln-t" className="text-base leading-snug -mt-2">Your last initial is enough. Classmates only see your first name and last initial.</p>`}`}
            ${inp('au', 'Username or email', { autoComplete: 'username', autoCapitalize: 'none', spellCheck: false, value: user, onInput: e => setUser(e.target.value), placeholder: up2 ? (role === 'teacher' ? 'ms_rivera' : 'maya.plays') : 'What you signed up with', maxLength: 80, 'aria-describedby': up2 ? 'au-t' : undefined })}
            ${up2 && html`<p id="au-t" className="text-base leading-snug -mt-2">${role === 'student' ? 'This is how you log in. If you\u2019re under 13, pick a username, not an email.' : 'This is how you log in. Nobody else can have the same one.'}</p>`}
            ${inp('ap', 'Password', { type: show ? 'text' : 'password', autoComplete: up2 ? 'new-password' : 'current-password', value: pw, onInput: e => setPw(e.target.value), onFocus: () => setPeek(true), onBlur: () => setPeek(false), style: { paddingRight: 56 } }, html`<button type="button" onClick=${() => setShow(v => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center text-ink hfocus" aria-label=${show ? 'Hide password' : 'Show password'}><${QI.Icon} n=${show ? 'EyeOff' : 'Eye'} size=${24} /></button>`)}
            ${up2 && inp('ap2', 'Password again', { type: show ? 'text' : 'password', autoComplete: 'new-password', value: pw2, onInput: e => setPw2(e.target.value), onFocus: () => setPeek(true), onBlur: () => setPeek(false) })}
            ${up2 && html`<label className="flex items-start gap-3 text-lg leading-snug cursor-pointer" htmlFor="ag"><input id="ag" type="checkbox" checked=${agree} onChange=${e => { setAgree(e.target.checked); setErr(''); }} className="w-7 h-7 accent-[#18808A] shrink-0" /><span>I agree to the <a href="#terms" target="_blank" className="font-bold underline underline-offset-4 hfocus">Terms</a> and <a href="#privacy" target="_blank" className="font-bold underline underline-offset-4 hfocus">Privacy page</a>. If I\u2019m under 13, a parent or teacher said it\u2019s OK.</span></label>`}
            ${err && html`<p key=${err} className="shake-x bg-white border-[3px] border-ink rounded-xl px-4 py-2.5 text-[#B02E22] font-bold text-lg leading-snug flex items-start gap-2" role="alert"><${QI.Icon} n="Info" size=${20} className="mt-0.5 shrink-0" />${err}</p>`}
            ${line && html`<p role="status" className="bg-white border-[3px] border-ink rounded-xl px-4 py-2.5 text-ink font-bold text-lg leading-snug">${line}</p>`}
            <${QI.HBtn} type="submit" big c=${SEA} className="w-full mt-1">${busy ? 'One moment\u2026' : up2 ? 'Create account' : 'Log in'}</${QI.HBtn}>
            ${!up2 && net && (forgot ? html`<p className="bg-white border-[3px] border-ink rounded-xl px-4 py-3 text-lg leading-snug"><b>Students:</b> ask your teacher. They can see your username and give you a new password. <b>Teachers:</b> <a href="#contact" className="underline underline-offset-4 hfocus">write to us</a> and we\u2019ll help.</p>` : html`<button type="button" className="text-lg underline underline-offset-4 py-1 w-fit mx-auto hfocus" onClick=${() => { sfx('pop'); setForgot(true); }}>Forgot your username or password?</button>`)}
            <p className="text-center text-lg">${up2 ? 'Already have one? ' : 'New here? '}<button type="button" className="letter py-2 px-1 underline underline-offset-4 decoration-[3px] hfocus" onClick=${() => { sfx('pop'); setMode(up2 ? 'login' : 'signup'); setErr(''); setPw2(''); }}>${up2 ? 'Log in' : 'Make an account'}</button></p>
          </form></${QI.Hand}>
          <div className="text-white text-center mt-5 grid gap-2 justify-items-center"><p className="text-lg">Just looking? <button type="button" className="letter py-1 px-1 text-sun underline underline-offset-4 decoration-[3px] hfocus" onClick=${() => enter('teacher', 'Ms. Rivera')}>Try as a teacher</button> or <button type="button" className="letter py-1 px-1 text-sun underline underline-offset-4 decoration-[3px] hfocus" onClick=${() => enter('student', 'Maya')}>Try as a student</button></p>
            <p className="text-base max-w-md leading-snug">${net ? 'Your work is saved to your account, so you can log in on any computer, phone or tablet.' : 'Accounts stay in this browser for now. Your password is stored scrambled, but please don\u2019t use one you use anywhere else.'}</p></div>
        </div></div>
      </div></div>`, document.body);
  }
  QI.AuthModal = AuthModal;
})();
