"use client"

import { useState, type KeyboardEvent } from "react"
import { Picture } from "./picture"
import type { SkinImage } from "./types"

type ImageButtonProps = {
  x?: number
  y?: number
  z?: number
  /**
   * Normal image. WMP draws nothing for a button without one (its art is part of the background,
   * only hover / down / disabled images show); its size is then `w` x `h`, else 192 x 192.
   */
  img?: SkinImage
  /** Hit area size of an image-less button (WMP's default is 192 x 192). */
  w?: number
  h?: number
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
  /** WMP tabStop (default true). false keeps the button out of the Tab order. */
  tabStop?: boolean
}

/** WMP <button>: image with hover / pressed / disabled states. */
export function ImageButton({
  x = 0,
  y = 0,
  z,
  img,
  w,
  h,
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
  tabStop = true,
}: ImageButtonProps) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [hoverCount, setHoverCount] = useState(0)

  if (!visible) return null
  // WMP: disabled buttons let clicks through.
  const active = enabled
  let shown: SkinImage | undefined = img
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
      tabIndex={active && tabStop ? 0 : -1}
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
      // A click with no pointer behind it (screen readers, switch and voice control): pointer
      // clicks already fired on pointer-up.
      onClick={(e) => {
        if (e.detail === 0) fire()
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
        width: img?.w ?? w ?? 192,
        height: img?.h ?? h ?? 192,
        cursor: active ? "pointer" : undefined,
        pointerEvents: active ? "auto" : "none",
      }}
    >
      {shown && <Picture key={shown === hover ? `h${hoverCount}` : shown.src} img={shown} />}
    </div>
  )
}
