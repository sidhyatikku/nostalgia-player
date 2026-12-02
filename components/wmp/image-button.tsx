"use client"

import { useState, type KeyboardEvent } from "react"
import { Picture } from "./picture"
import type { SkinImage } from "./types"

type ImageButtonProps = {
  x?: number
  y?: number
  z?: number
  img: SkinImage
  hover?: SkinImage
  down?: SkinImage
  hoverDown?: SkinImage
  disabledImg?: SkinImage
  enabled?: boolean
  /** Controlled "down" state for sticky/toggle buttons. */
  isDown?: boolean
  visible?: boolean
  tooltip?: string
  /** Tooltip while down (WMP downToolTip). */
  downTooltip?: string
  onClick?: () => void
  onHover?: () => void
  onLeave?: () => void
}

/** WMP <button>: image with hover / pressed / disabled states. */
export function ImageButton({
  x = 0,
  y = 0,
  z,
  img,
  hover,
  down,
  hoverDown,
  disabledImg,
  enabled = true,
  isDown = false,
  visible = true,
  tooltip,
  downTooltip,
  onClick,
  onHover,
  onLeave,
}: ImageButtonProps) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [hoverCount, setHoverCount] = useState(0)

  if (!visible) return null
  // WMP: disabled buttons let clicks through.
  const active = enabled
  let shown: SkinImage = img
  if (!active) shown = disabledImg ?? img
  else if (pressed || isDown) shown = (hovered && hoverDown) || down || img
  else if (hovered) shown = hover ?? img

  const fire = () => {
    if (active) onClick?.()
  }
  const title = isDown && downTooltip ? downTooltip : tooltip

  return (
    <div
      role="button"
      tabIndex={active ? 0 : -1}
      aria-label={title}
      aria-pressed={isDown || undefined}
      aria-disabled={!active || undefined}
      title={title}
      className="wmp-focus"
      onPointerDown={(e) => {
        if (!active) return
        e.stopPropagation()
        setPressed(true)
      }}
      onPointerUp={() => {
        if (pressed) fire()
        setPressed(false)
      }}
      onPointerEnter={() => {
        if (!active) return
        setHovered(true)
        setHoverCount((n) => n + 1)
        onHover?.()
      }}
      onPointerLeave={() => {
        setHovered(false)
        setPressed(false)
        onLeave?.()
      }}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          fire()
        }
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: img.w,
        height: img.h,
        cursor: active ? "pointer" : undefined,
        pointerEvents: active ? "auto" : "none",
      }}
    >
      <Picture key={shown === hover ? `h${hoverCount}` : shown.src} img={shown} />
    </div>
  )
}
