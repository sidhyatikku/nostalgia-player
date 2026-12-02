"use client"

// DaftPlayer Windows Media Player skin (uncredited fan skin, July 2003), hand-ported from
// skins-src/daft-player/source/daftskin.wms. The <theme> tag is empty; "DaftPlayer" is the view's
// title, the only name the skin gives itself. A Daft Punk helmet: the visor is an LED matrix
// playing orange bars, the chin has five coloured buttons.
//
// No playlist or Open button (it plays the cued album; Next / Previous walk through it), no
// sounds, hotkeys or preferences.
//
// Added: the album window (the playing album's info and cover), framed with the helmet's art.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

const MAIN = 346

export default function DaftPlayer({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  // Right of the helmet, level with its ears; on phones, under it.
  const albumAt = compact
    ? { x: origin.x + (MAIN - ALBUM_W) / 2, y: origin.y + MAIN + 6 }
    : { x: origin.x + MAIN + 6, y: origin.y + 40 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN} h={MAIN} label="DaftPlayer">
        {() => <MainView windowManager={windowManager} album={{ open: album, toggle: () => setAlbum(!album) }} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={ALBUM_W} h={ALBUM_H} label="Album">
          {() => <AlbumView onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
