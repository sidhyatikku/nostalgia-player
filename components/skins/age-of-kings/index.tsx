"use client"

// Age of Kings Windows Media Player skin (Microsoft, 2000; "AOE" in the WindowsMedia.com
// gallery), hand-ported from skins-src/age-of-kings/source/aoe.wms + aoe.js. An Age of Empires II
// knight beside a stone-framed screen, elapsed time in the gold-resource counter, and the game's
// logo as a link to its website.
//
// Not ported: the video pane (music plays here as audio). The skin has no sounds, hotkeys or
// preferences, and its panes share the one view, so the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), built from the skin's stone and gold, right of the
// player (under it on phones). Clicking the "Artist -- Title" text toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function AgeOfKings({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  const albumAt = compact ? { x: origin.x + (269 - w) / 2, y: origin.y + 363 + 6 } : { x: origin.x + 275, y: origin.y + 50 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={269} h={363} label="Age of Kings player">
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
