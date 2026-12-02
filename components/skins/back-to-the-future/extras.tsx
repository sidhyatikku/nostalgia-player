"use client"

// Back to the Future's EQ band: a vertical kit Slider whose foregroundImage is revealed in place
// (slide="false") from the bottom up to the band's gain, and which drags its neighbours along by
// WMP's global spline tension (kit coupledGains / writeGains, components/wmp/equalizer.ts).

import { useRef } from "react"
import { coupledGains, writeGains } from "@/components/wmp/equalizer"
import { Slider } from "@/components/wmp/sliders"
import type { StaticImage } from "@/components/wmp/types"

type EqBandProps = {
  x: number
  y: number
  w: number
  h: number
  /** foregroundImage, revealed from min up to the bound gain (as tall as the band). */
  fill: StaticImage
  thumb: StaticImage
  borderSize: number
  value: number
  gains: readonly number[]
  band: number
  spline: { enabled: boolean; tension: number }
  tooltip: string
}

/** One vertical EQ band (-14..14) with its revealed fill and spline-tension dragging. */
export function EqBand({ x, y, w, h, fill, thumb, borderSize, value, gains, band, spline, tooltip }: EqBandProps) {
  // The gains when the drag started, so neighbours follow the dragged band smoothly.
  const start = useRef<readonly number[] | null>(null)

  return (
    <Slider
      x={x}
      y={y}
      w={w}
      h={h}
      thumb={thumb}
      direction="vertical"
      borderSize={borderSize}
      min={-14}
      max={14}
      value={value}
      foreground={fill}
      tiled={false}
      slide={false}
      fillSnap="start"
      fillFollows="value"
      tooltip={tooltip}
      onChange={(v) => {
        if (!start.current) start.current = gains
        writeGains(coupledGains(start.current, band, v, spline.enabled, spline.tension))
      }}
      onCommit={() => {
        start.current = null
      }}
    />
  )
}
