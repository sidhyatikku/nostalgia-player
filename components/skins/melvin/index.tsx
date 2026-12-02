"use client"

// Melvin Windows Media Player skin (Ed Averett, Averett & Associates, 2000), hand-ported from
// skins-src/melvin/source/melvin.wms + melvin.js. A penguin in a bow tie whose eyes follow the
// mouse from control to control, who dozes off whenever the music stops, and who shrinks to
// "Mini Melvin" from the arrow on his left foot.
//
// Not ported: the belly video pane (music plays here as audio, so the belly always shows the
// visualization). The skin has no sounds, hotkeys or preferences, and its playlist and
// equalizer boards live inside the one view, so the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), a board like the ones Melvin holds up, right of him
// (under him on phones). Clicking the song title on his belly toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Melvin({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  const albumAt = compact ? { x: origin.x + (440 - w) / 2, y: origin.y + 336 + 6 } : { x: origin.x + 446, y: origin.y + 20 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={440} h={336} label="Melvin player">
        {(win) => <MainView win={win} windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={w} h={h} minW={minW} minH={minH} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
