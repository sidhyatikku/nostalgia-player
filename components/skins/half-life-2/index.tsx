"use client"

// Half-Life 2 Windows Media Player skin (TheSkinsFactory, 2004), hand-ported from
// skins-src/half-life-2/source/hl2_se.wms + hl2.js.
//
// Not ported: the video window (the hidden controlView opened it only for video files;
// music plays here as audio) and the file-open dialog ("Open" shows the library instead).

import { useImagesReady } from "@/components/wmp/picture"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { InfoView } from "./info-view"
import { MainView } from "./main-view"
import { AlbumView, EqView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
const skipPreload = (name: string) => name.startsWith("c_sub_")

type SideView = "pl" | "eq" | "vis" | "info" | "album"

export default function HalfLife2({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // Window state persists like the original's plViewer / eqViewer / visViewer / infoViewer
  // preferences. The playlist doubles as the music library; whether it shows is one setting for
  // every skin (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  const [info, setInfo] = useBoolPref(ID, "infoViewer", false)
  // The album window (art and info about the playing album): one setting for every skin, open
  // by default; the library's View Album button toggles it too.
  const [album, setAlbum] = useAlbumWindow()
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFx)

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, vis, info, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, vis: setVis, info: setInfo, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window; the album window
  // comes first (closing it brings the playlist back; View Album swaps them again).
  const shown = compact ? (["album", "pl", "info", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (339 - w) / 2, y: origin.y + 300 + 6 } : { x: origin.x + x, y: origin.y + y }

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

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={339} h={300} label="Half-Life 2 player">
        {() => <MainView windowManager={windowManager} powered={powered} playSound={playSound} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(345, 20, 393)} w={393} h={226} minW={393} minH={226} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(345, 235, 393)} w={393} h={226} minW={350} minH={226} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-70, 290, 430)} w={430} h={239} minW={430} minH={239} label="Equalizer">
          {(win) => <EqView win={win} onClose={() => setEq(false)} skinSounds={soundFx} setSkinSounds={setSoundFx} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow {...place(-399, 20, 393)} w={393} h={300} minW={393} minH={226} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.info && (
        <SkinWindow {...place(-290, -30, 283)} w={283} h={388} label="Half-Life 2 information">
          {() => <InfoView onClose={() => setInfo(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
