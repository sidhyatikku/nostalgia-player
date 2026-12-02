"use client"

// Age of Mythology Windows Media Player skin ("Age of Mythology for MPXP", TheSkinsFactory for
// Microsoft Game Studios, 2002), hand-ported from skins-src/age-of-mythology/source/aom.wms +
// aom.js. An early TSF template without a controller view: the main window's buttons open the
// other windows directly, and loadMainPrefs() reopens them with the skin.
//
// Not ported: the video window and its settings drawer (it only opened for video media; music
// plays here as audio) and the file-open dialog ("Open File" / L show the library instead).
// The skin ships no sounds.

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { loadViewSize } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { CONTENT_H, CONTENT_W, ContentView } from "./content-view"
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, PlaylistView } from "./side-views"

const ID = assets.id
const MAIN_W = 282
const MAIN_H = 397

// Content pages load when that window opens; video art is never shown.
const skipPreload = (name: string) =>
  /^c_(aom|art|units|ss)_\d+\.jpg$/.test(name) || name.startsWith("vid_") || name === "seek_thumb.gif" || name === "shim.gif"

export default function AgeOfMythology({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / contentViewer: each window's onLoad saved "true", its × "false", and
  // loadMainPrefs() reopened them. The playlist doubles as the music library; whether it shows is
  // one setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [content, setContent] = useBoolPref(ID, "contentViewer", false)
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // loadPlPrefs(): PlaylistWidth / PlaylistHeight, else the 420x296 minimum.
  const [plSize] = useState(() => loadViewSize(ID, "PlaylistWidth", "PlaylistHeight", 420, 296))

  const open: Record<SideView, boolean> = { pl, eq, content, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, content: setContent, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const shown = compact ? (["album", "pl", "content", "eq"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** togglePL() / toggleEQ() / toggleContent() (js:238, 387, 550) */
  const toggle = (v: SideView) => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }
  const views = { toggle, openLibrary: () => isShown("pl") || toggle("pl"), album: isShown("album") }

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Age of Mythology player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {isShown("pl") && (
        <SkinWindow {...place(284, 60, plSize.w)} w={plSize.w} h={plSize.h} minW={420} minH={296} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {isShown("eq") && (
        <SkinWindow {...place(284, 362, 241)} w={241} h={184} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow {...place(-379, 48, 375)} w={375} h={300} minW={356} minH={278} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {isShown("content") && (
        <SkinWindow {...place(-379, -10, CONTENT_W)} w={CONTENT_W} h={CONTENT_H} label="Age of Mythology content">
          {() => <ContentView onClose={() => setContent(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
