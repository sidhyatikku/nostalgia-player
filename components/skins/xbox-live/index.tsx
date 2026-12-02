"use client"

// Xbox: Live Remix (TheSkinsFactory for Microsoft, January 2003), hand-ported from
// skins-src/xbox-live/source/xlive.wms + xlive.js. "Original Graphics by D. Parise, Remixed and
// Additional Graphics by A. Roman, Custom Animations by Stefano and Full Recode by A. Roman."
//
// A remix of the Official Xbox skin, but recoded: the Official skin's X-key easter egg
// (xbox.com/downloads/wmskinee) isn't in it. Here X is just Winamp's "play" hotkey.
//
// Not ported: the skin-chooser preview view, the video window and its video-settings remote
// (video only; music plays here as audio), and the file-open dialogs ("Open Media File" and L
// show the library instead).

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
import { MainView, type SideView } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
const MAIN = { w: 364, h: 221 }

/** Not needed for the first frame: info pages, video art, unused images. */
const skipPreload = (name: string) =>
  /^(c_sub_|vid_|f_live_logo|preview|pl_check|m_shutter_do\.png)/.test(name)

/** autoSizeView(): the saved size, or the view's minimum. */
const savedSize = (raw: string, min: number) => (raw === "--" ? min : Math.max(min, Number(raw) || min))

export default function XboxLive({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // plViewer / eqViewer / infoViewer are restored at startup (loadMainPrefs). The playlist doubles
  // as the music library; whether it shows is one setting for every skin (useLibraryWindow), hidden
  // until the user shows it. visViewer is reset to false on close (mainShutDown), so the vis window
  // always starts closed.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  const [vis, setVis] = useState(false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFx)
  const [plW] = usePref(ID, "plWidth", "--")
  const [plH] = usePref(ID, "plHeight", "--")
  const [visW] = usePref(ID, "visWidth", "--")
  const [visH] = usePref(ID, "visHeight", "--")

  if (!ready) return null

  const openState: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => openState[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : openState[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN.w - w) / 2, y: origin.y + MAIN.h + 6 } : { x: origin.x + x, y: origin.y + y }

  // toggleView(): close if open, otherwise open.
  const toggle = (v: SideView) => {
    const next = !isShown(v)
    if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](next)
  }
  const shownState: Record<SideView, boolean> = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    info: isShown("info"),
    album: isShown("album"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN.w} h={MAIN.h} label="Xbox: Live Remix">
        {() => (
          <MainView
            windowManager={windowManager}
            powered={powered}
            playSound={playSound}
            open={shownState}
            toggle={toggle}
            openLibrary={() => shownState.pl || toggle("pl")}
          />
        )}
      </SkinWindow>

      {shownState.pl && (
        <SkinWindow
          {...place(370, -100, 440)}
          w={savedSize(plW, 440)}
          h={savedSize(plH, 300)}
          minW={440}
          minH={300}
          label="Playlist"
        >
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {shownState.eq && (
        <SkinWindow {...place(370, 210, 429)} w={429} h={197} label="Equalizer">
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
      {shownState.vis && (
        <SkinWindow
          {...place(-321, 170, 315)}
          w={savedSize(visW, 315)}
          h={savedSize(visH, 247)}
          minW={315}
          minH={247}
          label="Visualizations"
        >
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {shownState.album && (
        <SkinWindow {...place(-426, -55, 420)} w={420} h={330} minW={315} minH={247} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {shownState.info && (
        <SkinWindow {...place(-421, -150, 415)} w={415} h={409} label="Xbox Live information">
          {() => <InfoView w={415} h={409} onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
