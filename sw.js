/* Pristine Automation Support - minimal service worker (network-first, so updates always land) */
const V = 'pps-v1';
const SCOPE = new URL('./', self.registration.scope).pathname;
const MINE = [SCOPE, SCOPE + 'index.html', SCOPE + 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'manifest.webmanifest'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // Only the portal shell is handled; API calls and every other tool pass straight through.
  if (r.method !== 'GET' || u.origin !== location.origin || MINE.indexOf(u.pathname) < 0) return;
  e.respondWith(
    fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./')))
  );
});
