// Aquarium's sparkling jewels: the five GIFs with their authored frame delays, played the way WMP
// did (each delay rounded up to its 1/64 s tick, at least 3 ticks, ~47 ms; components/wmp/
// gif-timing wmpGifCs). The importer stores 0 cs frames as 100 ms (browser behaviour), which
// would slow every glint and stretch the diamond's cycle, so the authored delays are kept here.
//
// The drawers' moveTo / `left` writes use components/wmp/motion useMover; album art and full
// screen come from components/skins/da-vinci/extras.tsx (the same Plus! template).

import { runs, wmpGifCs } from "@/components/wmp/gif-timing"
import type { AnimImage } from "@/components/wmp/types"
import { assets } from "./assets.gen"

type JewelName =
  | "img_animation_ruby.gif"
  | "img_animation_diamond.gif"
  | "img_animation_pendant.gif"
  | "img_animation_ruby_right.gif"
  | "img_animation_diamond_right.gif"

/** Authored delays (cs), read from the GIFs. The manifest can't tell 0 cs from 10 cs. */
const AUTHORED: Record<JewelName, number[]> = {
  "img_animation_ruby.gif": runs([500, 1], [10, 9]),
  "img_animation_diamond.gif": runs([0, 1], [1000, 1], [0, 7]),
  "img_animation_pendant.gif": runs([700, 1], [0, 8]),
  "img_animation_ruby_right.gif": runs([10, 8], [600, 1]),
  "img_animation_diamond_right.gif": runs([800, 1], [10, 8]),
}

/** A jewel GIF with WMP's frame timing. */
export const jewel = (name: JewelName): AnimImage => wmpGifCs(assets.images[name] as AnimImage, AUTHORED[name])
