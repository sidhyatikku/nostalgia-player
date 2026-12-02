"use client"

import { useState } from "react"
import { Picture } from "./picture"
import type { HitMap, SkinImage } from "./types"

export type GroupElement = {
  /** mappingColor, hex without '#'. */
  color: string
  onClick?: () => void
  tooltip?: string
  /** Sticky/toggle state. */
  down?: boolean
  enabled?: boolean
  onHover?: () => void
}

type ButtonGroupProps = {
  x?: number
  y?: number
  z?: number
  /** Base image for the whole group (WMP buttongroup image). */
  img?: SkinImage
  hover?: SkinImage
  down?: SkinImage
  hoverDown?: SkinImage
  disabledImg?: SkinImage
  map: HitMap
  elements: GroupElement[]
  visible?: boolean
}

/**
 * WMP <buttongroup>: one image sheet per state plus a mapping image whose colors define
 * each button. Every button paints only its own region of the hover/down sheets, and only
 * that region takes the mouse (via a clip-path built from the mapping image).
 */
export function ButtonGroup({
  x = 0,
  y = 0,
  z,
  img,
  hover,
  down,
  hoverDown,
  disabledImg,
  map,
  elements,
  visible = true,
}: ButtonGroupProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [pressed, setPressed] = useState<string | null>(null)
  const [hoverCount, setHoverCount] = useState(0)
  if (!visible) return null

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: img?.w ?? map.w,
        height: img?.h ?? map.h,
        pointerEvents: "none",
      }}
    >
      {img && <Picture img={img} style={{ position: "absolute", left: 0, top: 0 }} />}
      {elements.map((el) => {
        const region = map.regions[el.color.toLowerCase()]
        if (!region) return null
        const enabled = el.enabled !== false
        let shown: SkinImage | undefined
        if (!enabled) shown = disabledImg
        else if (pressed === el.color || el.down) shown = (hovered === el.color && hoverDown) || down
        else if (hovered === el.color) shown = hover
        const fire = () => {
          if (enabled) el.onClick?.()
        }
        return (
          <div
            key={el.color}
            role="button"
            tabIndex={enabled ? 0 : -1}
            aria-label={el.tooltip}
            aria-pressed={el.down || undefined}
            title={el.tooltip}
            className="wmp-focus"
            onPointerDown={(e) => {
              if (!enabled) return
              e.stopPropagation()
              setPressed(el.color)
            }}
            onPointerUp={() => {
              if (pressed === el.color) fire()
              setPressed(null)
            }}
            onPointerEnter={() => {
              if (!enabled) return
              setHovered(el.color)
              setHoverCount((n) => n + 1)
              el.onHover?.()
            }}
            onPointerLeave={() => {
              setHovered((h) => (h === el.color ? null : h))
              setPressed(null)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                fire()
              }
            }}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: `path('${region}')`,
              cursor: enabled ? "pointer" : undefined,
              pointerEvents: enabled ? "auto" : "none",
            }}
          >
            {shown && (
              <Picture
                key={shown === hover ? `h${hoverCount}` : shown.src}
                img={shown}
                style={{ position: "absolute", left: 0, top: 0 }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
