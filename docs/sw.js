var C = 'deeni-web-v17';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf('deeni-web-') === 0 && k !== C; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.pathname === '/stats/ping') {
    e.respondWith(new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } }));
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    caches.open(C).then(function (c) {
      return c.match(e.request).then(function (hit) {
        var net = fetch(e.request).then(function (r) {
          if (r && r.ok) { try { c.put(e.request, r.clone()); } catch (x) {} }
          return r;
        }).catch(function () { return hit; });
        return hit || net;
      });
    })
  );
});
