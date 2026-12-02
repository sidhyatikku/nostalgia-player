"use client"

// Plasma Steel Windows Media Player skin (G.K. a Gamer, © 2011 Gueensyst), hand-ported from
// skins-src/plasma-steel/source/player.wms + scriptfile.js. A gun-metal visor around a cyan
// plasma screen; the buttons are invisible until the mouse wakes them with a 400 ms glow.
//
// Only the main mode can be reached (see main-view.tsx). No sounds, hotkeys or preferences.
//
// Added: the album window (the playing album's info and cover), framed with the screen's art.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

const MAIN_W = 350
const MAIN_H = 467

export default function PlasmaSteel({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  // Right of the visor, level with its screen; on phones, under it.
  const albumAt = compact
    ? { x: origin.x + (MAIN_W - ALBUM_W) / 2, y: origin.y + MAIN_H + 6 }
    : { x: origin.x + MAIN_W + 6, y: origin.y + 100 }
  // mainView is 400x500, but its art (bg.png) is 350x467 and nothing visible lies beyond it.
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Plasma Steel player">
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
