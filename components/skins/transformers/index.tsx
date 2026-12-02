"use client"

// Transformers "Skin:Protect" Windows Media Player skin (Sean King / reooo.com, 2007),
// hand-ported from skins-src/transformers/source/skreooo.wms + skreooo.js.
//
// Built on TheSkinsFactory's controller template: the invisible controlView polls preference
// "mailboxes" every 100 ms and opens/closes the playlist, EQ, vis and info windows, minimizes
// and closes the skin (useControlView from components/wmp/tsf.tsx).
//
// Not ported: the video window (opened only for video media; music plays as audio, and most of
// its art is missing from the archive) and the file-open dialog (the folder key and L open the
// playlist window, which is the music library).

import { useCallback } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { savePref, useBoolPref, usePref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { useHotkeys } from "@/components/wmp/timers"
import { SkinWindow } from "@/components/wmp/window"
import { usePlayer } from "@/contexts/player-context"
import type { SkinProps } from "../types"
import { loadViewSize, useControlView } from "@/components/wmp/tsf"
import { assets } from "./assets.gen"
import { EqView } from "./eq-view"
import { InfoView } from "./info-view"
import { MainView, type Mailbox } from "./main-view"
import { AlbumView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
type SideView = "pl" | "eq" | "vis" | "info" | "album"

export default function Transformers({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  const player = usePlayer()
  // The playlist doubles as the music library; whether it shows is one setting for every skin
  // (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // loadSoundPrefValue(): soundFX defaults to "true".
  const [soundFxRaw, setSoundFx] = usePref(ID, "soundFX", "true")
  const soundFx = soundFxRaw === "true"
  const playSound = useSkinSounds(assets.sounds, soundFx)

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])

  /** toggleView(name, id) (js:602-611), as the controller runs it for a mailbox. */
  const toggleView = (v: SideView) => {
    const next = !isShown(v)
    if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
    setOpen[v](next)
  }
  useControlView(
    ID,
    {
      remoteCallPl: () => toggleView("pl"),
      remoteCallEq: () => toggleView("eq"),
      remoteCallVis: () => toggleView("vis"),
      remoteCallInfo: () => toggleView("info"),
    },
    windowManager,
  )
  const mailbox = useCallback((name: Mailbox) => savePref(ID, name, "true"), [])
  const openLibrary = () => isShown("pl") || toggleView("pl")
  const click = () => playSound("click.wav")
  /** closeView(id) (js:613-623). */
  const close = (v: SideView) => () => {
    click()
    setOpen[v](false)
  }

  // viewHotKeys() (js:399-428) on the main, EQ, vis and playlist windows: Winamp keys + L.
  useHotkeys(true, (e) => {
    switch (e.key.toLowerCase()) {
      case "z":
        player.previous()
        break
      case "x":
        player.play()
        break
      case "c":
        player.pause()
        break
      case "v":
        player.stop()
        break
      case "b":
        player.next()
        break
      case "l":
        openLibrary()
        break
    }
  })

  if (!ready) return null

  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (312 - w) / 2, y: origin.y + 431 + 6 } : { x: origin.x + x, y: origin.y + y }
  const plSize = loadViewSize(ID, "plWidth", "plHeight", 380, 220)
  const visSize = loadViewSize(ID, "visWidth", "visHeight", 340, 181)

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={312} h={431} label="Transformers player">
        {() => (
          <MainView
            powered={powered}
            windowManager={windowManager}
            sound={playSound}
            views={{
              pl: isShown("pl"),
              eq: isShown("eq"),
              vis: isShown("vis"),
              album: isShown("album"),
              openLibrary,
              toggleAlbum: () => toggleView("album"),
            }}
            mailbox={mailbox}
          />
        )}
      </SkinWindow>

      {isShown("pl") && (
        <SkinWindow {...place(318, 40, plSize.w)} w={plSize.w} h={plSize.h} minW={380} minH={220} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={close("pl")} />}
        </SkinWindow>
      )}
      {isShown("vis") && (
        <SkinWindow {...place(318, 270, visSize.w)} w={visSize.w} h={visSize.h} minW={340} minH={181} label="Visualizations">
          {(win) => <VisView win={win} onClose={close("vis")} click={click} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow {...place(-386, 40, 380)} w={380} h={320} minW={340} minH={220} label="Album">
          {(win) => <AlbumView win={win} onClose={close("album")} click={click} />}
        </SkinWindow>
      )}
      {isShown("eq") && (
        <SkinWindow {...place(-462, 20, 456)} w={456} h={288} label="Equalizer">
          {() => (
            <EqView onClose={close("eq")} click={click} skinSounds={soundFx} setSkinSounds={(on) => setSoundFx(String(on))} />
          )}
        </SkinWindow>
      )}
      {isShown("info") && (
        <SkinWindow {...place(-462, 320, 456)} w={456} h={288} label="Transformers information">
          {() => <InfoView onClose={close("info")} click={click} />}
        </SkinWindow>
      )}
    </>
  )
}
