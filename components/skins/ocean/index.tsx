"use client"

// Ocean Windows Media Player skin (Saltmine, LLC for Microsoft, 2000), hand-ported from
// skins-src/ocean/source/ocean.wms + ocean.js. A riveted steel submarine porthole looking out on
// a sunny bay; the aquarium "ears" either side are drawers that slide out with the playlist (left)
// and the equalizer (right), and a third drawer drops a visualization screen below.
//
// Not ported: the video element (music plays here as audio, so the bottom drawer always shows the
// visualization) and Eject (no CD drive). The skin has no sounds, hotkeys or preferences, and its
// drawers live inside the one view, so the compact layout needs nothing special.
//
// Added: the album window (the playing album's art and info) in the video drawer's steel-rimmed
// screen, right of the player beside the EQ drawer's reach (under it on phones); clicking the
// title by the play controls toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

/** The cut first version of the control set (see docs/skin-specs/ocean.md): never drawn. */
const skipPreload = (name: string) => /^(playcontrols_(hover_up|hover_down|map_1|map_2|up_map)|progress_)/.test(name)

export default function Ocean({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  // Phones show this wide skin small: the album window and its text grow to stay readable.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 439 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  // Beside the opened EQ drawer's edge, level with the drawers; under the player on phones.
  const albumPos = compact ? { x: origin.x + (790 - albumW) / 2, y: origin.y + 439 + 6 } : { x: origin.x + 790 + 6, y: origin.y + 13 }
  // The view is 960x439, but nothing draws right of x 790 (the opened EQ drawer's edge), and at
  // 790 the porthole sits in the middle.
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={790} h={439} label="Ocean player">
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
