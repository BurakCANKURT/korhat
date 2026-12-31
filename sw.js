// Artık kullanılmıyor: eski kurulumları temizler, hiçbir isteğe karışmaz.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { await self.clients.claim(); await caches.delete('korhat-sifreli'); await self.registration.unregister(); })()));
