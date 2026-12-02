"use client"

// Need For Speed Underground Windows Media Player skin (TheSkinsFactory for EA, 2003),
// hand-ported from skins-src/nfs-underground/source/nfs.wms + nfs.js.
//
// Not ported: the video window and its settings drawer (the hidden controlView opened it only
// for video files; music plays here as audio) and the file-open dialog ("Open" and L show the
// library instead).

import { useCallback, useEffect } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { resetHtcp } from "./htcp"
import { InfoView } from "./info-view"
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView, winH } from "./side-views"

const ID = assets.id
const skipPreload = (name: string) => name.startsWith("c_sub_")
/** autoSizeView(): the saved view size, else the view's minimum. */
const savedSize = (wKey: string, hKey: string, w: number, h: number) => ({
  w: Math.max(w, Number(loadPref(ID, wKey, String(w))) || w),
  h: winH(Math.max(h, Number(loadPref(ID, hKey, String(h))) || h)),
})

export default function NfsUnderground({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // Window state persists like the original's plViewer / eqViewer / visViewer / infoViewer
  // preferences. The playlist doubles as the music library; whether it shows is one setting for
  // every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (not in the original: the playing album's art and info): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const play = useSkinSounds(assets.sounds)
  // checkSoundPref(): reads the preference at call time, like the original, so the EQ's
  // skin-sound switch can confirm "on" with a click in the same handler.
  const playSound = useCallback(
    (name: keyof typeof assets.sounds) => {
      if (loadPref(ID, "soundFX", "true") === "true") play(name)
    },
    [play],
  )

  // onLoadSkin() resets the HTCP colour to 7 on every load: start fresh next time.
  useEffect(() => () => resetHtcp(), [])

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (300 - w) / 2, y: origin.y + 298 + 6 } : { x: origin.x + x, y: origin.y + y }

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

  const plSize = savedSize("plWidth", "plHeight", 350, 293)
  const visSize = savedSize("visWidth", "visHeight", 341, 230)

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={300} h={298} label="Need For Speed Underground player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(296, -12, plSize.w)} w={plSize.w} h={plSize.h} minW={350} minH={winH(293)} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(296, 214, visSize.w)} w={visSize.w} h={visSize.h} minW={341} minH={winH(230)} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-26, 292, 353)} w={353} h={winH(271)} minW={353} minH={winH(271)} label="Equalizer">
          {(win) => (
            <EqView
              win={win}
              onClose={() => setEq(false)}
              playSound={playSound}
              skinSounds={soundFx}
              setSkinSounds={setSoundFx}
            />
          )}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-346, -12, 350)} w={350} h={winH(372)} minW={341} minH={winH(293)} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-412, -20, 413)} w={413} h={winH(354)} minW={413} minH={winH(354)} label="Need For Speed information">
          {(win) => <InfoView win={win} onClose={() => setInfo(false)} powered={powered} playSound={playSound} />}
        </SkinWindow>
      )}
    </>
  )
}
