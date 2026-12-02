// 앱 화면만 저장해 두고(빠른 시작), 회의 내용은 항상 새로 받아온다.
const CACHE = 'council-live-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return; // 중계 서버 요청은 건드리지 않음
  // 새 버전을 먼저 시도하고, 안 되면 저장해 둔 화면
  e.respondWith(fetch(e.request).then((r) => {
    const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request.mode === 'navigate' ? 'index.html' : e.request, copy));
    return r;
  }).catch(() => caches.match(e.request.mode === 'navigate' ? 'index.html' : e.request)));
});
