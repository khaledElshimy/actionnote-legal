// NotoMix web service worker: the app opens without a connection. Pages are
// network first (a new release is picked up at once) and fall back to the cached
// shell; built assets (hashed names) are cache first. Nothing personal is
// cached here: notes live in IndexedDB, and calls to the server are never cached.
const CACHE = 'nm-shell-v2';
// notomix.app is also the website (privacy, terms, guides, the owner page...):
// only the app's own addresses are the app, everything else goes to the network untouched.
const APP = /^\/(?:$|ar\/?$|(?:add|ask|lectures|meetings|more|notes|people|plans|settings|signin|today|welcome)(?:\/|$))/;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/index.html', '/favicon.svg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // server calls go straight out
  if (req.mode === 'navigate') {
    if (!APP.test(url.pathname)) return;
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('/index.html', copy)); return res; })
      .catch(() => caches.match('/index.html')));
    return;
  }
  if (url.pathname.startsWith('/app/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })));
  }
});
