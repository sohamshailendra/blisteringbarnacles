/* Offline support: the site keeps working after one visit, even without internet.
   The page: the latest copy from the network, but if a saved copy exists and the network takes longer than
   3 seconds (slow village data), the saved copy is shown at once and the download carries on in the background
   to update it for next time. Every address of the page ('/', '/index.html', '/?…') is saved once, as 'index.html'.
   data/ (exam notifications): the same, saved under its own address.
   Fonts, icons and pictures: once saved, they come from the saved copy only and are not downloaded again.
   Raise VERSION whenever a picture or icon is replaced under the same file name, so phones fetch the new one.
   The Google Fonts style sheet is shown from the saved copy and refreshed in the background.
   The /api/ backend is never cached. */
'use strict';
var VERSION = 'mbmn-v10';
var PAGE = 'index.html';
var WAIT = 3000;                                   // ms to wait for the network before showing the saved page
var CORE = [PAGE, 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'img/hero-students.webp', 'img/ill-careertree-400.webp', 'img/ill-careers-400.webp', 'img/ill-school-400.webp', 'img/ill-scholarship-400.webp', 'img/ill-classday-800.webp',
  'img/ill-class10-300.webp', 'img/ill-class12-300.webp', 'img/ill-assess-400.webp'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(key, res) { return caches.open(VERSION).then(function (c) { return c.put(key, res); }); }

/* network first, but never wait more than WAIT ms when a saved copy exists; the download keeps updating the cache */
function fresh(e, key, accept) {
  var saved = null;
  var net = fetch(e.request).then(function (res) {
    if (res && res.ok && accept(res)) saved = put(key, res.clone());
    return res;
  });
  e.waitUntil(net.then(function () { return saved; }).catch(function () {}));
  return caches.match(key).then(function (hit) {
    if (!hit) return net.catch(function () { return Response.error(); });
    var timer = new Promise(function (r) { setTimeout(function () { r(hit); }, WAIT); });
    return Promise.race([net.then(function (res) { return res && res.ok ? res : hit; }), timer]).catch(function () { return hit; });
  });
}
var isPage = function (res) { return /text\/html/.test(res.headers.get('content-type') || ''); };
var any = function () { return true; };

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.pathname.indexOf('/api/') > -1) return;
  var same = url.origin === location.origin;
  // Only the site's own page ('/', '/index.html' in this folder) is saved as PAGE; any other HTML or navigation
  // goes to the network untouched, so a stray .html file can never replace the saved site.
  var scope = new URL(self.registration.scope).pathname;
  var isApp = same && (url.pathname === scope || url.pathname === scope + 'index.html');
  if (isApp) { e.respondWith(fresh(e, PAGE, isPage)); return; }
  if (req.mode === 'navigate' || (same && /\.html?$/.test(url.pathname))) return;
  if (same && url.pathname.indexOf('/data/') > -1) { e.respondWith(fresh(e, req, any)); return; }
  if (url.hostname === 'fonts.googleapis.com') {           // font style sheet: saved copy now, refreshed in the background
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res.ok) e.waitUntil(put(req, res.clone())); return res; });
      e.waitUntil(net.catch(function () {}));
      return hit || net;
    }));
    return;
  }
  if (same || url.hostname === 'fonts.gstatic.com') {      // pictures, icons, font files: saved copy only, once saved
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) { if (res.ok) e.waitUntil(put(req, res.clone())); return res; });
    }));
  }
});
