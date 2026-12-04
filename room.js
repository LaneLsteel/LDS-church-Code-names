// Rooms: lets many groups play at the same time on the game website.
// Load this before any other script on a page:
//   <script src="room.js" data-role="host"></script>   big screens that run a game (they get a room code)
//   <script src="room.js" data-role="phone"></script>  phone pages (they need a room code)
//   <script src="room.js"></script>                    everything else
//
// On the church computer (Start Game Hub.bat) nothing changes: everyone shares the computer's own room.
// On the website, each host screen gets a code like "K7QD", phones type it in (or scan the QR code),
// and every request this page makes to the game server carries that code.

(function () {
    // The old GitHub Pages copy can't run the game server. Codenames still works there (old links and
    // spymaster QR codes point to it); every other page moves to the full website.
    const WEBSITE = 'https://youth-game-hub.onrender.com';
    if (/\.github\.io$/i.test(location.hostname)) {
        const page = location.pathname.split('/').pop() || 'index.html';
        if (!['game.html', 'key.html', 'setup.html'].includes(page)) {
            location.replace(WEBSITE + '/' + page + location.search + location.hash);
            return;
        }
    }

    const script = document.currentScript;
    const role = (script && script.dataset.role) || 'page';
    const params = new URLSearchParams(location.search);
    const clean = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    const store = {
        get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    };
    const keys = () => store.get('hubHostKeys', {});
    const keyFor = code => (code && keys()[code]) || '';
    function saveKey(code, key) {
        const all = keys();
        all[code] = key;
        // Keep only the last few rooms' keys.
        const codes = Object.keys(all);
        if (codes.length > 8) codes.slice(0, codes.length - 8).forEach(c => delete all[c]);
        store.set('hubHostKeys', all);
    }

    // A "host from another device" link carries the host key too: ?room=K7QD&hk=...
    if (params.get('room') && params.get('hk')) saveKey(clean(params.get('room')), params.get('hk'));

    const origFetch = window.fetch.bind(window);
    let code = clean(params.get('room'));
    let publicMode = false;
    let ready;

    async function newRoom() {
        const r = await origFetch('/api/room/new', { method: 'POST' });
        const d = await r.json();
        if (!r.ok || !d.code) throw new Error(d.error || 'Could not make a room.');
        saveKey(d.code, d.hostKey);
        return d.code;
    }

    // This page's ?query without the room code and host key.
    function withoutRoom() {
        const q = new URLSearchParams(location.search);
        q.delete('room'); q.delete('hk');
        const s = q.toString();
        return s ? '?' + s : '';
    }

    function toJoin(gone) {
        const next = location.pathname.replace(/^\//, '') + withoutRoom();
        location.replace('join.html?next=' + encodeURIComponent(next) + (gone ? '&gone=' + encodeURIComponent(gone) : ''));
        return new Promise(() => {});   // the page is leaving
    }

    async function init() {
        if (location.protocol === 'file:') return;
        let st;
        try {
            const want = code || clean(store.get('hubRoom', ''));
            st = await (await origFetch(`/api/room?room=${encodeURIComponent(want)}&hk=${encodeURIComponent(keyFor(want))}`, { cache: 'no-store' })).json();
        } catch (e) { return; }   // no game server: the page shows its own "server isn't running" note
        publicMode = !!st.publicMode;
        if (!publicMode) {
            // The church computer: use its own room unless a code was given.
            if (!(code && st.exists)) code = '';
            return;
        }
        if (st.exists && (role !== 'host' || st.isHost)) { code = st.code; store.set('hubRoom', code); return; }
        if (role === 'host') {
            try { code = await newRoom(); store.set('hubRoom', code); } catch (e) { alert(e.message); }
            return;
        }
        if (role === 'phone') return toJoin(st.code);
        code = '';   // the hub page: no room yet
    }

    function withRoom(url) {
        if (!code) return url;
        const [pathAndQuery, hash] = url.split('#');
        const sep = pathAndQuery.includes('?') ? '&' : '?';
        return pathAndQuery + sep + 'room=' + encodeURIComponent(code) + (hash != null ? '#' + hash : '');
    }

    // Every request to the game server gets the room code (and, for /api/info, this browser's host key).
    let goneHandled = false;
    window.fetch = async function (input, opts) {
        if (typeof input !== 'string' || !/^\/api\//.test(input) || /^\/api\/(room|health|media)\b/.test(input)) return origFetch(input, opts);
        await ready;
        let url = withRoom(input);
        if (/^\/api\/info\b/.test(input) && keyFor(code)) url += '&hk=' + encodeURIComponent(keyFor(code));
        const res = await origFetch(url, opts);
        if (res.status === 410 && publicMode && !goneHandled) {
            goneHandled = true;
            if (role === 'phone') toJoin(code);
            else if (role === 'host') {
                alert(`Room ${code} has closed (it sat unused, or the website restarted). A new room will be made. Phones will need the new code.`);
                store.set('hubRoom', '');
                location.replace(location.pathname + withoutRoom());
            }
        }
        return res;
    };

    ready = init();

    // The room code bar on big screens (website only).
    function showBadge() {
        if (!publicMode || !code || role !== 'host' || document.getElementById('hub-room-badge')) return;
        const b = document.createElement('div');
        b.id = 'hub-room-badge';
        b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;background:rgba(15,23,42,.92);color:#fff;'
            + 'border:2px solid #f59e0b;border-radius:14px;padding:6px 12px;font:600 14px/1.3 system-ui,sans-serif;'
            + 'box-shadow:0 6px 20px rgba(0,0,0,.4);display:flex;gap:10px;align-items:center';
        b.innerHTML = `<span>Room code <b style="font-size:20px;letter-spacing:3px;color:#fbbf24;font-family:ui-monospace,monospace">${code}</b></span>`
            + `<span style="opacity:.75;font-weight:500">Phones: ${location.host}/join</span>`
            + '<button type="button" title="Start a new room" style="background:none;border:1px solid #64748b;color:#cbd5e1;border-radius:8px;padding:2px 8px;cursor:pointer;font:inherit">New</button>';
        b.querySelector('button').onclick = () => HubRoom.startNew();
        document.body.appendChild(b);
    }
    ready.then(() => {
        if (document.body) showBadge(); else document.addEventListener('DOMContentLoaded', showBadge);
        document.dispatchEvent(new CustomEvent('hubroom', { detail: { code, publicMode } }));
    });

    window.HubRoom = {
        ready,
        get code() { return code; },
        get publicMode() { return publicMode; },
        // Adds the room code to a phone link, e.g. HubRoom.link(origin + '/play.html').
        link: withRoom,
        // Start over with a new room code (the old one's players will need to join again).
        async startNew() {
            if (!confirm('Start a new room? Everyone will need to join again with the new code.')) return;
            try { code = await newRoom(); store.set('hubRoom', code); }
            catch (e) { return alert(e.message); }
            location.replace(location.pathname + withoutRoom());
        },
        // A link that lets another device (a phone or a second laptop) run this room's host screen.
        hostLink(page) { return code && keyFor(code) ? `${location.origin}/${page}?room=${code}&hk=${keyFor(code)}` : ''; },
    };

    // Installable web app: register the offline helper (needs https, or localhost).
    if (!document.querySelector('link[rel="manifest"]')) {
        const l = document.createElement('link');
        l.rel = 'manifest'; l.href = 'manifest.webmanifest';
        document.head.appendChild(l);
    }
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
        window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
})();
