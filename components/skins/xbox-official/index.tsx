"use client"

// Official Xbox Skin for Windows Media Player (TheSkinsFactory for Microsoft, 2002; by
// D. Parise & A. Roman), hand-ported from skins-src/xbox-official/source/xbox.wms + xbox.js.
// "because we love xbox, and xbox loves us..." (xbox.js header)
//
// The skin has no sounds, so its intro runs as soon as it loads.
// Not ported: the video window with its settings drawer (it only opened for video; music plays
// here as audio) and the file-open dialog ("Open File" shows the library instead).

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref, usePref } from "@/components/wmp/prefs"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { AlbumView, ContentView, PlaylistView } from "./side-views"

const ID = assets.id
const MAIN = { w: 350, h: 216 }

/** Not needed for the first frame: the video window's art and the XBOX Info pages. */
const skipPreload = (name: string) => /^(x_vid_drawer|x_d_|vid_thumb|x_logo|c_|winmedia|xbox_text)/.test(name)

/** onLoadPL(): the saved size, if any. */
const savedSize = (raw: string, fallback: number, min: number) =>
  raw === "--" ? fallback : Math.max(min, Number(raw) || fallback)

export default function XboxOfficial({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / contentViewer / eqViewer preferences, as in the original. The playlist doubles as
  // the music library; whether it shows is one setting for every skin (useLibraryWindow), hidden
  // until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [content, setContent] = useBoolPref(ID, "contentViewer", false)
  const [eqViewer, setEqViewer] = useBoolPref(ID, "eqViewer", false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  const [plW] = usePref(ID, "PlaylistWidth", "--")
  const [plH] = usePref(ID, "PlaylistHeight", "--")

  if (!ready) return null

  // Compact (phone) layout: one side window at a time (the album window first), under the main window.
  const shown = compact ? (["album", "pl", "content"] as const).find((v) => ({ album, pl, content })[v]) : undefined
  const showAlbum = compact ? shown === "album" : album
  const showPl = compact ? shown === "pl" : pl
  const showContent = compact ? shown === "content" : content
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN.w - w) / 2, y: origin.y + MAIN.h + 6 } : { x: origin.x + x, y: origin.y + y }

  // togglePL() / toggleContent(): close if open, otherwise open.
  const togglePL = () => {
    if (compact && !showPl) {
      setContent(false)
      setAlbum(false)
    }
    setPl(!showPl)
  }
  const toggleContent = () => {
    if (compact && !showContent) {
      setPl(false)
      setAlbum(false)
    }
    setContent(!showContent)
  }
  const toggleAlbum = () => {
    if (compact && !showAlbum) {
      setPl(false)
      setContent(false)
    }
    setAlbum(!showAlbum)
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN.w} h={MAIN.h} label="Official Xbox Skin for Windows Media Player">
        {() => (
          <MainView
            windowManager={windowManager}
            eqViewer={eqViewer}
            setEqViewer={setEqViewer}
            togglePL={togglePL}
            toggleContent={toggleContent}
            openLibrary={() => showPl || togglePL()}
            album={showAlbum}
            toggleAlbum={toggleAlbum}
          />
        )}
      </SkinWindow>

      {showPl && (
        <SkinWindow
          {...place(356, -100, 448)}
          w={savedSize(plW, 448, 438)}
          h={savedSize(plH, 316, 316)}
          minW={438}
          minH={316}
          label="Playlist"
        >
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {showAlbum && (
        <SkinWindow {...place(-406, -50, 400)} w={400} h={316} minW={393} minH={310} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {showContent && (
        <SkinWindow {...place(-404, -100, 398)} w={398} h={316} label="XBOX Info">
          {() => <ContentView onClose={() => setContent(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
