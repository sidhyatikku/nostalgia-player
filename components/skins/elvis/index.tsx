"use client"

// Elvis Windows Media Player skin (Tattoo Media for RCA's "ELV1S: 30 #1 Hits", 2002; designed by
// Joe Walker, developed by Jon Munro), hand-ported from skins-src/elvis/source/elvis.wms +
// elvis.js. A gold guitar pick with Elvis mid-jump; a chrome drawer slides out from behind it
// with the equalizer, a screen or the playlist, and a volume drawer slides out at the bottom.
//
// Not ported: video (music plays here as audio, so "Show Video" opens the drawer on its empty
// screen) and the file-open dialog ("Open File" opens the playlist). The skin has no sounds or
// hotkeys, and everything lives in its one view, so the compact layout needs nothing special.
//
// Added: the album window (the playing album's art and info), a chrome plate cut from the drawer
// with its gold-rimmed screen, left of the pick where the drawers slide out (under it on phones).
// The skin shows no track title, so clicking the vinyl record toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Elvis({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  // Phones show this wide skin small: the album window and its text grow to stay readable.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 396 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  // The view's left part is empty until a drawer slides out, the pick's right edge holds the
  // window buttons: the album window goes left, past the opened drawer.
  const albumPos = compact
    ? { x: origin.x + (543 - albumW) / 2, y: origin.y + 396 + 6 }
    : { x: origin.x - albumW - 6, y: origin.y + Math.round((396 - albumH) / 2) }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={543} h={396} label="Elvis player">
        {() => <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumPos} w={albumW} h={albumH} minW={ALBUM.minW} minH={ALBUM.minH} label="Album">
          {(win) => <AlbumView win={win} zoom={zoom} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
