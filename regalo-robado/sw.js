/* Service worker: permite abrir el juego sin internet. */
const PREFIX = 'regalo-robado-';
const VERSION = PREFIX + 'v1';
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'fonts/lilita-one.woff2', 'fonts/nunito.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const fill = () => caches.open(VERSION).then((c) => c.addAll(SHELL));

self.addEventListener('install', (e) => e.waitUntil(fill().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => {
  // Solo borra versiones viejas de este juego: otras apps comparten la misma dirección.
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Mis Gastos borra las copias ajenas al actualizarse: si falta la nuestra, se rehace al abrir con internet.
  if (req.mode === 'navigate') e.waitUntil(caches.has(VERSION).then((ok) => ok || fill()).catch(() => caches.delete(VERSION)));
  // Primero la red (para recibir actualizaciones); sin internet, la copia guardada.
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.has(VERSION).then((ok) => ok && caches.open(VERSION).then((c) => c.put(req, copy)))); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
