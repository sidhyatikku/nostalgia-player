"use client"

// Tomb Raider: The Cradle of Life Windows Media Player skin (Petrol Designs for Paramount, 2003),
// hand-ported from skins-src/tomb-raider-2/source/tombraider.wms + tombraider.js. A chrome machine
// holding a burning orb, with playlist, visualization, equalizer and web-links windows.
//
// Not ported: the video window (music plays here as audio) and the file-open dialog ("Open
// File" opens the playlist window instead). The skin has no sounds or hotkeys.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useBoolPref } from "@/components/wmp/prefs"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { LinksView, type SideView } from "./links"
import { MAIN_H, MAIN_W, MainView } from "./main-view"
import { AlbumView, EqView, FRAME_MIN, loadFrameSize, PlaylistView, VisView } from "./side-views"

const ID = assets.id

export default function TombRaider({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // skin_init(): every view whose "<x>Viewer" preference is "true" reopens at load. Each view's
  // onLoad stores "true" and its close button "false".
  const [pl, setPl] = useLibraryWindow()
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [eq, setEq] = useBoolPref(ID, "EQViewer", false)
  const [links, setLinks] = useBoolPref(ID, "webViewer", false)
  // The album window (not in the original: the playing album's art and info): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, vis, eq, links, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, vis: setVis, eq: setEq, links: setLinks, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "eq", "vis", "links"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  /** theme.openView(id): opens the view (or leaves it open). */
  const openView = (v: SideView) => {
    if (compact) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](true)
  }
  /** The now-playing line shows or hides the album window (the original's views only open). */
  const toggleAlbum = () => (isShown("album") ? setAlbum(false) : openView("album"))

  const plSize = loadFrameSize("PlaylistWidth", "PlaylistHeight")
  const visSize = loadFrameSize("visWidth", "visHeight")

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Tomb Raider player">
        {() => <MainView windowManager={windowManager} openView={openView} album={isShown("album")} toggleAlbum={toggleAlbum} />}
      </SkinWindow>

      {isShown("pl") && (
        <SkinWindow {...place(MAIN_W + 6, -20, plSize.w)} w={plSize.w} h={plSize.h} minW={FRAME_MIN.w} minH={FRAME_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {isShown("vis") && (
        <SkinWindow {...place(MAIN_W + 6, 200, visSize.w)} w={visSize.w} h={visSize.h} minW={FRAME_MIN.w} minH={FRAME_MIN.h} label="Visualizer">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {isShown("eq") && (
        <SkinWindow {...place(-40, MAIN_H + 4, 414)} w={414} h={230} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow {...place(-346, 20, 340)} w={340} h={310} minW={FRAME_MIN.w} minH={FRAME_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {isShown("links") && (
        <SkinWindow {...place(-378, 40, 372)} w={372} h={254} label="Weblinks">
          {() => <LinksView onClose={() => setLinks(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
