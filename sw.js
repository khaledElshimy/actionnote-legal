// NotoMix web service worker: the app opens without a connection. Pages are
// network first (a new release is picked up at once) and fall back to the cached
// shell; built assets (hashed names) are cache first. Nothing personal is
// cached here: notes live in IndexedDB, and calls to the server are never cached.
// v4 (27 Dec 2026): v3 could keep a 404 for a file a publish removed, and the
// screen stayed blank; only answers that loaded are kept now.
const CACHE = 'nm-shell-v4';
const SHARE = 'nm-share';
// notomix.app is also the website (privacy, terms, guides, the owner page...):
// only the app's own addresses are the app, everything else goes to the network untouched.
const APP = /^\/(?:$|ar\/?$|(?:add|ask|lectures|meetings|more|notes|people|plans|settings|signin|today|welcome)(?:\/|$))/;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/index.html', '/favicon.svg'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== SHARE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Shared from another app to the installed web app (manifest share_target),
  // for example a WhatsApp voice note on Android. The file waits in this
  // browser's own cache (nothing is sent anywhere here) and Today picks it up
  // and organizes it like an imported file; Today deletes it at once.
  if (req.method === 'POST' && url.origin === location.origin && url.pathname === '/share-target') {
    e.respondWith(keepShared(req));
    return;
  }
  if (req.method !== 'GET' || url.origin !== location.origin) return; // server calls go straight out
  if (req.mode === 'navigate') {
    if (!APP.test(url.pathname)) return;
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('/index.html', copy)); } return res; })
      .catch(() => caches.match('/index.html')));
    return;
  }
  if (url.pathname.startsWith('/app/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));
  }
});

async function keepShared(req) {
  try {
    const form = await req.formData();
    const files = form.getAll('file').filter((f) => f && typeof f === 'object' && f.size > 0).slice(0, 5);
    const text = ['title', 'text', 'url'].map((k) => form.get(k)).filter((v) => typeof v === 'string' && v.trim()).join('\n').trim();
    const box = await caches.open(SHARE);
    await Promise.all((await box.keys()).map((k) => box.delete(k)));
    await Promise.all(files.map((f, i) => box.put('/__shared/' + i, new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream' } }))));
    const meta = { at: Date.now(), text, files: files.map((f) => ({ name: f.name || 'shared', type: f.type || '' })) };
    await box.put('/__shared/meta', new Response(JSON.stringify(meta), { headers: { 'content-type': 'application/json' } }));
  } catch { /* nothing kept: Today opens as usual */ }
  return Response.redirect('/today?shared=1', 303);
}
