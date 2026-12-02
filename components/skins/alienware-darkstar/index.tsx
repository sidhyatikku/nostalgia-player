"use client"

// Alienware Darkstar Windows Media Player skin (TheSkinsFactory for Alienware, 2005), hand-ported
// from skins-src/alienware-darkstar/source/aw_dark.wms + dark.js. TheSkinsFactory's 2005
// multi-window template, shared with World of Warcraft and S.T.A.L.K.E.R.: an invisible
// controlView opens and closes the floating windows through preference "mailboxes"
// (the kit's TSF template, components/wmp/tsf.tsx).
//
// Not ported: the video window and its settings drawer (they only opened themselves for video
// media; music plays here as audio) and the file-open dialog ("Open Media File" and L show the
// library instead).

import { useCallback, useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, savePref, useBoolPref, usePref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { useHotkeys } from "@/components/wmp/timers"
import { loadViewSize, remoteCall, useControlView } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView, type SideView, type SoundName } from "./main-view"
import { ALBUM_MIN, ALBUM_SIZE, AlbumView, EQ_SIZE, EqView, PL_MIN, PlaylistView, VIS_MIN, VisView } from "./side-views"

const ID = assets.id
const MAIN = 456

// The shutter frames load on their own (extras.tsx); video-only art is never shown.
const skipPreload = (name: string) =>
  /^shutter_f\d+\.png$/.test(name) || name.startsWith("vid_") || name === "shim.png" || name === "preview.png"

export default function AlienwareDarkstar({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  const player = usePlayer()
  // onLoadSkin() reopens the remembered windows. The playlist doubles as the music library; whether
  // it shows is one setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // autoSizeView(): the saved playlist / vis sizes, else their minimums.
  const [plSize] = useState(() => loadViewSize(ID, "plWidth", "plHeight", PL_MIN.w, PL_MIN.h))
  const [visSize] = useState(() => loadViewSize(ID, "visWidth", "visHeight", VIS_MIN.w, VIS_MIN.h))

  // loadSoundPrefValue() (mainStartUp): skin sounds default to on. checkSoundPref(file) reads the
  // preference at the moment it plays.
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
  // toggleSkinFx()
  const toggleSkinFx = () => setSoundFxPref(loadPref(ID, "soundFX", "--") === "true" ? "false" : "true")

  const open: Record<SideView, boolean> = { pl, eq, vis, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const order = ["album", "pl", "eq", "vis"] as const
  const shown = compact ? order.find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** toggleView(name, id) */
  const toggleView = (v: SideView) => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) order.forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }

  // checkViewStatus(): remoteCallInfo is polled too, but there is no info window to open.
  useControlView(
    ID,
    {
      remoteCallPl: () => toggleView("pl"),
      remoteCallEq: () => toggleView("eq"),
      remoteCallVis: () => toggleView("vis"),
      remoteCallInfo: () => {},
      // Not in the original: the metadata text's mailbox for the album window.
      remoteCallAlbum: () => toggleView("album"),
    },
    windowManager,
  )

  const openLibrary = () => isShown("pl") || remoteCall(ID, "remoteCallPl")

  // viewHotKeys(), on every view: Winamp's Z/X/C/V/B, and L for openFile().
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
        openLibrary()
        break
    }
  })

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN - w) / 2, y: origin.y + MAIN + 6 } : { x: origin.x + x, y: origin.y + y }
  const views = { pl: isShown("pl"), eq: isShown("eq"), vis: isShown("vis"), album: isShown("album"), openLibrary }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN} h={MAIN} label="Alienware Darkstar player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(448, 40, plSize.w)} w={plSize.w} h={plSize.h} minW={PL_MIN.w} minH={PL_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(448, 266, EQ_SIZE.w)} w={EQ_SIZE.w} h={EQ_SIZE.h} label="Equalizer">
          {() => (
            <EqView
              onClose={() => setEq(false)}
              playSound={playSound}
              soundFx={soundFxPref === "true"}
              toggleSkinFx={toggleSkinFx}
            />
          )}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow
          {...place(-352, 78, ALBUM_SIZE.w)}
          w={ALBUM_SIZE.w}
          h={ALBUM_SIZE.h}
          minW={ALBUM_MIN.w}
          minH={ALBUM_MIN.h}
          label="Album"
        >
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-332, 150, visSize.w)} w={visSize.w} h={visSize.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
    </>
  )
}

