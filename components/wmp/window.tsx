"use client"

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"

type StageApi = {
  /** Desk pixels -> screen pixels. */
  scale: number
  /** Returns a z-index above every other window. */
  bringToFront: () => number
  /** Desk size in skin pixels; windows open clamped inside it. */
  desk: { w: number; h: number }
}

export const StageContext = createContext<StageApi>({ scale: 1, bringToFront: () => 1, desk: { w: 1e4, h: 1e4 } })

export type WindowApi = {
  w: number
  h: number
  /** Start a bottom-right resize drag (WMP view.size('bottomright')). */
  startResize: (e: ReactPointerEvent) => void
  /** Resize by a delta, clamped to the minimum (WMP arrow-key resizing). */
  resizeBy: (dw: number, dh: number) => void
  setSize: (w: number, h: number) => void
}

type SkinWindowProps = {
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
  /** Window label for assistive tech. */
  label: string
  children: (api: WindowApi) => ReactNode
}

/**
 * One WMP view as a floating window on the desk. Drag it by any painted background pixel
 * (controls stop propagation of pointerdown, so they never start a drag).
 */
export function SkinWindow({ x, y, w, h, minW = 0, minH = 0, label, children }: SkinWindowProps) {
  const stage = useContext(StageContext)
  const [pos, setPos] = useState(() => ({
    x: Math.round(Math.max(0, Math.min(x, stage.desk.w - w))),
    y: Math.round(Math.max(0, Math.min(y, stage.desk.h - h - 70))),
  }))
  const [size, setSizeState] = useState({ w, h })
  const [z, setZ] = useState(() => stage.bringToFront())

  const track = (e: ReactPointerEvent, onMove: (dx: number, dy: number) => void) => {
    const sx = e.clientX
    const sy = e.clientY
    const scale = stage.scale
    const move = (ev: PointerEvent) => onMove((ev.clientX - sx) / scale, (ev.clientY - sy) / scale)
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const onPointerDown = (e: ReactPointerEvent) => {
    setZ(stage.bringToFront())
    if (e.button !== 0) return
    const start = pos
    track(e, (dx, dy) => setPos({ x: start.x + dx, y: start.y + dy }))
  }

  const setSize = useCallback(
    (nw: number, nh: number) => setSizeState({ w: Math.max(minW, Math.round(nw)), h: Math.max(minH, Math.round(nh)) }),
    [minW, minH],
  )

  const api: WindowApi = {
    w: size.w,
    h: size.h,
    startResize: (e) => {
      e.stopPropagation()
      const start = size
      track(e, (dx, dy) => setSize(start.w + dx, start.h + dy))
    },
    resizeBy: (dw, dh) => setSize(size.w + dw, size.h + dh),
    setSize,
  }

  // Windows wider than the desk (phones) shrink to fit rather than hang off-screen.
  const fit = Math.min(1, stage.desk.w / size.w)

  return (
    <div
      role="group"
      aria-label={label}
      onPointerDown={onPointerDown}
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        width: size.w * fit,
        height: size.h * fit,
        zIndex: z,
        pointerEvents: "none",
        touchAction: "none",
      }}
    >
      <div style={{ width: size.w, height: size.h, transform: fit < 1 ? `scale(${fit})` : undefined, transformOrigin: "0 0" }}>
        {children(api)}
      </div>
    </div>
  )
}
