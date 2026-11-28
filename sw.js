// Pebblepath : fonctionnement hors ligne.
// Réseau d'abord (les mises à jour arrivent tout de suite), copie locale si pas de réseau.
// Le numéro de version est inscrit par scripts/package.mjs.
const CACHE = 'pebblepath-1.2.0'
// Fichiers de l'app gardés dès l'installation (la lecture des photos est gardée à la première utilisation).
const PRECACHE = ["./","./apple-touch-icon.png","./favicon.svg","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./manifest.webmanifest","./assets/index-CG4TjFC7.css","./assets/index-DRxA-J5x.js","./assets/ocr--6jyb3rH.js","./assets/pdf-BkF4uCah.js","./assets/pdf.worker.min-CIqJB0yW.mjs"]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))))
  self.clients.claim()
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(e.request, copy))
        }
        return res
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))),
  )
})
