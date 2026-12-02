"use client"

// Batman Begins Windows Media Player skin (TheSkinsFactory for Warner Bros., 2005), hand-ported
// from skins-src/batman-begins/source/batman.wms + batman.js.
//
// Not ported: the video window and its "video remote" (the hidden controlView opened them only
// for video files; music plays here as audio), the playlist's CD-rip mode, and the file-open
// dialog ("Open" shows the library instead).

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { INFO_H, INFO_W, InfoView } from "./info-view"
import { MainView } from "./main-view"
import { ALBUM_SIZE, AlbumView, EQ_H, EQ_W, EqView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
const MAIN_W = 339
const MAIN_H = 374
const PL_MIN = { w: 468, h: 239 }
const VIS_MIN = { w: 369, h: 239 }

/**
 * Frame sequences (intro, shutter, radar, hover glows) load progressively in the main view;
 * only the intro's first frame is needed up front. Info pages load when that window opens.
 */
const skipPreload = (name: string) =>
  (/^(png8|shutter|runtime|hover)\//.test(name) && name !== "png8/intro_f1.png") || name.startsWith("c_sub_")

/** autoSizeView(): the saved size, else the view's minimum. */
const savedSize = (wKey: string, hKey: string, min: { w: number; h: number }, maxH = Infinity) => {
  const w = Number(loadPref(ID, wKey, "--"))
  const h = Number(loadPref(ID, hKey, "--"))
  return { w: w >= min.w ? w : min.w, h: Math.min(maxH, h >= min.h ? h : min.h) }
}

type SideView = "pl" | "eq" | "vis" | "info" | "album"

export default function BatmanBegins({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // Window state persists like the original's plViewer / eqViewer / visViewer / infoViewer
  // preferences. The playlist doubles as the music library; whether it shows is one setting for
  // every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (art and info about the playing album): one setting for every skin, open by
  // default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const [remaining, setRemaining] = useBoolPref(ID, "seekStatus", false)
  const playSound = useSkinSounds(assets.sounds, soundFx)

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    album: isShown("album"),
    toggle: (v: SideView) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  // onLoadPl caps the playlist at 500 px high ("fix a listbox issue").
  const plSize = savedSize("plWidth", "plHeight", PL_MIN, 500)
  const visSize = savedSize("visWidth", "visHeight", VIS_MIN)

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Batman Begins player">
        {() => (
          <MainView
            windowManager={windowManager}
            powered={powered}
            playSound={playSound}
            views={views}
            remaining={remaining}
            setRemaining={setRemaining}
          />
        )}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(342, 0, plSize.w)} w={plSize.w} h={plSize.h} minW={PL_MIN.w} minH={PL_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(342, 250, visSize.w)} w={visSize.w} h={visSize.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {/* The album window: left of the dome (where the closed-by-default info window also opens). */}
      {views.album && (
        <SkinWindow {...place(-375, 0, ALBUM_SIZE.w)} w={ALBUM_SIZE.w} h={ALBUM_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-25, MAIN_H, EQ_W)} w={EQ_W} h={EQ_H} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} skinSounds={soundFx} setSkinSounds={setSoundFx} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-410, -30, INFO_W)} w={INFO_W} h={INFO_H} label="Batman Begins information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
