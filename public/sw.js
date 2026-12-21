// Offline-Betrieb: speichert die App-Dateien beim ersten Besuch.
// __VERSION__ ersetzt der Deploy-Workflow, damit jede Veröffentlichung neu geladen wird.
const PREFIX = 'kochkiste-app-';
const CACHE = `${PREFIX}__VERSION__`;

const FILES = [
  './', 'index.css', 'theme-modern.css', 'web.css', 'app.js', 'logo.svg', 'manifest.webmanifest',
  'js/api.js', 'js/db.js', 'js/gemini.js', 'js/ingredient-match.js', 'js/web.js',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'vendor/fonts/fonts.css',
  'vendor/fonts/inter-latin-wght-normal.woff2', 'vendor/fonts/outfit-latin-wght-normal.woff2', 'vendor/fonts/playfair-display-latin-wght-normal.woff2',
  'vendor/fontawesome/css/fontawesome.min.css', 'vendor/fontawesome/css/solid.min.css', 'vendor/fontawesome/css/regular.min.css',
  'vendor/fontawesome/webfonts/fa-solid-900.woff2', 'vendor/fontawesome/webfonts/fa-regular-400.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // Nur eigene Caches löschen: andere Apps auf derselben Adresse haben ihre eigenen
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true })) || fetch(request)));
});
