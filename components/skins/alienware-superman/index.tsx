"use client"

// Alienware Area-51 Superman Edition (TheSkinsFactory for Alienware, 2006), hand-ported from
// skins-src/alienware-superman/source/superman.wms + superman.js. Research notes:
// docs/skin-specs/alienware-superman.md. Shares its template with Star Wars; the helpers they
// share (vertical-strip CustomSlider, CornerFrame, TrackList) come from components/wmp.
//
// Two windows make up the player: the "S" shield (transport, window buttons) and the metadata
// bar (title, clock, volume, seek and the playlist / EQ / vis buttons).
//
// Not ported: the video window and its settings remote (music plays here as audio), CD ripping
// and the file-open dialog (the folder glyph and the L hotkey show the library instead).

import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { sideOpenByDefault, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { useHotkeys } from "@/components/wmp/timers"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView, type SideView, type Views } from "./main-view"
import { MetaView } from "./meta-view"
import { PlaylistView } from "./playlist-view"
import { ALBUM_SIZE, AlbumView, EqView, VIS_MIN, VisView } from "./side-views"

const ID = assets.id
const MAIN_W = 322
const MAIN_H = 267
const META_W = 475
const META_H = 70
const skipPreload = (name: string) => name.startsWith("vid_")

export default function AlienwareSuperman({ origin, compact, windowManager }: SkinProps) {
  const player = usePlayer()
  const ready = useImagesReady(assets.images, skipPreload)
  // onLoadSkin() reopens what the xxxViewer prefs say was open. The original starts with the
  // metadata bar closed; here it starts open on desktop (closed on phones and tablets), since
  // every other window is reached through the bar. The playlist (the music library) is one
  // setting for every skin (useLibraryWindow), hidden until the user shows it.
  const [meta, setMeta] = useBoolPref(ID, "metaViewer", sideOpenByDefault())
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (art and info about the playing album): one setting for every skin, open by
  // default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  const [soundFX, setSoundFX] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFX)

  const open: Record<SideView, boolean> = { pl, eq, vis, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, album: setAlbum }
  // Compact (phone) layout: the bar above the shield (there's no room for both under it) and one
  // side window at a time under the shield.
  const shown = compact ? (["album", "pl", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const views: Views = {
    meta,
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    album: isShown("album"),
    toggle: (v) => {
      if (v === "meta") return setMeta(!meta)
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  // onHotKeyPress(), on every view.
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
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Alienware Superman player">
        {() => <MainView playSound={playSound} views={views} windowManager={windowManager} />}
      </SkinWindow>

      {meta && (
        <SkinWindow
          x={origin.x + Math.round((MAIN_W - META_W) / 2)}
          y={compact ? origin.y - META_H - 6 : origin.y + MAIN_H + 6}
          w={META_W}
          h={META_H}
          label="Metadata"
        >
          {() => <MetaView playSound={playSound} views={views} onClose={() => setMeta(false)} />}
        </SkinWindow>
      )}

      {views.pl && (
        <SkinWindow {...place(328, -20, 555)} w={555} h={302} minW={555} minH={302} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {/* The album window: left of the shield, ending above the metadata bar (the closed-by-default
          EQ and vis windows also open on this side). */}
      {views.album && (
        <SkinWindow {...place(-366, -20, ALBUM_SIZE.w)} w={ALBUM_SIZE.w} h={ALBUM_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-362, 0, 356)} w={356} h={193} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} skinSounds={soundFX} setSkinSounds={setSoundFX} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-362, 199, 356)} w={356} h={192} minW={356} minH={192} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
    </>
  )
}
