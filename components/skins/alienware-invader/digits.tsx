"use client"

// The LCD time readouts of the main and meta windows: four film strips (0-9, the third one with
// the colon baked in) slid behind clipping subviews, exactly like awi.js drawSeekDigits /
// drawSeekDigits2 (the kit's seekDigits; each strip's left = -digit * step, drawn by DigitCell).
// Clicking any digit flips elapsed/remaining (SetTimeShowState), and both windows share the
// `seekStatus` preference, so flipping one flips the other.

import { formatTime, usePlayer } from "@/contexts/player-context"
import { DigitCell, seekDigits } from "@/components/wmp/digits"
import { usePref } from "@/components/wmp/prefs"
import type { StaticImage } from "@/components/wmp/types"
import { assets } from "./assets.gen"

/** One digit: the clipping subview (x, width) and how far each digit sits along its strip. */
type Cell = { x: number; w: number; step: number; img: StaticImage }

export function useSeekStatus() {
  // setTimeStatus(): '--' means first run, which saves 'false' (show elapsed time).
  const [status, setStatus] = usePref(assets.id, "seekStatus", "false")
  const remaining = status === "true"
  return { remaining, toggle: () => setStatus(remaining ? "false" : "true") }
}

export function TimeDigits({ x, y, h, cells }: { x: number; y: number; h: number; cells: readonly Cell[] }) {
  const player = usePlayer()
  const { remaining, toggle } = useSeekStatus()
  const stopAvailable = player.playState === "playing" || player.playState === "paused" || player.playState === "buffering"
  // The hidden `seek` slider is bound to player.controls.currentPosition (0 when stopped).
  const position = stopAvailable ? player.position : 0
  // if(player.currentPlaylist.count==0) return;  (the digits keep their last value)
  const seconds = player.playlist ? (remaining ? player.duration - position : position) : 0
  const digits = seekDigits(seconds)
  const tooltip = remaining ? "Click to show elapsed time" : "Click to show remaining time"

  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 22, pointerEvents: "none" }}>
      {cells.map((c, i) => (
        <DigitCell
          key={i}
          x={c.x}
          w={c.w}
          h={h}
          img={c.img}
          digit={digits[i]}
          step={c.step}
          tooltip={tooltip}
          onClick={toggle}
          // One accessible button for the whole readout; the other digits are mouse targets only.
          role={i === 0 ? "button" : undefined}
          label={i === 0 ? `${remaining ? "Remaining" : "Elapsed"} time ${formatTime(seconds)}. ${tooltip}` : undefined}
          hidden={i !== 0}
        />
      ))}
    </div>
  )
}

const I = assets.images

/** mainView: subview (112,106); time1..time4 clipped to 13/12/16/16 px. */
export const MAIN_CELLS: readonly Cell[] = [
  { x: 0, w: 13, step: 13, img: I["time_1.png"] },
  { x: 12, w: 12, step: 12, img: I["time_2.png"] },
  { x: 22, w: 16, step: 16, img: I["time_3.png"] },
  { x: 35, w: 16, step: 16, img: I["time_4.png"] },
]

/** metaView: subview (149,21); time21..time24 clipped to 12/11/15/12 px. */
export const META_CELLS: readonly Cell[] = [
  { x: 0, w: 12, step: 12, img: I["time2_1.png"] },
  { x: 12, w: 11, step: 11, img: I["time2_2.png"] },
  { x: 23, w: 15, step: 15, img: I["time2_3.png"] },
  { x: 38, w: 12, step: 12, img: I["time2_4.png"] },
]
