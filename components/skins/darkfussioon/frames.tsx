// The two frame sequences:
//   Dark/fussioon_1..263            the pod's intro and its controls drawer (550x400, ~6.4 MB WebP)
//   EqualizadorBack/Eqfussioon_1..86 the equalizer's unfolding intro (350x250, ~1.1 MB WebP)
//
// The original assigned `mainBack.backgroundImage = "Dark/fussioon_" + n + ".png"` on every timer
// tick and let WMP read each PNG off the local disk. Here the frames stream in instead, through
// the kit's FrameSequence (components/wmp/frames: fetched in playhead order, a few at a time) and
// drawn by its FrameCanvas, which holds the last frame it drew if the playhead outruns the
// network, so the picture never blanks and the sound cues stay on time.

import { FrameSequence } from "@/components/wmp/frames"
import { assets, type ImageName } from "./assets.gen"

/** The pod: intro frames 1..263; 183 is the closed pod (controls drawer shut). */
export const POD = new FrameSequence({
  first: 1,
  last: 263,
  w: 550,
  h: 400,
  src: (n) => assets.images[`dark/fussioon_${n}.png` as ImageName].src,
})

/** The equalizer's unfolding intro, 1..86. */
export const EQ = new FrameSequence({
  first: 1,
  last: 86,
  w: 350,
  h: 250,
  src: (n) => assets.images[`equalizadorback/eqfussioon_${n}.png` as ImageName].src,
})
