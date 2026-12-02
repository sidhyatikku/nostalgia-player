"use client"

// DaRkFuSsIoOn Windows Media Player skin (DaRkFuSsIoOn / KkoNne, 2006), hand-ported from
// skins-src/darkfussioon/source/fussioon.wms + dark.js. Comments in the original are Spanish:
// "conteo de cuadros" = frame count, "controles" = controls, "luz" = light, "puerta" = door.
//
// Not ported: the video window (opened only for video media; music plays here as audio) and the
// file-open dialog ("Open Media File" shows the library instead).

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { sideOpenByDefault, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_MIN_H, ALBUM_MIN_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { EQ_H, EQ_W, EqView } from "./eq-view"
import { MainView } from "./main-view"
import { PL_H, PL_W, PlaylistView } from "./playlist-view"

const ID = assets.id
// The frame sequences stream in on their own (frames.tsx). The video window isn't ported, but its
// frame (vd*) is the album window's, which opens at load, so it's preloaded.
const skipPreload = (name: string) =>
  name.startsWith("dark/") || name.startsWith("equalizadorback/") || name === "preview.png"

/** "album" (the playing album's art and info) isn't in the original. */
type SideView = "pl" | "eq" | "album"

export default function DarkFussioon({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // togglePlaylist() / onLoad_Playlistview() keep the 'Playlistview' preference in step with the
  // window. The original never reopens it at load; here it does, and it starts open, because
  // the playlist doubles as the music library.
  const [pl, setPl] = useBoolPref(ID, "Playlistview", sideOpenByDefault())
  // The equalizer replays its intro (with sound) on every open, so it isn't reopened at load.
  const [eq, setEq] = useState(false)
  // The album window: one setting for every skin, open by default, also flipped by the stage's
  // album button.
  const [album, setAlbum] = useAlbumWindow()
  const playSound = useSkinSounds(assets.sounds)

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "eq"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (550 - w) / 2, y: origin.y + 400 + 6 } : { x: origin.x + x, y: origin.y + y }
  const toggle = (v: SideView) => {
    const next = !isShown(v)
    if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](next)
  }

  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    album: isShown("album"),
    // toggleDarkfussioonEqualizador() / togglePlaylist() (js:307-313, 412-418)
    togglePl: () => toggle("pl"),
    toggleEq: () => toggle("eq"),
    toggleAlbum: () => toggle("album"),
    openLibrary: () => isShown("pl") || toggle("pl"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={550} h={400} label="DaRkFuSsIoOn player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(415, 245, PL_W)} w={PL_W} h={PL_H} minW={PL_W} minH={PL_H} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-340, 40, 360)} w={360} h={320} minW={ALBUM_MIN_W} minH={ALBUM_MIN_H} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-165, 235, EQ_W)} w={EQ_W} h={EQ_H} label="Equalizer">
          {() => <EqView powered={powered} playSound={playSound} onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
