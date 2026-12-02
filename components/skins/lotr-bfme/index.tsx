"use client"

// Lord of the Rings: The Battle for Middle-earth Windows Media Player skin (TheSkinsFactory for
// EA Games / New Line, Dec 2004 - Jan 2005), hand-ported from skins-src/lotr-bfme/source/
// lotr.wms + lotr.js. It is TheSkinsFactory's multi-window template (the same script as World
// of Warcraft and S.T.A.L.K.E.R.), so the controlView mailboxes, alphaBlendTo, resize grips,
// library listbox and vis overlays come from the kit's TSF template (components/wmp/tsf.tsx).
//
// Not ported: the video window and its settings remote (they only opened for video media; music
// plays here as audio), the WMP 7-9 upgrade view, CD ripping, and the file-open dialog ("Open"
// shows the library instead). The skin ships no sounds.

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { loadViewSize, useControlView } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { INFO_H, INFO_W, InfoView } from "./info-view"
import { MAIN_H, MAIN_W, MainView, type SideView } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"

const ID = assets.id

// Info pages load when that window opens; video and preview art is never shown.
const skipPreload = (name: string) =>
  name.startsWith("c_sub_") || name.startsWith("vid_") || name === "preview.png" || name === "pl_background2.png"

export default function LotrBfme({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / visViewer / infoViewer: each window's onLoad saved "true", its close
  // "false", and onLoadSkin() reopened them. The playlist doubles as the music library; whether it
  // shows is one setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // autoSizeView(): the remembered size, else the minimum (the playlist's 642 px minimum is
  // wider than its declared 602, so it always opens at least 642 wide).
  const [plSize] = useState(() => loadViewSize(ID, "plWidth", "plHeight", 642, 350))
  const [visSize] = useState(() => loadViewSize(ID, "visWidth", "visHeight", 402, 285))

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** toggleView(name, id) */
  const toggleView = (v: SideView) => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }

  // controlView: checkRemoteViewStatus() every 100 ms.
  useControlView(
    ID,
    {
      remoteCallPl: () => toggleView("pl"),
      remoteCallEq: () => toggleView("eq"),
      remoteCallVis: () => toggleView("vis"),
      remoteCallInfo: () => toggleView("info"),
      // Not in the original: the metadata text's mailbox for the album window.
      remoteCallAlbum: () => toggleView("album"),
    },
    windowManager,
  )

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }
  const views = { pl: isShown("pl"), eq: isShown("eq"), vis: isShown("vis"), info: isShown("info"), album: isShown("album") }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Lord of the Rings: The Battle for Middle-earth player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(304, -10, plSize.w)} w={plSize.w} h={plSize.h} minW={642} minH={350} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(304, 340, 348)} w={348} h={263} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-406, 20, 402)} w={402} h={320} minW={402} minH={285} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-404, 360, visSize.w)} w={visSize.w} h={visSize.h} minW={402} minH={285} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-468, -12, INFO_W)} w={INFO_W} h={INFO_H} label="Lord of the Rings Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
