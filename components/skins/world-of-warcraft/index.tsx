"use client"

// World of Warcraft Windows Media Player skin (TheSkinsFactory for Blizzard / Microsoft Games
// for Windows, 2005), hand-ported from skins-src/world-of-warcraft/source/warcraft.wms +
// warcraft.js. TheSkinsFactory's 2005 multi-window template: an invisible controlView opens
// and closes the floating windows through preference "mailboxes" (components/wmp/tsf.tsx).
//
// Not ported: the video window and its settings drawer (it only opened itself for video
// media; music plays here as audio), CD ripping, and the file-open dialog ("Open" shows the
// library instead). The skin ships no sounds.

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { loadViewSize, useControlView } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { InfoView } from "./info-view"
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"
import { ID } from "./theme"

// Info pages load when that window opens; video, CD and preview art is never shown.
const skipPreload = (name: string) =>
  name.startsWith("c_sub_") || name.startsWith("vid_") || name === "preview.png" || name === "pl_background2.png"

const MAIN_W = 303
const MAIN_H = 342

export default function WorldOfWarcraft({ origin, compact, windowManager }: SkinProps) {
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
  // autoSizeView(): remembered sizes, else the minimum. onLoadPl caps the playlist at 540 px tall.
  const [plSize] = useState(() => {
    const s = loadViewSize(ID, "plWidth", "plHeight", 453, 264)
    return { w: s.w, h: Math.min(540, s.h) }
  })
  const [visSize] = useState(() => loadViewSize(ID, "visWidth", "visHeight", 392, 264))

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
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="World of Warcraft player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(306, -6, plSize.w)} w={plSize.w} h={plSize.h} minW={453} minH={264} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(306, 262, 353)} w={353} h={219} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-396, 21, 392)} w={392} h={300} minW={392} minH={264} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-396, 250, visSize.w)} w={visSize.w} h={visSize.h} minW={392} minH={264} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-406, -24, 401)} w={401} h={360} label="World of Warcraft Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
