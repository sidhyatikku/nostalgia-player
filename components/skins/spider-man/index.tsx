"use client"

// Spider-Man Windows Media Player skin (Sony Pictures Digital Entertainment, 2001/2002),
// hand-ported from skins-src/spider-man/source/spider-man.wms + spider-man.js. A leather-and-
// copper panel with Spidey peeking over the corner; equalizer and playlist trays slide out to the
// right and a video-settings tray slides out underneath, growing the window as they go.
//
// Not ported: video (music plays here as audio, so the video tray's screen stays empty and fast
// forward / rewind stay disabled, as WMP had them for streams). The skin has no sounds, hotkeys
// or preferences, and its trays live inside the one view, so the compact layout needs nothing
// special.
//
// Added: the album window (the playing album's art and info) in the playlist tray's leather,
// left of the player, as the trays open to the right and below (under it on phones); clicking
// the title under the screen toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function SpiderMan({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  // Phones show this wide skin small: the album window and its text grow to stay readable.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 231 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  const albumPos = compact
    ? { x: origin.x + (524 - albumW) / 2, y: origin.y + 231 + 6 }
    : { x: origin.x - albumW - 6, y: origin.y + Math.round((231 - albumH) / 2) }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={524} h={231} label="Spider-Man player">
        {(win) => <MainView win={win} windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumPos} w={albumW} h={albumH} minW={ALBUM.minW} minH={ALBUM.minH} label="Album">
          {(win) => <AlbumView win={win} zoom={zoom} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
