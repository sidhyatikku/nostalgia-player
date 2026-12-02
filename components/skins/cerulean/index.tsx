"use client"

// Cerulean Windows Media Player skin (Microsoft, 2000), hand-ported from
// skins-src/cerulean/source/cerulean.wms + cerulean.js. A periwinkle cyborg face: the
// visualization plays in her monocle, and a screen rises out of her skull for the audio
// settings and the playlist.
//
// Not ported: the video pane and what hangs off it (the brass mechanical eye that ripples on
// hover and reopens the video screen only works while a video plays; music plays here as
// audio). The skin has no sounds, hotkeys or preferences, and its panes share the one view, so
// the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), the skull screen's frame as a window of its own,
// right of the face (under it on phones). Clicking the "Artist -- Title" text on the seek pill
// toggles it.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_SIZE, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

export default function Cerulean({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h, minW, minH } = ALBUM_SIZE
  const albumAt = compact ? { x: origin.x + (237 - w) / 2, y: origin.y + 412 + 6 } : { x: origin.x + 245, y: origin.y + 100 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={237} h={412} label="Cerulean player">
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
