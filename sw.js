// Pebblepath : fonctionnement hors ligne.
// Réseau d'abord (les mises à jour arrivent tout de suite), copie locale si pas de réseau.
// Le numéro de version est inscrit par scripts/package.mjs.
const CACHE = 'pebblepath-1.2.0-202611282135'
// Fichiers de l'app gardés dès l'installation (la lecture des photos est gardée à la première utilisation).
const PRECACHE = ["./","./apple-touch-icon.png","./favicon.svg","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./manifest.webmanifest","./assets/index-CEGyqll4.css","./assets/index-DacRMB5e.js","./assets/ocr-Dnto92gG.js","./assets/pdf-DefSt0e1.js","./assets/pdf.worker.min-CIqJB0yW.mjs"]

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
  // La page elle-même est toujours redemandée au serveur (jamais une copie ancienne du navigateur).
  const fresh = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html') || url.pathname.endsWith('.webmanifest')
  e.respondWith(
    fetch(e.request, fresh ? { cache: 'no-store' } : undefined)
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
