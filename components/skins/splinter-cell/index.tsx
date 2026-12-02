"use client"

// Tom Clancy's Splinter Cell Windows Media Player skin (TheSkinsFactory for Microsoft / Ubisoft,
// 2002), hand-ported from skins-src/splinter-cell/source/sc.wms + sc.js (the archive's damaged
// local header was recovered for the import).
//
// Not ported: the video window and its slide-out settings drawer (sc.js opens it only for items
// with a picture; music plays here as audio), and the file-open dialog ("Open" and L show the
// playlist, which doubles as the music library).

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, useBoolPref } from "@/components/wmp/prefs"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, InfoView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
/** Video-window art: nothing reaches it here. */
const skipPreload = (name: string) => name.startsWith("vid_") || name === "shim.png"

/** autoSizeView(): the saved size, or the view's minimum. */
const savedSize = (wKey: string, hKey: string, minW: number, minH: number) => {
  const w = Number(loadPref(ID, wKey, "--"))
  const h = Number(loadPref(ID, hKey, "--"))
  return { w: Math.max(minW, w || minW), h: Math.max(minH, h || minH) }
}

export default function SplinterCell({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // loadMainPrefs() reopens whatever was open last time. The playlist doubles as the music library;
  // whether it shows is one setting for every skin (useLibraryWindow), hidden until the user shows
  // it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (not in the original: the playing album's art and info): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()

  // No sounds, so the goggle power-up plays as soon as the art is in (no wait for `powered`).
  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (409 - w) / 2, y: origin.y + 378 + 6 } : { x: origin.x + x, y: origin.y + y }

  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    album: isShown("album"),
    /** toggleView(name, id) */
    toggle: (v: SideView) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  const plSize = savedSize("plWidth", "plHeight", 349, 399)
  const visSize = savedSize("visWidth", "visHeight", 223, 170)

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={409} h={378} label="Splinter Cell player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(413, -10, plSize.w)} {...plSize} minW={349} minH={399} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(413, -40, 518)} w={518} h={495} label="Splinter Cell information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-346, 39, 340)} w={340} h={300} minW={223} minH={170} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-229, 10, visSize.w)} {...visSize} minW={223} minH={170} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-229, 186, 223)} w={223} h={170} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
