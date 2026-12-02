"use client"

// Melvin's eyes (melvin.wms righteye / lefteye, full mode) and Mini Melvin's pupils (lw / rw).
// Every pupil and lid is a WMP button moved with moveTo(left, top, ms): a Layer with moveMs.

import { Layer } from "@/components/wmp/layer"
import { assets } from "./assets.gen"

const I = assets.images

/** One moveTo target: where an element is heading and how long it takes to get there. */
export type Move = { x: number; y: number; ms: number }

/**
 * Subviews x / y: clip.gif is a red ellipse on magenta with transparencyColor red (so it
 * draws nothing) and clippingColor magenta, which cuts the subview, and the lids inside it, to
 * the ellipse. Generated from the original clip.gif (the imported PNG has both colours keyed).
 */
const LID_CLIP =
  "M9 1h4v1h-4zM7 2h8v1h-8zM6 3h10v1h-10zM5 4h12v1h-12zM4 5h14v1h-14zM3 6h16v1h-16zM2 7h18v3h-18zM1 10h20v10h-20zM2 20h19v1h-19zM2 21h18v2h-18zM3 23h16v2h-16zM4 25h14v1h-14zM5 26h12v1h-12zM6 27h10v1h-10zM8 28h6v1h-6z"

type EyeProps = {
  side: "right" | "left"
  /** righteye.backgroundimage: the bloodshot rfreak / lfreak while freak() holds. */
  freaked: boolean
  pupil: Move
  /** eyelid / eyelid2: the blink lid. */
  blink: Move
  /** eyeclose1 / eyeclose2: the sleep lid. */
  sleep: Move
  /** eyelid's onendmove: lift the lid back up. */
  onBlinkEnd: () => void
  visible: boolean
}

/**
 * A full-mode eye: the white (right eye at 234,12, left at 189,12), its pupil, and the two lids
 * clipped to the eye. The eye subview has no explicit size, so the pupil isn't clipped: at the
 * extreme gaze positions it overhangs the outline by a pixel or two, as in WMP.
 */
export function Eye({ side, freaked, pupil, blink, sleep, onBlinkEnd, visible }: EyeProps) {
  const r = side === "right"
  const white = I[r ? "righteye.gif" : "lefteye.gif"]
  const bloodshot = I[r ? "rfreak.gif" : "lfreak.gif"]
  return (
    <Layer
      x={r ? 234 : 189}
      y={12}
      z={3}
      img={freaked ? { ...bloodshot, region: white.region } : white}
      shaped
      visible={visible}
    >
      <Layer x={pupil.x} y={pupil.y} moveMs={pupil.ms} img={I[r ? "reye.gif" : "leye.gif"]} />
      <Layer z={2} w={22} h={30} style={{ clipPath: `path('${LID_CLIP}')` }}>
        <Layer x={blink.x} y={blink.y} moveMs={blink.ms} img={I["eyelid.gif"]} onEndMove={onBlinkEnd} />
        <Layer x={sleep.x} y={sleep.y} moveMs={sleep.ms} img={I["eyelid.gif"]} />
      </Layer>
    </Layer>
  )
}

/**
 * Mini Melvin's pupil window (subviews lw at 46,6 and rw at 65,6 inside `little`): explicitly
 * sized 7x9, exactly the eye-white of little3.gif, so it clips the 5x5 pupil sliding inside.
 */
export function MiniEye({ x, pupil }: { x: number; pupil: Move }) {
  return (
    <Layer x={x} y={6} w={7} h={9} style={{ overflow: "hidden" }}>
      <Layer x={pupil.x} y={pupil.y} moveMs={pupil.ms} img={I["lleye.gif"]} />
    </Layer>
  )
}
