/* Colombo Bakery v2.1 – offline support.
   The app shell is cached on install; photos are cached the first time they are shown.
   Change VERSION whenever app files change so phones pick up the new version. */
var VERSION = "cb-v2.1-1";
var SHELL = [
  "./", "index.html", "manifest.webmanifest",
  "assets/css/app.css", "assets/js/data.js", "assets/js/app.js",
  "assets/img/Colombo-Bakery-Logo_small2.png", "assets/img/icons/icon-192.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;  // ordering widget, maps etc. go to the network
  if (req.mode === "navigate" || /\.(html|js|css|webmanifest)$/.test(new URL(req.url).pathname)) {
    // app files: network first, so updates show up; fall back to the cache when offline
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match("index.html"); }); }));
  } else {
    // photos: cache first
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (res) {
        var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      });
    }));
  }
});
