"use client"

// Claw Windows Media Player skin (Microsoft, WMP 7 era, 2000), hand-ported from
// skins-src/claw/source/claw.wms + claw.js. An ice-blue C-clamp grips the screen, the transport is
// a string of pearls, and the audio pane's claw tip fills with gold as the volume rises.
//
// Not ported: the video pane (music plays here as audio). The skin has no sounds, hotkeys,
// preferences or extra windows, so the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), built from the clamp's own art, right of the player
// (under it on phones). Clicking the "Artist -- Title" text under the screen toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Claw({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  const albumAt = compact ? { x: origin.x + (289 - w) / 2, y: origin.y + 283 + 6 } : { x: origin.x + 295, y: origin.y + 10 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={289} h={283} label="Claw player">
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
