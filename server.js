// Youth Game Hub server (Scripture Jeopardy live play, The Ward Says surveys, Who Am I?, Stand-Off and Sketch phone play, media uploads).
// Serves the game files and keeps the host screen and every phone in sync.
// No packages needed: run with `node server.js` (or double-click "Start Game Hub.bat").
//
// How phones stay in sync: each page asks /api/state and the server holds the request
// open until something changes (long-polling). Works on home Wi-Fi, through tunnels and on hosts.

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

/* ---------------- Settings you can change ---------------- */
const PORT = Number(process.env.PORT) || 8080;
const ANSWER_SECONDS = 30;        // time the picked player gets to type
const STALL_SECONDS = 2;          // time each Stall press adds
const STALLS_PER_PLAYER = 3;      // Stall presses each teammate gets per clue
const SPIN_MS = 5000;             // how long the wheel spins
const REVEAL_MS = 1800;           // how long the wheel shows the winner before the clue opens
const NO_PHONES_SECONDS = 30;     // "No phones" mode: time the team gets to answer out loud
const STEAL_SHARE = 0.5;          // other team answers right after the active team misses: half points
const STEAL_BONUS = 0.25;         // other team had it right but the active team also got it: quarter-points bonus
const DAILY_DOUBLE_WRONG_LOSES = true;   // a missed Daily Double takes the wager away (classic rules)
const MAX_PLAYERS = 80;           // phones that can join one game
const ROOM_IDLE_HOURS = 12;       // website rooms nobody uses for this long are closed
const MAX_ROOMS = 500;            // rooms the website keeps open at once
const ROOMS_PER_HOUR = 30;        // new rooms one network can make in an hour
/* ---------------------------------------------------------- */

// PUBLIC_MODE=1 is for the website: every group gets a room code, and nothing can be saved into the game folder.
const PUBLIC_MODE = /^(1|true|yes)$/i.test(process.env.PUBLIC_MODE || '');
const ROOT = __dirname;
const HOST_KEY = process.env.HOST_KEY || crypto.randomBytes(4).toString('hex');
let PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/$/, '');

/* ---------------- Answer checking ---------------- */
// Typed answers and real answers both go through norm(), so these rewrites only make
// different spellings of the same thing compare equal.
const NUMBER_WORDS = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
    eighteen: 18, nineteen: 19, twenty: 20, first: 1, second: 2, third: 3, fourth: 4,
};
// Scripture book abbreviations, only rewritten when a chapter number follows ("1 ne 3 7", "prov 3 5").
const BOOK_ABBR = {
    ne: 'nephi', neph: 'nephi', jac: 'jacob', mos: 'mosiah', hel: 'helaman', morm: 'mormon', eth: 'ether', moro: 'moroni',
    gen: 'genesis', ex: 'exodus', exod: 'exodus', lev: 'leviticus', num: 'numbers', deut: 'deuteronomy', josh: 'joshua',
    judg: 'judges', kgs: 'kings', chr: 'chronicles', neh: 'nehemiah', esth: 'esther', ps: 'psalm', psalms: 'psalm',
    prov: 'proverbs', eccl: 'ecclesiastes', isa: 'isaiah', jer: 'jeremiah', lam: 'lamentations', ezek: 'ezekiel',
    hos: 'hosea', obad: 'obadiah', mic: 'micah', hab: 'habakkuk', zeph: 'zephaniah', zech: 'zechariah', mal: 'malachi',
    matt: 'matthew', mt: 'matthew', mk: 'mark', lk: 'luke', jn: 'john', rom: 'romans', cor: 'corinthians',
    gal: 'galatians', eph: 'ephesians', phil: 'philippians', col: 'colossians', thes: 'thessalonians',
    thess: 'thessalonians', tim: 'timothy', heb: 'hebrews', jas: 'james', pet: 'peter', rev: 'revelation',
    dc: 'd and c', aof: 'articles of faith', jsh: 'joseph smith history',
};
function norm(s) {
    return String(s || '').toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/&/g, ' and ')
        .replace(/#\d+/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .replace(/\bdoctrine and covenants\b/g, 'd and c')
        .replace(/\b[a-z]+\b/g, w => (Object.hasOwn(NUMBER_WORDS, w) ? String(NUMBER_WORDS[w]) : w))
        .replace(/\b([a-z]+) (?=\d)/g, (m, w) => (Object.hasOwn(BOOK_ABBR, w) ? BOOK_ABBR[w] : w) + ' ')
        .replace(/ph/g, 'f')                       // "nefi" = "nephi"
        .replace(/\b(the|a|an)\b/g, ' ')
        .replace(/\s+/g, ' ').trim();
}
function variants(answer) {
    const out = new Set();
    const add = s => { const n = norm(s); if (n) out.add(n); };
    // "Proverbs 3:5-6" also counts as "Proverbs 3:5"
    const firstVerse = s => s.replace(/(\d+)\s*[-–]\s*\d+/g, '$1');
    const noParens = answer.replace(/\([^)]*\)/g, ' ');
    [answer, noParens, firstVerse(answer), firstVerse(noParens)].forEach(add);
    (answer.match(/\(([^)]*)\)/g) || []).forEach(p => add(p.slice(1, -1)));
    noParens.split(/\/| or /i).forEach(p => { add(p); add(firstVerse(p)); });
    return [...out];
}
const wordCount = s => (s ? s.split(' ').length : 0);
function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
        for (let j = 1; j <= b.length; j++)
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
}
function isMatch(typed, answer) {
    const t = norm(typed);
    if (!t) return false;
    const digits = x => (x.match(/\d+/g) || []).join(' ');
    return variants(answer).some(v =>
        t === v ||
        // The answer inside a slightly longer guess ("liahona compass"), but not a whole list of guesses
        (v.length >= 4 && t.includes(v) && wordCount(t) <= wordCount(v) + 2) ||
        // Most of the answer, e.g. "grandin print shop" for "e b grandin print shop"
        (t.length >= 6 && v.includes(t) && t.length >= v.length * 0.55 && digits(t) === digits(v)) ||
        // Small typos are fine, but numbers (verses, years) must be exact
        (digits(t) === digits(v) && lev(t, v) <= (v.length >= 10 ? 2 : v.length >= 5 ? 1 : 0)));
}

/* ---------------- One room = one group playing ---------------- */
// Every room has its own copy of each game, so many wards can play at once.
function createRoom(room) {
    const game = {
        version: 1,
        turn: 'red',
        scores: { red: 0, blue: 0 },
        players: {},          // id -> { name, team, turns, lastSeen }
        used: [],             // clue keys already played
        phase: 'board',       // board | spinning | answering | result
        current: null,
    };
    let timer = null;
    const SAVE_FILE = room.file('.game-state.json');

    // Save the game so a restart keeps scores and lets phones reconnect without rejoining.
    try {
        const saved = JSON.parse(fs.readFileSync(SAVE_FILE, 'utf8'));
        // This computer's own room keeps the same host link after a restart.
        if (room.isDefault && saved.hostKey && !process.env.HOST_KEY) room.hostKey = saved.hostKey;
        Object.assign(game, { turn: saved.turn, scores: saved.scores, players: saved.players, used: saved.used, version: (saved.version || 1) + 1 });
        if (saved.current && saved.phase !== 'board') {
            // A clue was in play when the server stopped; put it back on the board.
            game.phase = 'board';
            game.current = null;
        }
        if (room.isDefault) console.log(`  Restored the saved game (${Object.keys(game.players).length} players). Use "Reset Board" on the host screen for fresh scores.`);
    } catch (e) { /* no saved game yet */ }
    let saveTimer = null;
    function saveSoon() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            const { version, turn, scores, players, used, phase } = game;
            room.write(SAVE_FILE, { version, turn, scores, players, used, phase, hostKey: room.hostKey });
        }, 500);
    }
    const waiting = [];       // pending long-poll requests
    const pending = {};       // player id -> open poll count

    function bump() {
        game.version++;
        saveSoon();
        while (waiting.length) {
            const w = waiting.pop();
            clearTimeout(w.timeout);
            w.respond();
        }
    }

    /* ---------------- Game actions ---------------- */
    function connected(id) {
        const p = game.players[id];
        return !!p && ((pending[id] || 0) > 0 || Date.now() - p.lastSeen < 8000);
    }

    function pickPlayer(team) {
        const all = Object.entries(game.players).filter(([, p]) => p.team === team);
        if (!all.length) return null;
        const online = all.filter(([id]) => connected(id));
        const pool = online.length ? online : all;
        const fewest = Math.min(...pool.map(([, p]) => p.turns));
        const choices = pool.filter(([, p]) => p.turns === fewest);
        return { id: choices[Math.floor(Math.random() * choices.length)][0], wheel: pool.map(([id, p]) => ({ id, name: p.name })) };
    }

    function clearTimer() { clearTimeout(timer); timer = null; }

    function scheduleTimeout() {
        clearTimer();
        const c = game.current;
        timer = setTimeout(() => {
            if (game.phase === 'answering' && game.current === c) finish(false, 'timeout');
        }, Math.max(0, c.endsAt - Date.now()));
    }

    const otherTeam = t => (t === 'red' ? 'blue' : 'red');

    // Points each team gets for this clue: the answering team, plus any steal by the other team.
    function awardsFor(c) {
        const out = { red: 0, blue: 0 };
        if (c.correct) out[c.team] += c.points;
        else if (c.dailyDouble && DAILY_DOUBLE_WRONG_LOSES) out[c.team] -= c.points;
        const s = c.stealWinner && c.steals[c.stealWinner];
        if (s) out[otherTeam(c.team)] += Math.round(c.points * (c.correct ? STEAL_BONUS : STEAL_SHARE));
        return out;
    }

    function applyAwards(c, sign) {
        const a = awardsFor(c);
        game.scores.red += sign * a.red;
        game.scores.blue += sign * a.blue;
        c.awards = sign > 0 ? a : null;
    }

    function finish(correct, reason) {
        clearTimer();
        const c = game.current;
        c.correct = correct;
        c.reason = reason;            // answered | timeout | host
        applyAwards(c, 1);
        game.phase = 'result';
        bump();
    }

    // Change the result after it was scored (host override): take the old points back, give the new ones.
    function rescore(c, change) {
        applyAwards(c, -1);
        change();
        applyAwards(c, 1);
    }

    function hostAction(body) {
        const c = game.current;
        switch (body.action) {
            case 'clue': {
                if (game.phase !== 'board') return { error: 'A clue is already in play.' };
                const q = body.clue || {};
                if (!q.key || game.used.includes(q.key)) return { error: 'That clue was already played.' };
                // "No phones" mode: the whole team answers out loud and the host marks it. No wheel.
                const noPhones = !!q.noPhones;
                const pick = noPhones ? null : pickPlayer(game.turn);
                if (!noPhones && !pick) return { error: `No one has joined the ${game.turn} team yet.` };
                if (pick) game.players[pick.id].turns++;
                const audioExtra = q.type === 'audio' ? Number(q.duration || 0) : 0;
                const dailyDouble = !!q.dailyDouble;
                game.current = {
                    key: q.key, category: q.category, points: Number(q.points) || 100,
                    type: q.type || 'text', clue: q.clue || '', answer: q.answer || '',
                    imageSrc: q.imageSrc || '', fallbackSrc: q.fallbackSrc || '', duration: Number(q.duration) || 0,
                    team: game.turn, noPhones,
                    pickedId: pick ? pick.id : null,
                    pickedName: pick ? game.players[pick.id].name : (game.turn === 'red' ? 'Red Team' : 'Blue Team'),
                    wheel: pick ? pick.wheel : [], spinStart: Date.now(), spinMs: noPhones ? 0 : SPIN_MS,
                    answerMs: ((noPhones ? NO_PHONES_SECONDS : ANSWER_SECONDS) + audioExtra) * 1000,
                    endsAt: 0, stalls: {}, stallLog: [], typed: '', submitted: false, correct: null, reason: '',
                    dailyDouble, stealsOn: !dailyDouble && q.steals !== false,
                    steals: {},          // player id -> { name, text, correct, at }
                    stealWinner: null,   // first player whose steal was right
                    awards: null,
                };
                const thisClue = game.current;
                clearTimer();
                if (noPhones) {   // straight to answering
                    game.phase = 'answering';
                    thisClue.endsAt = Date.now() + thisClue.answerMs;
                    scheduleTimeout();
                    break;
                }
                game.phase = 'spinning';
                timer = setTimeout(() => {
                    if (game.current !== thisClue || game.phase !== 'spinning') return;
                    game.phase = 'answering';
                    thisClue.endsAt = Date.now() + thisClue.answerMs;
                    scheduleTimeout();
                    bump();
                }, SPIN_MS + REVEAL_MS);
                break;
            }
            case 'respin': {   // spin again for the same clue (e.g. picked kid stepped out)
                if (!c || c.noPhones || !['spinning', 'answering'].includes(game.phase)) return {};
                game.phase = 'board';
                // c.steals holds the steal answers; the clue's on/off setting is c.stealsOn.
                const q = { ...c, steals: c.stealsOn };
                game.current = null;
                return hostAction({ action: 'clue', clue: q });
            }
            case 'correct':
            case 'wrong': {
                if (!c) return {};
                const want = body.action === 'correct';
                if (game.phase === 'result') {
                    if (c.correct === want) return {};
                    rescore(c, () => { c.correct = want; c.reason = 'host'; });
                    bump();
                } else if (game.phase === 'answering') {
                    finish(want, 'host');
                }
                return {};
            }
            case 'setSteal': {   // host decides which steal counts (id), or that none does (null)
                if (!c || game.phase !== 'result') return {};
                const id = body.id && c.steals[body.id] ? body.id : null;
                rescore(c, () => {
                    c.stealWinner = id;
                    Object.entries(c.steals).forEach(([pid, s]) => { s.correct = pid === id ? true : (id ? s.correct : false); });
                    if (id) c.steals[id].correct = true;
                });
                break;
            }
            case 'teamSteal': {   // "No phones" mode: host says the other team got it (steal or bonus) or not
                if (!c || game.phase !== 'result' || !c.stealsOn) return {};
                const other = c.team === 'red' ? 'Blue Team' : 'Red Team';
                rescore(c, () => {
                    if (body.on) { c.steals.host = { name: other, text: '', correct: true, at: Date.now() }; c.stealWinner = 'host'; }
                    else { delete c.steals.host; if (c.stealWinner === 'host') c.stealWinner = null; }
                });
                break;
            }
            case 'next': {   // finish this clue and give the other team a turn
                if (!c) return {};
                clearTimer();
                if (!game.used.includes(c.key)) game.used.push(c.key);
                game.current = null;
                game.phase = 'board';
                game.turn = game.turn === 'red' ? 'blue' : 'red';
                break;
            }
            case 'cancel': {   // close the clue without using it up
                clearTimer();
                game.current = null;
                game.phase = 'board';
                break;
            }
            case 'setTurn':
                if (body.team === 'red' || body.team === 'blue') game.turn = body.team;
                break;
            case 'adjust':
                if (body.team in game.scores) game.scores[body.team] += Number(body.amount) || 0;
                break;
            case 'kick':
                delete game.players[body.id];
                break;
            case 'moveTeam':
                if (game.players[body.id]) game.players[body.id].team = game.players[body.id].team === 'red' ? 'blue' : 'red';
                break;
            case 'reset':
                clearTimer();
                game.scores = { red: 0, blue: 0 };
                game.used = [];
                game.current = null;
                game.phase = 'board';
                game.turn = 'red';
                Object.values(game.players).forEach(p => { p.turns = 0; });
                break;
            case 'clearPlayers':
                game.players = {};
                break;
            case 'setPublicUrl':   // shared by the whole server, so only this computer's own room may change it
                if (room.isDefault && !PUBLIC_MODE) PUBLIC_URL = String(body.url || '').replace(/\/$/, '');
                break;
            default:
                return { error: 'Unknown action' };
        }
        bump();
        return {};
    }

    function playerAction(body) {
        const p = game.players[body.pid];
        if (!p) return { error: 'not-joined' };
        p.lastSeen = Date.now();
        const c = game.current;
        switch (body.action) {
            case 'answer': {
                if (game.phase !== 'answering' || !c || c.pickedId !== body.pid || c.submitted) return {};
                const text = String(body.text || '').trim().slice(0, 120);
                if (!text) return {};
                c.typed = text;
                c.submitted = true;
                finish(isMatch(text, c.answer), 'answered');
                return {};
            }
            case 'steal': {
                if (game.phase !== 'answering' || !c || !c.stealsOn || p.team === c.team || c.steals[body.pid]) return {};
                const text = String(body.text || '').trim().slice(0, 120);
                if (!text) return {};
                const correct = isMatch(text, c.answer);
                c.steals[body.pid] = { name: p.name, text, correct, at: Date.now() };
                if (correct && !c.stealWinner) c.stealWinner = body.pid;
                break;
            }
            case 'stall': {
                if (game.phase !== 'answering' || !c || p.team !== c.team || c.pickedId === body.pid) return {};
                const used = c.stalls[body.pid] || 0;
                if (used >= STALLS_PER_PLAYER) return {};
                c.stalls[body.pid] = used + 1;
                c.endsAt += STALL_SECONDS * 1000;
                c.stallLog.push({ name: p.name, at: Date.now() });
                if (c.stallLog.length > 8) c.stallLog.shift();
                scheduleTimeout();
                break;
            }
            case 'switchTeam':
                if (game.phase !== 'board') return { error: 'Wait until the clue is done.' };
                p.team = p.team === 'red' ? 'blue' : 'red';
                break;
            default:
                return { error: 'Unknown action' };
        }
        bump();
        return {};
    }

    /* ---------------- What each screen gets to see ---------------- */
    function view(isHost, pid) {
        const c = game.current;
        let current = null;
        if (c) {
            current = { ...c, remainingMs: game.phase === 'answering' ? Math.max(0, c.endsAt - Date.now()) : null };
            delete current.endsAt;
            // Phones never see the answer until the clue is over.
            if (!isHost && game.phase !== 'result') delete current.answer;
            // Steal answers stay hidden until the result, so no one can copy them.
            current.stealCount = Object.keys(c.steals).length;
            current.mySteal = !!(pid && c.steals[pid]);
            if (game.phase !== 'result') { delete current.steals; delete current.stealWinner; }
            else current.steals = Object.entries(c.steals).map(([id, s]) => ({ id, ...s })).sort((a, b) => a.at - b.at);
        }
        const players = Object.entries(game.players).map(([id, p]) => ({
            id, name: p.name, team: p.team, online: connected(id),
        }));
        return {
            version: game.version, now: Date.now(), turn: game.turn, scores: game.scores, phase: game.phase,
            used: game.used, players, current,
            settings: { stallSeconds: STALL_SECONDS, stallsPerPlayer: STALLS_PER_PLAYER, stealShare: STEAL_SHARE, stealBonus: STEAL_BONUS },
        };
    }

    // Phones going online/offline changes the host's player list.
    let lastOnline = '';
    const onlineCheck = setInterval(() => {
        const sig = Object.keys(game.players).map(id => id + connected(id)).join();
        if (sig !== lastOnline) { lastOnline = sig; bump(); }
    }, 3000);

    /* ---------------- The Ward Says: survey ---------------- */
    // The host screen asks a few "Name something..." questions, everyone answers on their phone,
    // and the host screen turns the answers into game boards. Answers are anonymous.
    const SURVEY_FILE = room.file('.survey-state.json');
    let survey = { id: '', open: false, questions: [], responses: {} };   // responses: pid -> { at, answers: { qid: text } }
    try { survey = Object.assign(survey, JSON.parse(fs.readFileSync(SURVEY_FILE, 'utf8'))); } catch (e) { /* no survey yet */ }
    function saveSurvey() { room.write(SURVEY_FILE, survey); }

    function surveyPublic(pid) {
        const mine = survey.responses[pid];
        return {
            id: survey.id, open: survey.open,
            questions: survey.open ? survey.questions : [],
            submitted: !!mine, mine: mine ? mine.answers : {},
            count: Object.keys(survey.responses).length,
        };
    }

    function surveyAnswer(b) {
        const pid = String(b.pid || '').slice(0, 40);
        if (!pid) return { error: 'Missing phone id.' };
        if (!survey.open || b.id !== survey.id) return { error: 'The survey is closed.' };
        const answers = {};
        for (const q of survey.questions) {
            const t = String((b.answers || {})[q.id] || '').replace(/\s+/g, ' ').trim().slice(0, 60);
            if (t) answers[q.id] = t;
        }
        if (!Object.keys(answers).length) return { error: 'Type at least one answer.' };
        if (!survey.responses[pid] && Object.keys(survey.responses).length >= MAX_PLAYERS * 3) return { error: 'The survey is full.' };
        survey.responses[pid] = { at: Date.now(), answers };
        saveSurvey();
        return { ok: true };
    }

    function surveyHost(b) {
        if (b.action === 'start') {
            const qs = (Array.isArray(b.questions) ? b.questions : [])
                .map(t => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 140)).filter(Boolean).slice(0, 12);
            if (!qs.length) return { error: 'Pick at least one question.' };
            survey = { id: crypto.randomBytes(4).toString('hex'), open: true, questions: qs.map((text, i) => ({ id: 'q' + i, text })), responses: {} };
        } else if (b.action === 'close') survey.open = false;
        else if (b.action === 'reopen') { if (survey.id) survey.open = true; }
        else if (b.action === 'clear') survey = { id: '', open: false, questions: [], responses: {} };
        else return { error: 'Unknown action.' };
        saveSurvey();
        return surveyResults();
    }

    function surveyResults() {
        return {
            id: survey.id, open: survey.open, questions: survey.questions,
            count: Object.keys(survey.responses).length,
            answers: survey.questions.map(q => Object.values(survey.responses).map(r => r.answers[q.id]).filter(Boolean)),
        };
    }

    /* ---------------- Who Am I? (everyone guesses on their phone) ---------------- */
    // The host screen sends one person at a time (clues + answer); phones only ever see the clues shown so far.
    const WHO_FILE = room.file('.who-state.json');
    const WHO_FIRST_BONUS = 50;   // extra points for the first correct guess on each person
    let who = { id: '', phase: 'idle', players: {}, person: null, clueIdx: 0, guesses: {}, round: 0, total: 0, firstPid: null };
    try { who = Object.assign(who, JSON.parse(fs.readFileSync(WHO_FILE, 'utf8'))); } catch (e) { /* none yet */ }
    let whoSaveTimer = null;
    function saveWho() { clearTimeout(whoSaveTimer); whoSaveTimer = setTimeout(() => room.write(WHO_FILE, who), 400); }
    const whoValue = idx => (who.person ? (who.person.clues.length - idx) * 100 : 0);

    function whoBoard() {
        return Object.entries(who.players)
            .map(([pid, p]) => ({ pid, name: p.name, score: p.score }))
            .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    }

    function whoView(isHost, pid) {
        const p = who.person;
        const g = who.guesses[pid] || null;
        const board = whoBoard();
        const out = {
            id: who.id, phase: who.phase, round: who.round, total: who.total,
            clueIdx: who.clueIdx, value: whoValue(who.clueIdx),
            category: p ? p.category : '', clueCount: p ? p.clues.length : 0,
            clues: p ? p.clues.slice(0, who.clueIdx + 1) : [],
            playerCount: board.length,
            correctCount: Object.values(who.guesses).filter(x => x.correctAt != null).length,
            correctNames: Object.entries(who.guesses).filter(([, x]) => x.correctAt != null)
                .sort((a, b) => a[1].at - b[1].at).map(([id, x]) => ({ name: (who.players[id] || {}).name || '?', points: x.points, first: id === who.firstPid })),
        };
        if (who.phase === 'reveal' || who.phase === 'over') {
            out.answer = p ? p.display : '';
            out.ref = p ? p.ref || '' : '';
            out.leaderboard = board.slice(0, 10);
        }
        if (pid) {
            const me = who.players[pid];
            out.me = me ? { name: me.name, score: me.score, rank: board.findIndex(x => x.pid === pid) + 1 } : null;
            out.mine = g ? { correct: g.correctAt != null, points: g.points || 0, wrongNow: g.wrongAt.includes(who.clueIdx), lastWrong: g.lastWrong || '', first: pid === who.firstPid } : null;
        }
        if (isHost) {
            out.answer = p ? p.display : '';
            out.ref = p ? p.ref || '' : '';
            out.leaderboard = board;
            out.players = board.map(x => ({ ...x, online: Date.now() - (who.players[x.pid].lastSeen || 0) < 10000 }));
            out.wrong = Object.entries(who.guesses).filter(([, x]) => x.correctAt == null && x.lastWrong)
                .map(([id, x]) => ({ pid: id, name: (who.players[id] || {}).name || '?', text: x.lastWrong, clue: x.lastWrongClue }));
        }
        return out;
    }

    function whoGuessRecord(pid) {
        return who.guesses[pid] || (who.guesses[pid] = { correctAt: null, wrongAt: [], points: 0, lastWrong: '', lastWrongClue: 0, at: 0 });
    }
    function whoAward(pid, clueIdx) {
        const g = whoGuessRecord(pid);
        if (g.correctAt != null) return;
        g.correctAt = clueIdx;
        g.at = Date.now();
        g.points = Math.max(100, whoValue(clueIdx));
        if (!who.firstPid) { who.firstPid = pid; g.points += WHO_FIRST_BONUS; }
        if (who.players[pid]) who.players[pid].score += g.points;
    }

    function whoPlayer(b) {
        const pid = String(b.pid || '').slice(0, 40);
        if (b.action === 'join') {
            const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
            if (!pid || !name) return { error: 'Type your name first.' };
            const taken = Object.entries(who.players).some(([id, p]) => id !== pid && p.name.toLowerCase() === name.toLowerCase());
            if (taken) return { error: 'Someone already has that name. Add a letter or nickname.' };
            const prev = who.players[pid];
            if (!prev && Object.keys(who.players).length >= MAX_PLAYERS) return { error: 'This game is full.' };
            who.players[pid] = { name, score: prev ? prev.score : 0, lastSeen: Date.now() };
            saveWho();
            return { ok: true };
        }
        if (!who.players[pid]) return { error: 'Join the game first.', rejoin: true };
        if (b.action === 'guess') {
            if (who.phase !== 'clue' || !who.person) return { error: 'Wait for the next clue.' };
            const g = whoGuessRecord(pid);
            if (g.correctAt != null) return { error: 'You already got it!' };
            if (g.wrongAt.includes(who.clueIdx)) return { error: 'One guess per clue. Wait for the next clue.' };
            const text = String(b.text || '').trim().slice(0, 60);
            if (!text) return { error: 'Type a guess first.' };
            const lookAlike = who.person.not && isMatch(text, who.person.not) && !(norm(text) === norm(who.person.answer.split('/')[0]));
            if (!lookAlike && isMatch(text, who.person.answer)) { whoAward(pid, who.clueIdx); saveWho(); return { ok: true, correct: true, points: g.points }; }
            g.wrongAt.push(who.clueIdx); g.lastWrong = text; g.lastWrongClue = who.clueIdx;
            saveWho();
            return { ok: true, correct: false };
        }
        return { error: 'Unknown action.' };
    }

    function whoHost(b) {
        switch (b.action) {
            case 'open':      // new game: clear players and scores
                who = { id: crypto.randomBytes(4).toString('hex'), phase: 'lobby', players: b.keepPlayers ? who.players : {}, person: null, clueIdx: 0, guesses: {}, round: 0, total: Number(b.total) || 0, firstPid: null };
                if (b.keepPlayers) Object.values(who.players).forEach(p => { p.score = 0; });
                break;
            case 'person': {
                const q = b.person || {};
                const clues = (Array.isArray(q.clues) ? q.clues : []).map(c => String(c).slice(0, 300)).filter(Boolean).slice(0, 8);
                if (!clues.length || !q.answer) return { error: 'That person has no clues.' };
                who.person = { answer: String(q.answer).slice(0, 120), not: String(q.not || '').slice(0, 200), display: String(q.display || q.answer).slice(0, 80), ref: String(q.ref || '').slice(0, 120), category: String(q.category || '').slice(0, 40), clues };
                who.phase = 'clue'; who.clueIdx = 0; who.guesses = {}; who.firstPid = null;
                who.round = Number(b.round) || who.round + 1; who.total = Number(b.total) || who.total;
                break;
            }
            case 'clue':
                if (who.phase === 'clue' && who.person && who.clueIdx < who.person.clues.length - 1) who.clueIdx++;
                break;
            case 'reveal': if (who.person) who.phase = 'reveal'; break;
            case 'end': who.phase = 'over'; break;
            case 'accept':     // host decides a "wrong" guess was close enough
                if (who.person && who.players[b.pid]) { const g = whoGuessRecord(b.pid); whoAward(b.pid, g.lastWrongClue || 0); }
                break;
            case 'kick': delete who.players[b.pid]; delete who.guesses[b.pid]; break;
            case 'adjust': if (who.players[b.pid]) who.players[b.pid].score += Math.round(Number(b.points) || 0); break;
            case 'close': who.phase = 'idle'; break;
            default: return { error: 'Unknown action.' };
        }
        saveWho();
        return whoView(true);
    }

    /* ---------------- Newer games (server-modules/) ---------------- */
    const moduleCtx = { fs, crypto, ROOT, send, readBody, isMatch, norm, hostKey: () => room.hostKey, file: room.file, write: room.write };
    const modules = GAME_MODULES.map(make => make(moduleCtx));

    /* ---------------- This room's web addresses ---------------- */
    // Returns true when the request was for this room's games.
    async function handle(req, res, url) {
        const p = url.pathname, q = url.searchParams;
        const isHostKey = k => !!k && k === room.hostKey;
        if (p === '/api/state' && req.method === 'GET') {
            const isHost = isHostKey(q.get('key'));
            const pid = q.get('pid');
            const since = Number(q.get('v')) || 0;
            if (pid && game.players[pid]) game.players[pid].lastSeen = Date.now();
            const respond = () => {
                if (pid) {
                    pending[pid] = Math.max(0, (pending[pid] || 1) - 1);
                    if (game.players[pid]) game.players[pid].lastSeen = Date.now();
                }
                if (!res.writableEnded) send(res, 200, view(isHost, pid));
            };
            if (pid) pending[pid] = (pending[pid] || 0) + 1;
            if (game.version > since) { respond(); return true; }
            const w = { respond, timeout: setTimeout(() => { const i = waiting.indexOf(w); if (i >= 0) waiting.splice(i, 1); respond(); }, 25000) };
            waiting.push(w);
            req.on('close', () => {
                const i = waiting.indexOf(w);
                if (i >= 0) { waiting.splice(i, 1); clearTimeout(w.timeout); if (pid) pending[pid] = Math.max(0, (pending[pid] || 1) - 1); }
            });
            return true;
        }
        if (p === '/api/join' && req.method === 'POST') {
            const b = await readBody(req);
            const name = String(b.name || '').trim().slice(0, 24);
            const team = b.team === 'blue' ? 'blue' : 'red';
            if (!name) { send(res, 400, { error: 'Type your name first.' }); return true; }
            if (!game.players[b.pid] && Object.keys(game.players).length >= MAX_PLAYERS) { send(res, 400, { error: 'This game is full.' }); return true; }
            const pid = b.pid && game.players[b.pid] ? b.pid : 'p' + crypto.randomBytes(5).toString('hex');
            const prev = game.players[pid];
            game.players[pid] = { name, team, turns: prev ? prev.turns : 0, lastSeen: Date.now() };
            bump();
            send(res, 200, { pid });
            return true;
        }
        if (p === '/api/player' && req.method === 'POST') { send(res, 200, playerAction(await readBody(req))); return true; }
        if (p === '/api/host' && req.method === 'POST') {
            const b = await readBody(req);
            send(res, isHostKey(b.key) ? 200 : 403, isHostKey(b.key) ? hostAction(b) : { error: 'Host link needed.' });
            return true;
        }
        if (p === '/api/survey' && req.method === 'GET') { send(res, 200, surveyPublic(q.get('pid'))); return true; }
        if (p === '/api/survey/answer' && req.method === 'POST') { send(res, 200, surveyAnswer(await readBody(req))); return true; }
        if (p === '/api/survey/results' && req.method === 'GET') {
            send(res, isHostKey(q.get('key')) ? 200 : 403, isHostKey(q.get('key')) ? surveyResults() : { error: 'Host link needed.' });
            return true;
        }
        if (p === '/api/survey/host' && req.method === 'POST') {
            const b = await readBody(req);
            send(res, isHostKey(b.key) ? 200 : 403, isHostKey(b.key) ? surveyHost(b) : { error: 'Host link needed.' });
            return true;
        }
        if (p === '/api/who' && req.method === 'GET') {
            const pid = q.get('pid');
            if (pid && who.players[pid]) who.players[pid].lastSeen = Date.now();
            send(res, 200, whoView(isHostKey(q.get('key')), pid));
            return true;
        }
        if (p === '/api/who/player' && req.method === 'POST') { send(res, 200, whoPlayer(await readBody(req))); return true; }
        if (p === '/api/who/host' && req.method === 'POST') {
            const b = await readBody(req);
            send(res, isHostKey(b.key) ? 200 : 403, isHostKey(b.key) ? whoHost(b) : { error: 'Host link needed.' });
            return true;
        }
        for (const m of modules) if (await m(req, res, url)) return true;
        return false;
    }

    // Closing the room: stop its timers and answer anyone still waiting.
    function dispose() {
        clearTimer(); clearInterval(onlineCheck); clearTimeout(saveTimer); clearTimeout(whoSaveTimer);
        modules.forEach(m => m.dispose && m.dispose());
        while (waiting.length) { const w = waiting.pop(); clearTimeout(w.timeout); w.respond(); }
    }

    return { handle, dispose };
}

/* ---------------- HTTP ---------------- */
function lanUrls() {
    const urls = [];
    for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
        for (const a of addrs || []) {
            if (a.family === 'IPv4' && !a.internal) urls.push({ name, url: `http://${a.address}:${PORT}` });
        }
    }
    // Put the real Wi-Fi/Ethernet first: virtual adapters (WSL, Hyper-V, VirtualBox, VMware) can't be reached by phones.
    const rank = n => (/^(en0|wi-?fi|wlan|wireless)/i.test(n) ? 0 : /^(ethernet|en\d|eth)/i.test(n) ? 1
        : /(vethernet|virtual|vmware|vbox|hyper-v|wsl|docker|loopback|bluetooth)/i.test(n) ? 3 : 2);
    urls.sort((a, b) => rank(a.name) - rank(b.name));
    return urls.map(u => u.url);
}

// The host key is handed out automatically only to a browser on this computer itself.
// Requests through a tunnel or proxy carry forwarding headers, so they never get it.
function isLocalRequest(req) {
    const ip = req.socket.remoteAddress || '';
    const local = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
    const forwarded = req.headers['x-forwarded-for'] || req.headers['cf-connecting-ip'] || req.headers['forwarded'];
    return local && !forwarded;
}

function send(res, status, obj) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
}

function readBody(req) {
    return new Promise(resolve => {
        let data = '';
        req.on('data', ch => { data += ch; if (data.length > 1e6) req.destroy(); });
        req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); } });
    });
}

const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml',
    '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
    '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
    '.webmanifest': 'application/manifest+json',
};

/* ---------------- Media folders (pictures and songs) ---------------- */
// Files dropped on the host screen are saved into images/ and music/ in the game folder.
const MEDIA = {
    images: ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'],
    music: ['.mp3', '.m4a', '.wav', '.ogg'],
};
const MAX_UPLOAD = 60 * 1024 * 1024;   // 60 MB

function listMedia() {
    const out = {};
    for (const folder of Object.keys(MEDIA)) {
        try {
            out[folder] = fs.readdirSync(path.join(ROOT, folder))
                .filter(f => MEDIA[folder].includes(path.extname(f).toLowerCase()))
                .sort();
        } catch (e) { out[folder] = []; }
    }
    return out;
}

function saveUpload(req, res, params) {
    const folder = params.get('folder');
    if (!MEDIA[folder]) return send(res, 400, { error: 'Unknown folder.' });
    const ext = path.extname(String(params.get('name') || '')).toLowerCase();
    if (!MEDIA[folder].includes(ext)) {
        return send(res, 400, { error: `That kind of file can't go in ${folder}/. Use ${MEDIA[folder].join(', ')}.` });
    }
    // Simple, safe file name: lowercase letters, numbers and dashes.
    const base = path.basename(String(params.get('name')), path.extname(String(params.get('name'))))
        .toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'file';
    const dir = path.join(ROOT, folder);
    fs.mkdirSync(dir, { recursive: true });

    const chunks = [];
    let size = 0, tooBig = false;
    req.on('data', ch => {
        size += ch.length;
        if (size > MAX_UPLOAD) { tooBig = true; req.destroy(); return; }
        chunks.push(ch);
    });
    req.on('close', () => { if (tooBig && !res.headersSent) send(res, 413, { error: 'That file is bigger than 60 MB.' }); });
    req.on('end', () => {
        if (tooBig || !size) return send(res, 400, { error: 'The file was empty.' });
        // Replacing a card's picture or song: remove the old copy with another extension,
        // so the game doesn't keep finding the old one first.
        if (params.get('replace') === '1') {
            for (const f of fs.readdirSync(dir)) {
                if (path.basename(f, path.extname(f)).toLowerCase() === base && path.extname(f).toLowerCase() !== ext) {
                    try { fs.unlinkSync(path.join(dir, f)); } catch (e) {}
                }
            }
        }
        const name = base + ext;
        fs.writeFile(path.join(dir, name), Buffer.concat(chunks), err => {
            if (err) return send(res, 500, { error: 'Could not save the file.' });
            console.log(`  Saved ${folder}/${name}`);
            send(res, 200, { path: `${folder}/${name}` });
        });
    });
}

function serveFile(req, res, urlPath) {
    let rel;
    try { rel = decodeURIComponent(urlPath); } catch (e) { res.writeHead(400); return res.end('Bad address'); }
    if (rel === '/') rel = '/index.html';
    if (/^\/[a-z-]+$/i.test(rel)) rel += '.html';   // short addresses: "/join" opens join.html
    const file = path.normalize(path.join(ROOT, rel));
    // Check the final path, not the address: on Windows "\" also separates folders,
    // so "images%5C..%5C.game-state.json" would otherwise slip past a check on "/" segments.
    const parts = path.relative(ROOT, file).split(/[\\/]/);
    if (!file.startsWith(ROOT + path.sep) || parts.some(seg => seg.startsWith('.')) || file.endsWith('server.js')
        || parts[0] === 'server-modules') {
        res.writeHead(404); return res.end('Not found');
    }
    fs.stat(file, (err, st) => {
        if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
        const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
        const range = req.headers.range;
        if (range && type.startsWith('audio/')) {
            const [s, e] = range.replace(/bytes=/, '').split('-');
            let start = Number(s) || 0, end = e ? Math.min(Number(e), st.size - 1) : st.size - 1;
            if (s === '' && e) { start = Math.max(0, st.size - Number(e)); end = st.size - 1; }   // "bytes=-500": the last 500 bytes
            if (!(start <= end)) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
            res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
            return fs.createReadStream(file, { start, end }).pipe(res);
        }
        // Browsers keep a copy and just ask "changed?" next time, so big files (styles, fonts) load once.
        const modified = st.mtime.toUTCString();
        const since = Date.parse(req.headers['if-modified-since'] || '');
        if (since && Math.floor(st.mtimeMs / 1000) * 1000 <= since) { res.writeHead(304, { 'Last-Modified': modified, 'Cache-Control': 'no-cache' }); return res.end(); }
        res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': 'no-cache', 'Last-Modified': modified });
        if (req.method === 'HEAD') return res.end();
        fs.createReadStream(file).pipe(res);
    });
}

// Newer games keep their server code in server-modules/ (that folder is never sent to browsers).
const GAME_MODULES = ['standoff', 'sketch'].map(name => {
    try { return require(path.join(ROOT, 'server-modules', name + '.js')); }
    catch (e) { console.log(`  Could not load server-modules/${name}.js:`, e.message); return null; }
}).filter(Boolean);

/* ---------------- Rooms ---------------- */
// On the church computer everyone uses this computer's own room: no code needed, saved in the game folder.
// On the public website (PUBLIC_MODE=1) each host screen gets its own room code like "K7QD" and phones type it in.
const ROOMS_DIR = path.join(ROOT, '.rooms');
const ROOM_LETTERS = 'BCDFGHJKLMNPQRSTVWXZ23456789';   // no vowels (no accidental words), no 0/O or 1/I mix-ups
const rooms = new Map();          // code -> room ('' is this computer's own room)
const roomsMade = new Map();      // ip -> times a room was made (to stop someone making thousands)

function makeRoom(code, hostKey, dir) {
    const room = {
        code, hostKey, isDefault: !code, lastUsed: Date.now(),
        file: name => path.join(dir, name),
        write: (file, obj) => fs.writeFile(file, JSON.stringify(obj), () => {}),
    };
    Object.assign(room, createRoom(room));
    rooms.set(code, room);
    return room;
}

function closeRoom(room) {
    room.dispose();
    rooms.delete(room.code);
    if (!room.isDefault) fs.rm(path.join(ROOMS_DIR, room.code), { recursive: true, force: true }, () => {});
}

function newRoom() {
    const code = (() => {
        for (;;) {
            let c = '';
            for (let i = 0; i < 4; i++) c += ROOM_LETTERS[crypto.randomInt(ROOM_LETTERS.length)];
            if (!rooms.has(c)) return c;
        }
    })();
    const dir = path.join(ROOMS_DIR, code);
    fs.mkdirSync(dir, { recursive: true });
    const hostKey = crypto.randomBytes(8).toString('hex');
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ hostKey, created: Date.now() }));
    return makeRoom(code, hostKey, dir);
}

// Rooms saved before a restart come back (unless they sat unused too long).
try {
    for (const code of fs.readdirSync(ROOMS_DIR)) {
        const dir = path.join(ROOMS_DIR, code);
        try {
            if (!/^[A-Z0-9]{4}$/.test(code)) continue;
            const metaFile = path.join(dir, 'meta.json');
            const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
            const lastUsed = fs.statSync(metaFile).mtimeMs;
            if (Date.now() - lastUsed > ROOM_IDLE_HOURS * 3600e3 || !meta.hostKey) { fs.rmSync(dir, { recursive: true, force: true }); continue; }
            makeRoom(code, meta.hostKey, dir).lastUsed = lastUsed;
        } catch (e) { /* a broken room folder is skipped */ }
    }
} catch (e) { /* no rooms yet */ }

// This computer's own room keeps the original save files in the game folder, so nothing changes for home use.
if (!PUBLIC_MODE) makeRoom('', HOST_KEY, ROOT);

// Every few minutes: close rooms nobody has used for a while, and mark the busy ones as still in use.
setInterval(() => {
    const now = Date.now();
    for (const room of [...rooms.values()]) {
        if (room.isDefault) continue;
        if (now - room.lastUsed > ROOM_IDLE_HOURS * 3600e3) { closeRoom(room); continue; }
        if (now - room.lastUsed < 10 * 60e3) {
            const t = new Date(room.lastUsed);
            fs.utimes(path.join(ROOMS_DIR, room.code, 'meta.json'), t, t, () => {});
        }
    }
    for (const [ip, times] of roomsMade) {
        const recent = times.filter(t => now - t < 3600e3);
        if (recent.length) roomsMade.set(ip, recent); else roomsMade.delete(ip);
    }
}, 5 * 60e3).unref();

function clientIp(req) {
    // The website host passes the visitor's address along; on the church computer it is the phone's own address.
    if (PUBLIC_MODE) {
        return String(req.headers['cf-connecting-ip'] || req.headers['true-client-ip'] || '')
            || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '';
    }
    return req.socket.remoteAddress || '';
}

// The phone page that goes with each game's host actions.
const PHONE_PAGES = {
    '/api/host': 'play.html', '/api/survey/host': 'survey.html', '/api/who/host': 'who-play.html',
    '/api/standoff/host': 'stand-off-play.html', '/api/sketch/host': 'sketch-play.html',
};
const roomCode = q =>String(q.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

const server = http.createServer(async (req, res) => {
    // A malformed address (e.g. "//") must not stop the server for everyone.
    let url;
    try { url = new URL(req.url, 'http://x'); } catch (e) { res.writeHead(400); return res.end('Bad address'); }
    const p = url.pathname, q = url.searchParams;
    try {
        if (p === '/api/health') return send(res, 200, { ok: true, rooms: rooms.size });
        if (p === '/api/room/new' && req.method === 'POST') {
            const ip = clientIp(req);
            const times = (roomsMade.get(ip) || []).filter(t => Date.now() - t < 3600e3);
            if (times.length >= ROOMS_PER_HOUR) return send(res, 429, { error: 'Too many new rooms from this network. Try again in a little while.' });
            if (rooms.size >= MAX_ROOMS) {
                // Full: make space by closing the room that has been quiet the longest, if it's been quiet an hour.
                const oldest = [...rooms.values()].filter(r => !r.isDefault).sort((a, b) => a.lastUsed - b.lastUsed)[0];
                if (!oldest || Date.now() - oldest.lastUsed < 3600e3) return send(res, 503, { error: 'The game website is full right now. Try again later.' });
                closeRoom(oldest);
            }
            times.push(Date.now());
            roomsMade.set(ip, times);
            const room = newRoom();
            console.log(`  New room ${room.code} (${rooms.size} open)`);
            return send(res, 200, { code: room.code, hostKey: room.hostKey });
        }
        if (p === '/api/room' && req.method === 'GET') {
            const code = roomCode(q);
            const room = rooms.get(code);
            return send(res, 200, {
                publicMode: PUBLIC_MODE, code, exists: !!room, phonePage: room ? room.phonePage || '' : '',
                hasDefault: rooms.has(''),
                isHost: !!room && !!q.get('hk') && q.get('hk') === room.hostKey,
            });
        }
        if (p === '/api/media' && req.method === 'GET') return send(res, 200, listMedia());
        if (p === '/api/upload' && req.method === 'POST') {
            // Pictures and songs are saved into the game folder, so only this computer's own host may add them.
            const home = rooms.get('');
            if (PUBLIC_MODE || !home) return send(res, 403, { error: 'Adding files is turned off on the public website.' });
            if (q.get('key') !== home.hostKey) return send(res, 403, { error: 'Only the host screen can add files.' });
            return saveUpload(req, res, q);
        }
        if (p.startsWith('/api/')) {
            const code = roomCode(q);
            const room = rooms.get(code);
            if (!room) {
                return send(res, 410, { noRoom: true, error: code ? `Room ${code} wasn't found. It may have ended.` : 'Type the room code first.' });
            }
            room.lastUsed = Date.now();
            if (p === '/api/info') {
                const hk = q.get('hk');
                const giveKey = (room.isDefault && isLocalRequest(req)) || (!!hk && hk === room.hostKey);
                return send(res, 200, {
                    room: room.code, publicMode: PUBLIC_MODE,
                    lanUrls: PUBLIC_MODE ? [] : lanUrls(), publicUrl: PUBLIC_URL,
                    hostKey: giveKey ? room.hostKey : undefined,
                    validKey: q.get('key') === room.hostKey,
                });
            }
            if (await room.handle(req, res, url)) {
                // Remember which game this room's host is running, so a phone that only typed the code opens the right page.
                if (req.method === 'POST' && res.statusCode === 200 && PHONE_PAGES[p]) room.phonePage = PHONE_PAGES[p];
                return;
            }
            return send(res, 404, { error: 'Unknown address.' });
        }
        if (req.method === 'GET' || req.method === 'HEAD') return serveFile(req, res, url.pathname);
        res.writeHead(405); res.end();
    } catch (e) {
        console.error(e);
        if (!res.headersSent) send(res, 500, { error: 'Server error' });
    }
});

// During an activity, one bad request should never close the game for everyone: log it and keep going.
process.on('uncaughtException', err => console.error('  Unexpected error (the game keeps running):', err));
process.on('unhandledRejection', err => console.error('  Unexpected error (the game keeps running):', err));

server.on('error', err => {
    if (err.code === 'EADDRINUSE') {
        console.log(`\n  The game is already running (something is using port ${PORT}).`);
        console.log(`  Close the other black game window first, or just use http://localhost:${PORT}/ in your browser.\n`);
    } else {
        console.log('\n  The game server could not start:', err.message, '\n');
    }
    process.exit(1);
});

server.listen(PORT, () => {
    if (PUBLIC_MODE) {
        console.log(`\n  Youth Game Hub website is running on port ${PORT} (public mode: every group gets a room code).`);
        console.log(`  ${rooms.size} saved room(s) reopened.\n`);
        return;
    }
    const lan = lanUrls()[0];
    console.log('\n  Youth Game Hub server is running.\n');
    console.log(`  Game hub (this computer): http://localhost:${PORT}/`);
    console.log(`  Host screen (this computer): http://localhost:${PORT}/Trivia.html`);
    if (lan) console.log(`  Phones on the same Wi-Fi: ${lan}/play.html   (Ward Says survey: ${lan}/survey.html)`);
    if (PUBLIC_URL) console.log(`  Public link:              ${PUBLIC_URL}/play.html`);
    console.log(`  Host from another device: <link>/Trivia.html?host=${rooms.get('').hostKey}`);
    console.log('\n  Keep this window open during the game. Press Ctrl+C to stop.\n');
});

module.exports = { isMatch };
