"use client"

// Secura: TheSkinsFactory's "DBS MediaPlayer" Windows Media Player skin for E-monee.com
// (Henrik Löwenadler, 2001), hand-ported from skins-src/secura/source/e-monee.wms + e-monee.js.
//
// One round window. The playlist, EQ, visualization, info and credits are panels and discs
// inside it. No sounds, so the intro runs as soon as the skin shows.
//
// Not ported: the video panel (audio only) and the file-open dialog ("Open" shows the
// playlist panel, the music library).
//
// Added: the album window (the playing album's art and info), one of the LCD's pixel panels grown
// to window size, right of the player (under it on phones); clicking the LCD's title toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

// The video panel's art is never shown.
const skipPreload = (name: string) => name.startsWith("vid")

export default function Secura({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  // Phones: the album window and its text grow a little with the stage's smaller scale.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 420 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  const albumPos = compact
    ? { x: origin.x + (420 - albumW) / 2, y: origin.y + 420 + 6 }
    : { x: origin.x + 420 + 6, y: origin.y + Math.round((420 - albumH) / 2) }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={420} h={420} label="DBS MediaPlayer">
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
