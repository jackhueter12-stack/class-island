/* Class Island: things that leave the browser on purpose. A question set as a link, a backup file, a report as a
   spreadsheet file. Also the Privacy and Help pages. No server is involved: the link itself holds the questions. */
(function () {
  const { useState, useEffect, useRef } = React, { html, D, A, cx } = QI;

  /* ---------- a set, packed into a link ---------- */
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const run = async (u8, T, cap) => { const r = new Blob([u8]).stream().pipeThrough(T).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (cap && n > cap) { r.cancel(); throw new Error('too big'); } out.push(value); } const all = new Uint8Array(n); let i = 0; out.forEach(p => { all.set(p, i); i += p.length; }); return all; };
  QI.packSet = async set => {
    const qs = set.questions.filter(QI.playable).map(q => { const o = [q.q, q.a.filter(a => a && a.trim()), q.type === 'short' || q.type === 'order' ? 0 : q.a.filter(a => a && a.trim()).indexOf(q.a[q.c]), q.t || 20, q.type || 0, q.x || 0, q.lv || 1]; return o; });
    const z = await run(new TextEncoder().encode(JSON.stringify({ v: 1, t: set.title, s: set.subject, c: set.color, i: set.icon, r: set.read ? 1 : 0, q: qs })), new CompressionStream('deflate-raw'));
    return location.origin + location.pathname + '#set=' + b64(z);
  };
  QI.unpackSet = async code => {
    const o = JSON.parse(new TextDecoder().decode(await run(un64(code), new DecompressionStream('deflate-raw'), 600000)));
    const set = QI.Net.cleanSet({ title: o.t, read: !!o.r, subject: o.s, color: o.c, icon: D.ICONS.includes(o.i) ? o.i : 'BookOpen', questions: (Array.isArray(o.q) ? o.q : []).filter(Array.isArray).map(([q, a, c, t, type, x, lv]) => ({ q, a, c, t, type: type || undefined, x: x || '', lv })) });
    if (!set.questions.length) throw new Error('empty'); set.id = 'shared'; return set;
  };
  QI.copyText = async (t, ok, toast) => { try { await navigator.clipboard.writeText(t); toast(ok, 'good'); return true; } catch (e) { return false; } };
  QI.ShareSet = function ShareSet({ set, onClose }) {
    const { toast } = QI.useApp(), [link, setLink] = useState(''), [err, setErr] = useState(false), box = useRef(null), pics = set.questions.some(q => q.img);
    useEffect(() => { QI.packSet(set).then(setLink).catch(() => setErr(true)); }, []);
    const copy = async () => { if (!await QI.copyText(link, 'Link copied. Paste it anywhere.', toast)) { box.current.select(); toast('Press Ctrl and C to copy the link.'); } };
    return html`<${QI.Modal} open=${true} onClose=${onClose} title="Share this set"><div className="grid gap-4">
      <p className="text-slate-600 text-lg">Anyone who opens this link can practice <b className="text-ink">${set.title}</b> on their own device. Another teacher can save a copy. They don\u2019t need an account.</p>
      ${err ? html`<p role="alert" className="font-bold text-[#C43D3D]">This browser is too old to make a link. Try a newer one.</p>` : html`<div className="flex gap-2"><label className="sr-only" htmlFor="sharelink">Link</label><input id="sharelink" ref=${box} readOnly value=${link || 'Making the link\u2026'} onFocus=${e => e.target.select()} className="w-0 flex-1 h-14 px-4 rounded-xl bg-white border-[3px] border-ink text-lg text-ink" /><${QI.Btn} kind="yellow" size="lg" icon="Copy" disabled=${!link} onClick=${copy}>Copy link</${QI.Btn}></div>`}
      ${link.length > 7000 && html`<p className="text-slate-600">This is a long set, so the link is long too. Email and chat can cut long links short. Paste it into a document or your class page instead.</p>`}
      <p className="text-slate-600">Their scores stay on their device, so you won\u2019t see them here. To see everyone\u2019s answers, host a game.${pics ? ' Pictures aren\u2019t in the link, only the words.' : ''}</p></div></${QI.Modal}>`;
  };
  /* where a shared link lands */
  QI.SharedSet = function SharedSet() {
    const { S, up, go, sfx, toast } = QI.useApp(), set = S.ctx.sharedSet, teacher = S.auth && S.auth.role === 'teacher', guest = S.auth && S.auth.guest;
    const leave = () => guest ? up(s => { s.auth = null; s.route = 'home'; }) : go(teacher ? 'sets' : 'play');
    if (!set) return html`<div className="min-h-[100dvh] grid place-items-center p-6"><div className="grid gap-4 justify-items-center text-center max-w-md text-white"><${QI.Pic} n="lock" size=${96} /><h1 className="letter text-[44px] leading-none">This link didn\u2019t work</h1><p className="text-xl">Part of it may be missing. Ask for the link again and open the whole thing.</p><${QI.Btn} kind="yellow" size="lg" onClick=${leave}>Go to Class Island</${QI.Btn}></div></div>`;
    const keep = then => { const id = 's' + Date.now(); up(s => { s.sets.unshift({ ...QI.clone(set), id, edited: 0, plays: 0, fav: false }); }); sfx('win'); toast(`\u201c${set.title}\u201d is in My Sets.`, 'good'); go(then || 'sets', then ? { hostSetId: id } : undefined); };
    return html`<div className="min-h-[100dvh] grid place-items-center p-5"><main className="card max-w-xl w-full overflow-hidden pop-in"><div className="h-44 relative border-b-[3px] border-ink" style=${{ background: set.color }}><${QI.Cover} set=${set} className="absolute inset-0" /></div>
      <div className="p-6 sm:p-7 grid gap-4 text-center"><div><h1 className="letter text-[40px] sm:text-[50px] leading-none text-ink [text-wrap:balance]">${set.title}</h1><p className="text-xl text-slate-600 mt-2">${set.questions.length} questions, ${set.subject}</p></div>
        <div className="flex flex-wrap justify-center gap-3">${teacher ? html`<${QI.Btn} kind="yellow" size="lg" icon="Plus" onClick=${() => keep()}>Save to My Sets</${QI.Btn}><${QI.Btn} kind="white" size="lg" icon="Play" onClick=${() => keep('hostSelect')}>Host it</${QI.Btn}>` : html`<${QI.Btn} kind="yellow" size="xl" icon="Play" onClick=${() => { sfx('join'); go('soloSelect', { soloSetId: 'shared', soloHw: null }); }}>Pick a game</${QI.Btn}>`}</div>
        <button type="button" onClick=${leave} className="text-lg text-slate-600 underline underline-offset-4 focus-ring rounded w-fit mx-auto px-2 py-1">${teacher ? 'Not now' : 'Go to Class Island'}</button></div></main></div>`;
  };

  /* ---------- files ---------- */
  const save = (name, text, type) => { const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
  const cell = v => { let s = String(v === undefined || v === null ? '' : v); if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = '\u2019' + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const slug = t => (t || 'game').replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'game';
  QI.reportCSV = g => [['Class Island report'], ['Set', g.title], ['Game', QI.modeOf(g.mode).n], ['Date', g.date], [], ['Place', 'Player', 'Score', 'Right', 'Answered', 'Percent right']].concat(g.players.slice().sort((a, b) => b.score - a.score).map((p, i) => [i + 1, p.n, Math.round(p.score), p.right, p.tries, p.tries ? Math.round(p.right / p.tries * 100) : 0]), [[], ['Question', 'Right answer', 'Percent right']], g.qs.map(q => [q.q, q.right || '', q.pct])).map(r => r.map(cell).join(',')).join('\r\n');
  QI.saveReport = g => save(`${slug(g.title)}-${g.date}.csv`, '\ufeff' + QI.reportCSV(g), 'text/csv');

  /* ---------- a copy of everything, to keep or to move to another computer ---------- */
  const SKIP = ['auth', 'route', 'ctx', 'room'], WORDS = ['q', 'a', 'x', 'pick', 'right', 'text', 't'];
  const scrub = (v, k, d = 0) => { if (d > 14) return null; if (typeof v === 'string') return (WORDS.includes(k) || /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : v.replace(/[<>"]/g, '')).slice(0, /^data:/.test(v) ? 3e6 : 4000); if (Array.isArray(v)) return v.slice(0, 5000).map(x => scrub(x, k, d + 1)); if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(n => { if (!['__proto__', 'constructor', 'prototype'].includes(n)) o[n.replace(/[<>"]/g, '')] = scrub(v[n], n, d + 1); }); return o; } return typeof v === 'number' || typeof v === 'boolean' ? v : null; };
  QI.backupText = S => { const s = QI.clone(S); SKIP.forEach(k => delete s[k]); return JSON.stringify({ app: 'class-island', v: 1, made: new Date().toISOString(), owner: QI.ownerKey(S), data: s }); };
  QI.readBackup = text => { if (text.length > 4e7) throw new Error('big'); const o = JSON.parse(text); if (!o || o.app !== 'class-island' || !o.data || o.data.v !== 1 || !Array.isArray(o.data.sets) || !o.data.me) throw new Error('kind'); return { owner: String(o.owner || 'demo').slice(0, 60), made: o.made, data: scrub(o.data) }; };
  QI.DataModal = function DataModal({ onClose }) {
    const { S, up, toast, sfx, reset } = QI.useApp(), [got, setGot] = useState(null), [err, setErr] = useState(''), [wipe, setWipe] = useState(false), pickr = useRef(null);
    const name = S.auth.user, mine = b => b.data.sets.filter(s => !D.MY_SETS.some(m => m.id === s.id)).length, own = b => (b.data.classes || []).filter(c => c.owner === b.owner).length;
    const read = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; setErr(''); try { setGot(QI.readBackup(await f.text())); } catch (x) { sfx('bad'); setErr('That isn\u2019t a Class Island copy. Pick the file that starts with class-island.'); } };
    const put = () => { const me = QI.ownerKey(S); up(s => { const keep = {}; SKIP.forEach(k => { keep[k] = s[k]; }); const d = got.data; [d.cls].concat(d.classes || []).forEach(c => { if (c && c.owner === got.owner) c.owner = me; }); const n = QI.migrate({ ...d, v: 1 }); Object.keys(s).forEach(k => { if (!SKIP.includes(k)) delete s[k]; }); Object.assign(s, n, keep); s.ctx = {}; s.room = null; QI.homeClass(s); }); sfx('win'); toast('Your work is back.', 'good'); onClose(); };
    const Row = ({ pic, h, children, btn }) => html`<section className="flex flex-wrap items-center gap-4 py-4 border-t-2 border-slate-200 first:border-0 first:pt-0"><${QI.Pic} n=${pic} size=${48} /><div className="flex-1 min-w-[200px]"><h3 className="font-bold text-xl text-ink">${h}</h3><p className="text-slate-600">${children}</p></div>${btn}</section>`;
    return html`<${QI.Modal} open=${true} onClose=${onClose} title="Your saved work">${got ? html`<div className="grid gap-4"><p className="text-lg text-ink">This copy is from <b>${new Date(got.made).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</b>. It has ${mine(got)} ${mine(got) === 1 ? 'set' : 'sets'} you made, ${own(got)} ${own(got) === 1 ? 'class' : 'classes'} and ${(got.data.history || []).filter(g => g.live).length} games you hosted.</p><p className="text-lg text-[#C43D3D]">It replaces what\u2019s saved in this browser now.</p><div className="flex flex-wrap gap-3"><${QI.Btn} kind="yellow" onClick=${put}>Use this copy</${QI.Btn}><${QI.Btn} kind="white" onClick=${() => setGot(null)}>Cancel</${QI.Btn}></div></div>`
      : wipe ? html`<div className="grid gap-4"><p className="text-lg text-ink">This erases every class, set, score and island saved in this browser, for everyone who uses it. It can\u2019t be undone. Save a copy first if you might want it.</p><div className="flex flex-wrap gap-3"><${QI.Btn} kind="coral" onClick=${() => { reset(); try { localStorage.removeItem('quest-island-accounts-v1'); } catch (e) { } onClose(); }}>Erase everything</${QI.Btn}><${QI.Btn} kind="white" onClick=${() => setWipe(false)}>Keep it</${QI.Btn}></div></div>`
      : html`<div><p className="text-lg text-slate-600 mb-4">Your work is saved in this browser only. Save a copy now and then, and take it with you to a new computer.</p>
        <${Row} pic="pack" h="Save a copy" btn=${html`<${QI.Btn} kind="yellow" onClick=${() => { save(`class-island-${slug(name)}-${QI.today()}.json`, QI.backupText(S), 'application/json'); sfx('pop'); toast('Saved. Look in your Downloads.', 'good'); }}>Save</${QI.Btn}>`}>One file with everything in it. It can hold student names, so keep it somewhere safe.</${Row}>
        <${Row} pic="book" h="Open a copy" btn=${html`<input ref=${pickr} type="file" accept=".json,application/json" onChange=${read} className="sr-only" tabIndex="-1" aria-label="Pick a saved copy" /><${QI.Btn} kind="white" onClick=${() => pickr.current.click()}>Open</${QI.Btn}>`}>On a new computer, make an account, then open your copy here.</${Row}>
        ${err && html`<p role="alert" className="font-bold text-[#C43D3D] pb-3">${err}</p>`}
        <${Row} pic="lock" h="Erase everything" btn=${html`<${QI.Btn} kind="white" onClick=${() => setWipe(true)}>Erase</${QI.Btn}>`}>For a shared computer, or to start over.</${Row}></div>`}</${QI.Modal}>`;
  };

  /* ---------- Privacy and Help: plain pages with their own address, so a school can be sent straight to them ---------- */
  const H2 = ({ children }) => html`<h2 className="letter text-[30px] sm:text-[36px] leading-none text-ink mt-9 mb-2">${children}</h2>`;
  const PRIV = () => html`<h1 className="letter text-[46px] sm:text-[64px] leading-none text-ink">Privacy</h1><p className="mt-3">Last changed December 22, 2026. This is what Class Island does today, in plain words.</p>
    <${H2}>What we collect</${H2}><p>Nothing is sent to us. Class Island has no database of students, no ads, no trackers and nothing for sale. We don\u2019t see your classes, names, answers or scores.</p>
    <${H2}>What\u2019s saved, and where</${H2}><p>Your work is saved in the browser you\u2019re using, on your own device: a username, a scrambled password, the classes and names a teacher types in, question sets, answers, scores and islands. It stays there until you erase it. To erase it, open the menu under your name, pick Your saved work, then Erase everything.</p>
    <${H2}>Playing live with a Game ID</${H2}><ul className="list-disc pl-6 grid gap-1.5"><li>A player\u2019s nickname, character, answers and score go straight from their device to the teacher\u2019s device. The connection is encrypted.</li><li>The game\u2019s report is saved in the teacher\u2019s browser.</li><li>PeerJS introduces the two devices, and Google and Cloudflare help them find a path to each other. They handle internet addresses, but not names or answers.</li><li>Because devices connect directly, a technical person on either end could see the other\u2019s internet address.</li></ul>
    <${H2}>Links you share</${H2}><p>A shared set link holds the questions inside the link itself. Don\u2019t put private information in your questions.</p>
    <${H2}>The website itself</${H2}><p>The pages are hosted by GitHub, which keeps visitor addresses in its security logs, the way most web hosts do.</p>
    <${H2}>Children and schools</${H2}><p>Players can use a nickname and don\u2019t need an account or an email address. Please don\u2019t enter students\u2019 full names or private details. Class Island is an early version. No school district has reviewed or approved it, and we aren\u2019t claiming that it meets COPPA, FERPA or your state\u2019s rules, so check with your school before you use it with students.</p>`;
  const FAQ = [
    ['How do I play with my class?', 'Pick a set, pick a game and press Host. Your screen shows a Game ID. Students open this website on their own devices, type the ID and pick a nickname. When everyone is in, press Start game.'],
    ['Do students need an account?', 'No. They only need the Game ID.'],
    ['What do students need?', 'Any device with a recent browser: a Chromebook, laptop, tablet or phone. There\u2019s nothing to install.'],
    ['A student can\u2019t connect. What now?', 'Check the ID, then have them refresh and try again. If everyone at school has trouble but it works at home, the school network is probably blocking direct connections. Another Wi-Fi or a phone hotspot usually works.'],
    ['Can I close my page during a game?', 'No, your page runs the game. Keep it open until you see the winners.'],
    ['How do I give practice for home?', 'Open My Sets, press Share on a set and send the link. Students can play it on any device. Their scores stay with them.'],
    ['Do class codes and homework work on other devices?', 'Not yet. Class codes, homework and class islands only work inside one browser for now. Live games and shared links work everywhere.'],
    ['I got a new computer. Can I bring my work?', 'Yes. On the old one, open the menu under your name, pick Your saved work and save a copy. On the new one, make an account and open that copy.'],
    ['Can I make it calmer or easier to read?', 'Yes. Settings has an easier font, bigger text, reading questions out loud and less motion. There\u2019s an extra time setting too.'],
    ['How much does it cost?', 'Nothing right now. Coins in the game can\u2019t be bought with money.']
  ];
  const HELP = () => html`<h1 className="letter text-[46px] sm:text-[64px] leading-none text-ink">Help</h1><div className="mt-6 grid gap-3">${FAQ.map(([a, b], i) => html`<details key=${a} open=${i === 0} className="inked bg-foam px-5 py-1"><summary className="cursor-pointer font-bold text-xl sm:text-2xl text-ink py-3 focus-ring rounded">${a}</summary><p className="pb-4">${b}</p></details>`)}</div>`;
  QI.INFO = { privacy: ['Privacy', PRIV], help: ['Help', HELP] };
  QI.InfoPage = function InfoPage({ id, onBack }) {
    const [t, Body] = QI.INFO[id]; useEffect(() => { document.title = 'Class Island: ' + t; window.scrollTo({ top: 0 }); }, [id]);
    return html`<div className="home min-h-[100dvh]" style=${{ background: '#CDEBF0' }}><header className="bar bar-wave relative"><div className="max-w-4xl mx-auto px-3 sm:px-5 h-[76px] flex items-center justify-between gap-3"><button type="button" onClick=${onBack} aria-label="Class Island home" className="hfocus shrink min-w-0 overflow-hidden"><${QI.Logo} small=${matchMedia('(max-width: 640px)').matches} /></button><nav aria-label="Pages" className="flex items-center gap-1 sm:gap-2 shrink-0">${Object.keys(QI.INFO).filter(k => k !== id).map(k => html`<a key=${k} href=${'#' + k} className="letter text-xl px-2 py-2 hover:underline underline-offset-4 hfocus">${QI.INFO[k][0]}</a>`)}<${QI.HBtn} c="#FFFFFF" onClick=${onBack}>Back</${QI.HBtn}></nav></div></header>
      <main className="max-w-4xl mx-auto px-5 py-12 text-xl leading-relaxed text-ink"><div className="bg-white inked !border-4 p-6 sm:p-10"><${Body} /></div></main></div>`;
  };
})();
