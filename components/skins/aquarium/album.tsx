"use client"

// Aquarium's album window: da Vinci's AlbumMonitor (the same Plus! template) dressed in
// Aquarium's own art, the silver 320x240 frame (sv320, img_screen_resize.bmp) with its copper
// crest, its silver sides stretched GROW rows taller so the screen is square. As a window of its
// own the frame is trimmed to the monitor: the chest lid painted behind it is cut away, and the
// painted transport on its chin is covered by the bezel's own bottom edge (a one-pixel column of
// it, stretched across), so the window holds no dead buttons.

import { GROW, type MonitorArt } from "../da-vinci/album-monitor"
import { assets } from "./assets.gen"

const I = assets.images
const frame = I["img_screen_resize.bmp"]

export const ALBUM: MonitorArt = {
  frame,
  w: 373,
  h: 339 + GROW,
  // The bezel beside the screen below the hinge brackets (rows 200-310), whose silver shades
  // slowly downwards: stretched, it stays smooth.
  grow: { from: 200, to: 311 },
  // The crest and the hinge brackets (rows 0-184), then the monitor body down to its dark edge.
  clip: `M0 0H373V185H0Z M12 185H361V${334 + GROW}Q361 ${339 + GROW} 356 ${339 + GROW}H17Q12 ${339 + GROW} 12 ${334 + GROW}Z`,
  screen: { x: 27, y: 71 },
  title: { x: 28, y: 54, w: 267, color: "#000000" },
  year: { x: 299, y: 54, w: 48 },
  knobs: {
    x: 121,
    y: 19,
    img: I["btn_screen_controls_resize_default.bmp"],
    hover: I["btn_screen_controls_resize_rv.bmp"],
    down: I["btn_screen_controls_resize_down.bmp"],
    map: assets.maps["btn_screen_controls_resize_colormap.bmp"],
    info: "ff9900",
    art: "ff6600",
  },
  close: { x: 317, y: 30, img: I["btn_quit_default.bmp"], hover: I["btn_quit_rv.bmp"], down: I["btn_quit_down.bmp"] },
  look: {
    background: "#000000",
    color: "#FFFFFF",
    accent: "#E2A970",
    muted: "#B89A7A",
    border: "#6b4a2a",
    font: "Tahoma",
    sizePt: 8,
  },
}

/** The bezel below the screen (column 60, rows 312-338: the groove and the silver edge), stretched over the painted transport (GROW rows lower, with the grown frame). */
export function BottomBezel() {
  const [sx, sy, sh] = [60, 312, 27]
  const [x, w] = [26, 322]
  return (
    <svg
      aria-hidden
      width={w}
      height={sh}
      viewBox={`${sx} ${sy} 1 ${sh}`}
      preserveAspectRatio="none"
      style={{ position: "absolute", left: x, top: sy + GROW, pointerEvents: "auto" }}
    >
      <image href={frame.src} width={frame.w} height={frame.h} />
    </svg>
  )
}
