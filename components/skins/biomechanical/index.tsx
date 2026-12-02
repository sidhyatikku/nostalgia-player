"use client"

// BIOMECHANICAL Windows Media Player skin (KkoNne / DaRkFuSsIoOn, 2005), hand-ported from
// skins-src/biomechanical/source/biomechanical.wms + biomechanical.js. A Giger-style shell whose
// eye opens into the display and whose buttons are eyelids that open under the mouse.
//
// Not ported: the video window (opened only for video media; music plays here as audio) and the
// file-open dialog ("OPEN MEDIA FILE" shows the library instead).

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { sideOpenByDefault, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { EQ_H, EQ_W, EqView } from "./eq-view"
import { MainView } from "./main-view"
import { PL_H, PL_MIN_H, PL_MIN_W, PL_W, PlaylistView } from "./playlist-view"

const ID = assets.id
// preview.png is only the chooser thumbnail. The video window isn't ported, but its frame
// (*_vd, vdb*, close_vd*) is the album window's, which opens at load, so it's preloaded.
const skipPreload = (name: string) => name === "preview.png"

/** "album" (the playing album's art and info) isn't in the original. */
type SideView = "pl" | "eq" | "album"

export default function Biomechanical({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // togglePlaylist() / onLoad_Playlistview() keep the 'Playlistview' preference in step with the
  // window. The original never reopens it at load; here it does, and it starts open, because the
  // playlist doubles as the music library.
  const [pl, setPl] = useBoolPref(ID, "Playlistview", sideOpenByDefault())
  // toggleEqualizer() / onLoad_EqualizerView() do the same with 'EqualizerView'.
  const [eq, setEq] = useState(false)
  // The album window: one setting for every skin, open by default, also flipped by the stage's
  // album button.
  const [album, setAlbum] = useAlbumWindow()
  const playSound = useSkinSounds(assets.sounds)

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the shell (its art is 322x320).
  const shown = compact ? (["album", "pl", "eq"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (322 - w) / 2, y: origin.y + 320 + 6 } : { x: origin.x + x, y: origin.y + y }
  const toggle = (v: SideView) => {
    const next = !isShown(v)
    if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](next)
  }

  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    album: isShown("album"),
    togglePl: () => toggle("pl"),
    toggleEq: () => toggle("eq"),
    toggleAlbum: () => toggle("album"),
    openLibrary: () => isShown("pl") || toggle("pl"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={400} h={400} label="Biomechanical player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(330, 30, PL_W)} w={PL_W} h={PL_H} minW={PL_MIN_W} minH={PL_MIN_H} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-346, 30, PL_W)} w={PL_W} h={290} minW={PL_MIN_W} minH={PL_MIN_H} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-330, 60, EQ_W)} w={EQ_W} h={EQ_H} label="Equalizer">
          {() => <EqView playSound={playSound} onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
