"use client"

// XBOX Music Mixer Windows Media Player skin (TheSkinsFactory for Microsoft, 2003), hand-ported
// from skins-src/xbox-music-mixer/source/mmixer.wms + mmixer.js. TheSkinsFactory's controller
// template: an invisible controlView opens and closes the floating windows through preference
// "mailboxes" (components/wmp/tsf.tsx), and the main window's colour button
// switches every window between two themes (extras.tsx).
//
// Not ported: the video window with its zoom and settings drawer (it only opened for video
// media; music plays here as audio) and the file-open dialog ("Open Media File" / L show the
// library instead). The skin ships no sounds.

import { useEffect, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { savePref, useBoolPref } from "@/components/wmp/prefs"
import { loadViewSize, useControlView } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { ID } from "./extras"
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"

const MAIN_W = 344
const MAIN_H = 422
/** The painted part of the main window (main_back.png). */
const ART_W = 202
const ART_H = 411

/** The side windows, plus the album window (not in the original). */
type View = SideView | "album"

// Video art and the chooser preview are never shown.
const skipPreload = (name: string) => name.startsWith("vid_") || name === "preview.png"

export default function XboxMusicMixer({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / visViewer: each window's onLoad saved "true", its × "false", and
  // onLoadSkin() reopened them. The playlist doubles as the music library; whether it shows is one
  // setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // autoSizeView(): the saved size, else the view's minimum.
  const [plSize] = useState(() => loadViewSize(ID, "plWidth", "plHeight", 363, 354))
  const [visSize] = useState(() => loadViewSize(ID, "visWidth", "visHeight", 280, 350))

  // onLoadSkin() opens eqView a second time without checking its pref: the EQ always opens.
  useEffect(() => savePref(ID, "eqViewer", "true"), [])

  const open: Record<View, boolean> = { pl, eq, vis, album }
  const setOpen: Record<View, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: View) => (compact ? shown === v : open[v])

  /** toggleView(name, id) (js:419-428) */
  const toggleView = (v: View) => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) (Object.keys(setOpen) as View[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }

  // checkViewStatus() (js:87-125). remoteCallInfo / remoteCallMeta point at views this skin
  // doesn't have, so they're left out.
  useControlView(
    ID,
    {
      remoteCallPl: () => toggleView("pl"),
      remoteCallEq: () => toggleView("eq"),
      remoteCallVis: () => toggleView("vis"),
    },
    windowManager,
  )

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (ART_W - w) / 2, y: origin.y + ART_H + 6 } : { x: origin.x + x, y: origin.y + y }
  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    album: isShown("album"),
    openLibrary: () => isShown("pl") || toggleView("pl"),
    toggleAlbum: () => toggleView("album"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="XBOX Music Mixer player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(206, 0, plSize.w)} w={plSize.w} h={plSize.h} minW={363} minH={354} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(206, 244, 265)} w={265} h={207} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-324, 0, 320)} w={320} h={420} minW={280} minH={350} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-284, 40, visSize.w)} w={visSize.w} h={visSize.h} minW={280} minH={350} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
    </>
  )
}

