"use client"

// Gorillaz Windows Media Player skin (EMI Parlophone, 2001), hand-ported from
// skins-src/gorillaz/source/gorillaz.wms + gorillaz.js. Noodle's head in her "88" crash helmet:
// her ear pods swing open into a monitor (playlist / visualization) and an EQ rack.
//
// Not ported: the video in the left ear (music plays here as audio, so the screen always shows
// the visualization) and the file-open dialog ("Open File" opens the playlist instead). The skin
// has no sounds or hotkeys, and everything lives in its one view, so the compact layout needs
// nothing special.
//
// Added: the album window (the playing album's art and info), another of the left ear's
// monitors, right of the head beside the EQ ear (under it on phones); clicking the monitor's
// title readout toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Gorillaz({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  // Phones show this wide skin small: the album window and its text grow to stay readable.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 467 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  // Beside the EQ ear (the monitor ear on the left holds the playlist), level with the ears.
  const albumPos = compact ? { x: origin.x + (781 - albumW) / 2, y: origin.y + 467 + 6 } : { x: origin.x + 781 + 6, y: origin.y + 93 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={781} h={467} label="Gorillaz player">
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
