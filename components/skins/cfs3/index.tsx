"use client"

// Combat Flight Simulator 3 Windows Media Player skin (TheSkinsFactory for Microsoft Game
// Studios, 2002), hand-ported from skins-src/cfs3/source/cfs3.wms + cfs3.js. An early TSF
// template without a controller view: the cowling buttons open the other windows directly, and
// loadGlobalPrefs() reopens them with the skin.
//
// Not ported: the video window with its zoom and settings drawer (it only opened for video
// media; music plays here as audio) and the file-open dialog ("Open File" / L show the library
// instead). The skin ships no sounds.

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
const MAIN_W = 584
const MAIN_H = 321

// Content pages load when that window opens; video art and the chooser preview are never shown.
const skipPreload = (name: string) =>
  /^content_(about|shot|unit)_\d+\.jpg$/.test(name) ||
  (name.startsWith("vid_") && !/^vid_(top|bottom|left|right)_|^vid_close_/.test(name)) ||
  name === "preview.jpg" ||
  name === "transparent.gif"

export default function CombatFlightSimulator3({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / contentViewer: each window's onLoad saved "true", its × "false", and
  // loadGlobalPrefs() reopened them. The playlist doubles as the music library; whether it shows is
  // one setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [content, setContent] = useBoolPref(ID, "contentViewer", false)
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // loadPlPrefs(): PlaylistWidth / PlaylistHeight, else the 380x295 minimum.
  const [plSize] = useState(() => loadViewSize(ID, "PlaylistWidth", "PlaylistHeight", 380, 295))

  const open: Record<SideView, boolean> = { pl, eq, content, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, content: setContent, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const shown = compact ? (["album", "pl", "content", "eq"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** togglePL() / toggleEQ() / toggleContent() (js:400-416, 505-512) */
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
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Combat Flight Simulator 3 player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {isShown("pl") && (
        <SkinWindow {...place(102, 316, plSize.w)} w={plSize.w} h={plSize.h} minW={380} minH={295} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {isShown("eq") && (
        <SkinWindow {...place(490, 316, 300)} w={300} h={151} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow {...place(588, 10, 360)} w={360} h={300} minW={340} minH={260} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {isShown("content") && (
        <SkinWindow {...place(-300, -60, CONTENT_W)} w={CONTENT_W} h={CONTENT_H} label="Combat Flight Simulator 3 content">
          {() => <ContentView onClose={() => setContent(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
