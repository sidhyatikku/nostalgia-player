"use client"

// Zen Garden Windows Media Player skin (Ed Averett, Averett & Associates, 2000), hand-ported
// from skins-src/zen-garden/source/zengarden.wms + zengarden.js. A Japanese rock garden: slate
// stones set in raked sand, wooden logs that open sand-box trays.
//
// Not ported: the video pane in the visuals tray (music plays here as audio). The skin has no
// sounds, hotkeys or preferences, and its trays live inside the one view, so the compact layout
// needs nothing special.
//
// Added: the album window (album-view.tsx), a sand-box tray of its own, right of the garden (under
// it on phones). Clicking the metadata on the long stone toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function ZenGarden({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  const albumAt = compact ? { x: origin.x + (312 - w) / 2, y: origin.y + 404 + 6 } : { x: origin.x + 318, y: origin.y + 50 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={312} h={404} label="Zen Garden player">
        {() => <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={w} h={h} minW={minW} minH={minH} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
