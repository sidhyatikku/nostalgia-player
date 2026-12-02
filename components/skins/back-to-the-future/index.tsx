"use client"

// Back to the Future Trilogy Windows Media Player skin (TheSkinsFactory for Universal, 2002),
// hand-ported from skins-src/back-to-the-future/source/bttf.wms + bttf.js. TSF's 2002 template:
// no controlView; the main view opens and closes the other windows itself (toggleView).
//
// Not ported: the video window and its settings drawer (opened only for video media; music plays
// here as audio) and the file-open dialog ("Open Media File" and L show the library instead).

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { useHotkeys } from "@/components/wmp/timers"
import { loadViewSize } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { INFO_SIZE, InfoView } from "./info-view"
import { MainView, type SideView } from "./main-view"
import { ALBUM_MIN, ALBUM_SIZE, AlbumView, PL_DEFAULT, PL_MIN, PlaylistView, VIS_DEFAULT, VIS_MIN, VisView } from "./side-views"

const ID = assets.id
const MAIN_W = 490
const MAIN_H = 260

// Info pages load when that window opens; video-only art is never shown.
const skipPreload = (name: string) => name.startsWith("c_sub_") || name.startsWith("vid_")

/** autoSizeView-style: the saved size (at least the minimum), else the default. */
function savedSize(wKey: string, hKey: string, def: { w: number; h: number }, min: { w: number; h: number }) {
  const s = loadViewSize(ID, wKey, hKey, 0, 0)
  return { w: s.w > 0 ? Math.max(min.w, s.w) : def.w, h: s.h > 0 ? Math.max(min.h, s.h) : def.h }
}

export default function BackToTheFuture({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  const player = usePlayer()
  // loadMainPrefs() reopens the remembered windows. The playlist doubles as the music library;
  // whether it shows is one setting for every skin (useLibraryWindow), hidden until the user shows
  // it.
  const [pl, setPl] = useLibraryWindow()
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // loadPlPrefs() / loadVisPrefs(): PlaylistWidth/Height, visWidth/Height.
  const [plSize] = useState(() => savedSize("PlaylistWidth", "PlaylistHeight", PL_DEFAULT, PL_MIN))
  const [visSize] = useState(() => savedSize("visWidth", "visHeight", VIS_DEFAULT, VIS_MIN))

  const open: Record<SideView, boolean> = { pl, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const order = ["album", "pl", "info", "vis"] as const
  const shown = compact ? order.find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** toggleView(name, id) */
  const toggle = (v: SideView) => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) order.forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }
  const openLibrary = () => isShown("pl") || toggle("pl")

  // viewHotKeys(), on every view: Z/X/C/V/B and L (openFile()). P and F have empty cases.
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
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }
  const views = { pl: isShown("pl"), vis: isShown("vis"), info: isShown("info"), album: isShown("album"), toggle, openLibrary }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Back to the Future Trilogy player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(-35, 266, plSize.w)} w={plSize.w} h={plSize.h} minW={PL_MIN.w} minH={PL_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(494, -60, visSize.w)} w={visSize.w} h={visSize.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow
          {...place(-376, -50, ALBUM_SIZE.w)}
          w={ALBUM_SIZE.w}
          h={ALBUM_SIZE.h}
          minW={ALBUM_MIN.w}
          minH={ALBUM_MIN.h}
          label="Album"
        >
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(494, 250, INFO_SIZE.w)} w={INFO_SIZE.w} h={INFO_SIZE.h} label="Back To The Future Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
