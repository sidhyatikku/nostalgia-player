"use client"

// Fetching the skins the user is likely to open next, so switching feels instant: the neighbours
// of the skin on screen (← / →) and the skin in the home screen's spotlight. Their code always
// (small); their images on desktops with a decent connection, from the lists
// `npm run lite:build` writes (public/lite/prefetch/<id>.json: a skin's top-level images, without
// its intro frame sequences). Images go through the service worker, which keeps them, so the
// skin's own loading finds them already there. Two requests at a time, so the host isn't flooded.
// Only one batch runs at a time: a newer call
// (the user moved on) stops the previous one.

import { preloadSkinCode } from "@/components/skins/registry"
import { isLite } from "@/lib/device"

let generation = 0
const fetched = new Set<string>()

/** False on a metered or slow connection (Save-Data, 2G / 3G). */
function roomy() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !c?.saveData && !/(^|-)(2g|3g)$/.test(c?.effectiveType ?? "")
}

/** Fetches these skins' code, then (desktop) their images, one skin after another, 2 at a time (gentle on the host). */
export function prefetchSkins(ids: string[]) {
  const gen = ++generation
  for (const id of ids) preloadSkinCode(id)
  if (typeof window === "undefined" || isLite() || !roomy()) return
  void (async () => {
    for (const id of ids) {
      if (gen !== generation) return
      if (fetched.has(id)) continue
      const list: string[] = await fetch(`/lite/prefetch/${id}.json`)
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => [])
      let next = 0
      const worker = async () => {
        while (gen === generation && next < list.length) {
          const url = list[next++]
          await fetch(url, { priority: "low" } as RequestInit)
            .then((r) => r.arrayBuffer())
            .catch(() => {})
        }
      }
      await Promise.all([worker(), worker()])
      if (gen === generation) fetched.add(id)
    }
  })()
}

/** Stops the batch in progress (a skin is loading and needs the network). */
export function cancelPrefetch() {
  generation++
}
