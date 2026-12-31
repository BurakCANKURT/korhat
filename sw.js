// Şifreli dosyaları bu cihazdaki anahtarla açıp sayfaya verir. Anahtar yoksa araya girmez.
const KOK = new URL('./', self.location).href, DEPO = 'korhat-sifreli'; let anahtar = null, liste = null;
const vt = () => new Promise((r, h) => { const q = indexedDB.open('korhat-kilit', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => r(q.result); q.onerror = () => h(q.error); });
const oku = async k => { const d = await vt(); const v = await new Promise((r, h) => { const q = d.transaction('k').objectStore('k').get(k); q.onsuccess = () => r(q.result); q.onerror = () => h(q.error); }); d.close(); return v; };
const coz = async b => new Response(new Blob([await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, anahtar, b.slice(12))]).stream().pipeThrough(new DecompressionStream('gzip')));
async function listeAl(taze) { // taze: sayfa açılışında yeni sürüm var mı diye bakar
  anahtar ??= await oku('anahtar'); if (!anahtar) return null; if (liste && !taze) return liste; const c = await caches.open(DEPO), u = KOK + 'd/liste.bin'; let b = null;
  if (taze) try { const r = await fetch(u, { cache: 'no-store', signal: AbortSignal.timeout?.(8000) }); if (r.ok) { b = await r.clone().arrayBuffer(); const y = await (await coz(b)).json(); await c.put(u, r); liste = y; const tut = new Set(Object.values(y).map(q => KOK + 'd/' + q[0])); for (const k of await c.keys()) if (k.url !== u && !tut.has(k.url)) c.delete(k); return liste; } } catch (e) { if (e.name === 'OperationError') { anahtar = null; return null; } }
  const r = await c.match(u) || await fetch(u); return liste = await (await coz(await r.arrayBuffer())).json();
}
async function ver(q) {
  const gez = q.mode === 'navigate', yol = new URL(q.url).pathname.slice(new URL(KOK).pathname.length) || 'index.html'; let L = null; try { L = await listeAl(gez); } catch { }
  const d = L?.[decodeURIComponent(yol)]; if (!d) return fetch(q); const u = KOK + 'd/' + d[0], c = await caches.open(DEPO); let r = await c.match(u); if (!r) { r = await fetch(u); if (!r.ok) return r; c.put(u, r.clone()).catch(() => { }); }
  return new Response((await coz(await r.arrayBuffer())).body, { headers: { 'Content-Type': d[1], 'Cache-Control': 'no-store' } });
}
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { const u = e.request.url; if (e.request.method === 'GET' && u.startsWith(KOK) && !u.startsWith(KOK + 'd/') && !/\/(sw\.js|uyg\.json|k\.png)$/.test(u)) e.respondWith(ver(e.request)); });
