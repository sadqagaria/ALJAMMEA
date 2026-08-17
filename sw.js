'use strict';
const CACHE_NAME = 'aljame-shell-v1.9.9-basmala-default';
const APP_SHELL = [
  './', './index.html', './manifest.webmanifest', './assets/css/style.css',
  './assets/js/app.js', './assets/js/data/quran-data.js', './assets/js/data/mushaf-pages.js',
  './assets/images/logo.png', './assets/icons/icon-192.png', './assets/icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('message', event => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const isNavigation = event.request.mode === 'navigate';
  const isAppCode = /\.(?:html|css|js|webmanifest)$/.test(url.pathname);
  if (isNavigation || isAppCode) {
    event.respondWith(fetch(event.request).then(response => {
      if (response && response.ok) caches.open(CACHE_NAME).then(c => c.put(event.request, response.clone()));
      return response;
    }).catch(() => caches.match(event.request).then(r => r || caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response && response.ok) caches.open(CACHE_NAME).then(c => c.put(event.request, response.clone()));
    return response;
  })));
});
