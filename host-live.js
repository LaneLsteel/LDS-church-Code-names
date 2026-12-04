// Host screen live mode: connects Trivia.html to the game server.
// Loaded after Trivia.html's own script, and replaces the parts that used to be single-tab only.

(function () {
    let hostKey = '';
    let serverMode = 'checking';   // checking | missing (no game server) | viewer (server, but not the host) | host
    let joinUrl = '';
    let lastUsedSig = null;
    let lastPhaseKey = '';
    let stopWheel = null;
    let lastStallCount = 0;

    const $ = id => document.getElementById(id);
    const teamName = t => (t === 'red' ? 'Red Team' : 'Blue Team');
    const host = (action, extra) => Live.post('/api/host', { key: hostKey, action, ...extra });

    /* ---------- Page setup ---------- */
    function injectUi() {
        // The old single-tab "Player Phone" mode is replaced by play.html on real phones.
        const toggle = $('btn-mode-player') && $('btn-mode-player').parentElement;
        if (toggle) toggle.style.display = 'none';
        const badge = $('room-badge');
        if (badge) badge.innerHTML = `<span id="live-dot" class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span><span id="live-label">Connecting…</span>`;

        // Lobby text
        const lobbyP = document.querySelector('#view-lobby p.text-slate-400');
        if (lobbyP) lobbyP.innerHTML = 'Scan the QR code with your phone camera, type your name, and pick <strong class="text-red-400">Red</strong> or <strong class="text-blue-400">Blue</strong>.';
        const codeLine = document.querySelector('#lobby-qrcode + span');
        if (codeLine) codeLine.outerHTML = `<span id="join-url" class="text-xs font-mono text-slate-400 break-all max-w-[240px]"></span>`;

        // Turn banner above the board
        const board = $('trivia-board');
        const banner = document.createElement('div');
        banner.id = 'turn-banner';
        banner.className = 'rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl border-2';
        board.parentElement.insertBefore(banner, board);

        // Wheel overlay
        const wheel = document.createElement('div');
        wheel.id = 'wheel-overlay';
        wheel.className = 'fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[60] hidden flex flex-col items-center justify-center p-4 gap-4';
        wheel.innerHTML = `
            <div id="wheel-title" class="text-center"></div>
            <canvas id="wheel-canvas" style="width:min(80vh,80vw,560px);height:min(80vh,80vw,560px)"></canvas>
            <div id="wheel-result" class="text-3xl md:text-5xl font-black text-amber-400 h-14"></div>
            <button onclick="LiveHost.cancel()" class="text-xs text-slate-400 hover:text-white underline">Cancel this clue</button>`;
        document.body.appendChild(wheel);

        // Daily Double reveal and wager
        const dd = document.createElement('div');
        dd.id = 'dd-overlay';
        dd.className = 'fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[65] hidden flex flex-col items-center justify-center p-4 gap-5 text-center';
        dd.innerHTML = `
            <div class="text-6xl md:text-8xl font-black text-amber-400 tracking-tight" style="animation: ddPop .7s ease; text-shadow: 0 0 40px rgba(245,158,11,.6)">DAILY DOUBLE!</div>
            <div id="dd-sub" class="text-xl md:text-2xl font-bold text-white"></div>
            <div class="bg-slate-900 border border-slate-700 rounded-2xl p-5 w-full max-w-md space-y-3">
                <div class="text-xs font-bold uppercase tracking-widest text-slate-400">How many points does the team wager?</div>
                <div class="flex gap-2 justify-center flex-wrap">
                    <button id="dd-double" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl border border-slate-600"></button>
                    <button id="dd-allin" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl border border-slate-600"></button>
                </div>
                <input id="dd-wager" type="number" min="5" step="50" class="w-full text-center text-3xl font-black bg-slate-950 border-2 border-amber-500 rounded-xl py-3 text-amber-400">
                <div id="dd-range" class="text-xs text-slate-500"></div>
                <button id="dd-go" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl">Lock in wager and spin</button>
                <button onclick="document.getElementById('dd-overlay').classList.add('hidden')" class="text-xs text-slate-400 hover:text-white underline">Cancel</button>
            </div>
            <div class="text-xs text-slate-400 max-w-md">Right answer wins the wager. Wrong answer loses it. No steals on a Daily Double.</div>`;
        document.body.appendChild(dd);
        const style = document.createElement('style');
        style.textContent = '@keyframes ddPop { 0% { transform: scale(.3) rotate(-8deg); opacity: 0 } 70% { transform: scale(1.12) rotate(2deg) } 100% { transform: scale(1) } }';
        document.head.appendChild(style);

        // Live panel inside the clue modal, in place of the old "submissions" list
        const subs = $('modal-submissions-list');
        const oldSection = subs && subs.parentElement;
        if (oldSection) {
            oldSection.innerHTML = `<div id="live-panel" class="space-y-3"></div>`;
        }
        // Reveal button lived in that section; keep a reveal option inside the live panel instead.
    }

    /* ---------- Host key and join link ---------- */
    async function setupHostKey() {
        const params = new URLSearchParams(location.search);
        hostKey = params.get('host') || '';
        try { hostKey = hostKey || sessionStorage.getItem('youthTriviaHostKey') || ''; } catch (e) {}
        let info = {};
        try { info = await (await fetch('/api/info?key=' + encodeURIComponent(hostKey), { cache: 'no-store' })).json(); }
        catch (e) { serverMode = 'missing'; showServerMissing(); return false; }
        if (!info.validKey && info.hostKey) hostKey = info.hostKey;
        else if (!info.validKey) hostKey = '';
        serverMode = hostKey ? 'host' : 'viewer';
        if (!hostKey) showViewerNote();
        try { if (hostKey) sessionStorage.setItem('youthTriviaHostKey', hostKey); } catch (e) {}

        const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
        const base = info.publicUrl || (local && info.lanUrls && info.lanUrls[0]) || location.origin;
        joinUrl = base.replace(/\/$/, '') + '/play.html';
        if (window.HubRoom) joinUrl = HubRoom.link(joinUrl);   // website: the link carries the room code
        return true;
    }

    function serverMissingText() {
        const liveServer = ['5500', '5501'].includes(location.port);
        return (liveServer
            ? 'This page was opened with VS Code\'s <strong>Go Live</strong>, which can show the pages but can\'t run the game. '
            : location.protocol === 'file:' ? 'This page was opened straight from the folder, so the game server isn\'t running. '
            : 'The game server isn\'t running. ')
            + 'Close this page, then double-click <strong>Start Game Hub.bat</strong> in the game folder. Keep the black window it opens running, and play on the page it opens (<span class="font-mono">localhost:8080</span>).';
    }

    function lobbyBanner(html, color) {
        let b = $('server-banner');
        if (!b) {
            b = document.createElement('div');
            b.id = 'server-banner';
            const lobby = document.querySelector('#view-lobby > div');
            if (lobby) lobby.insertBefore(b, lobby.children[1]);
        }
        b.className = `text-left rounded-2xl p-4 border-2 text-sm leading-relaxed ${color}`;
        b.innerHTML = html;
    }

    function showServerMissing() {
        const label = $('live-label');
        if (label) label.innerHTML = '<strong class="text-red-400">No game server</strong>';
        const dot = $('live-dot');
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-red-500';
        lobbyBanner(`<div class="font-black text-red-300 text-base mb-1"><i class="fa-solid fa-plug-circle-xmark mr-1"></i> The game isn't connected</div>${serverMissingText()}`,
            'border-red-500 bg-red-500/10 text-slate-200');
    }

    function showViewerNote() {
        lobbyBanner(`<div class="font-black text-amber-300 text-base mb-1"><i class="fa-solid fa-tv mr-1"></i> This screen is a viewer, not the host</div>
            To run the board, use the computer where <strong>Start Game Hub.bat</strong> is running and open <span class="font-mono">localhost:8080/Trivia.html</span> there.
            To host from another device, use the "Host from another device" link shown in the black server window.`,
            'border-amber-500 bg-amber-500/10 text-slate-200');
    }

    function needHost() {
        if (hostKey) return false;
        const msg = serverMode === 'missing'
            ? 'The game isn\'t connected, so the board can\'t be played yet.\n\nClose this page, double-click "Start Game Hub.bat" in the game folder, keep the black window open, and play on the page it opens (localhost:8080).'
            : serverMode === 'checking'
                ? 'Still connecting to the game. Try again in a moment.'
                : 'This screen is a viewer, not the host.\n\nOn the computer running "Start Game Hub.bat", open localhost:8080/Trivia.html to run the board.';
        alert(msg);
        return true;
    }

    window.initQRCode = function () {
        const box = $('lobby-qrcode');
        if (!box || !joinUrl) return;
        box.innerHTML = '';
        // Without the QR library the join address below still works; never let this stop the game from connecting.
        if (typeof QRCode !== 'undefined') {
            try { new QRCode(box, { text: joinUrl, width: 200, height: 200, colorDark: '#0f172a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); }
            catch (e) { console.warn('QR code failed:', e); }
        } else box.innerHTML = '<div style="color:#333;padding:20px;text-align:center;font-size:13px">No QR code.<br>Type the address below.</div>';
        const u = $('join-url');
        if (u) u.textContent = joinUrl.replace(/^https?:\/\//, '');
    };

    /* ---------- Board ---------- */
    window.openClue = function (colIdx, rowIdx, clueKey) {
        const s = Live.state;
        if (needHost()) return;
        if (!s) return;
        if (s.phase !== 'board') { alert('Finish the current clue first.'); return; }
        if (s.used.includes(clueKey)) return;
        const q = TRIVIA_DATA[colIdx] && TRIVIA_DATA[colIdx].questions[rowIdx];
        if (!q || (window.isEmptySlot && isEmptySlot(q))) return;
        const noPhones = !!(window.noPhonesMode && noPhonesMode());
        if (!noPhones && !s.players.some(p => p.team === s.turn)) {
            alert(`No one has joined the ${teamName(s.turn)} yet.\n\nTo play without phones, go back to the Lobby and choose "No phones" under Game rules.`);
            return;
        }
        const clue = {
            noPhones,
            key: clueKey, category: TRIVIA_DATA[colIdx].category, points: q.points || (rowIdx + 1) * 100,
            type: q.type, clue: q.clue, answer: q.answer, imageSrc: q.imageSrc, fallbackSrc: q.fallbackSrc,
            duration: q.duration, steals: !window.stealsEnabled || stealsEnabled(),
        };
        if (window.isDailyDouble && isDailyDouble(clueKey)) return showDailyDouble(clue, s);
        sendClue(clue);
    };

    function sendClue(clue) {
        host('clue', { clue }).then(r => { if (r && r.error) alert(r.error); });
    }

    function showDailyDouble(clue, s) {
        const score = s.scores[s.turn];
        const max = Math.max(score, 1000);
        const double = Math.min(clue.points * 2, max);
        $('dd-sub').innerHTML = `<span class="${s.turn === 'red' ? 'text-red-400' : 'text-blue-400'}">${teamName(s.turn)}</span> · ${escapeHtml(clue.category)} (${clue.points}) · Score: ${score}`;
        $('dd-double').textContent = `Double it: ${double}`;
        $('dd-allin').textContent = `All in: ${Math.max(score, 0)}`;
        $('dd-allin').disabled = score <= 0;
        $('dd-allin').style.opacity = score <= 0 ? '.4' : '1';
        $('dd-range').textContent = `Wager 5 to ${max} (the team's score, or up to 1000 if the score is lower)`;
        const input = $('dd-wager');
        input.value = double;
        $('dd-double').onclick = () => { input.value = double; };
        $('dd-allin').onclick = () => { if (score > 0) input.value = score; };
        $('dd-go').onclick = () => {
            const w = Math.round(Number(input.value));
            if (!(w >= 5 && w <= max)) { alert(`Pick a wager from 5 to ${max}.`); return; }
            $('dd-overlay').classList.add('hidden');
            sendClue({ ...clue, points: w, dailyDouble: true, steals: false });
        };
        $('dd-overlay').classList.remove('hidden');
        setTimeout(() => input.select(), 50);
    }

    window.closeClueModal = function () {
        const s = Live.state;
        if (!s) return;
        if (s.phase === 'result') host('next');
        else if (s.phase === 'answering' || s.phase === 'spinning') LiveHost.cancel();
    };

    window.resetGameScores = function () {
        if (!confirm('Start over? This clears both team scores and puts every clue back on the board. Players stay joined.')) return;
        host('reset');
        if (window.pickDailyDoubles) pickDailyDoubles(true);   // hide the Daily Doubles in new spots
    };

    window.startGameFromLobby = function () {
        if (needHost()) return;
        // Build the board from the chosen level and categories; a new board also clears the server's scores.
        const setup = window.applyGameSetup ? applyGameSetup() : { ok: true };
        if (!setup.ok) return;
        if (setup.rebuilt && hostKey) host('reset');
        if (Live.state) renderTurnBanner(Live.state);   // show the right hint for Phones / No phones
        $('view-lobby').classList.add('hidden');
        $('view-game').classList.remove('hidden');
        switchView('host');
    };

    /* ---------- Lobby and scoreboard ---------- */
    function playerChip(p, withControls) {
        const dot = p.online ? 'bg-emerald-400' : 'bg-slate-600';
        const controls = withControls ? `
            <button title="Move to other team" onclick="LiveHost.move('${p.id}')" class="text-slate-500 hover:text-white px-1"><i class="fa-solid fa-right-left"></i></button>
            <button title="Remove" onclick="LiveHost.kick('${p.id}')" class="text-slate-500 hover:text-red-400 px-1"><i class="fa-solid fa-xmark"></i></button>` : '';
        return `<div class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs">
                    <span class="flex items-center gap-2 min-w-0"><span class="w-2 h-2 rounded-full ${dot} shrink-0"></span><span class="font-bold text-slate-200 truncate">${escapeHtml(p.name)}</span></span>
                    <span class="flex shrink-0">${controls}</span></div>`;
    }

    window.updateLobbyPlayerList = function () {
        const s = Live.state;
        const list = $('lobby-player-list');
        if (!s || !list) return;
        $('lobby-count').innerText = s.players.length;
        const col = (team, color) => {
            const ps = s.players.filter(p => p.team === team);
            return `<div class="space-y-1.5"><div class="text-[11px] font-black uppercase tracking-wider ${color}">${teamName(team)} (${ps.length})</div>
                ${ps.map(p => playerChip(p, true)).join('') || '<div class="text-[11px] text-slate-600 italic">No one yet</div>'}</div>`;
        };
        list.innerHTML = `<div class="grid grid-cols-2 gap-3">${col('red', 'text-red-400')}${col('blue', 'text-blue-400')}</div>`;
    };

    window.updateHostLeaderboard = function () {
        const s = Live.state;
        const el = $('host-leaderboard');
        if (!s || !el) return;
        $('host-player-count').innerText = `${s.players.filter(p => p.online).length} of ${s.players.length} online`;
        el.className = 'grid grid-cols-1 md:grid-cols-2 gap-4';
        const card = (team, bg, border) => {
            const ps = s.players.filter(p => p.team === team);
            return `<div class="${bg} border-2 ${border} rounded-2xl p-4 space-y-3 ${s.turn === team ? 'ring-4 ring-amber-400' : ''}">
                <div class="flex items-center justify-between">
                    <div><div class="text-xs font-black uppercase tracking-widest text-white/80">${teamName(team)}${s.turn === team ? ' · UP NOW' : ''}</div>
                    <div class="text-4xl font-black text-white">${s.scores[team]}</div></div>
                    <div class="flex flex-col gap-1">
                        <button onclick="LiveHost.adjust('${team}',100)" class="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs font-bold">+100</button>
                        <button onclick="LiveHost.adjust('${team}',-100)" class="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs font-bold">−100</button>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-1.5">${ps.map(p => playerChip(p, true)).join('') || '<div class="text-xs text-white/60 italic">No players yet</div>'}</div>
            </div>`;
        };
        el.innerHTML = card('red', 'bg-red-950/60', 'border-red-600') + card('blue', 'bg-blue-950/60', 'border-blue-600');
        const heading = el.parentElement.querySelector('h2');
        if (heading) heading.innerHTML = '<i class="fa-solid fa-trophy text-amber-400"></i> Team Scores';
        const sub = el.parentElement.querySelector('h2 + span');
        if (sub) sub.innerText = 'Use +100 / −100 to fix a score by hand';
    };

    function renderTurnBanner(s) {
        const b = $('turn-banner');
        if (!b) return;
        const red = s.turn === 'red';
        b.style.background = red ? 'rgba(127,29,29,.55)' : 'rgba(30,58,138,.55)';
        b.style.borderColor = red ? '#dc2626' : '#2563eb';
        b.innerHTML = `
            <div class="text-xl md:text-2xl font-black text-white">${red ? '🔴' : '🔵'} ${teamName(s.turn)}'s turn <span class="text-sm font-semibold text-white/70 ml-2">${window.noPhonesMode && noPhonesMode() ? 'Pick a clue and answer out loud' : 'Pick a clue to spin the wheel'}</span></div>
            <button onclick="LiveHost.setTurn('${red ? 'blue' : 'red'}')" class="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg">Give turn to ${red ? 'Blue' : 'Red'}</button>`;
    }

    /* ---------- Clue modal ---------- */
    function fillClueModal(c) {
        const m = /^cat(\d+)_q(\d+)$/.exec(c.key) || [];
        const colIdx = Number(m[1]), rowIdx = Number(m[2]);
        const q = (TRIVIA_DATA[colIdx] && TRIVIA_DATA[colIdx].questions[rowIdx]) || c;
        state.activeClue = { ...q, colIdx, rowIdx, catName: c.category };
        state.clueKey = c.key;

        $('modal-cat-title').innerText = c.category;
        $('modal-points-title').innerText = c.dailyDouble ? `⭐ DAILY DOUBLE · ${c.points}` : `${c.points} POINTS`;
        $('modal-clue-text').innerText = c.clue;
        $('modal-answer-text').innerText = c.answer + (q.ref ? `  (${q.ref})` : '');
        $('answer-reveal-box').classList.add('hidden');

        const audioBox = $('audio-snippet-player');
        if (c.type === 'audio') {
            audioBox.classList.remove('hidden');
            $('audio-offset-info').innerText = `Start Offset: ${q.startTime || 0}s | Duration: ${q.duration || 8}s`;
        } else audioBox.classList.add('hidden');

        const imgBox = $('image-clue-container');
        if (c.type === 'image' && c.imageSrc) {
            loadClueImageShared($('modal-clue-image'), c.imageSrc, c.fallbackSrc);
            imgBox.classList.remove('hidden');
        } else imgBox.classList.add('hidden');

        $('modal-clue').classList.remove('hidden');
    }

    function renderLivePanel(s) {
        const c = s.current;
        const panel = $('live-panel');
        if (!panel || !c) return;
        const pill = `<span class="px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider text-white ${c.team === 'red' ? 'bg-red-600' : 'bg-blue-600'}">${teamName(c.team)}</span>`;
        if (s.phase === 'answering' && c.noPhones) {
            const other = teamName(c.team === 'red' ? 'blue' : 'red');
            panel.innerHTML = `
                <div class="flex items-center justify-between gap-3 flex-wrap">
                    <div class="flex items-center gap-2">${pill}<span class="text-lg font-black text-white">Answer out loud!</span></div>
                    <div class="flex gap-2">
                        <button onclick="LiveHost.mark('correct')" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black rounded-xl">✓ Correct</button>
                        <button onclick="LiveHost.mark('wrong')" class="px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-sm font-black rounded-xl">✗ Wrong</button>
                    </div>
                </div>
                <div class="text-sm text-slate-400">${c.dailyDouble ? '⭐ Daily Double: only this team can answer.' : c.stealsOn ? `If they miss, ${other} can try to steal.` : ''}</div>
                <div class="flex justify-end text-xs">
                    <button onclick="revealAnswer()" class="text-amber-400 hover:text-amber-300 underline">Show answer on screen</button>
                </div>`;
            return;
        }
        if (s.phase === 'answering') {
            const stalls = c.stallLog.length;
            panel.innerHTML = `
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2">${pill}<span class="text-lg font-black text-white">${escapeHtml(c.pickedName)} is answering…</span></div>
                    <div class="flex gap-2">
                        <button onclick="LiveHost.mark('correct')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg">Correct</button>
                        <button onclick="LiveHost.mark('wrong')" class="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-lg">Wrong</button>
                    </div>
                </div>
                <div id="stall-feed" class="text-sm font-bold text-amber-300 min-h-[1.5em]">${stalls ? `⏳ Team stalls: ${stalls} (+${stalls * s.settings.stallSeconds}s)` : 'Teammates can press Stall on their phones for more time.'}</div>
                ${c.stealsOn ? `<div class="text-sm font-bold ${c.stealCount ? 'text-fuchsia-300' : 'text-slate-500'}">🕵️ ${c.stealCount ? `${teamName(c.team === 'red' ? 'blue' : 'red')} has sent ${c.stealCount} steal ${c.stealCount === 1 ? 'try' : 'tries'}!` : `${teamName(c.team === 'red' ? 'blue' : 'red')} can steal from their phones.`}</div>` : (c.dailyDouble ? '<div class="text-sm font-bold text-amber-400">⭐ Daily Double: no steals</div>' : '')}
                <div class="flex justify-between text-xs">
                    <button onclick="LiveHost.respin()" class="text-slate-400 hover:text-white underline">Spin again</button>
                    <button onclick="revealAnswer()" class="text-amber-400 hover:text-amber-300 underline">Show answer on screen</button>
                </div>`;
            if (stalls > lastStallCount) {
                const last = c.stallLog[stalls - 1];
                const feed = $('stall-feed');
                if (feed) feed.innerHTML = `⏳ +${s.settings.stallSeconds}s from ${escapeHtml(last.name)}! <span class="text-slate-400 font-semibold">(${stalls} stalls so far)</span>`;
            }
            lastStallCount = stalls;
        } else if (s.phase === 'result') {
            $('answer-reveal-box').classList.remove('hidden');
            const good = c.correct;
            let line;
            if (c.reason === 'timeout') line = 'Time ran out.';
            else if (c.typed) line = `${escapeHtml(c.pickedName)} typed: <span class="text-amber-300">“${escapeHtml(c.typed)}”</span>`;
            else line = 'Decided by the host.';
            const other = c.team === 'red' ? 'blue' : 'red';
            const a = c.awards || { red: 0, blue: 0 };
            const mine = a[c.team];
            const headline = good ? `Correct! +${mine}` : (mine < 0 ? `Missed · ${mine}` : 'No points');
            const steals = c.steals || [];
            const winner = steals.find(x => x.id === c.stealWinner);
            let stealHtml = '';
            if (c.noPhones && c.stealsOn) {
                const on = c.stealWinner === 'host';
                stealHtml = `<div class="rounded-2xl p-3 border border-fuchsia-500/40 bg-fuchsia-500/5 flex items-center justify-between gap-3 flex-wrap">
                    <div class="text-sm">${on
                        ? `🕵️ <span class="text-fuchsia-300 font-black">${teamName(other)} ${good ? 'had it first: bonus' : 'stole it:'} +${a[other]}</span>`
                        : `🕵️ <span class="text-slate-300">${good ? `Did ${teamName(other)} have it first?` : `Can ${teamName(other)} steal it?`}</span>`}</div>
                    ${on
                        ? `<button onclick="LiveHost.teamSteal(false)" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-600">Undo</button>`
                        : `<button onclick="LiveHost.teamSteal(true)" class="px-3 py-1.5 text-xs font-black rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white">${good ? `Give bonus +${Math.round(c.points * s.settings.stealBonus)}` : `They got it: +${Math.round(c.points * s.settings.stealShare)}`}</button>`}
                </div>`;
            } else if (c.stealsOn && steals.length) {
                const stealLine = winner
                    ? `<span class="text-fuchsia-300 font-black">${teamName(other)} ${good ? 'had it first: bonus' : 'stole it:'} +${a[other]}</span> <span class="text-slate-400">(${escapeHtml(winner.name)})</span>`
                    : `<span class="text-slate-400">No correct steal from ${teamName(other)}.</span>`;
                stealHtml = `<div class="rounded-2xl p-3 border border-fuchsia-500/40 bg-fuchsia-500/5 space-y-2">
                    <div class="text-sm">🕵️ ${stealLine}</div>
                    <div class="space-y-1">${steals.map(x => `
                        <div class="flex items-center justify-between gap-2 text-xs bg-slate-950 rounded-lg px-2.5 py-1.5 border border-slate-800">
                            <span><span class="font-bold text-slate-200">${escapeHtml(x.name)}:</span> <span class="${x.correct ? 'text-emerald-400' : 'text-slate-400'}">“${escapeHtml(x.text)}”</span></span>
                            ${x.id === c.stealWinner
                                ? `<button onclick="LiveHost.setSteal(null)" class="text-rose-400 hover:text-rose-300 underline">Don't count</button>`
                                : `<button onclick="LiveHost.setSteal('${x.id}')" class="text-fuchsia-300 hover:text-fuchsia-200 underline">Count this steal</button>`}
                        </div>`).join('')}</div>
                </div>`;
            }
            panel.innerHTML = `
                <div class="rounded-2xl p-4 border-2 ${good ? 'border-emerald-500 bg-emerald-500/10' : 'border-red-500 bg-red-500/10'}">
                    <div class="flex items-center justify-between gap-3 flex-wrap">
                        <div class="flex items-center gap-2">${pill}${c.dailyDouble ? '<span class="text-amber-400 font-black">⭐</span>' : ''}<span class="text-2xl font-black ${good ? 'text-emerald-400' : 'text-red-400'}">${headline}</span></div>
                        <button onclick="LiveHost.mark('${good ? 'wrong' : 'correct'}')" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-600">
                            ${good ? 'Actually wrong' : 'Actually correct'}</button>
                    </div>
                    <div class="text-sm text-slate-300 mt-2">${line}</div>
                </div>
                ${stealHtml}
                <button onclick="LiveHost.next()" class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-sm">
                    Next: ${teamName(c.team === 'red' ? 'blue' : 'red')}'s turn <i class="fa-solid fa-arrow-right ml-1"></i></button>`;
        }
    }

    /* ---------- Applying server state ---------- */
    function onState(s) {
        // Board tiles: mirror which clues are used
        const usedSig = s.used.join(',');
        if (usedSig !== lastUsedSig) {
            lastUsedSig = usedSig;
            state.completedClues = new Set(s.used);
            initBoard();
        }
        updateLobbyPlayerList();
        updateHostLeaderboard();
        renderTurnBanner(s);
        const label = $('live-label');
        if (label) label.innerHTML = hostKey ? `<strong class="text-emerald-400">LIVE</strong> · ${s.players.length} joined` : '<strong class="text-amber-400">Viewer only</strong>';
        const dot = $('live-dot');
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';

        const c = s.current;
        const phaseKey = s.phase + '|' + (c ? c.key + c.spinStart : '');
        const changed = phaseKey !== lastPhaseKey;
        lastPhaseKey = phaseKey;

        if (s.phase === 'spinning' && c) {
            if (changed) {
                $('modal-clue').classList.add('hidden');
                stopAudioClip();
                $('wheel-overlay').classList.remove('hidden');
                $('wheel-title').innerHTML = `${c.dailyDouble ? '<div class="text-2xl font-black text-amber-400 mb-1">⭐ DAILY DOUBLE ⭐</div>' : ''}<div class="text-sm font-bold uppercase tracking-widest ${c.team === 'red' ? 'text-red-400' : 'text-blue-400'}">${teamName(c.team)} · ${escapeHtml(c.category)} for ${c.points}${c.dailyDouble ? ' (wager)' : ''}</div>
                    <div class="text-3xl md:text-4xl font-black text-white mt-1">Who will answer?</div>`;
                $('wheel-result').textContent = '';
                if (stopWheel) stopWheel();
                stopWheel = Wheel.spin($('wheel-canvas'), c, () => { $('wheel-result').textContent = `${c.pickedName}!`; });
            }
            return;
        }

        if (stopWheel && s.phase !== 'spinning') { stopWheel(); stopWheel = null; }
        $('wheel-overlay').classList.add('hidden');

        if ((s.phase === 'answering' || s.phase === 'result') && c) {
            if (changed && s.phase === 'answering') { lastStallCount = c.stallLog.length; fillClueModal(c); }
            if (changed && s.phase === 'result' && $('modal-clue').classList.contains('hidden')) fillClueModal(c);
            c._deadline = s.phase === 'answering' ? Date.now() + (c.remainingMs || 0) : null;
            if (s.phase === 'result') $('timer-sec').innerText = '0';
            renderLivePanel(s);
            return;
        }

        // Back to the board
        if (!$('modal-clue').classList.contains('hidden')) {
            stopAudioClip();
            $('modal-clue').classList.add('hidden');
        }
    }

    // Countdown display on the big screen
    setInterval(() => {
        const c = Live.state && Live.state.current;
        if (!c || !c._deadline) return;
        const sec = Math.max(0, Math.ceil((c._deadline - Date.now()) / 1000));
        const el = $('timer-sec');
        if (el) el.innerText = sec;
        const badge = $('modal-timer-badge');
        if (badge) badge.classList.toggle('text-red-400', sec <= 5);
    }, 200);

    /* ---------- Buttons ---------- */
    window.LiveHost = {
        cancel() { if (confirm('Cancel this clue? It goes back on the board unused.')) host('cancel'); },
        respin() { if (confirm('Spin the wheel again for this clue?')) host('respin'); },
        mark(result) { host(result); },
        next() { host('next'); },
        setTurn(team) { host('setTurn', { team }); },
        adjust(team, amount) { host('adjust', { team, amount }); },
        kick(id) {
            const p = Live.state && Live.state.players.find(x => x.id === id);
            if (p && confirm(`Remove ${p.name} from the game?`)) host('kick', { id });
        },
        move(id) { host('moveTeam', { id }); },
        resetBoard() { if (hostKey) host('reset'); },
        setSteal(id) { host('setSteal', { id }); },
        teamSteal(on) { host('teamSteal', { on }); },
    };

    /* ---------- Start ---------- */
    injectUi();
    window.addEventListener('DOMContentLoaded', async () => {
        if (!(await setupHostKey())) return;
        initQRCode();
        Live.start(() => (hostKey ? { key: hostKey } : {}), onState, ok => {
            const label = $('live-label');
            if (!ok && label) label.innerHTML = '<strong class="text-red-400">Reconnecting…</strong>';
        });
    });
})();
