"use client"

// WALL-E Windows Media Player skin (TheSkinsFactory for Disney/Pixar, 2008), hand-ported from
// skins-src/wall-e/source/wall-e.wms + wall-e.js. TheSkinsFactory's later template: previewView
// (preview.js) sends WMP 11 to an invisible controlView, whose 100 ms timer opens mainView on
// its second tick (the delayPop mailbox) and then minimizes / closes the skin when mainView posts
// minimizeView / exitView (the kit's TSF controlView, components/wmp/tsf.tsx). One resizable
// window with three colour themes (WALL-E, EVE, BnL); see docs/skin-specs/wall-e.md.
//
// Not ported: previewView's version gate and upgradeView (WMP 7-10 only), the video window
// (vidSub, btnZoom's 75 / 100 / 150 / 200 % snapping and the resize corner, which only work for
// video; music plays here as audio) and the file-open dialog ("Open Media File" opens the
// library window instead). Added: the album window and that library window, both in the main
// window's frame.

import { useEffect, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { useControlView } from "@/components/wmp/tsf"
import { ALBUM_WINDOW_LABEL, SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_W, AlbumView, albumHeight } from "./album-view"
import { assets } from "./assets.gen"
import { FRAME_MIN, ID, MAIN_H, MAIN_W, useColorState } from "./frame"
import { LIB_SIZE, LibraryView } from "./library-view"
import { MainView } from "./main-view"

// upgradeView's art (WMP 7-10) and the chooser thumbnail are never shown.
const skipPreload = (name: string) => name.startsWith("wmp_") || name === "preview.png"

type SideView = "album" | "lib"

export default function WALLE({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // theme.openView('mainView'), on the controlView's second tick.
  const [mainOpen, setMainOpen] = useState(false)
  // The album window: one setting for every skin, open by default (docs/album-window.md).
  const [album, setAlbum] = useAlbumWindow()
  // The library window (the Open button's file dialog), remembered like the template's plViewer.
  const [lib, setLib] = useLibraryWindow()
  const [libSize] = useState(() => {
    const w = Number(loadPref(ID, "plWidth", "--"))
    const h = Number(loadPref(ID, "plHeight", "--"))
    return { w: w >= FRAME_MIN.w ? w : LIB_SIZE.w, h: h >= FRAME_MIN.h ? h : LIB_SIZE.h }
  })
  const c = useColorState()

  // onLoadSkin() (js:255-277): vidViewer / exitView = "false" (the kit), delayPop = "true". Its
  // reopening of visView / infoView / metaView is a template leftover: this .wms has no such views.
  useEffect(() => {
    savePref(ID, "delayPop", "true")
  }, [])
  // checkRemoteViewStatus() every 100 ms: the first tick only ran onChangeControlPlayerState()
  // (the video window's auto-open, commented out in this skin); from the second on, delayPop opens
  // mainView once, minimizeView minimizes and exitView closes the skin. The remoteCallPl / Vis /
  // Info / VidRemote mailboxes it also polls have no views in this skin and nothing posts them.
  useControlView(ID, { delayPop: () => setMainOpen(true) }, windowManager)

  if (!ready || !mainOpen) return null

  const open: Record<SideView, boolean> = { album, lib }
  // Compact (phone) layout: one side window at a time under the main window, the album window
  // first (closing it brings the library back; View Album swaps them again).
  const shown = compact ? (["album", "lib"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const openLibrary = () => {
    if (isShown("lib")) return
    if (compact) setAlbum(false)
    setLib(true)
  }
  const toggleAlbum = () => setAlbum(!isShown("album"))

  const albumH = albumHeight(c, ALBUM_W)

  return (
    <>
      {/* The main window opens at the stage's origin, so the stage keeps it centred. */}
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="WALL-E player">
        {() => (
          <MainView windowManager={windowManager} albumOpen={isShown("album")} toggleAlbum={toggleAlbum} openLibrary={openLibrary} />
        )}
      </SkinWindow>
      {isShown("lib") && (
        <SkinWindow
          {...place(-libSize.w - 8, 0, libSize.w)}
          w={libSize.w}
          h={libSize.h}
          minW={FRAME_MIN.w}
          minH={FRAME_MIN.h}
          label="Media Library"
        >
          {(win) => <LibraryView win={win} onClose={() => setLib(false)} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow
          {...place(MAIN_W + 8, Math.round((MAIN_H - albumH) / 2), ALBUM_W)}
          w={ALBUM_W}
          h={albumH}
          minW={FRAME_MIN.w}
          minH={FRAME_MIN.h}
          label={ALBUM_WINDOW_LABEL}
        >
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
