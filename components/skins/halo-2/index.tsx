"use client"

// Halo 2 Combat Media Player (TheSkinsFactory for Microsoft, 2004), hand-ported from
// skins-src/halo-2/source/halo2.wms + halo2.js.
//
// In the original, an invisible "controlView" is the skin's real primary window: the main
// window's buttons only set preferences (remoteCallPl, minimizeView, exitView, ...) that the
// control view polls every 100 ms to open, close or minimize windows. Here the buttons act
// directly; the ≤100 ms delay is the only visible difference.
//
// Not ported: the WMP 7-9 upgradeView (version gate), the video window and its detachable
// video-settings remote (video only; music plays here as audio), and the file-open dialog
// ("Open Media File" shows the library instead).

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref, usePref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { InfoView } from "./info-view"
import { MainView, type SideView, type Views } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
const MAIN = { w: 327, h: 294 }

/** Not needed for the first frame: info pages, video art, and images the skin never shows. */
const skipPreload = (name: string) =>
  /^(c_sub_|vid_|remote_back|m_top_|pl_back|pl_dropdown|preview)/.test(name)

/** autoSizeView(): the saved size, or the view's minimum. */
const savedSize = (raw: string, min: number) => (raw === "--" ? min : Math.max(min, Number(raw) || min))

export default function Halo2({ origin, powered, compact, windowManager }: SkinProps) {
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
  // soundFX: skin sounds on/off (EQ window's "wavelength" button). Off also shortens the intro.
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFx)
  // infoStart: false while the intro runs (onLoadSkin), true once the visor has opened.
  const [infoStart, setInfoStart] = useState(false)
  const [plW] = usePref(ID, "plWidth", "--")
  const [plH] = usePref(ID, "plHeight", "--")
  const [visW] = usePref(ID, "visWidth", "--")
  const [visH] = usePref(ID, "visHeight", "--")

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN.w - w) / 2, y: origin.y + MAIN.h + 6 } : { x: origin.x + x, y: origin.y + y }

  const views: Views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    album: isShown("album"),
    // toggleView(): close if open, otherwise open (the view's onLoad marks it open).
    toggle: (v) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
      // onLoadInfo(): imode.wav (30 s of music) when the info window opens after the intro.
      // Windows restored at startup open before that, silently.
      if (v === "info" && next && infoStart) playSound("imode.wav")
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN.w} h={MAIN.h} label="Halo 2 Combat Media Player">
        {() => (
          <MainView
            windowManager={windowManager}
            powered={powered}
            soundFx={soundFx}
            playSound={playSound}
            views={views}
            onIntroDone={() => setInfoStart(true)}
          />
        )}
      </SkinWindow>

      {views.pl && (
        <SkinWindow
          {...place(330, -150, 406)}
          w={savedSize(plW, 406)}
          h={savedSize(plH, 265)}
          minW={406}
          minH={265}
          label="Playlist"
        >
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(330, 120, 406)} w={406} h={209} label="Equalizer">
          {(win) => (
            <EqView
              win={win}
              onClose={() => setEq(false)}
              playSound={playSound}
              soundFx={soundFx}
              toggleSkinFx={() => setSoundFx(!soundFx)}
            />
          )}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow
          {...place(-410, -150, 406)}
          w={savedSize(visW, 406)}
          h={savedSize(visH, 209)}
          minW={406}
          minH={209}
          label="Visualizations"
        >
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-410, -3, 406)} w={406} h={300} minW={406} minH={265} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-410, 65, 406)} w={406} h={243} label="Halo 2 information">
          {() => <InfoView w={406} h={243} onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
