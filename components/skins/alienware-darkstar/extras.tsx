// The 78-frame shutter (shutter_f1..f78, 295x297, shipped as PNG and converted to WebP: 1.4 MB).
//
// The original swapped `shutterAnim.backgroundImage = "shutter_f" + animIndex + ".png"` every
// 50 ms and let WMP read each file off the local disk. Here the frames stream in the background
// (in order, six at a time) while the closed plate (shutter_static.png) waits for the first click,
// and the kit's FrameCanvas draws them so a swap never blanks the picture.

import { FrameSequence } from "@/components/wmp/frames"
import { assets, type ImageName } from "./assets.gen"

export const LAST_FRAME = 78

const frameName = (n: number) => `shutter_f${n}.png` as ImageName

/** shutter_f1..f78. Nothing loads until MainView's useFramesLoaded(SHUTTER) asks for them. */
export const SHUTTER = new FrameSequence({
  first: 1,
  last: LAST_FRAME,
  w: 295,
  h: 297,
  src: (n) => assets.images[frameName(n)].src,
})
