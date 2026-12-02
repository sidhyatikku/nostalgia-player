"use client"

// Melvin's built-in transport buttons (<playbutton>, <pausebutton>, <stopbutton>, <nextbutton>,
// <prevbutton>), each with the onmouseover / onmouseout gaze its .wms element sets.

import { usePlayer } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { assets } from "./assets.gen"

const I = assets.images
type ImageName = keyof typeof I
/** image, hoverImage, downImage */
type Set3 = readonly [ImageName, ImageName, ImageName]

type Gaze = { x: number; y: number; onHover: () => void; onLeave: () => void }

const FULL = {
  play: ["play.gif", "playh.gif", "playd.gif"],
  pause: ["pause.gif", "pauseh.gif", "paused.gif"],
  stop: ["stop.gif", "stoph.gif", "stopd.gif"],
  next: ["next.gif", "nexth.gif", "nextd.gif"],
  prev: ["back.gif", "backh.gif", "backd.gif"],
} as const

/** Mini Melvin's set is blue at rest and orange on hover, the reverse of big Melvin's. */
const MINI = {
  play: ["playlh.gif", "playl.gif", "playld.gif"],
  pause: ["pausehl.gif", "pausel.gif", "pausedl.gif"],
  stop: ["stoph.gif", "stop.gif", "stopd.gif"],
  next: ["flh.gif", "fl.gif", "fld.gif"],
  prev: ["blh.gif", "bl.gif", "bld.gif"],
} as const

const art = (set: Set3) => ({ img: I[set[0]], hover: I[set[1]], down: I[set[2]] })

/**
 * <playbutton> under <pausebutton zIndex="2" visible="wmpenabled:player.controls.pause">: the
 * pause button covers play while there's something to pause.
 */
export function PlayPause({ x, y, onHover, onLeave, mini }: Gaze & { mini?: boolean }) {
  const player = usePlayer()
  const set = mini ? MINI : FULL
  const playing = player.playState === "playing"
  return (
    <>
      <ImageButton
        x={x}
        y={y}
        {...art(set.play)}
        enabled={!playing}
        tooltip="Play"
        onClick={player.play}
        onHover={onHover}
        onLeave={onLeave}
      />
      <ImageButton
        x={x}
        y={y}
        z={2}
        {...art(set.pause)}
        visible={playing}
        tooltip="Pause"
        onClick={player.pause}
        onHover={onHover}
        onLeave={onLeave}
      />
    </>
  )
}

/** <stopbutton enabled="true">: the skin overrides the built-in binding, so stop is always live. */
export function StopButton({ x, y, onHover, onLeave, mini }: Gaze & { mini?: boolean }) {
  const player = usePlayer()
  return (
    <ImageButton
      x={x}
      y={y}
      {...art((mini ? MINI : FULL).stop)}
      tooltip="Stop"
      onClick={player.stop}
      onHover={onHover}
      onLeave={onLeave}
    />
  )
}

/** <nextbutton> / <prevbutton>: enabled while there's a playlist to move through. */
export function SkipButton({ x, y, onHover, onLeave, mini, dir }: Gaze & { mini?: boolean; dir: "next" | "prev" }) {
  const player = usePlayer()
  return (
    <ImageButton
      x={x}
      y={y}
      {...art((mini ? MINI : FULL)[dir])}
      enabled={!!player.playlist}
      tooltip={dir === "next" ? "Next" : "Previous"}
      onClick={dir === "next" ? player.next : player.previous}
      onHover={onHover}
      onLeave={onLeave}
    />
  )
}
