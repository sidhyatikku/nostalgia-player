"use client"

// Utomjording Windows Media Player skin (Henrik Löwenadler, HL Design of SkinWerkz, 2000), one of
// Microsoft's launch skins for WMP 7, hand-ported from skins-src/utomjording/source/utomjording.wms
// + utomjording.js (docs/skin-specs/utomjording.md).
//
// One window: a chrome alien skull around a small LCD screen whose four pages (visualization,
// info, playlist, equalizer) the side keys switch. No intro, no sounds, no hotkeys.
//
// Not ported: the video element (music plays here as audio) and the file-open dialog ("Open File"
// shows the playlist page, the music library).
//
// Added: the album window (the playing album's art and info), a second screen in the main
// screen's rim, right of the player (under it on phones); clicking the title toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { ALBUM_WINDOW_LABEL, SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { meta } from "./meta"

// Unreferenced leftovers (spec §8.17): the WMP SDK tutorial skin, the first equalizer, an old
// label and the see-through screen. Never drawn, so not preloaded.
const LEFTOVERS = new Set([
  "background.bmp",
  "hover.bmp",
  "map.bmp",
  "thumb.bmp",
  "dial.bmp",
  "dialmap.bmp",
  "eq.bmp",
  "eqbar.bmp",
  "ball_thumb.bmp",
  "designerswebsite.bmp",
  "basescreentrans.bmp",
])
const skipPreload = (name: string) => LEFTOVERS.has(name)

export default function Utomjording({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // The album window: one setting for every skin, open by default (docs/album-window.md).
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null

  const { w, h } = meta.main
  // Phones: the album window and its text grow a little with the stage's smaller scale, under
  // the player, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  const roomH = Math.floor(desk.h - 70 - (origin.y + h + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  const albumPos = compact
    ? { x: origin.x + (w - albumW) / 2, y: origin.y + h + 6 }
    : { x: origin.x + w + 6, y: origin.y + Math.round((h - albumH) / 2) }

  return (
    <>
      {/* The main window opens at the stage's origin, so the stage keeps it centred. */}
      <SkinWindow x={origin.x} y={origin.y} w={w} h={h} label="Utomjording player">
        {() => <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumPos} w={albumW} h={albumH} minW={ALBUM.minW} minH={ALBUM.minH} label={ALBUM_WINDOW_LABEL}>
          {(win) => <AlbumView win={win} zoom={zoom} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
