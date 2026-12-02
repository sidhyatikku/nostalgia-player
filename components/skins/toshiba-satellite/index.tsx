"use client"

// Toshiba Satellite Windows Media Player skin (Toshiba Corporation, artwork by Keith Comer, 2000),
// hand-ported from skins-src/toshiba-satellite/source/satellite.wms + satellite.js. The player is
// a photo of an open Satellite notebook: the visualization plays on its LCD and the transport is
// embossed in the palm rest.
//
// The skin has one view and no sounds, hotkeys, timers or preferences, so the compact layout
// needs nothing special.
//
// Added: the album window (the playing album's art and info), a second Satellite screen cut from
// the photo's bezel, right of the notebook (under it on phones); clicking the title under the LCD
// toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function ToshibaSatellite({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  // Phones: the album window and its text grow a little with the stage's smaller scale.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 447 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  // Level with the notebook's lid, its latch at the same height.
  const albumPos = compact ? { x: origin.x + (451 - albumW) / 2, y: origin.y + 447 + 6 } : { x: origin.x + 451 + 6, y: origin.y + 7 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={451} h={447} label="Toshiba Satellite player">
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
