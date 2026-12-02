"use client"

// Alienware Teleport Windows Media Player skin (TheSkinsFactory for Alienware, 2004; "Alienware ||
// download version"), hand-ported from skins-src/alienware-teleport/source/alienware_dl.wms +
// alienware.js.
//
// The hidden controlView (a 100 ms timer polling remoteCall* / exitView / minimizeView prefs) is
// folded into direct calls. Not ported: the video window and its settings drawer (opened only
// for video media; music plays here as audio) and the file-open dialog ("Open" shows the library).

import { useEffect } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { INFO_SIZE, InfoView } from "./info-view"
import { ART_H, ART_W, MAIN_H, MAIN_W, MainView } from "./main-view"
import { ALBUM_SIZE, AlbumView, EQ_SIZE, EqView, PL_SIZE, PlaylistView, VIS_MIN, VisView } from "./side-views"

const ID = assets.id

/**
 * Not needed to show the skin: the 1.6 MB close animation (first used when the user closes the
 * shutter), the About pages, the unused video art and the chooser preview. They load right after.
 */
const LATE = (name: string) =>
  name === "m_anim_shutter_close.gif" || name.startsWith("c_sub_") || name.startsWith("vid_") || name === "preview.png"

type SideView = "pl" | "eq" | "vis" | "info" | "album"

export default function AlienwareTeleport({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, LATE)
  // onLoadSkin() reopens the remembered windows. The playlist doubles as the music library; whether
  // it shows is one setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (art and info about the playing album): one setting for every skin, open by
  // default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // loadSoundPref(): soundFX defaults to "true".
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFx)

  useEffect(() => {
    if (!ready) return
    Object.entries(assets.images)
      .filter(([name]) => LATE(name) && !name.startsWith("vid_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [ready])

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the disc.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (ART_W - w) / 2, y: origin.y + ART_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    album: isShown("album"),
    // toggleView(): open it, or close it and clear its *Viewer pref.
    toggle: (v: SideView) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Alienware Teleport player">
        {() => <MainView windowManager={windowManager} powered={powered} soundFx={soundFx} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(345, 0, PL_SIZE.w)} w={PL_SIZE.w} h={PL_SIZE.h} minW={PL_SIZE.w} minH={PL_SIZE.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(345, 252, PL_SIZE.w)} w={PL_SIZE.w} h={PL_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {/* The album window: left of the disc (where the closed-by-default EQ also opens). */}
      {views.album && (
        <SkinWindow {...place(-395, 0, ALBUM_SIZE.w)} w={ALBUM_SIZE.w} h={ALBUM_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-395, 0, EQ_SIZE.w)} w={EQ_SIZE.w} h={EQ_SIZE.h} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} soundFx={soundFx} setSoundFx={setSoundFx} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-395, 252, INFO_SIZE.w)} w={INFO_SIZE.w} h={INFO_SIZE.h} label="Alienware Information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
