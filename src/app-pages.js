/* Class Island: the plain pages every website should have. Each one has its own address (#terms, #privacy and so on),
   so a school can be sent straight to it. Keep them true: if the site starts doing something new, change these first. */
(function () {
  const { useState, useEffect } = React, { html, A, cx } = QI;
  const MAIL = ['jackhueter12', 'gmail.com'].join('@');       // put together here so spam robots reading the page don't find it
  const CHANGED = 'December 23, 2026';
  QI.TERMS_DATE = '2026-12-23';

  const H1 = ({ children }) => html`<h1 className="letter text-[46px] sm:text-[64px] leading-none text-ink">${children}</h1>`;
  const H2 = ({ children, id }) => html`<h2 id=${id} className="letter text-[30px] sm:text-[36px] leading-none text-ink mt-10 mb-2 scroll-mt-6">${children}</h2>`;
  const P = ({ children }) => html`<p className="mt-3">${children}</p>`;
  const UL = ({ items }) => html`<ul className="list-disc pl-6 grid gap-1.5 mt-3">${items.map((t, i) => html`<li key=${i}>${t}</li>`)}</ul>`;
  const To = ({ to, children }) => html`<a href=${'#' + to} className="underline underline-offset-4 decoration-2 hfocus rounded">${children}</a>`;
  const Out = ({ href, children }) => html`<a href=${href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 decoration-2 hfocus rounded">${children}</a>`;
  const Mail = ({ about }) => html`<a href=${`mailto:${MAIL}${about ? '?subject=' + encodeURIComponent('Class Island: ' + about) : ''}`} className="underline underline-offset-4 decoration-2 hfocus rounded break-all">${MAIL}</a>`;
  const Short = ({ items }) => html`<div className="mt-6 bg-[#FFF3C4] inked px-5 py-4"><h2 className="letter text-[28px] leading-none">The short version</h2><${UL} items=${items} /></div>`;
  const Changed = () => html`<p className="mt-3 text-slate-600">Last changed ${CHANGED}.</p>`;

  /* ---------- Terms of Service ---------- */
  const TERMS = () => html`<${H1}>Terms of Service</${H1}><${Changed} />
    <${Short} items=${['Class Island is free. Use it for learning, and be kind on it.', 'If you\u2019re under 13, ask a parent or teacher first.', 'Teachers check that their school is fine with it before using it in class.', 'What you make is yours. Our art, characters and code are ours.', 'It\u2019s an early version, so keep a copy of work you care about.']} />
    <p className="mt-6">These terms are the agreement between you and Class Island. \u201cClass Island\u201d, \u201cwe\u201d and \u201cus\u201d mean the website and the person who runs it. By making an account, joining a game or using the site, you agree to them. If you don\u2019t agree, please don\u2019t use the site. The short version above is there to help, but the full text is what counts.</p>
    <${H2}>1. Who can use it</${H2}><${UL} items=${[
      html`<b>Under 13</b> (or under the age your country sets): you can only use Class Island if a parent, guardian or teacher says it\u2019s OK. They agree to these terms for you.`,
      html`<b>13 to 17</b>: go over these terms with a parent, guardian or teacher first.`,
      html`<b>Teachers and schools</b>: you decide whether Class Island fits your school\u2019s rules. Get any permission your school or your students\u2019 families require before you use it with a class.`]} />
    <${H2}>2. Accounts</${H2}><${UL} items=${[
      'You don\u2019t need an account to join a game.',
      'An account is saved in the browser where you made it. We don\u2019t have a copy, so we can\u2019t look up your account, reset your password or get lost work back.',
      'Each username or email can only have one account in a browser. Names can be shared by any number of people.', 'Pick a password you don\u2019t use anywhere else, and don\u2019t share it. On a shared computer, log out when you finish.',
      'Don\u2019t use an account that isn\u2019t yours, and don\u2019t pretend to be someone else.',
      'You can delete your account any time. Open the menu under your name and pick Account.']} />
    <${H2}>3. The rules</${H2}><p className="mt-3">Please don\u2019t:</p><${UL} items=${[
      'bully, threaten or embarrass anyone, or use rude nicknames',
      'put private information in a nickname, a question or a class, like a full name, address, phone number, photo of a student or health details',
      'write or share questions that are hateful, sexual, violent, illegal or meant to trick people',
      'cheat with bots, scripts or fake players, or flood someone\u2019s game',
      'try to break in, get around a limit, spread viruses, or slow the site down for others',
      'copy the site or its characters to make another product, or sell access to it',
      'use Class Island for anything against the law']} />
    <p className="mt-3">A teacher can remove any player from their game. We can block or stop use of the site by anyone who breaks these rules.</p>
    <${H2}>4. What you make</${H2}><p className="mt-3">Questions, sets and classes you make belong to you. We never receive them, and we don\u2019t claim any rights to them. Only use words and pictures you made or have permission to use.</p><p className="mt-3">When you share a set by link, anyone with that link can play it, copy it and change their copy. You can\u2019t take a link back after you send it.</p>
    <${H2}>5. What\u2019s ours</${H2}><p className="mt-3">The Class Island name, logo, characters, artwork, games, ready-made question sets and code belong to us or to the people who let us use them. You may use them on this site, show them in class, print worksheets for your students, and share photos or videos of your games. Anything else needs our OK first. Being able to see the code online doesn\u2019t give you permission to reuse it.</p><p className="mt-3">Some parts are free software made by other people, and they keep their own licenses. They\u2019re listed on the <${To} to="about">About page</${To}>.</p>
    <${H2}>6. Cost and coins</${H2}><p className="mt-3">Class Island is free today, and there\u2019s nothing to buy. Coins, characters, materials and packs are only for play. They have no money value, can\u2019t be bought or sold, and can\u2019t be traded for anything outside the game. If we ever offer something paid, we\u2019ll say what it costs, and nobody will be charged without agreeing to it first.</p>
    <${H2}>7. Other companies the site needs</${H2}><p className="mt-3">Live games and the website itself rely on a few outside services, which are listed on the <${To} to="privacy">Privacy page</${To}>. Their own terms cover what they do. If one of them has a problem, parts of Class Island may stop working for a while.</p>
    <${H2}>8. Early version, no promises</${H2}><p className="mt-3">We work hard on Class Island, but it comes \u201cas is\u201d and \u201cas available\u201d. As far as the law allows, we make no promises, spoken or unspoken, that it will always work, be free of mistakes or fit a certain purpose. Look over questions and answers before you use them, including the ready-made ones. Don\u2019t use scores here as the only reason for a grade or any other important decision about a student.</p>
    <${H2}>9. Limits on what we owe</${H2}><p className="mt-3">As far as the law allows, we aren\u2019t responsible for lost work, lost time, lost money or other indirect harm that comes from using the site or not being able to use it. If we do owe you something, it\u2019s limited to what you paid us in the past 12 months. Some places don\u2019t allow limits like these. Where that\u2019s true, they don\u2019t apply to you, and nothing here limits responsibility that the law says can\u2019t be limited.</p>
    <${H2}>10. Copyright</${H2}><p className="mt-3">If something on Class Island uses your work without permission, email <${Mail} about="copyright" />. Tell us what your work is, where you saw it, how to reach you, that you honestly believe the use isn\u2019t allowed, and that what you\u2019re telling us is accurate and you\u2019re the owner or act for them. Sign it with your name. We\u2019ll look into it and remove what shouldn\u2019t be there.</p>
    <${H2}>11. Stopping</${H2}><p className="mt-3">You can stop using Class Island whenever you like and erase everything it saved. We may change the site, or close it. If we plan to close it, we\u2019ll try to say so on the front page first, so you have time to save your work.</p>
    <${H2}>12. If something goes wrong between us</${H2}><p className="mt-3">Write to us first, and give us 30 days to sort it out. Most things can be fixed that way. These terms don\u2019t take away any right that the law where you live gives you, including rights as a consumer, a parent or a student.</p>
    <${H2}>13. Agreements with schools</${H2}><p className="mt-3">If a school or district signs its own agreement with us, that agreement wins wherever it says something different from this page.</p>
    <${H2}>14. Changes to these terms</${H2}><p className="mt-3">When we change this page, we\u2019ll change the date at the top and list it under <${To} to="news">What\u2019s new</${To}>. Big changes won\u2019t apply to things that already happened. If you keep using the site after a change, you agree to the new version.</p>
    <${H2}>15. The small print</${H2}><p className="mt-3">If one part of these terms turns out not to be valid, the rest still stands. If we don\u2019t act on a broken rule right away, we can still act on it later. You can\u2019t pass this agreement to someone else without asking us.</p>
    <${H2}>16. Contact</${H2}><p className="mt-3">Questions about these terms: <${Mail} about="terms" /></p>`;

  /* ---------- Privacy ---------- */
  const row = (a, b, c) => html`<tr key=${a} className="border-t-2 border-slate-200 align-top"><th scope="row" className="text-left font-bold py-3 pr-4">${a}</th><td className="py-3 pr-4">${b}</td><td className="py-3">${c}</td></tr>`;
  const PRIV = () => html`<${H1}>Privacy</${H1}><${Changed} />
    <${Short} items=${['We don\u2019t collect student information. There\u2019s no database.', 'No ads, no trackers, no cookies, and nothing is sold.', 'Your work stays in your own browser until you erase it.', 'In live games, players\u2019 devices talk straight to the teacher\u2019s device.', 'Joining a game only takes a nickname.']} />
    <${H2}>What we collect</${H2}><p className="mt-3">Nothing about you is sent to us when you use Class Island. We can\u2019t see your classes, names, answers, scores or passwords. The one exception is email: if you write to us, we get your address and whatever you wrote. We use it to answer you and for nothing else.</p>
    <${H2}>What\u2019s saved on your device</${H2}><p className="mt-3">The site saves your work in the browser you\u2019re using, on your own device:</p><${UL} items=${['your first and last name, your username or email, and your password in scrambled form', 'classes and the names a teacher types in', 'question sets, answers, scores, reports, coins, characters and islands', 'settings, like text size and sound']} /><p className="mt-3">This isn\u2019t a cookie, and it isn\u2019t sent anywhere. Someone else who uses the same browser could open it, so log out on shared computers.</p>
    <${H2}>How long it stays, and how to delete it</${H2}><${UL} items=${[
      html`<b>One account:</b> open the menu under your name, pick Account, then Delete this account.`,
      html`<b>Everything:</b> open the menu under your name, pick Your saved work, then Erase everything. Clearing the site\u2019s data in your browser does the same thing.`,
      html`<b>Game reports:</b> they stay in the teacher\u2019s browser until the teacher erases them.`,
      html`<b>Emails to us:</b> we delete them when the question is settled, or sooner if you ask.`]} />
    <${H2}>Playing live with a Game ID</${H2}><p className="mt-3">A player\u2019s nickname, character, answers and score go straight from their device to the teacher\u2019s device over an encrypted connection. The teacher sees them, and other players see nicknames, characters and scores. ${QI.Relay.on ? 'If a network blocks that, the messages take a backup road through another company, locked so that only the two devices can read them. ' : ''}When devices connect directly, a technical person on either end could see the other\u2019s internet address.</p>
    <${H2}>Links you share</${H2}><p className="mt-3">A shared set link holds the questions inside the link itself. Anyone who gets the link can read them, so keep private information out of your questions.</p>
    <${H2}>Other companies involved</${H2}><p className="mt-3">Class Island needs a few outside services to work. They see internet addresses, which every website visit includes. None of them gets names, answers or scores from us.</p>
    <div className="overflow-x-auto mt-3" tabIndex="0" role="region" aria-label="Other companies"><table className="w-full min-w-[520px]"><thead><tr className="text-left"><th scope="col" className="py-2 pr-4">Who</th><th scope="col" className="py-2 pr-4">What for</th><th scope="col" className="py-2">When</th></tr></thead><tbody>
      ${row(html`<${Out} href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</${Out}>`, 'Hosts the website, and logs visitor addresses for security', 'Every visit')}
      ${row(html`<${Out} href="https://peerjs.com">PeerJS</${Out}>`, 'Introduces a player\u2019s device to the teacher\u2019s device', 'Live games')}
      ${row(html`<${Out} href="https://policies.google.com/privacy">Google</${Out}> and <${Out} href="https://www.cloudflare.com/privacypolicy/">Cloudflare</${Out}>`, 'Help two devices find a path to each other', 'Live games')}
      ${QI.Relay.on && row(html`<${Out} href="https://supabase.com/privacy">Supabase</${Out}>`, 'Passes along live game messages in scrambled form when two devices can\u2019t connect directly. It can\u2019t read them.', 'Some live games')}
      ${row(html`<${Out} href="https://policies.google.com/privacy">Google (Gmail)</${Out}>`, 'Carries the emails you send us', 'Only if you email us')}</tbody></table></div>
    <p className="mt-3">Reading questions out loud uses the voice built into your browser. Some browsers send the words to their maker to turn them into speech. It happens when someone presses the speaker, turns it on in Settings, or plays a set made for kids who aren\u2019t reading yet.</p>
    <${H2}>Children</${H2}><p className="mt-3">Class Island is made for classrooms, so many players are under 13. Joining a game takes only a nickname. A student who makes an account types a first name, a last name or just an initial, and a username. An email is never required, and we ask students under 13 not to use one. Classmates see a first name and last initial. All of it stays in the browser and is never sent to us. We don\u2019t ask for a birthday, photo or location, and there\u2019s no chat between strangers. We don\u2019t knowingly collect personal information from children. If a child has emailed us, a parent or guardian can write to <${Mail} about="privacy" /> and we\u2019ll delete it.</p>
    <${H2}>Schools</${H2}><p className="mt-3">Student records that a teacher types in stay on the teacher\u2019s device and under the school\u2019s control. Please use first names or nicknames. Class Island is an early version: no school district has reviewed or approved it, and we aren\u2019t claiming it\u2019s certified under COPPA, FERPA or your state\u2019s student privacy law. Check with your school before you use it with students. If your district needs a privacy agreement signed, write to us first.</p>
    <${H2}>Your rights</${H2}><p className="mt-3">Depending on where you live, you may have the right to see, fix, move or delete information about you, or to complain to a privacy regulator. Since your information is on your own device, you can do all of that yourself: Your saved work gives you a copy, and Erase everything removes it. For emails you sent us, just ask.</p>
    <${H2}>Safety</${H2}><p className="mt-3">Passwords are scrambled before they\u2019re saved, live games are encrypted, and pages load over a secure connection. No website can promise perfect safety. If you find a security problem, please <${To} to="contact">tell us</${To}> before you tell anyone else.</p>
    <${H2}>Changes</${H2}><p className="mt-3">If this page changes, the date at the top changes too, and we\u2019ll list it under <${To} to="news">What\u2019s new</${To}>. If Class Island ever starts keeping accounts online, we\u2019ll say so here first, and nobody\u2019s saved work will move there without them choosing it.</p>
    <${H2}>Contact</${H2}><p className="mt-3">Privacy questions: <${Mail} about="privacy" /></p>`;

  /* ---------- Help ---------- */
  const FAQ = [
    ['Playing', [
      ['How do I play with my class?', 'Pick a set, pick a game and press Host. Your screen shows a Game ID and a square code. Students open this website and type the ID, or point a camera at the code. When everyone is in, press Start game.'],
      ['Do students need an account?', 'No. They only need the Game ID and a nickname.'],
      ['What do students need?', 'Any device with a recent browser: a Chromebook, laptop, tablet or phone. There\u2019s nothing to install.'],
      ['A student can\u2019t connect. What now?', html`Check the ID, then have them refresh and try again. If it still won\u2019t work, open the <${To} to="check">connection check</${To}> on that device. It shows what the network is blocking. Another Wi-Fi or a phone hotspot usually works.`],
      ['Can I close my page during a game?', 'No, your page runs the game. Keep it open until you see the winners.'],
      ['Can I remove a player?', 'Yes. In the lobby, tap the player, then Remove.']]],
    ['Question sets', [
      ['Can I bring questions from somewhere else?', 'Yes. Press Create a set, then Paste a list or Open a spreadsheet. You can copy a list out of Quizlet, a document or your notes.'],
      ['How do I keep my sets tidy?', 'On My Sets, press the three lines on a set. You can put it in a folder, combine it with others, print it, copy it or save it as a spreadsheet.'],
      ['How do I give practice for home?', 'Press Share on a set and send the link. Students can play it on any device. Their scores stay with them.'],
      ['Can I print a set?', 'Yes. Press the three lines on a set, then Print. You get a worksheet with a name line, and an answer key on its own page.']]],
    ['Accounts and saved work', [
      ['Do class codes and homework work on other devices?', 'Not yet. Class codes, homework and class islands only work inside one browser for now. Live games and shared links work everywhere.'],
      ['I got a new computer. Can I bring my work?', 'Yes. On the old one, open the menu under your name, pick Your saved work and save a copy. On the new one, make an account and open that copy.'],
      ['I forgot my password. Can you reset it?', 'No, sorry. Accounts are saved in your own browser and we never see them. You can make a new account in the same browser, and your question sets will still be there.'],
      ['How do I change my name, username or password, or delete my account?', 'Open the menu under your name and pick Account.']]],
    ['Everything else', [
      ['Can I make it calmer or easier to read?', 'Yes. Settings has an easier font, bigger text, reading questions out loud and less motion. There\u2019s an extra time setting too.'],
      ['How much does it cost?', 'Nothing right now. Coins in the game can\u2019t be bought with money.'],
      ['Something is broken or a question is wrong. Who do I tell?', html`Us, please. Use the <${To} to="contact">Contact page</${To}>.`]]]];
  const HELP = () => html`<${H1}>Help</${H1}>${FAQ.map(([t, qs], j) => html`<section key=${t}><${H2}>${t}</${H2}><div className="mt-4 grid gap-3">${qs.map(([a, b], i) => html`<details key=${a} open=${!i && !j} className="inked bg-foam px-5 py-1"><summary className="cursor-pointer font-bold text-xl sm:text-2xl text-ink py-3 focus-ring rounded">${a}</summary><p className="pb-4">${b}</p></details>`)}</div></section>`)}`;

  /* ---------- About ---------- */
  const ABOUT = () => html`<${H1}>About Class Island</${H1}><div className="flex justify-center gap-1 sm:gap-3 my-6" aria-hidden="true">${['pig', 'penguin', 'fox', 'panda', 'cabinet', 'ninjacat'].map((id, i) => html`<${QI.Blook} key=${id} id=${id} className=${cx('w-16 h-16 sm:w-24 sm:h-24', i > 3 && 'hidden sm:block')} />`)}</div>
    <p>Class Island is a quiz game website for classrooms. A teacher picks some questions, students join with a Game ID, and everyone plays one of ten games. Right answers earn building materials, and those build islands that the class keeps all year.</p>
    <${H2}>What we care about</${H2}><${UL} items=${['Learning comes first. In every game, knowing the answer matters more than luck.', 'Nobody can buy a win. Coins come from playing, never from money.', 'Kids\u2019 information stays off our side. We built it so there\u2019s nothing to collect.', 'Missing a day doesn\u2019t cost you your island.']} />
    <${H2}>Who makes it</${H2}><p className="mt-3">Class Island is an independent project. It isn\u2019t part of a school, a textbook company or any other quiz game, and it has no connection to Blooket, Kahoot, Gimkit or ClassDojo.</p>
    <${H2}>Free software we use</${H2}><${UL} items=${[html`<${Out} href="https://react.dev">React</${Out}> and <${Out} href="https://github.com/developit/htm">htm</${Out}>, which draw the pages (MIT and Apache licenses)`, html`<${Out} href="https://peerjs.com">PeerJS</${Out}>, which connects live games (MIT license)`, html`<${Out} href="https://github.com/kazuhikoarase/qrcode-generator">QR Code Generator</${Out}> by Kazuhiko Arase (MIT license). \u201cQR Code\u201d is a registered trademark of Denso Wave.`, html`<${Out} href="https://lucide.dev">Lucide</${Out}>, for some small icons (ISC license)`, html`<${Out} href="https://fonts.google.com/specimen/Londrina+Solid">Londrina Solid</${Out}>, <${Out} href="https://fonts.google.com/specimen/Nunito">Nunito</${Out}> and <${Out} href="https://fonts.google.com/specimen/Atkinson+Hyperlegible">Atkinson Hyperlegible</${Out}>, the lettering (Open Font License)`]} />
    <p className="mt-6">Want to say hello or tell us what\u2019s missing? <${To} to="contact">Contact us</${To}>.</p>`;

  /* ---------- Contact: writes an email in the visitor's own mail app. Nothing is sent from this page. ---------- */
  const TOPICS = [['broken', 'Something is broken'], ['question', 'A question or answer is wrong'], ['report', 'Report a set or a player'], ['idea', 'I have an idea'], ['school', 'Using it at a school'], ['privacy', 'Privacy or deleting information'], ['copyright', 'Copyright'], ['other', 'Something else']];
  const CONTACT = () => {
    const pre = QI._contact || {}, [topic, setTopic] = useState(pre.topic || 'broken'), [msg, setMsg] = useState(pre.msg || ''), [tech, setTech] = useState(true), [said, setSaid] = useState('');
    useEffect(() => { QI._contact = null; }, []);
    const name = TOPICS.find(t => t[0] === topic)[1], where = topic === 'broken' && tech ? `\n\nMy browser: ${navigator.userAgent}\nMy screen: ${innerWidth} by ${innerHeight}` : '';
    const href = `mailto:${MAIL}?subject=${encodeURIComponent('Class Island: ' + name)}&body=${encodeURIComponent(msg.trim() + where)}`;
    const copy = async () => { try { await navigator.clipboard.writeText(MAIL); setSaid('Copied.'); } catch (e) { setSaid('Copying didn\u2019t work here. Select the address instead.'); } };
    return html`<${H1}>Contact</${H1}><p className="mt-3">Write to <${Mail} />, or fill this in and it opens an email for you to send. This page doesn\u2019t send anything by itself.</p>
      <div className="mt-6 grid gap-5 [&>*]:min-w-0"><label className="grid gap-1.5" htmlFor="ct-topic"><span className="font-bold">What\u2019s it about?</span><select id="ct-topic" value=${topic} onChange=${e => setTopic(e.target.value)} className="w-full h-14 px-4 rounded-xl bg-white border-[3px] border-ink text-ink focus-ring">${TOPICS.map(([k, n]) => html`<option key=${k} value=${k}>${n}</option>`)}</select></label>
        <label className="grid gap-1.5" htmlFor="ct-msg"><span className="font-bold">Your message</span><textarea id="ct-msg" rows="6" maxLength="3000" value=${msg} onInput=${e => setMsg(e.target.value)} placeholder=${topic === 'broken' ? 'What did you press, and what happened?' : topic === 'question' ? 'Which set, which question, and what should it say?' : ''} className="w-full rounded-xl border-[3px] border-ink p-4 text-ink bg-white focus-ring"></textarea></label>
        ${topic === 'broken' && html`<label className="flex items-start gap-3"><input type="checkbox" checked=${tech} onChange=${e => setTech(e.target.checked)} className="w-6 h-6 mt-0.5 accent-[#18808A] shrink-0" /><span>Add my browser and screen size, which helps us find the problem</span></label>`}
        <p className="text-slate-600">Please leave out students\u2019 names. If you\u2019re under 13, ask a parent or teacher to write for you.</p>
        <div className="flex flex-wrap items-center gap-3"><a href=${href} className="btn btn-yellow h-14 px-6 text-xl focus-ring">Open email</a><${QI.Btn} kind="white" size="lg" icon="Copy" onClick=${copy}>Copy the address</${QI.Btn}><span role="status">${said}</span></div></div>`;
  };

  /* ---------- Can this device join games? Runs the same steps a real game does, and says which one is stuck. ---------- */
  const step = (ms, run) => new Promise(done => { let over = false; const end = v => { if (!over) { over = true; clearTimeout(t); done(v); } }, t = setTimeout(() => end(false), ms); try { run(end); } catch (e) { end(false); } });
  const CHECK = () => {
    const [r, setR] = useState({}), [n, setN] = useState(0), [said, setSaid] = useState('');
    useEffect(() => { let on = true; setR({}); const put = (k, v) => on && setR(o => ({ ...o, [k]: v }));
      step(10000, end => QI.Net.library(() => { if (typeof Peer === 'undefined') { end(false); return; } const p = QI.Net.introduce(); p.on('open', () => { end(true); p.destroy(); }); p.on('error', () => { end(false); p.destroy(); }); })).then(v => put('intro', v));
      step(8000, end => { const c = new RTCPeerConnection({ iceServers: QI.Net.servers() }); c.createDataChannel('x'); c.onicecandidate = e => { if (e.candidate && ['srflx', 'relay'].includes(e.candidate.type)) { end(true); c.close(); } else if (!e.candidate) end(false); }; c.createOffer().then(o => c.setLocalDescription(o)); }).then(v => put('direct', v));
      if (QI.Relay.on) step(10000, end => { const l = QI.Relay.line(() => { end(true); l.close(); }, () => end(false)); }).then(v => put('side', v)); else put('side', null);
      return () => { on = false; }; }, [n]);
    const done = 'intro' in r && 'direct' in r && 'side' in r, good = r.side || (r.intro && r.direct);
    const Line = ({ v, t, y, no }) => html`<li className="flex gap-3 items-start py-3 border-t-2 border-slate-200 first:border-0"><span className="shrink-0 mt-0.5">${v === undefined ? html`<span className="block w-7 h-7 rounded-full border-4 border-slate-300 border-t-[#18808A] animate-spin"></span>` : html`<${QI.Icon} n=${v ? 'CircleCheck' : 'CircleX'} size=${28} className=${v ? 'text-[#178A4C]' : 'text-[#C43D3D]'} />`}</span><span><b className="block">${t}</b><span className="text-slate-600">${v === undefined ? 'Checking' : v ? y : no}</span></span></li>`;
    const text = () => `Class Island connection check\nIntroducer: ${r.intro ? 'ok' : 'blocked'}\nDirect road: ${r.direct ? 'ok' : 'blocked'}\nBackup road: ${r.side === null ? 'not set up' : r.side ? 'ok' : 'blocked'}\nBrowser: ${navigator.userAgent}`;
    return html`<${H1}>Connection check</${H1}><p className="mt-3">Can this device join a game that\u2019s hosted somewhere else? Run this on the device that\u2019s having trouble, and on the teacher\u2019s too.</p>
      <ul className="mt-5" aria-live="polite"><${Line} v=${r.intro} t="Finding games" y="This device can look up a Game ID." no="This network blocks the service that finds games." /><${Line} v=${r.direct} t="Connecting straight to the teacher" y="This network allows direct connections." no="This network blocks direct connections." />${r.side !== null && html`<${Line} v=${r.side} t="Backup road" y="If the direct road is blocked, games use this one." no="This network blocks the backup too." />`}</ul>
      ${done && html`<div role="status" className=${cx('mt-4 inked px-5 py-4', good ? 'bg-[#DFF3D8]' : 'bg-[#FFE3DC]')}><h2 className="letter text-[28px] leading-none">${good ? 'This device looks ready' : 'This network is blocking games'}</h2><p className="mt-2">${good ? r.side ? 'It should be able to join any game.' : 'Most games should work. If one still won\u2019t connect, run this on the teacher\u2019s device as well. If both look ready, the Wi-Fi may be keeping its devices apart, which guest and school networks often do.' : 'Try a phone hotspot or another Wi-Fi. At a school, the person who runs the network can allow it.'}</p></div>`}
      <div className="mt-5 flex flex-wrap items-center gap-3"><${QI.Btn} kind="yellow" size="lg" disabled=${!done} onClick=${() => { setSaid(''); setN(n + 1); }}>Check again</${QI.Btn}><${QI.Btn} kind="white" size="lg" icon="Copy" disabled=${!done} onClick=${async () => { try { await navigator.clipboard.writeText(text()); setSaid('Copied. You can paste it in an email.'); } catch (e) { setSaid('Copying didn\u2019t work here.'); } }}>Copy the results</${QI.Btn}><span role="status">${said}</span></div>`;
  };

  /* ---------- Accessibility ---------- */
  const ACCESS = () => html`<${H1}>Accessibility</${H1}><${Changed} /><p className="mt-3">Everyone in the class should be able to play. This is what works today, and what doesn\u2019t yet.</p>
    <${H2}>What works</${H2}><${UL} items=${['Easy-read font, bigger text and extra time, in Settings', 'Questions read out loud, by pressing a button or every time', 'Less motion, in Settings. It also follows your device\u2019s own setting.', 'Answers on number keys 1 to 4, and menus that work with a keyboard', 'Answers marked with shapes as well as colors', 'Labels for screen readers on buttons, pictures and scores']} />
    <${H2}>What we haven\u2019t finished</${H2}><${UL} items=${['We test with checking tools, not yet with people who use screen readers every day.', 'Building an island and placing blocks in Ninja Defense are easier with a mouse or finger than with a keyboard or screen reader.', 'Some games have a timer or a rising danger. Extra time slows them down but doesn\u2019t switch it off. Classic and Expedition are the calmest.']} />
    <${H2}>Tell us</${H2}><p className="mt-3">If something gets in your way, <${To} to="contact">let us know</${To}>, and say what device and tools you use.</p>`;

  /* ---------- What's new ---------- */
  const LOG = [
    ['December 23, 2026', ['New look for all 42 characters. Everyone comes up out of the same wave, and each pack has its own gear.', 'The Arcade Pack is here, with a controller, a starship, a space bug, an arcade machine and a claw machine. It takes the place of the Safari Pack. If you had a safari animal, you now have the Arcade character of the same rarity.', 'Terms of Service, a longer Privacy page, and About, Contact and Accessibility pages.', 'Folders for sets, combining sets, printing worksheets with an answer key, and opening or saving spreadsheets.', 'A square code in the lobby, so phones can join with the camera, and a full screen button.', 'Sign up with a username or an email, plus your first and last name. You can change them later, or delete your account.', 'Joining a game now shows what it\u2019s doing, and the new Connection check says what a network is blocking.']],
    ['December 22, 2026', ['Five games rebuilt around choices: Treasure Dive, Island Race, Floor is Lava, Boss Battle and Code Breaker.', 'New ready-made sets from kindergarten to 12th grade, with a filter for grades.', 'Share a set with a link, and save a copy of all your work.', 'How to play for every game, and an extra time setting.']],
    ['December 21, 2026', ['Play online: students join from their own devices with a Game ID.']]];
  const NEWS = () => html`<${H1}>What\u2019s new</${H1}>${LOG.map(([d, items]) => html`<section key=${d}><${H2}>${d}</${H2}><${UL} items=${items} /></section>`)}`;

  QI.INFO = { help: ['Help', HELP], contact: ['Contact', CONTACT], about: ['About', ABOUT], news: ['What\u2019s new', NEWS], terms: ['Terms', TERMS], privacy: ['Privacy', PRIV], access: ['Accessibility', ACCESS], check: ['Connection check', CHECK] };
  QI.InfoPage = function InfoPage({ id, onBack }) {
    const [t, Body] = QI.INFO[id]; useEffect(() => { document.title = 'Class Island: ' + t; window.scrollTo({ top: 0 }); }, [id]);
    return html`<div className="home min-h-[100dvh]" style=${{ background: '#CDEBF0' }}><header className="bar bar-wave relative no-print"><div className="max-w-4xl mx-auto px-3 sm:px-5 h-[76px] flex items-center justify-between gap-3"><button type="button" onClick=${onBack} aria-label="Class Island home" className="hfocus shrink min-w-0 overflow-hidden"><${QI.Logo} small=${matchMedia('(max-width: 640px)').matches} /></button><${QI.HBtn} c="#FFFFFF" onClick=${onBack}>Back</${QI.HBtn}></div></header>
      <main className="max-w-4xl mx-auto px-4 sm:px-5 pt-12 pb-8 text-xl leading-relaxed text-ink"><div className="bg-white inked !border-4 p-5 sm:p-10"><${Body} key=${id} /></div></main>
      <nav aria-label="More pages" className="no-print max-w-4xl mx-auto px-5 pb-12 flex flex-wrap justify-center gap-x-5 gap-y-1">${Object.keys(QI.INFO).map(k => html`<a key=${k} href=${'#' + k} aria-current=${k === id ? 'page' : undefined} className=${cx('letter text-xl px-1 py-2 underline-offset-4 hfocus', k === id ? 'underline decoration-[3px]' : 'hover:underline')}>${QI.INFO[k][0]}</a>`)}</nav></div>`;
  };
})();
