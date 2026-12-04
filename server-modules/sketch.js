// Scripture Sketch: Restoration and Reformed Egyptian.
// The big screen (sketch.html) decides what each player draws; phones (sketch-play.html) draw and guess.
// Scoring: a right guess = 1 point; the artist gets half a point for every person who guessed theirs.

const path = require('path');

module.exports = function (ctx) {
    const { fs, crypto, ROOT, send, readBody, hostKey, isMatch } = ctx;
    const SAVE = ctx.file('.sketch-state.json');   // each room saves its own copy
    const MAX_POINTS = 25000;          // total drawing points allowed per picture

    let sk = blank();
    function blank() { return { id: '', phase: 'idle', mode: 'restoration', players: {}, round: 0, rounds: 1, prompts: {}, drawings: {}, order: [], showIdx: 0, guesses: {}, endsAt: 0, last: null }; }
    try { sk = Object.assign(blank(), JSON.parse(fs.readFileSync(SAVE, 'utf8'))); } catch (e) {}
    let saveTimer = null;
    function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => ctx.write(SAVE, sk), 500); }

    const board = () => Object.entries(sk.players).map(([pid, p]) => ({ pid, name: p.name, score: p.score })).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    const artist = () => sk.order[sk.showIdx];
    const remaining = () => Math.max(0, sk.endsAt - Date.now());

    // Keep only well-formed strokes: { c: color, w: width, p: [x,y,x,y,...] } in 0-1000 space.
    function cleanStrokes(list) {
        const out = [];
        let total = 0;
        for (const s of Array.isArray(list) ? list : []) {
            if (!s || !Array.isArray(s.p)) continue;
            const pts = s.p.slice(0, 4000).map(n => Math.max(0, Math.min(1000, Math.round(Number(n) || 0))));
            if (pts.length < 2) continue;
            total += pts.length / 2;
            if (total > MAX_POINTS) break;
            out.push({ c: /^#[0-9a-f]{3,8}$/i.test(s.c) ? s.c : '#111', w: Math.max(2, Math.min(60, Number(s.w) || 8)), p: pts });
        }
        return out;
    }

    function publicPrompt(pr, forArtist) {
        if (!pr) return null;
        if (pr.kind === 'egyptian') return forArtist ? { kind: 'egyptian', phrase: pr.phrase, ref: pr.ref } : { kind: 'egyptian' };
        return { kind: 'restoration', starter: pr.starter, region: pr.region, label: forArtist && pr.knows ? pr.label : null };
    }

    function view(isHost, pid) {
        const out = {
            id: sk.id, phase: sk.phase, mode: sk.mode, round: sk.round, rounds: sk.rounds, remaining: remaining(),
            players: board().map(b => ({ name: b.name, score: b.score, pid: isHost ? b.pid : undefined,
                drew: !!sk.drawings[b.pid], online: Date.now() - (sk.players[b.pid].lastSeen || 0) < 10000 })),
        };
        if (sk.phase === 'guess' || sk.phase === 'reveal') {
            const a = artist(), pr = sk.prompts[a];
            out.showIdx = sk.showIdx; out.showCount = sk.order.length;
            out.art = { strokes: sk.drawings[a] || [], starter: pr && pr.kind === 'restoration' ? pr.starter : null, region: pr ? pr.region : null };
            out.options = pr && pr.kind === 'egyptian' ? pr.options : null;
            out.guessCount = Object.keys(sk.guesses).length;
            out.guessersTotal = Object.keys(sk.players).filter(id => id !== a).length;
            if (sk.phase === 'reveal') {
                out.artist = (sk.players[a] || {}).name || '?';
                out.answer = pr ? (pr.kind === 'egyptian' ? pr.phrase : pr.label) : '';
                out.ref = pr ? pr.ref || '' : '';
                out.right = Object.entries(sk.guesses).filter(([, g]) => g.correct).map(([id]) => (sk.players[id] || {}).name || '?');
                out.last = sk.last;
            }
        }
        if (isHost) {
            out.prompts = sk.prompts;
            if (sk.phase === 'guess' || sk.phase === 'reveal') {
                out.artistPid = artist();
                out.guesses = Object.entries(sk.guesses).map(([id, g]) => ({ pid: id, name: (sk.players[id] || {}).name || '?', text: g.text, choice: g.choice, correct: g.correct }));
            }
        }
        if (pid && sk.players[pid]) {
            const p = sk.players[pid], b = board();
            out.me = { name: p.name, score: p.score, rank: b.findIndex(x => x.pid === pid) + 1 };
            if (sk.phase === 'draw') { out.myPrompt = publicPrompt(sk.prompts[pid], true); out.mySubmitted = !!sk.drawings[pid]; }
            if (sk.phase === 'guess' || sk.phase === 'reveal') {
                out.isMine = artist() === pid;
                const g = sk.guesses[pid];
                out.myGuess = g ? { text: g.text, choice: g.choice, correct: sk.phase === 'reveal' ? g.correct : undefined } : null;
            }
        }
        return out;
    }

    function player(b) {
        const pid = String(b.pid || '').slice(0, 40);
        if (b.action === 'join') {
            const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
            if (!pid || !name) return { error: 'Type your name first.' };
            if (sk.phase === 'idle') return { error: 'No game is open yet.' };
            if (Object.entries(sk.players).some(([id, p]) => id !== pid && p.name.toLowerCase() === name.toLowerCase())) return { error: 'Someone already has that name. Add a letter or nickname.' };
            const prev = sk.players[pid];
            sk.players[pid] = { name, score: prev ? prev.score : 0, lastSeen: Date.now() };
            save();
            return { ok: true };
        }
        if (!sk.players[pid]) return { error: 'Join the game first.', rejoin: true };
        if (b.action === 'draw') {
            if (sk.phase !== 'draw' || !sk.prompts[pid]) return { error: 'Drawing time is over.' };
            sk.drawings[pid] = cleanStrokes(b.strokes);
            save();
            return { ok: true };
        }
        if (b.action === 'guess') {
            if (sk.phase !== 'guess') return { error: 'Not guessing right now.' };
            if (Date.now() > sk.endsAt + 1500) return { error: "Time's up for this one!" };
            const a = artist();
            if (a === pid) return { error: "That's your drawing!" };
            if (sk.guesses[pid]) return { error: 'You already guessed.' };
            const pr = sk.prompts[a];
            let correct = false, text = '', choice = null;
            if (pr.kind === 'egyptian') {
                choice = Number(b.choice);
                if (!(choice >= 0 && choice < pr.options.length)) return { error: 'Pick one of the choices.' };
                correct = choice === pr.correct;
            } else {
                text = String(b.text || '').trim().slice(0, 60);
                if (!text) return { error: 'Type a guess first.' };
                const lookAlike = pr.not && isMatch(text, pr.not);
                correct = !lookAlike && isMatch(text, pr.answer);
            }
            sk.guesses[pid] = { text, choice, correct };
            save();
            return { ok: true };
        }
        return { error: 'Unknown action.' };
    }

    function scoreDrawing() {
        const a = artist();
        const right = Object.entries(sk.guesses).filter(([, g]) => g.correct).map(([id]) => id);
        right.forEach(id => { if (sk.players[id]) sk.players[id].score += 1; });
        if (sk.players[a]) sk.players[a].score += right.length * 0.5;
        sk.last = { artistPoints: right.length * 0.5, right: right.length };
    }

    function host(b) {
        switch (b.action) {
            case 'open': sk = blank(); sk.id = crypto.randomBytes(4).toString('hex'); sk.phase = 'lobby'; break;
            case 'draw': {        // start a drawing round: { mode, prompts: { pid: {...} }, seconds, round, rounds }
                const prompts = {};
                for (const [pid, pr] of Object.entries(b.prompts || {})) {
                    if (!sk.players[pid] || !pr) continue;
                    if (pr.kind === 'egyptian') {
                        const options = (pr.options || []).map(o => String(o).slice(0, 120)).slice(0, 6);
                        prompts[pid] = { kind: 'egyptian', phrase: String(pr.phrase || '').slice(0, 120), ref: String(pr.ref || '').slice(0, 80), options, correct: Number(pr.correct) || 0 };
                    } else {
                        prompts[pid] = { kind: 'restoration', starter: String(pr.starter || ''), region: String(pr.region || 'left'), label: String(pr.label || ''), answer: String(pr.answer || pr.label || ''), not: String(pr.not || ''), knows: pr.knows !== false, ref: String(pr.ref || '') };
                    }
                }
                if (!Object.keys(prompts).length) return { error: 'Nobody has joined yet.' };
                sk.mode = b.mode === 'egyptian' ? 'egyptian' : 'restoration';
                sk.prompts = prompts; sk.drawings = {}; sk.guesses = {}; sk.order = []; sk.showIdx = 0; sk.last = null;
                sk.round = Number(b.round) || 1; sk.rounds = Number(b.rounds) || sk.rounds;
                sk.endsAt = Date.now() + Math.max(20, Math.min(300, Number(b.seconds) || 90)) * 1000;
                sk.phase = 'draw';
                break;
            }
            case 'guess': {       // drawing time is over: show the drawings one at a time
                const done = Object.keys(sk.drawings).filter(id => sk.drawings[id].length && sk.players[id]);
                for (let i = done.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [done[i], done[j]] = [done[j], done[i]]; }
                sk.order = done; sk.showIdx = 0; sk.guesses = {};
                if (!done.length) { sk.phase = 'scores'; break; }
                sk.phase = 'guess'; sk.endsAt = Date.now() + Math.max(10, Math.min(120, Number(b.seconds) || 30)) * 1000;
                break;
            }
            case 'reveal': if (sk.phase === 'guess') { scoreDrawing(); sk.phase = 'reveal'; } break;
            case 'next':
                if (sk.phase !== 'reveal') break;
                if (sk.showIdx + 1 < sk.order.length) {
                    sk.showIdx++; sk.guesses = {}; sk.last = null; sk.phase = 'guess';
                    sk.endsAt = Date.now() + Math.max(10, Math.min(120, Number(b.seconds) || 30)) * 1000;
                } else sk.phase = 'scores';
                break;
            case 'accept': {      // host says a "wrong" typed guess was close enough (before the reveal)
                const g = sk.guesses[b.pid];
                if (g && sk.phase === 'guess') g.correct = true;
                break;
            }
            case 'end': sk.phase = 'over'; break;
            case 'kick': delete sk.players[b.pid]; break;
            case 'close': sk = blank(); break;
            default: return { error: 'Unknown action.' };
        }
        save();
        return view(true);
    }

    handle.dispose = () => clearTimeout(saveTimer);
    return handle;
    async function handle(req, res, url) {
        if (url.pathname === '/api/sketch' && req.method === 'GET') {
            const pid = url.searchParams.get('pid');
            if (pid && sk.players[pid]) sk.players[pid].lastSeen = Date.now();
            send(res, 200, view(url.searchParams.get('key') === hostKey(), pid));
            return true;
        }
        if (url.pathname === '/api/sketch/player' && req.method === 'POST') { send(res, 200, player(await readBody(req))); return true; }
        if (url.pathname === '/api/sketch/host' && req.method === 'POST') {
            const b = await readBody(req);
            if (b.key !== hostKey()) { send(res, 403, { error: 'Host link needed.' }); return true; }
            send(res, 200, host(b));
            return true;
        }
        return false;
    };
};
