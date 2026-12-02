"use client"

// Catwoman Windows Media Player skin (TheSkinsFactory for Warner Bros., 2004), hand-ported from
// skins-src/catwoman/source/catwoman.wms + catwoman.js.
//
// Not ported: the video window and its slide-out video-settings drawer (the hidden controlView
// opened it only for video files; music plays here as audio) and the file-open dialog ("Open"
// shows the library instead).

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
const MAIN_W = 368
const MAIN_H = 288
const PL_MIN = { w: 380, h: 201 }
const VIS_MIN = { w: 297, h: 201 }

/** Info pages load when that window opens; the video window's art is never needed. */
const skipPreload = (name: string) => name.startsWith("c_sub_") || name.startsWith("vid_")

/** autoSizeView(): the saved size, else the view's minimum. */
const savedSize = (wKey: string, hKey: string, min: { w: number; h: number }) => {
  const w = Number(loadPref(ID, wKey, "--"))
  const h = Number(loadPref(ID, hKey, "--"))
  return { w: w >= min.w ? w : min.w, h: h >= min.h ? h : min.h }
}

type SideView = "pl" | "eq" | "vis" | "info" | "album"

export default function Catwoman({ origin, powered, compact, windowManager }: SkinProps) {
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
  // seekStatus: true = elapsed. onLoadMain loads it inverted and then toggles it, so a fresh
  // install shows the remaining time.
  const [elapsed, setElapsed] = useBoolPref(ID, "seekStatus", false)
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

  const plSize = savedSize("plWidth", "plHeight", PL_MIN)
  const visSize = savedSize("visWidth", "visHeight", VIS_MIN)

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Catwoman player">
        {() => (
          <MainView
            windowManager={windowManager}
            powered={powered}
            playSound={playSound}
            views={views}
            elapsed={elapsed}
            setElapsed={setElapsed}
          />
        )}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(372, 10, plSize.w)} w={plSize.w} h={plSize.h} minW={PL_MIN.w} minH={PL_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(372, 220, visSize.w)} w={visSize.w} h={visSize.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {/* The album window: left of the player (where the closed-by-default info window also opens). */}
      {views.album && (
        <SkinWindow {...place(-366, 0, ALBUM_SIZE.w)} w={ALBUM_SIZE.w} h={ALBUM_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {/* The EQ sits up and to the left of the player, as in the skin's preview.png. */}
      {views.eq && (
        <SkinWindow {...place(-150, -144, EQ_W)} w={EQ_W} h={EQ_H} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} skinSounds={soundFx} setSkinSounds={setSoundFx} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-355, 6, INFO_W)} w={INFO_W} h={INFO_H} label="Catwoman information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
