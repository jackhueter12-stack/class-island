/* Tropiquiz prototype: routing and start-up. */
(function () {
  const { useEffect, useLayoutEffect, useRef } = React;
  const { html } = QI;
  const TEACHER = { classes: 'Classes', sets: 'MySets', discover: 'Discover', favorites: 'Favorites', history: 'History', stats: 'Stats', class: 'ClassIsland', edit: 'Editor', hostSelect: 'ModeSelect', soloSelect: 'ModeSelectSolo', shared: 'SharedSet', lobby: 'Lobby', live: 'LiveHost', podium: 'Podium', game: 'GameScreen', study: 'Study', cards: 'Cards', teams: 'TeamGame' };
  const STUDENT = { play: 'PlayHome', todo: 'ToDo', class: 'StudentClass', island: 'MyIsland', map: 'World', market: 'Market', characters: 'Collection', practice: 'Practice', garden: 'Garden', profile: 'Profile', join: 'JoinFlow', shared: 'SharedSet', soloSelect: 'ModeSelectSolo', game: 'GameScreen', study: 'Study', cards: 'Cards' };
  QI.ModeSelectSolo = () => html`<${QI.ModeSelect} solo=${true} />`;

  QI._set = (location.hash.match(/^#set=([\w-]+)$/) || [])[1] || null;

  function App() {
    const { S, go, up } = QI.useApp();
    const role = S.auth && S.auth.role, map = role === 'teacher' ? TEACHER : role === 'student' ? STUDENT : null;
    const route = map && map[S.route] ? S.route : role === 'teacher' ? 'classes' : role === 'student' ? 'play' : 'home';
    // Privacy, Help and the look-around pages have their own address and open for anyone, signed in or not
    const page = k => QI.INFO[k] || QI.SEE[k] ? k : null, [info, setInfo] = React.useState(() => page(location.hash.slice(1)));
    QI._seen = () => setInfo(null);   // a button on one of those pages that starts something else
    useEffect(() => { const f = () => { const k = location.hash.slice(1); setInfo(page(k)); if (/^set=/.test(k)) shared(k.slice(4)); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
    // a shared question set: the questions are inside the link
    const shared = async code => { let set = null; try { set = await QI.unpackSet(code); } catch (e) { } up(s => { if (!s.auth) s.auth = { role: 'student', user: 'Guest', guest: true }; }); go('shared', { sharedSet: set }); };
    useEffect(() => { if (QI._set) { const c = QI._set; QI._set = null; shared(c); } }, []);
    useEffect(() => { if (info) return; const h = '#' + route; if (location.hash !== h) try { history.replaceState(null, '', h); } catch (e) { } }, [route, info]);
    useEffect(() => {
      const onHash = () => { const r = location.hash.slice(1); if (map && map[r] && r !== S.route && !['live', 'lobby', 'game', 'podium', 'join', 'study', 'cards', 'teams', 'shared'].includes(r)) go(r); };
      addEventListener('hashchange', onHash); return () => removeEventListener('hashchange', onHash);
    }, [S.route, role]);
    // A shared link while this browser is signed in as a teacher: this tab becomes a guest player, and saves nothing.
    // That lets a teacher try their own game in a second tab.
    useEffect(() => {
      let g = new URLSearchParams(location.search).get('game'); try { g = g || sessionStorage.getItem('class-island-guest'); } catch (e) { }
      if (!/^\d{6}$/.test(g || '') || role !== 'teacher') return;
      QI.guestTab = true; try { sessionStorage.setItem('class-island-guest', g); history.replaceState(null, '', location.pathname); } catch (e) { }
      up(s => { s.auth = { role: 'student', user: 'Guest', guest: true }; }); go('join', { joinCode: g, joinStep: 'name' });
    }, []);
    // walking away from a live game closes the room, or gives up your seat in it
    useEffect(() => { const N = QI.Net, G = S.ctx.game; if (route === 'game' && G && G.live && N.role !== 'player') { go('join', { joinCode: G.code, joinStep: 'wait' }); return; } if (N.state === 'finding' && ['home', 'play'].includes(route)) return; if ((N.role === 'host' && !['lobby', 'live', 'podium'].includes(route)) || (N.role === 'player' && !['join', 'game'].includes(route))) N.close(); }, [route]);
    const was = useRef(role); useLayoutEffect(() => { if (role && !was.current) QI.washIn(); was.current = role; }, [role]);
    useEffect(() => { document.title = info ? 'Tropiquiz: ' + (QI.INFO[info] || QI.SEE[info])[0] : route === 'home' ? 'Tropiquiz' : 'Tropiquiz: ' + ({ sets: 'My Sets', play: 'Home', todo: 'To do', class: 'Class', classes: 'Classes', island: 'My Island', market: 'Market', characters: 'Collection', map: 'World map', garden: 'My garden', lobby: 'Lobby', live: 'Live game', game: 'Game', edit: 'Editor' }[route] || route[0].toUpperCase() + route.slice(1)); }, [route, info]);
    const back = () => { try { history.replaceState(null, '', '#' + route); } catch (e) { } setInfo(null); };
    if (info && QI.SEE[info]) return html`<${QI.LookAround} id=${info} onBack=${back} signedIn=${!!role} />`;
    if (info) return html`<${QI.InfoPage} id=${info} onBack=${back} />`;
    if (!map) return html`<${QI.Landing} />`;
    const C = QI[map[route]];
    return html`<${C} key=${route} />`;
  }

  // If a screen ever fails, show a way back instead of a blank page.
  class Guard extends React.Component {
    constructor(p) { super(p); this.state = { err: null }; }
    static getDerivedStateFromError(err) { return { err }; }
    componentDidCatch(err) { try { console.error('Tropiquiz screen error', err); } catch (e) { } }
    render() {
      if (!this.state.err) return this.props.children;
      const home = () => { try { location.hash = ''; } catch (e) { } this.setState({ err: null }); };
      const reset = () => { try { localStorage.removeItem('quest-island-proto-v1'); } catch (e) { } try { if (window.claude && window.claude.hot && window.claude.hot.data) window.claude.hot.data = null; } catch (e) { } try { location.hash = ''; } catch (e) { } location.reload(); };
      return html`<div className="min-h-screen grid place-items-center p-6 bg-bg"><div className="card p-8 max-w-md text-center grid gap-4">
        <h1 className="font-display font-bold text-3xl text-ink">Oops, that screen tripped</h1>
        <p className="text-slate-600 font-semibold">Something didn\u2019t load. Try going back, or start the demo fresh.</p>
        <div className="flex flex-wrap gap-3 justify-center"><${QI.Btn} kind="purple" onClick=${home}>Go back</${QI.Btn}><${QI.Btn} kind="white" onClick=${reset}>Start fresh</${QI.Btn}></div>
      </div></div>`;
    }
  }

  // How wide the scroll bar is, so wide pictures stop exactly at the menu.
  const bar = () => document.documentElement.style.setProperty('--bar', Math.max(0, innerWidth - document.documentElement.clientWidth) + 'px');
  bar(); if (window.ResizeObserver) new ResizeObserver(bar).observe(document.documentElement); else addEventListener('resize', bar);
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(html`<${QI.Provider}><${Guard}><${App} /></${Guard}></${QI.Provider}>`);
})();
