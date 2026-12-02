"use client"

// The Last Samurai Windows Media Player skin (TheSkinsFactory for Warner Bros., 2003),
// hand-ported from skins-src/last-samurai/source/samurai_e.wms + samurai.js. TheSkinsFactory's
// 2003 WMP 9 template: an invisible controlView opens and closes the floating windows through
// preference "mailboxes" (the same protocol as World of Warcraft, so its useControlView,
// alphaBlendTo and resize grip come from the kit's TSF template, components/wmp/tsf.tsx).
//
// Not ported: the video window and its settings drawer (they only opened for video media; music
// plays here as audio) and the file-open dialog ("Open" and L show the library instead).

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { sideOpenByDefault, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { loadViewSize, useControlView } from "@/components/wmp/tsf"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { ID } from "./frame"
import { INFO_H, INFO_W, InfoView } from "./info-view"
import { MAIN_H, MAIN_W, MainView, type SideView } from "./main-view"
import { AlbumView, EqView, MetaView, PlaylistView, VisView } from "./side-views"

// Info pages load when that window opens; video and preview art is never shown.
const skipPreload = (name: string) => name.startsWith("c_sub_") || name.startsWith("vid") || name === "preview.png"

export default function LastSamurai({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / visViewer / infoViewer / metaViewer: each window's onLoad saved "true",
  // its close "false", and onLoadSkin() reopened them. The metadata window is the skin's only
  // track/time display, so it starts open on desktop (closed on phones and tablets). The playlist
  // (the music library) is one setting for every skin (useLibraryWindow), hidden until the user
  // shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  const [meta, setMeta] = useBoolPref(ID, "metaViewer", sideOpenByDefault())
  // The album window (not in the original: art and info about the playing album): one setting
  // for every skin, open by default; the stage's album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  // soundFX: loadSoundPrefValue() saves "true" on the first run; the EQ's first button flips it.
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFx)
  // autoSizeView(): the remembered size, else the minimum.
  const [plSize] = useState(() => loadViewSize(ID, "plWidth", "plHeight", 387, 323))
  const [visSize] = useState(() => loadViewSize(ID, "visWidth", "visHeight", 321, 300))

  const open: Record<SideView, boolean> = { pl, eq, vis, info, meta, album }
  const setOpen: Record<SideView, (b: boolean) => void> = {
    pl: setPl,
    eq: setEq,
    vis: setVis,
    info: setInfo,
    meta: setMeta,
    album: setAlbum,
  }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first, so the stage's album button swaps it with the playlist.
  const shown = compact ? (["album", "pl", "meta", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** toggleView(name, id) */
  const toggleView = (v: SideView) => {
    if (isShown(v)) return setOpen[v](false)
    if (compact) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }

  // controlView: checkViewStatus() every 100 ms.
  useControlView(
    ID,
    {
      remoteCallPl: () => toggleView("pl"),
      remoteCallEq: () => toggleView("eq"),
      remoteCallVis: () => toggleView("vis"),
      remoteCallInfo: () => toggleView("info"),
      remoteCallMeta: () => toggleView("meta"),
      // Not in the original: the metadata window's track text toggles the album window.
      remoteCallAlbum: () => toggleView("album"),
    },
    windowManager,
  )

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }
  const views: Record<SideView, boolean> = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    meta: isShown("meta"),
    album: isShown("album"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="The Last Samurai player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.meta && (
        <SkinWindow {...place(-40, 300, 138)} w={138} h={150} label="Metadata">
          {() => <MetaView album={views.album} />}
        </SkinWindow>
      )}
      {views.pl && (
        <SkinWindow {...place(348, -10, plSize.w)} w={plSize.w} h={plSize.h} minW={387} minH={323} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(352, 240, 282)} w={282} h={265} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} skinSounds={soundFx} setSkinSounds={setSoundFx} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-384, -30, 380)} w={380} h={380} minW={345} minH={340} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-372, 300, visSize.w)} w={visSize.w} h={visSize.h} minW={321} minH={300} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-382, -20, INFO_W)} w={INFO_W} h={INFO_H} label="The Last Samurai Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
