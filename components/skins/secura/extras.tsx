// Local pieces for the Secura (DBS MediaPlayer) port. Moved to the kit:
//  - Masked (a <button clippingImage=…> without a manifest region, drawn through the clipping
//    image's alpha channel): components/wmp/clip Clipped mode="alpha" keepMounted.
//  - MiniPlaylist: components/wmp/playlist MiniPlaylist with the overrides in main-view.tsx.
//  - The GIF timing: components/wmp/gif-timing wmpGifCs (was wmpFrameMs from xbox-live).
//  - HoverCustomSlider (batman-begins) and ThumbSlider (nvidia-reactor): components/wmp/sliders
//    CustomSlider and WmpSlider.
//
// What stays: img(), because most of this skin's GIFs were authored with 0 cs frames (hover
// glows, the E-monee ball); WMP showed those for ~47 ms (1/64 s ticks, at least 3), the importer
// stores them as 100 ms. AUTHORED_CS has every animated GIF's real delays.

import { wmpGifCs } from "@/components/wmp/gif-timing"
import { isAnim, type SkinImage } from "@/components/wmp/types"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images

/** Authored GIF delays in centiseconds, read from the archive's GIFs. */
const AUTHORED_CS: Partial<Record<ImageName, number[]>> = {
  "antiglow.gif": [160, 20, 20, 20, 20, 20, 20, 20, 20],
  "cont1ho.gif": [0, 0, 0],
  "cont2ho.gif": [0, 0, 0],
  "e-anim.gif": [5, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 5],
  "e-buttonho.gif": [0, 0, 0, 0],
  "fullmincloseho.gif": [0, 0, 0],
  "keyanim.gif": [10, 10, 10, 10, 10, 10, 10, 10],
  "nextho.gif": [0, 0, 0, 0],
  "nextpresdn.gif": [0, 0, 0, 0, 0],
  "nextpresho.gif": [0, 0, 0, 0],
  "pauseho.gif": [0, 0, 0, 0],
  "playho.gif": [0, 0, 0, 0],
  "prevho.gif": [0, 0, 0, 0],
  "prevpresdn.gif": [0, 0, 0, 0, 0],
  "prevpresho.gif": [0, 0, 0, 0],
  "ready.gif": [10, 10, 10, 50, 10, 10],
  "resetdn.gif": [0, 0, 0],
  "resetho.gif": [10, 10, 10, 10, 10, 10],
  "shutteranim.gif": [400, 0, 0, 0, 0, 20],
  "shuttermask.gif": [300, 0],
  "stopho.gif": [0, 0, 0, 0],
}

const timed = new Map<ImageName, SkinImage>()

/** A skin image with WMP's frame timing. */
export function img(name: ImageName): SkinImage {
  let out = timed.get(name)
  if (!out) {
    const base = I[name]
    const cs = AUTHORED_CS[name]
    out = isAnim(base) && cs && cs.length === base.frames ? wmpGifCs(base, cs) : base
    timed.set(name, out)
  }
  return out
}
