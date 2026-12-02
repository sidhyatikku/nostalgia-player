"use client"

// The Unit Windows Media Player skin (Alfonso Roman of TheSkinsFactory for E-monee.com, 2001),
// hand-ported from skins-src/the-unit/source/unit.wms + unit.js.
//
// No sounds, no preferences, no hotkeys in the original. Not ported: the video window (it opened
// itself only for video; music plays here as audio) and the file-open dialog ("Open Files" opens
// the playlist, which doubles as the library). The playlist / InfoMode open state is remembered
// as a web-port convenience; the original opened neither at start-up, and neither does this.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { INFO_H, INFO_W, InfoView } from "./info-view"
import { MainView } from "./main-view"
import { AlbumView, PL_H, PL_W, PlaylistView } from "./playlist-view"

const ID = assets.id
const MAIN_W = 530
const MAIN_H = 347

type SideView = "pl" | "info" | "album"

export default function TheUnit({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The playlist doubles as the music library. Unlike the 2003+ TSF skins it starts closed, as in
  // the original: the 530-px-wide main window leaves no room beside it on a typical desk, so an
  // open playlist would cover the screen. ⏏ (Open Files) and ☰ open it.
  const [pl, setPl] = useBoolPref(ID, "plViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }
  // theme.openview(): opens the view (it never toggles; each window has its own ×).
  const openView = (v: SideView) => {
    if (compact) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }
  // The album window's title toggle (not in the original).
  const toggleAlbum = () => (isShown("album") ? setAlbum(false) : openView("album"))

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="The Unit player">
        {() => (
          <MainView
            windowManager={windowManager}
            openPlaylist={() => openView("pl")}
            openInfo={() => openView("info")}
            album={isShown("album")}
            toggleAlbum={toggleAlbum}
          />
        )}
      </SkinWindow>

      {isShown("pl") && (
        <SkinWindow {...place(500, 150, PL_W)} w={PL_W} h={PL_H} minW={PL_W} minH={PL_H} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow {...place(-370, 12, PL_W)} w={PL_W} h={PL_H} minW={PL_W} minH={PL_H} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {isShown("info") && (
        <SkinWindow {...place(-300, 120, INFO_W)} w={INFO_W} h={INFO_H} label="E-moneeNtertainment InfoMode">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
