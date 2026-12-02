"use client"

// TDK Digital MixMaster Windows Media Player skin (Ilmari Heikkinen of TheSkinsFactory for TDK
// Electronics, 2001), hand-ported from skins-src/tdk-mixmaster/source/tdk.wms + tdk.js.
//
// No sounds and no hotkeys in the original. Not ported: the video window (it opened itself only
// for video; music plays here as audio), and with it the skin's resize.cur cursor; the file-open
// dialog ("Open File" opens the playlist, which doubles as the library).
//
// Added: the album window (the playing album's info and cover) in the video window's frame.

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_MIN, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { MODULE_H, MODULE_W, ModuleView } from "./module-view"

const ID = assets.id
const MAIN_W = 610
const MAIN_H = 420
/** The disc; the rest of the 610-px view is room for the EQ drawer. */
const DISC = 420
// The video window's art is left out, except the frame slices the album window borrows.
const skipPreload = (name: string) => /^video_(bg|bgmask|controls_knob)\./.test(name)

type SideView = "pl" | "info" | "album"

export default function TdkMixMaster({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plStatus / infoStatus: the main view's idea of whether each module is open, saved at shutdown
  // and reapplied by loadPrefs(). The playlist doubles as the music library; whether it shows is
  // one setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [plStatus, setPlStatus] = useLibraryWindow()
  const [infoStatus, setInfoStatus] = useBoolPref(ID, "infoStatus", false)
  // Whether each window is actually open. Hidden behaviour: a module's own ⊠ closes it without
  // telling the main view, so the next ☰ / ⓘ click only "closes" it again and a second one opens it.
  const [plOpen, setPlOpen] = useState<boolean | null>(null)
  const [infoOpen, setInfoOpen] = useState<boolean | null>(null)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl: plOpen ?? plStatus, info: infoOpen ?? infoStatus, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPlOpen, info: setInfoOpen, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the disc.
  const shown = compact ? (["album", "pl", "info"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number) =>
    compact ? { x: origin.x + (DISC - MODULE_W) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }
  const openOnly = (v: SideView) => {
    if (compact) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }

  // launchPlaylist() / launchInfo() (js:230-250).
  const launchPlaylist = () => {
    if (plStatus) {
      setPlOpen(false)
      setPlStatus(false)
    } else {
      openOnly("pl")
      setPlStatus(true)
    }
  }
  const launchInfo = () => {
    if (infoStatus) {
      setInfoStatus(false)
      setInfoOpen(false)
    } else {
      setInfoStatus(true)
      openOnly("info")
    }
  }
  // Clicking the LCD's scrolling title shows or hides the album window.
  const toggleAlbum = () => (isShown("album") ? setAlbum(false) : openOnly("album"))
  // "Open File": show the library.
  const openLibrary = () => {
    if (!open.pl) {
      openOnly("pl")
      setPlStatus(true)
    }
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="TDK Digital MixMaster player">
        {() => (
          <MainView
            windowManager={windowManager}
            launchPlaylist={launchPlaylist}
            launchInfo={launchInfo}
            openLibrary={openLibrary}
            album={isShown("album")}
            toggleAlbum={toggleAlbum}
          />
        )}
      </SkinWindow>

      {isShown("pl") && (
        <SkinWindow {...place(-165, 60)} w={MODULE_W} h={MODULE_H} label="Playlist">
          {() => <ModuleView start="pl" closeTip="Close Playlist" onClose={() => setPlOpen(false)} />}
        </SkinWindow>
      )}
      {isShown("info") && (
        <SkinWindow {...place(440, -40)} w={MODULE_W} h={MODULE_H} label="TDK Information">
          {() => <ModuleView start="info" closeTip="Close Info" onClose={() => setInfoOpen(false)} />}
        </SkinWindow>
      )}
      {/* Right of the disc, in the room the EQ drawer slides into (it stops at y 260, below the
          window; the info module, closed by default, opens over it). Phones: under the disc. */}
      {isShown("album") && (
        <SkinWindow
          {...(compact ? { x: origin.x + (DISC - ALBUM_MIN.w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + DISC + 6, y: origin.y - 54 })}
          w={ALBUM_MIN.w}
          h={ALBUM_MIN.h}
          minW={ALBUM_MIN.w}
          minH={ALBUM_MIN.h}
          label="Album"
        >
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
