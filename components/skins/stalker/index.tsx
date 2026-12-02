"use client"

// S.T.A.L.K.E.R. Windows Media Player skin (TheSkinsFactory for THQ, built 2005, released
// with the game in 2007), hand-ported from skins-src/stalker/source/stalker_pl.wms + stalker.js.
// TheSkinsFactory's 2005 multi-window template, shared with World of Warcraft: an invisible
// controlView opens and closes the floating windows through preference "mailboxes"
// (the kit's TSF template, components/wmp/tsf.tsx).
//
// Not ported: the video window and its floating Video Settings window (they only opened
// themselves for video media; music plays here as audio), CD ripping, and the file-open dialog
// ("Open Media File" shows the library instead).

import { useCallback, useEffect, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, savePref, useBoolPref, usePref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { loadViewSize, useControlView } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, InfoView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
type SoundName = keyof typeof assets.sounds

// Video-only art is never shown.
const skipPreload = (name: string) => name.startsWith("vid_") || name === "preview.png" || name === "pl_background2.png"

const MAIN_W = 339
const MAIN_H = 288

export default function Stalker({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / visViewer / infoViewer, reopened by onLoadSkin(). The playlist doubles as
  // the music library; whether it shows is one setting for every skin (useLibraryWindow), hidden
  // until the user shows it. Nothing ever sets infoViewer.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // autoSizeView(); onLoadPl caps the playlist at 500 px tall.
  const [plSize] = useState(() => {
    const s = loadViewSize(ID, "plWidth", "plHeight", 407, 250)
    return { w: s.w, h: Math.min(500, s.h) }
  })
  const [visSize] = useState(() => loadViewSize(ID, "visWidth", "visHeight", 355, 218))

  // loadSoundPref() (on main load): skin sounds default to on. checkSoundPref(file) reads the
  // preference at the moment it plays, so a sound fired right after the EQ's toggle obeys the
  // new setting.
  const [soundFxPref, setSoundFxPref] = usePref(ID, "soundFX", "--")
  useEffect(() => {
    if (loadPref(ID, "soundFX", "--") === "--") savePref(ID, "soundFX", "true")
  }, [])
  const play = useSkinSounds(assets.sounds, true)
  const playSound = useCallback(
    (name: SoundName) => {
      if (loadPref(ID, "soundFX", "--") === "true") play(name)
    },
    [play],
  )
  const soundFx = soundFxPref === "true"
  // toggleSkinFx()
  const setSoundFx = (on: boolean) => setSoundFxPref(on ? "true" : "false")

  const open: Record<SideView | "info", boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView | "info", (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const order = ["album", "pl", "eq", "vis", "info"] as const
  const shown = compact ? order.find((v) => open[v]) : undefined
  const isShown = (v: SideView | "info") => (compact ? shown === v : open[v])

  /** toggleView(name, id) */
  const toggleView = (v: SideView | "info") => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) order.forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }

  useControlView(
    ID,
    {
      remoteCallPl: () => toggleView("pl"),
      remoteCallEq: () => toggleView("eq"),
      remoteCallVis: () => toggleView("vis"),
      remoteCallInfo: () => toggleView("info"),
      // Not in the original: the dial title's mailbox for the album window.
      remoteCallAlbum: () => toggleView("album"),
    },
    windowManager,
  )

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }
  const views = { pl: isShown("pl"), eq: isShown("eq"), vis: isShown("vis"), album: isShown("album") }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="S.T.A.L.K.E.R. player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(342, -20, plSize.w)} w={plSize.w} h={plSize.h} minW={407} minH={250} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(342, 236, 332)} w={332} h={250} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} soundFx={soundFx} setSoundFx={setSoundFx} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-364, -6, 360)} w={360} h={300} minW={355} minH={218} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-362, 20, visSize.w)} w={visSize.w} h={visSize.h} minW={355} minH={218} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {isShown("info") && (
        <SkinWindow {...place(-362, 250, 355)} w={355} h={215} label="Stalker Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
