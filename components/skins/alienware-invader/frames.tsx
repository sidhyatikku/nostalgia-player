"use client"

// The 568-frame intro (png24/intro_anim_f1..f568, ~11 MB of WebP).
//
// The original assigned `mainBack.backgroundImage = "png24/intro_anim_f" + n + ".png"` on every
// timer tick and let WMP read each PNG off the local disk. On the web the frames stream in
// instead, through the kit's FrameSequence (components/wmp/frames): frames are fetched in
// playhead order, six at a time, never more than the intro still needs, and its FrameCanvas holds
// the last loaded frame if the playhead outruns the network, so the picture never blanks and the
// music clock never waits.

import { FrameSequence } from "@/components/wmp/frames"
import { assets, type ImageName } from "./assets.gen"

export const FIRST_FRAME = 1
export const LAST_FRAME = 568
/** The intro's closed pod (= preview.png); the shutter closes back to it. */
export const SHUTTER_CLOSED = 486
/** Frame number standing for mainBack.backgroundImage = "main_back.png" (frame 568's twin). */
export const MAIN_BACK = -1

export const frameName = (n: number) => `png24/intro_anim_f${n}.png` as ImageName

/**
 * The intro's frames plus main_back.png (as frame MAIN_BACK, fetched first). Frames the playhead
 * passed before they arrived are fetched last, from the shutter's first frame on: only the
 * shutter replays them.
 */
export const INTRO = new FrameSequence({
  first: FIRST_FRAME,
  last: LAST_FRAME,
  w: 406,
  h: 380,
  src: (n) => assets.images[frameName(n)].src,
  extra: { [MAIN_BACK]: assets.images["main_back.png"].src },
  revisitFrom: SHUTTER_CLOSED,
})
