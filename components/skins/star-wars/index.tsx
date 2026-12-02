"use client"

// Star Wars (TheSkinsFactory for the Alienware Aurora Star Wars Edition, 2005), hand-ported from
// skins-src/star-wars/source/sw.wms + sw.js. Research notes: docs/skin-specs/star-wars.md.
//
// Not ported: the video window with its Vader / Jedi idle art and the video-settings remote
// (opened only for video; music plays here as audio), CD ripping, and the file-open dialog
// (the folder button and the L hotkey show the library instead).

import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { useHotkeys } from "@/components/wmp/timers"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView, type SideView, type Views } from "./main-view"
import { PlaylistView } from "./playlist-view"
import { ALBUM_SIZE, AlbumView, EqView, VIS_MIN, VisView } from "./side-views"

const ID = assets.id
const MAIN_W = 442
const MAIN_H = 254
// Video-only art isn't needed up front.
const skipPreload = (name: string) => name.startsWith("vid_")

export default function StarWars({ origin, powered, compact, windowManager }: SkinProps) {
  const player = usePlayer()
  const ready = useImagesReady(assets.images, skipPreload)
  // onLoadSkin() reopens whatever the xxxViewer preferences say was open. The playlist doubles as
  // the music library; whether it shows is one setting for every skin (useLibraryWindow), hidden
  // until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (art and info about the playing album): one setting for every skin, open by
  // default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // loadSoundPref(): skin sounds default to on.
  const [soundFX, setSoundFX] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFX)

  const open: Record<SideView, boolean> = { pl, eq, vis, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const views: Views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    album: isShown("album"),
    // the remoteCallXx mailbox → toggleView()
    toggle: (v) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  // onHotKeyPress(), on every view: Winamp's Z X C V B, plus L for "open".
  useHotkeys(ready, (e) => {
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
        views.openLibrary()
        break
    }
  })

  if (!ready) return null

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Star Wars player">
        {() => (
          <MainView powered={powered} skinSounds={soundFX} playSound={playSound} views={views} windowManager={windowManager} />
        )}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(-29, 258, 500)} w={500} h={256} minW={500} minH={256} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {/* The album window: left of the player, ending level with its bottom so it clears the
          playlist below (the closed-by-default vis window also opens on this side). */}
      {views.album && (
        <SkinWindow {...place(-366, -36, ALBUM_SIZE.w)} w={ALBUM_SIZE.w} h={ALBUM_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-361, 8, 355)} w={355} h={238} minW={355} minH={238} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(448, 3, 336)} w={336} h={248} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} skinSounds={soundFX} setSkinSounds={setSoundFX} />}
        </SkinWindow>
      )}
    </>
  )
}
