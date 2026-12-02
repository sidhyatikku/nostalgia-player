// WMP's animated-GIF frame timing.
//
// The importer stores GIF frame delays the browser way: 0 and 1 cs frames become 100 ms, which
// also makes them indistinguishable from real 10 cs frames in the manifest. WMP instead showed
// every frame for its authored delay rounded up to its 1/64 s tick, at least 3 ticks, so 0-4 cs
// frames all ran for ~47 ms (docs/wmp-engine-semantics.md B.9). These helpers put that back,
// either from the authored centisecond delays (read from the GIF) or by assuming what the
// manifest's 100 ms frames were.

import { isAnim, type AnimImage, type SkinImage } from "./types"

/** WMP's timer tick (1/64 s). */
export const WMP_TICK_MS = 1000 / 64

/** How long WMP showed a GIF frame authored with `cs` centiseconds (at least 3 ticks, ~47 ms). */
export const wmpFrameMs = (cs: number) => Math.max(3, Math.ceil((cs * 10) / WMP_TICK_MS - 1e-9)) * WMP_TICK_MS

/** `runs([0, 88], [80, 1])`: 88 zeros then one 80, for writing authored delay lists. */
export const runs = (...r: [cs: number, count: number][]) => r.flatMap(([cs, n]) => Array<number>(n).fill(cs))

/** The GIF with each frame delay mapped by `fn(ms, frame)`; stills pass through. */
export function mapGifDelays<T extends SkinImage>(img: T, fn: (ms: number, frame: number) => number): T {
  if (!isAnim(img)) return img
  const out: AnimImage = { ...img, delays: img.delays.map(fn) }
  return out as T
}

/**
 * WMP timing from authored delays (cs, one per frame). Frames past the end of `cs` (or all of
 * them without `cs`) take the manifest's ms as authored, i.e. 100 ms counts as 10 cs.
 */
export const wmpGif = <T extends SkinImage>(img: T, cs?: readonly number[]): T =>
  mapGifDelays(img, (ms, i) => wmpFrameMs(cs?.[i] ?? ms / 10))

/** WMP timing from a complete authored delay list: the frame delays become exactly `cs`, mapped. */
export function wmpGifCs<T extends SkinImage>(img: T, cs: readonly number[]): T {
  if (!isAnim(img)) return img
  const out: AnimImage = { ...img, delays: cs.map(wmpFrameMs) }
  return out as T
}

/**
 * WMP timing without the authored delays: the manifest's 100 ms frames are taken as 1 cs (the
 * importer's clamp; pass `tenCs` for a GIF really authored at 10 cs), other delays as authored.
 */
export const wmpTimed = <T extends SkinImage>(img: T, tenCs = false): T =>
  mapGifDelays(img, (ms) => wmpFrameMs(ms === 100 && !tenCs ? 1 : ms / 10))

/** wmpTimed over a whole manifest; GIFs named in `tenCs` were authored at 10 cs. */
export function wmpTimedImages<K extends string>(images: Readonly<Record<K, SkinImage>>, tenCs: readonly NoInfer<K>[] = []) {
  const out = {} as Record<K, SkinImage>
  for (const name of Object.keys(images) as K[]) out[name] = wmpTimed(images[name], tenCs.includes(name))
  return out
}

/** A GIF authored entirely with 0 cs frames: every frame at WMP's minimum (~47 ms). */
export const zeroCs = <T extends SkinImage>(img: T): T => mapGifDelays(img, () => wmpFrameMs(0))
