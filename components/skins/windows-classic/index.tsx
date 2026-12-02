"use client"

// Windows Classic Windows Media Player skin (Microsoft, shipped with Windows Media Player for
// Windows XP, 2001), hand-ported from skins-src/windows-classic/source/professional.wms +
// professional.js ("Professional" was its working title). The silver XP-era player: a big
// screen whose sidebar switches between the visualization, the playlist and a graphic
// equalizer, and a green LCD that flips between the play status and the track name.
//
// Not ported: the video element (music plays here as audio). The skin has no sounds, hotkeys,
// preferences or extra windows, so the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), built from the skin's silver bezel and LCD, right of
// the player (under it on phones). Clicking the LCD text toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function WindowsClassic({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  const albumAt = compact ? { x: origin.x + (400 - w) / 2, y: origin.y + 364 + 6 } : { x: origin.x + 406, y: origin.y + 10 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={400} h={364} label="Windows Classic player">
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
