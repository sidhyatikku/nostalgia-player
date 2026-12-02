"use client"

// T3: Skynet Media Player (TheSkinsFactory, 2003), hand-ported from
// skins-src/t3-skynet/source/t3.wms + t3.js. Research notes: docs/skin-specs/t3-skynet.md.
//
// Not ported: the video window (opened only for video files; music plays here as audio), the
// WMP 7/8 "upgrade" view (this player always passes the version check) and the file-open
// dialog (the folder button, mini open and the L hotkey show the library instead).

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { useHotkeys } from "@/components/wmp/timers"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { INFO_H, INFO_W, InfoView } from "./info-view"
import { MainView, type SideView, type Views } from "./main-view"
import { MiniView } from "./mini-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
const MAIN_W = 317
const MAIN_H = 330
const skipPreload = (name: string) => name.startsWith("c_sub_")

export default function T3Skynet({ origin, powered, compact, windowManager }: SkinProps) {
  const player = usePlayer()
  const ready = useImagesReady(assets.images, skipPreload)
  // loadMainPrefs() reopens whatever the xxxViewer preferences say was open. The playlist doubles
  // as the music library; whether it shows is one setting for every skin (useLibraryWindow), hidden
  // until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (not in the original: the playing album's art and info): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // loadSoundPrefValue(): skin sounds default to on.
  const [soundFX, setSoundFX] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFX)
  // theme.currentViewID: "mainView" or "miniView". Not persisted: the skin always loads main.
  const [mini, setMini] = useState(false)

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const mainH = mini ? 81 : MAIN_H
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + mainH + 6 } : { x: origin.x + x, y: origin.y + y }

  const views: Views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    album: isShown("album"),
    // toggleView(name, id)
    toggle: (v) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  // viewHotKeys(), on every view: Winamp's Z X C V B, plus L for "open".
  useHotkeys(ready, (e) => {
    switch (e.key.toLowerCase()) {
      case "z":
        player.previous()
        break
      case "x":
        player.play()
        break
      case "c":
        player.pause()
        break
      case "v":
        player.stop()
        break
      case "b":
        player.next()
        break
      case "l":
        views.openLibrary()
        break
    }
  })

  if (!ready) return null

  return (
    <>
      {mini ? (
        <SkinWindow key="mini" x={origin.x + (MAIN_W - 400) / 2} y={origin.y} w={400} h={81} label="T3 mini player">
          {() => <MiniView playSound={playSound} views={views} windowManager={windowManager} onMain={() => setMini(false)} />}
        </SkinWindow>
      ) : (
        <SkinWindow key="main" x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="T3: Skynet Media Player">
          {() => (
            <MainView
              powered={powered}
              playSound={playSound}
              views={views}
              windowManager={windowManager}
              onMini={() => setMini(true)}
            />
          )}
        </SkinWindow>
      )}

      {views.pl && (
        <SkinWindow {...place(323, -10, 414)} w={414} h={237} minW={414} minH={237} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-285, 0, 279)} w={279} h={210} minW={279} minH={210} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-346, 15, 340)} w={340} h={300} minW={279} minH={245} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(323, 233, 414)} w={414} h={237} label="Equalizer">
          {() => (
            <EqView onClose={() => setEq(false)} playSound={playSound} skinSounds={soundFX} setSkinSounds={setSoundFX} />
          )}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-430, 215, INFO_W)} w={INFO_W} h={INFO_H} label="T3 Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
