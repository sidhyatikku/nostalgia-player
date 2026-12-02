"use client"

// Pioneer AVIC-N3 Windows Media Player skin (ChoiceInteractive.com for Pioneer, 2006),
// hand-ported from skins-src/pioneer-avic-n3/source/pioneer.wms + pioneer.js.
//
// One window: a single-DIN head unit whose touchscreen motors up out of the slot. Every
// "window" of a normal skin (playlist, EQ, visualization, info) is a screen of that touchscreen.
//
// Not ported: the video screen (menu 11, opened only by video media; music plays here as audio)
// and the file-open dialog (eject, the folder button and L open the playlist screen instead).
//
// Added: the album window (the playing album's info and cover), a second touchscreen cut from
// the bezel's art.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"

// The product gallery's nine screenshots load when that screen opens.
const skipPreload = (name: string) => name.startsWith("gallery") && name.endsWith(".jpg")

const MAIN_W = 535
const MAIN_H = 407

export default function PioneerAvicN3({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  // A single 535x407 window; on phones SkinWindow scales it to fit. The album window opens left
  // of the unit, level with the touchscreen's top (the screen's ‒ ⧉ × are on the right); on
  // phones, under it.
  const albumAt = compact
    ? { x: origin.x + (MAIN_W - ALBUM_W) / 2, y: origin.y + MAIN_H + 6 }
    : { x: origin.x - ALBUM_W - 6, y: origin.y + 3 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Pioneer AVIC-N3 player">
        {() => <MainView powered={powered} windowManager={windowManager} album={{ open: album, toggle: () => setAlbum(!album) }} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={ALBUM_W} h={ALBUM_H} label="Album">
          {() => <AlbumView onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
