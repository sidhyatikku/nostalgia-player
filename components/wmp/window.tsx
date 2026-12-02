"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import { Picture } from "./picture"
import type { StaticImage } from "./types"

type StageApi = {
  /** Desk pixels -> screen pixels. */
  scale: number
  /** Returns a z-index above every other window. */
  bringToFront: () => number
  /** Desk size in skin pixels; windows open clamped inside it. */
  desk: { w: number; h: number }
  /**
   * Where the skin's main window opens (x, y) and the point it stays centred on (cx, cy). The
   * window a skin opens exactly at (x, y) is its main window.
   */
  main?: { x: number; y: number; cx: number; cy: number; w?: number; h?: number }
  /** Windows report their role, where they open (offset from `main.x/y`) and their size; null on close. */
  report?: (id: string, r: WindowReport | null) => void
  /** Where the stage put an album window so that it clears the skin (undefined: its own spot). */
  spotOf?: (id: string) => { x: number; y: number } | undefined
  /**
   * How much smaller than the skin the other windows (album, playlist, equalizer...) are drawn:
   * 1 = the same scale, 0.6 = 60%. They shrink toward the main window, so attached ones stay
   * attached. Undefined = 1.
   */
  sideZoom?: number
  /** The desk y the windows keep above (the round buttons are below it). */
  floor?: number
  /** The main window fills most of the screen (a big mode): it can be dragged, to see past it. */
  mainDraggable?: boolean
}

type Box = { x: number; y: number; w: number; h: number }

/**
 * A window's box drawn `zoom` times its size, shrunk toward point `c` (the main window's centre):
 * the point of the box nearest `c` stays put. A window to the right of the skin keeps its left
 * edge, one below it keeps its top edge, and one beside it stays centred on the skin's middle.
 */
export function shrinkToward(box: Box, c: { x: number; y: number }, zoom: number): Box {
  if (zoom === 1) return box
  const px = Math.max(box.x, Math.min(c.x, box.x + box.w))
  const py = Math.max(box.y, Math.min(c.y, box.y + box.h))
  return { x: px - (px - box.x) * zoom, y: py - (py - box.y) * zoom, w: box.w * zoom, h: box.h * zoom }
}

/** The scale a window is drawn at relative to the stage: its side-window zoom, shrunk further to fit a narrow desk. */
export const windowZoom = (deskW: number, w: number, sideZoom = 1) => sideZoom * Math.min(1, deskW / (w * sideZoom))

/** The album window's label: the stage keeps the window with this label clear of the skin. */
export const ALBUM_WINDOW_LABEL = "Album"

/** What a window tells the stage: sizes unscaled, offsets from the main window's opening spot. */
export type WindowReport = {
  role: "main" | "side" | "album"
  dx: number
  dy: number
  w: number
  h: number
  /** The user dragged it: it stays where they put it. */
  moved?: boolean
}

export const StageContext = createContext<StageApi>({ scale: 1, bringToFront: () => 1, desk: { w: 1e4, h: 1e4 } })

/** The SkinWindow a component is drawn in (null outside one), for contents that size their window. */
export const WindowContext = createContext<WindowApi | null>(null)

export type WindowApi = {
  w: number
  h: number
  /**
   * How much the window is drawn smaller than the stage's scale (side windows, windows shrunk to
   * fit a phone). A drag in screen pixels moves skin pixels at stage.scale * zoom.
   */
  zoom: number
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
 *
 * The skin's main window (the one opened at the stage's main position) is the exception: it
 * opens centred on the screen and then stays put. It can't be dragged, and when the skin
 * resizes it (a drawer, a mode switch) it grows from where it is, as in WMP, so nothing already
 * on screen moves. It re-centres only when the stage itself changes (screen size, scale).
 *
 * Other windows sit at their offset from the main window (so they follow it when the screen
 * changes size), kept on screen, until dragged. The album window (label "Album") goes wherever
 * the stage finds room clear of the skin (see the stage's arrange()), until dragged.
 */
export function SkinWindow({ x, y, w, h, minW = 0, minH = 0, label, children }: SkinWindowProps) {
  const stage = useContext(StageContext)
  const id = useId()
  const [centered] = useState(() => !!stage.main && x === stage.main.x && y === stage.main.y)
  // Where the window opens, relative to the main window's opening spot; dragging moves it.
  const [offset, setOffset] = useState(() => ({ dx: x - (stage.main?.x ?? 0), dy: y - (stage.main?.y ?? 0) }))
  const [dragged, setDragged] = useState(false)
  const [size, setSizeState] = useState({ w, h })
  const [z, setZ] = useState(() => stage.bringToFront())
  // The main window's anchor: centred on its size as it opens (including a size the skin restores
  // in its first moments, like a remembered mode), then fixed; it re-centres only when the stage
  // moves its centre (a new screen size or scale).
  const [anchor, setAnchor] = useState(() => ({ w, h, cx: stage.main?.cx ?? 0, cy: stage.main?.cy ?? 0 }))
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (!centered) return
    const t = window.setTimeout(() => setSettled(true), 1200)
    return () => window.clearTimeout(t)
  }, [centered])
  // A big main window the user dragged aside (see stage.mainDraggable); reset when it re-centres.
  const [shift, setShift] = useState({ dx: 0, dy: 0 })
  if (
    centered &&
    stage.main &&
    (anchor.cx !== stage.main.cx || anchor.cy !== stage.main.cy || (!settled && (anchor.w !== size.w || anchor.h !== size.h)))
  ) {
    setAnchor({ w: size.w, h: size.h, cx: stage.main.cx, cy: stage.main.cy })
    if (shift.dx || shift.dy) setShift({ dx: 0, dy: 0 })
  }
  const role: WindowReport["role"] = centered ? "main" : label === ALBUM_WINDOW_LABEL && !dragged ? "album" : "side"

  const { report } = stage
  useLayoutEffect(() => {
    report?.(id, { role, dx: offset.dx, dy: offset.dy, w: size.w, h: size.h, moved: dragged })
  }, [report, id, role, offset.dx, offset.dy, size.w, size.h, dragged])
  useLayoutEffect(() => () => report?.(id, null), [report, id])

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
    if (centered) {
      // The main window stays put, except a big one (a playlist mode filling the screen), which
      // can be dragged to see past it.
      if (!stage.mainDraggable) return
      const from = shift
      track(e, (dx, dy) => setShift({ dx: from.dx + dx, dy: from.dy + dy }))
      return
    }
    // Drag from where it is now (a placed album window keeps that spot from here on).
    const base = stage.main ?? { x: 0, y: 0 }
    const start = { dx: left - base.x, dy: top - base.y }
    track(e, (dx, dy) => {
      setDragged(true)
      setOffset({ dx: start.dx + dx, dy: start.dy + dy })
    })
  }

  // Side windows are drawn smaller than the skin (the stage's sideZoom), and any window wider
  // than the desk (phones) shrinks to fit rather than hang off-screen.
  const main = stage.main ?? { x: 0, y: 0, cx: 0, cy: 0 }
  const fit = centered ? Math.min(1, stage.desk.w / size.w) : windowZoom(stage.desk.w, size.w, stage.sideZoom)
  // The stage's spot for it: always for the album window, and for another window the user hasn't
  // dragged that would otherwise cover the skin.
  const spot = role === "album" || (role === "side" && !dragged) ? stage.spotOf?.(id) : undefined
  // Until dragged, a smaller side window shrinks toward the skin, so it stays attached to it.
  const own = dragged
    ? { x: main.x + offset.dx, y: main.y + offset.dy }
    : shrinkToward({ x: main.x + offset.dx, y: main.y + offset.dy, w: size.w, h: size.h }, { x: main.cx, y: main.cy }, fit)
  // The main window: centred on its opening size and growing from its top-left, but kept on
  // screen when it grows past an edge (a window bigger than the screen can be dragged across it).
  const floor = stage.floor ?? stage.desk.h
  const within = (v: number, extent: number, room: number) => Math.round(Math.min(Math.max(v, Math.min(0, room - extent)), Math.max(0, room - extent)))
  const left = centered
    ? within(main.cx - (anchor.w * fit) / 2 + shift.dx, size.w * fit, stage.desk.w)
    : spot
      ? spot.x
      : Math.round(Math.max(0, Math.min(own.x, stage.desk.w - size.w * fit)))
  const top = centered
    ? within(main.cy - (anchor.h * fit) / 2 + shift.dy, size.h * fit, floor)
    : spot
      ? spot.y
      : Math.round(Math.max(0, Math.min(own.y, stage.desk.h - size.h * fit - 70)))

  const setSize = useCallback(
    (nw: number, nh: number) => setSizeState({ w: Math.max(minW, Math.round(nw)), h: Math.max(minH, Math.round(nh)) }),
    [minW, minH],
  )

  const api: WindowApi = {
    w: size.w,
    h: size.h,
    zoom: fit,
    startResize: (e) => {
      e.stopPropagation()
      const start = size
      // track() measures in desk pixels; the window is drawn `fit` times that.
      track(e, (dx, dy) => setSize(start.w + dx / fit, start.h + dy / fit))
    },
    resizeBy: (dw, dh) => setSize(size.w + dw, size.h + dh),
    setSize,
  }

  return (
    <div
      role="group"
      aria-label={label}
      data-window={role}
      onPointerDown={onPointerDown}
      style={{
        position: "absolute",
        left,
        top,
        width: size.w * fit,
        height: size.h * fit,
        zIndex: z,
        pointerEvents: "none",
        touchAction: "none",
      }}
    >
      <div style={{ width: size.w, height: size.h, transform: fit < 1 ? `scale(${fit})` : undefined, transformOrigin: "0 0" }}>
        <WindowContext.Provider value={api}>{children(api)}</WindowContext.Provider>
      </div>
    </div>
  )
}

/** Arrow keys resize the window by 20 px (the template scripts' viewResizer / onViewResize). */
const RESIZE_KEYS: Record<string, [number, number]> = { ArrowLeft: [-20, 0], ArrowUp: [0, -20], ArrowRight: [20, 0], ArrowDown: [0, 20] }

/**
 * A bottom-right resize grip: `view.size('bottomright')` on mouse down, arrow keys resize by
 * 20 px. With `img` it draws the grip art and only its opaque pixels take the mouse; without, it
 * is an invisible w x h hot spot.
 */
export function ResizeGrip({
  win,
  x,
  y,
  z = 20,
  img,
  w,
  h,
  tooltip = "Resize",
  cursorUrl,
}: {
  win: WindowApi
  x: number
  y: number
  z?: number
  img?: StaticImage
  /** Size of an image-less grip. */
  w?: number
  h?: number
  /** toolTip (also the accessible name). */
  tooltip?: string
  /** A custom cursor image (WMP cursor="x.cur"), falling back to nwse-resize. */
  cursorUrl?: string
}) {
  return (
    <div
      role="button"
      aria-label={tooltip}
      title={tooltip}
      tabIndex={0}
      className="wmp-focus"
      onPointerDown={win.startResize}
      onKeyDown={(e) => {
        const d = RESIZE_KEYS[e.key]
        if (!d) return
        e.preventDefault()
        win.resizeBy(d[0], d[1])
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: img?.w ?? w,
        height: img?.h ?? h,
        cursor: cursorUrl ? `url(${cursorUrl}), nwse-resize` : "nwse-resize",
        pointerEvents: "auto",
        touchAction: "none",
        clipPath: img?.region ? `path('${img.region}')` : undefined,
      }}
    >
      {img && <Picture img={img} />}
    </div>
  )
}

/**
 * Takes the mouse on a w x h rectangle minus an inner hole and paints nothing, so a window drags
 * by its frame while what shows through the hole (a visualization) keeps its own hover events.
 * (In WMP a passThrough frame still drags its view because the click lands on the view.)
 */
export function DragRing({
  w,
  h,
  hole,
  z,
}: {
  w: number
  h: number
  hole: { left: number; top: number; right: number; bottom: number }
  z?: number
}) {
  const r = w - hole.right
  const b = h - hole.bottom
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        width: w,
        height: h,
        zIndex: z,
        clipPath: `path(evenodd, 'M0 0H${w}V${h}H0Z M${hole.left} ${hole.top}V${b}H${r}V${hole.top}Z')`,
        pointerEvents: "auto",
      }}
    />
  )
}

/**
 * WMP view.size('topright') on a SkinWindow: returns how far the content is lifted above the
 * window's box, and a pointerdown handler for the grips. Dragging right widens the window;
 * dragging up makes it taller with the bottom edge staying where it is (SkinWindow keeps its
 * top-left corner fixed, so the window grows by the drag and its content is lifted as much).
 */
export function useTopRightResize(win: WindowApi, minW: number, minH: number) {
  const stage = useContext(StageContext)
  const [lift, setLift] = useState(0)
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return
    e.stopPropagation()
    const sx = e.clientX
    const sy = e.clientY
    const start = { w: win.w, h: win.h, lift }
    const scale = stage.scale * win.zoom
    const move = (ev: PointerEvent) => {
      const nw = Math.max(minW, Math.round(start.w + (ev.clientX - sx) / scale))
      const nh = Math.max(minH, Math.round(start.h - (ev.clientY - sy) / scale))
      win.setSize(nw, nh)
      setLift(start.lift + nh - start.h)
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }
  return { lift, onPointerDown }
}
