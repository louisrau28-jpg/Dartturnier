// Offline-Speicher: Seite immer frisch aus dem Netz laden, bei WLAN-Ausfall die zuletzt geladene Version nehmen
const C = 'cvjm-dart-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Datenbank und Schriften nicht anfassen
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html') || caches.match('./'))));
});
