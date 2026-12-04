// Offline helper for the installable web app.
// Pages always come fresh from the server when it can be reached (so updates show up right away);
// the saved copy is only used when there's no connection, so Codenames and Doctrine & Deeds still open offline.
// Live game traffic (/api/) and songs are never saved here.

const CACHE = 'game-hub-v1';
const START = ['index.html', 'join.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(START)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
    const req = e.request;
    const url = new URL(req.url);
    if (req.method !== 'GET' || url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/api/') || req.headers.has('range') || /\.(mp3|m4a|wav|ogg)$/i.test(url.pathname)) return;
    e.respondWith(
        fetch(req).then(res => {
            if (res.ok && res.status === 200) {
                const copy = res.clone();
                caches.open(CACHE).then(c => c.put(url.pathname, copy)).catch(() => {});
            }
            return res;
        }).catch(async () => (await caches.match(url.pathname))
            || (req.mode === 'navigate' && await caches.match('index.html')) || Response.error())
    );
});
