"use client"

// Headspace Windows Media Player skin (Microsoft, bundled with WMP 7, 2000), hand-ported from
// skins-src/headspace/source/headspace.wms + headspace.js. A lime-green head with a screen in
// its forehead; pull a speaker ear and it slides out with a drawer: the equalizer on the left,
// the playlist on the right.
//
// Not ported: the video element in the forehead (music plays here as audio, so the screen always
// shows the visualization). The skin has no sounds, hotkeys or preferences, and its drawers live
// inside the one view, so the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), a drawer of its own, right of the player (under it on
// phones). The skin shows no track name, so clicking the forehead screen toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Headspace({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  // Right of the view's full width, so the playlist drawer can still slide out.
  const albumAt = compact ? { x: origin.x + (760 - w) / 2, y: origin.y + 394 + 6 } : { x: origin.x + 766, y: origin.y + 60 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={760} h={394} label="Headspace player">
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
