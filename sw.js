// NE Stock GitHub app - service worker. VERSION dar build ma badlay chhe (aapoaap).
const VERSION = 'ne-stock-202612291448';
const SHELL = ['./', './index.html', './config.js?v=202612291448', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('ne-stock-') === 0 && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Screen files: cache thi turant khule (fast), pachhal navi copy aave (browser cache vagar, etle update turant pakdai).
// Server (Apps Script) na call kyarey cache thata nathi.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.indexOf('/ne-stock/') !== 0 && url.pathname !== '/ne-stock') return;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: !url.search.startsWith('?v=') });
    const net = fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
