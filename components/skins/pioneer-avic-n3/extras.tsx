"use client"

// This skin's own WMP pieces (skin-specific, kept local):
//  - Btn / HoldBtn: one-element <buttongroup>s by image name, and one with onmousedown /
//    onmouseup (the playlist scroll arrows auto-repeat while held; HoldBtn draws its art
//    unclipped and captures the mouse).
//  - Label: the skin's Arial Narrow 9 bold text with a 1-px dark copy.
//  - SLIDER: this port's settings for the kit's WmpSlider.
//
// Moved to the kit: FadeLayer (components/wmp/motion, with the script's Fade / fadeValue), the
// local WmpSlider (components/wmp/sliders WmpSlider with SLIDER) and the volume knob's
// HoverCustomSlider from batman-begins (components/wmp/sliders CustomSlider).

import { useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { localPoint } from "@/components/wmp/geometry"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { assets, type ImageName, type MapName } from "./assets.gen"

const I = assets.images
const M = assets.maps

type BtnProps = {
  x?: number
  y?: number
  z?: number
  img: ImageName
  hover?: ImageName
  down?: ImageName | null
  map: MapName
  tip?: string
  onClick?: () => void
  visible?: boolean
  enabled?: boolean
  isDown?: boolean
}

/** A one-element <buttongroup>: most of this skin's buttons. */
export function Btn({ x, y, z, img, hover, down, map, tip, onClick, visible = true, enabled = true, isDown }: BtnProps) {
  return (
    <ButtonGroup
      x={x}
      y={y}
      z={z}
      img={I[img]}
      hover={hover ? I[hover] : undefined}
      down={down ? I[down] : undefined}
      map={M[map]}
      visible={visible}
      elements={[{ color: "0000ff", tooltip: tip || undefined, onClick, enabled, down: isDown }]}
    />
  )
}

/**
 * A one-element <buttongroup> with onmousedown / onmouseup. WMP captures the mouse while the
 * button is pressed, so onmouseup fires wherever it is released; onclick only over the button.
 */
export function HoldBtn({
  x = 0,
  y = 0,
  img,
  down,
  map,
  onClick,
  onDown,
  onUp,
  visible = true,
}: {
  x?: number
  y?: number
  img: ImageName
  down: ImageName
  map: MapName
  onClick: () => void
  onDown: () => void
  onUp: () => void
  visible?: boolean
}) {
  const [pressed, setPressed] = useState(false)
  if (!visible) return null
  const base = I[img]
  const region = M[map].regions["0000ff"]
  return (
    <div style={{ position: "absolute", left: x, top: y, width: base.w, height: base.h, pointerEvents: "none" }}>
      <Picture img={pressed ? I[down] : base} style={{ position: "absolute", left: 0, top: 0 }} />
      <div
        role="button"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={(e) => {
          e.stopPropagation()
          e.currentTarget.setPointerCapture(e.pointerId)
          setPressed(true)
          onDown()
        }}
        onPointerUp={(e) => {
          if (!pressed) return
          setPressed(false)
          onUp()
          const p = localPoint(e, e.currentTarget)
          if (p.x >= 0 && p.y >= 0 && p.x < base.w && p.y < base.h) onClick()
        }}
        onPointerCancel={() => {
          if (pressed) onUp()
          setPressed(false)
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onClick()
          }
        }}
        style={{
          position: "absolute",
          inset: 0,
          clipPath: region ? `path('${region}')` : undefined,
          cursor: "pointer",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </div>
  )
}

/**
 * This port's <slider>s (the old local WmpSlider), for components/wmp/sliders WmpSlider:
 * unrounded thumb positions, the revealed foreground's edge rounded from the max end, arrow keys
 * that only change the value (± a twentieth of the range, no preventDefault), every press
 * swallowed even when disabled, and the thumb never takes the mouse. A foreground is revealed
 * in place (`slide={false}`, tiled), and a "" tooltip means none (`tooltip={tip || undefined}`).
 */
export const SLIDER = {
  snap: "none",
  fillSnap: "max",
  keys: "change",
  disabledPointer: "block",
  thumbTakesMouse: false,
} as const

/** Arial Narrow 9 bold with the 1-px dark copy every label of this skin is drawn with. */
export function Label({
  x,
  y,
  w,
  h = 14,
  value,
  color = "#ffffff",
  shadow = "#000000",
  align,
  tooltip,
  visible,
  sizePt = 9,
  onClick,
}: {
  x: number
  y: number
  w?: number
  h?: number
  value: string
  color?: string
  shadow?: string
  align?: "left" | "center" | "right"
  tooltip?: string
  visible?: boolean
  sizePt?: number
  onClick?: () => void
}) {
  return (
    <SkinText
      x={x}
      y={y}
      w={w}
      h={h}
      value={value}
      font="Arial Narrow"
      sizePt={sizePt}
      bold
      color={color}
      shadow={shadow}
      align={align}
      tooltip={tooltip || undefined}
      passThrough={!tooltip && !onClick}
      visible={visible}
      onClick={onClick}
    />
  )
}
