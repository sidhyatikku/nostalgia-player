"use client"

// Plus! Aquarium Windows Media Player skin (Microsoft Plus! for Windows XP, 2001), hand-ported
// from skins-src/aquarium/source/aqua.wms + aqua.js. An open treasure chest full of gold coins and
// sparkling jewels, a silver screen in its lid that can grow to 320x240, album art, and two
// drawers that slide out from behind the screen: the playlist and the audio controls.
//
// Not ported: the video element (music plays here as audio); "Full Screen" shows the
// visualization in browser full screen instead. The skin has no sounds or preferences, and its
// drawers live inside the one view, so the compact layout needs nothing special.
//
// Added: the album window (album.tsx, on da Vinci's AlbumMonitor), the skin's 320x240 silver
// frame as a window of its own (grown to a square screen), right of the chest (under it on
// phones). Clicking the track name toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import { AlbumMonitor } from "../da-vinci/album-monitor"
import type { SkinProps } from "../types"
import { ALBUM, BottomBezel } from "./album"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Aquarium({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  // Right of the chest (img_base spans x 237-620 of the view, its foot ends at y 578).
  const albumAt = compact ? { x: origin.x + 428 - ALBUM.w / 2, y: origin.y + 578 + 6 } : { x: origin.x + 626, y: origin.y + 110 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={860} h={600} label="Plus! Aquarium player">
        {() => <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={ALBUM.w} h={ALBUM.h} label="Album">
          {() => (
            <AlbumMonitor art={ALBUM} onClose={() => setAlbum(false)}>
              <BottomBezel />
            </AlbumMonitor>
          )}
        </SkinWindow>
      )}
    </>
  )
}
