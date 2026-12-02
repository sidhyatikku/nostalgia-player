"use client"

// Plus! da Vinci Windows Media Player skin (Microsoft Plus! for Windows XP, 2001), hand-ported from
// skins-src/da-vinci/source/davinci.wms + davinci.js. Leonardo's flying machine in wood, iron and
// canvas: a small screen that grows into a 320x240 monitor, album art, and a parchment scroll that
// drops down with the playlist or the audio controls.
//
// Not ported: the video element (music plays here as audio); "Full Screen" shows the
// visualization in browser full screen instead. The skin has no sounds, hotkeys or preferences,
// and its scroll lives inside the one view, so the compact layout needs nothing special.
//
// Added: the album window (album-monitor.tsx), the skin's 320x240 monitor frame as a window of
// its own (grown to a square screen), right of the machine (under it on phones). Clicking the
// track name toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { AlbumMonitor, GROW, type MonitorArt } from "./album-monitor"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

const I = assets.images

/**
 * The album window: sv320 (img_video_320.bmp) with its screen controls and the volume column's
 * close button, its screen made square by tiling 80 rows of the stone sides (rows 125-204).
 */
const ALBUM: MonitorArt = {
  frame: I["img_video_320.bmp"],
  w: 330,
  h: 290 + GROW,
  grow: { from: 125, to: 205, repeat: true },
  screen: { x: 5, y: 45 },
  title: { x: 11, y: 30, w: 263, color: "#FFFFFF" },
  // The strip's right cell (sv320's duration) holds the close button instead.
  knobs: {
    x: 206,
    y: 5,
    img: I["btn_screen_controls_default.bmp"],
    hover: I["btn_screen_controls_rv.bmp"],
    down: I["btn_screen_controls_down.bmp"],
    map: assets.maps["btn_screen_controls_colormap.bmp"],
    info: "00cc00",
    art: "009900",
  },
  close: { x: 294, y: 28, img: I["btn_close_default.bmp"], hover: I["btn_close_rv.bmp"], down: I["btn_close_down.bmp"] },
  look: {
    background: "#000000",
    color: "#FFFFFF",
    accent: "#D68C22",
    muted: "#B0916A",
    border: "#6b4a1c",
    font: "Tahoma",
    sizePt: 8,
  },
}

export default function DaVinci({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  // Right of the gears, level with the machine; on phones, under the scroll's reach.
  const albumAt = compact ? { x: origin.x + (626 - ALBUM.w) / 2, y: origin.y + 548 + 6 } : { x: origin.x + 616, y: origin.y + 90 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={626} h={548} label="Plus! da Vinci player">
        {() => <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={ALBUM.w} h={ALBUM.h} label="Album">
          {() => <AlbumMonitor art={ALBUM} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
