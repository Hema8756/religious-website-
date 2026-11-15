/* Noor Al-Iman offline support. Large Quran data files are cached on demand. */
'use strict';
var CACHE_PREFIX = 'noor-al-iman-';
var CACHE_VERSION = 'v1';
var APP_CACHE = CACHE_PREFIX + CACHE_VERSION;
var APP_FILES = [
  './', './index.html', './offline.html', './manifest.webmanifest', './icons/icon.svg',
  './style.css', './home.css', './common.js', './home.js',
  './quran.html', './tafsir.html', './hadith.html', './zikr.html', './tasbih.html',
  './hadith.css', './tafsir.css', './hadith.js', './tafsir.js', './quran-app.js',
  './zikr.js', './zikr-data.js', './tasbih.js', './zikr.json'
];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(APP_CACHE).then(function (cache) {
    return cache.addAll(APP_FILES);
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) {
      return key.indexOf(CACHE_PREFIX) === 0 && key !== APP_CACHE;
    }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  var url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(APP_CACHE).then(function (cache) { cache.put(request, copy); });
      }
      return response;
    }).catch(function () {
      return caches.match(request).then(function (cached) {
        return cached || caches.match('./offline.html');
      });
    }));
    return;
  }

  event.respondWith(caches.match(request).then(function (cached) {
    var network = fetch(request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(APP_CACHE).then(function (cache) { cache.put(request, copy); });
      }
      return response;
    });
    return cached || network;
  }));
});
