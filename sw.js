// Wasurekha LoanBox service worker — app shell only, never data/API.
const CACHE = 'loanbox-shell-v2';
const SHELL = ['loanbox.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(SHELL.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Never touch API / Worker / Apps Script / cross-origin / non-GET: data always live.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const file = url.pathname.split('/').pop();
  if (!SHELL.includes(file)) return;
  if (file === 'loanbox.html') {
    // Network-first so updates arrive immediately; cached shell only when offline.
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put('loanbox.html', copy));
      return res;
    }).catch(() => caches.match('loanbox.html')));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
  }
});
