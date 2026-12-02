// The site's service worker (registered by components/app.tsx for every production visitor).
// `npm run lite:build` writes it to public/lite-sw.js with the cache version filled in.
//
// - A skin PNG (/skins/<id>/<file>.png) is answered with its lossless WebP twin
//   (/lite/skins/<id>/<file>.webp): the same pixels, about 40% fewer bytes. If the twin is
//   missing, the PNG itself is used.
// - Skin images and lite files (and the images lib/prefetch.ts fetches ahead) are kept in a
//   cache, so a skin opened or prefetched before opens instantly,
//   without asking the server whether each of its hundreds of images changed. The cache is named
//   after the assets' version: a deploy that changes them starts a fresh one.
// - Audio is left alone (media elements need range requests), as is everything else.

const CACHE = "lite-__VERSION__"
const IMAGE = /\.(png|jpe?g|gif|webp|cur)$/i

self.addEventListener("install", () => self.skipWaiting())

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith("lite-") && key !== CACHE) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET") return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  const path = url.pathname
  if (!(path.startsWith("/skins/") || path.startsWith("/lite/")) || !IMAGE.test(path)) return
  const twin = path.startsWith("/skins/") && path.endsWith(".png") ? `/lite${path.slice(0, -4)}.webp` : null
  event.respondWith(serve(event, req, twin ?? path, twin))
})

async function serve(event, req, key, twin) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(key)
  if (hit) return hit
  let res = twin ? await fetch(twin).catch(() => null) : null
  if (!res || !res.ok) res = await fetch(req)
  if (res.ok && res.type === "basic") event.waitUntil(cache.put(key, res.clone()).catch(() => {}))
  return res
}
