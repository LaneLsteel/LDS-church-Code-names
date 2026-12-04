// Scripture Stand-Off: the server keeps every hand secret and does the scoring.
// Phones: stand-off-play.html. Big screen: stand-off.html.

const path = require('path');

module.exports = function (ctx) {
    const { fs, crypto, ROOT, send, readBody, hostKey } = ctx;
    const CARDS_FILE = path.join(ROOT, 'stand-off-cards.js');
    const SAVE = ctx.file('.standoff-state.json');   // each room saves its own copy

    // Read the card file fresh when it changes, so edits to stand-off-cards.js take effect without a restart.
    let data = null, dataTime = 0;
    function cards() {
        try {
            const t = fs.statSync(CARDS_FILE).mtimeMs;
            if (!data || t !== dataTime) { delete require.cache[require.resolve(CARDS_FILE)]; data = require(CARDS_FILE); dataTime = t; }
        } catch (e) { console.log('  Could not read stand-off-cards.js:', e.message); }
        return data;
    }
    const card = id => cards().SO_CARDS.find(c => c.id === id);
    const challenge = id => cards().SO_CHALLENGES.find(c => c.id === id);

    let so = blank();
    function blank() { return { id: '', phase: 'idle', players: {}, round: 0, rounds: 0, handSize: 0, challenges: [], plays: {}, results: null }; }
    try { so = Object.assign(blank(), JSON.parse(fs.readFileSync(SAVE, 'utf8'))); } catch (e) {}
    let saveTimer = null;
    function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => ctx.write(SAVE, so), 400); }

    const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const board = () => Object.entries(so.players).map(([pid, p]) => ({ pid, name: p.name, score: p.score })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    const currentChallenge = () => challenge(so.challenges[so.round - 1]);

    function deal(rounds, handSize) {
        const all = cards().SO_CARDS.map(c => c.id);
        so.rounds = rounds; so.handSize = handSize; so.round = 1;
        so.challenges = shuffle(cards().SO_CHALLENGES.map(c => c.id)).slice(0, rounds);
        Object.values(so.players).forEach(p => { p.hand = shuffle(all).slice(0, handSize); p.used = []; p.prev = null; p.score = 0; });
        so.plays = {}; so.results = null; so.phase = 'choose';
    }

    function reveal() {
        const ch = currentChallenge();
        const lead = Math.max(0, ...Object.values(so.players).map(p => p.score));
        const anyScore = Object.values(so.players).some(p => p.score > 0);
        const res = Object.entries(so.plays).filter(([pid]) => so.players[pid]).map(([pid, cid]) => {
            const p = so.players[pid];
            const s = cards().soScore(card(cid), ch, { prev: p.prev, last: so.round === so.rounds, behind: anyScore && p.score < lead });
            return { pid, name: p.name, card: cid, total: s.total, lines: s.lines, abilityOn: s.abilityOn, weakOn: s.weakOn };
        });
        // 1 point for every player your card beats (ties beat no one).
        res.forEach(r => { r.points = res.filter(o => o.total < r.total).length; });
        res.sort((a, b) => b.total - a.total);
        res.forEach(r => { r.place = res.filter(o => o.total > r.total).length + 1; });
        res.forEach(r => {
            const p = so.players[r.pid];
            p.score += r.points;
            p.used.push(r.card);
            p.prev = r.card;
        });
        // Anyone who didn't play this round: their "last card" is reset, so companion bonuses need back-to-back plays.
        Object.entries(so.players).forEach(([pid, p]) => { if (!so.plays[pid]) p.prev = null; });
        so.results = res;
        so.phase = 'reveal';
    }

    function view(isHost, pid) {
        const ch = so.phase === 'choose' || so.phase === 'reveal' ? currentChallenge() : null;
        const out = {
            id: so.id, phase: so.phase, round: so.round, rounds: so.rounds, challenge: ch || null,
            players: board().map(b => ({ ...b, played: !!so.plays[b.pid], online: Date.now() - (so.players[b.pid].lastSeen || 0) < 10000 })),
            results: so.phase === 'reveal' || so.phase === 'over' ? so.results : null,
        };
        if (!isHost) out.players.forEach(p => { delete p.pid; });
        if (pid && so.players[pid]) {
            const p = so.players[pid];
            const b = board();
            const lead = Math.max(0, ...b.map(x => x.score));
            out.me = {
                name: p.name, score: p.score, rank: b.findIndex(x => x.pid === pid) + 1,
                hand: (p.hand || []).filter(c => !p.used.includes(c)), used: p.used || [],
                played: so.plays[pid] || null, prev: p.prev,
                behind: b.some(x => x.score > 0) && p.score < lead,
            };
            if (out.results) out.myResult = out.results.find(r => r.pid === pid) || null;
        }
        if (!isHost && out.results) out.results = out.results.map(({ pid: _, ...r }) => r);
        return out;
    }

    function player(b) {
        const pid = String(b.pid || '').slice(0, 40);
        if (b.action === 'join') {
            const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
            if (!pid || !name) return { error: 'Type your name first.' };
            if (so.phase === 'idle') return { error: 'No game is open yet.' };
            if (Object.entries(so.players).some(([id, p]) => id !== pid && p.name.toLowerCase() === name.toLowerCase())) return { error: 'Someone already has that name. Add a letter or nickname.' };
            const prev = so.players[pid];
            so.players[pid] = Object.assign({ score: 0, hand: [], used: [], prev: null }, prev || {}, { name, lastSeen: Date.now() });
            // Joining mid-game: deal a hand for the rounds that are left.
            if (!prev && so.phase !== 'lobby' && so.rounds) {
                const all = cards().SO_CARDS.map(c => c.id);
                so.players[pid].hand = shuffle(all).slice(0, so.handSize - Math.max(0, so.round - 1));
            }
            save();
            return { ok: true };
        }
        const p = so.players[pid];
        if (!p) return { error: 'Join the game first.', rejoin: true };
        if (b.action === 'play') {
            if (so.phase !== 'choose') return { error: 'Wait for the next challenge.' };
            const cid = String(b.card || '');
            if (!p.hand.includes(cid) || p.used.includes(cid)) return { error: "That card isn't in your hand." };
            so.plays[pid] = cid;
            save();
            return { ok: true };
        }
        if (b.action === 'unplay') {
            if (so.phase !== 'choose') return { error: 'Too late to change.' };
            delete so.plays[pid];
            save();
            return { ok: true };
        }
        return { error: 'Unknown action.' };
    }

    function host(b) {
        switch (b.action) {
            case 'open': so = blank(); so.id = crypto.randomBytes(4).toString('hex'); so.phase = 'lobby'; break;
            case 'start': {
                if (!Object.keys(so.players).length) return { error: 'Nobody has joined yet.' };
                const rounds = Math.max(1, Math.min(12, Number(b.rounds) || 5));
                deal(rounds, Math.max(rounds, Math.min(14, Number(b.handSize) || rounds + 2)));
                break;
            }
            case 'reveal': if (so.phase === 'choose') reveal(); break;
            case 'next':
                if (so.phase !== 'reveal') break;
                if (so.round >= so.rounds) { so.phase = 'over'; break; }
                so.round++; so.plays = {}; so.results = null; so.phase = 'choose';
                break;
            case 'end': so.phase = 'over'; break;
            case 'kick': delete so.players[b.pid]; delete so.plays[b.pid]; break;
            case 'close': so = blank(); break;
            default: return { error: 'Unknown action.' };
        }
        save();
        return view(true);
    }

    handle.dispose = () => clearTimeout(saveTimer);
    return handle;
    async function handle(req, res, url) {
        if (url.pathname === '/api/standoff' && req.method === 'GET') {
            const pid = url.searchParams.get('pid');
            if (pid && so.players[pid]) so.players[pid].lastSeen = Date.now();
            send(res, 200, view(url.searchParams.get('key') === hostKey(), pid));
            return true;
        }
        if (url.pathname === '/api/standoff/player' && req.method === 'POST') { send(res, 200, player(await readBody(req))); return true; }
        if (url.pathname === '/api/standoff/host' && req.method === 'POST') {
            const b = await readBody(req);
            if (b.key !== hostKey()) { send(res, 403, { error: 'Host link needed.' }); return true; }
            send(res, 200, host(b));
            return true;
        }
        return false;
    };
};
