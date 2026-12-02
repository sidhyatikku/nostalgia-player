"use client"

// Allumi-Jam Windows Media Player skin (Walt Fuller, 2011), hand-ported from
// skins-src/allumi-jam/source/allumi-jam.wms + allumiscript.js. A brushed-aluminium bar with a
// rod at each end, like a rolling pin: the equalizer drawer slides out of its right end and the
// playlist, video and visualization panels hang underneath.
//
// The view is 1200x600 but only the bar is opaque, so the port's window is the closed bar
// (rod to rod, 786x139) and the drawer and panels extend past it. Not ported: video (music
// plays here as audio, so the video panel shows its black screen) and the file-open dialog
// ("Go get media file" opens the playlist panel). The skin has no sounds, hotkeys or
// preferences, and everything lives in its one view, so the compact layout needs nothing special.
//
// Added: the album window (the playing album's art and info) in the panels' aluminium frame,
// above the bar (the panels hang below it); clicking the title line toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { BAR, MainView } from "./main-view"

// The unused lights.gif isn't preloaded.
const skipPreload = (name: string) => name === "lights.gif"

export default function AllumiJam({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // One setting for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const { scale } = useContext(StageContext)
  if (!ready) return null
  // Phones show this wide skin small: the album window and its text grow to stay readable.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Above the bar, no taller than the room there.
  const albumH = Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), origin.y - 6))
  // The album window sits above the bar, clear of the drawer (right) and the panels (below):
  // over the right-hand panel slot, or centred on phones.
  const albumX = compact ? (BAR.w - albumW) / 2 : 393
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={BAR.w} h={BAR.h} label="Allumi-Jam player">
        {() => (
          <div style={{ position: "relative", width: BAR.w, height: BAR.h }}>
            <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />
          </div>
        )}
      </SkinWindow>
      {album && (
        <SkinWindow
          x={origin.x + albumX}
          y={origin.y - albumH - 6}
          w={albumW}
          h={albumH}
          minW={ALBUM.minW}
          minH={ALBUM.minH}
          label="Album"
        >
          {(win) => <AlbumView win={win} zoom={zoom} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
