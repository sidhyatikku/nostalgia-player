"use client"

// Frostbite Windows Media Player skin (TheSkinsFactory for Microsoft, 2003), hand-ported from
// skins-src/frostbite/source/frostbite.wms + frostbite.js.
//
// No sounds and no intro. Not ported: the video window (opened only for video files; music plays
// here as audio) and the file-open dialog (📁 and L open the playlist, which doubles as the
// library). The controller view's preference mailbox is replaced by plain state; the windows
// remember whether they were open (plViewer / visViewer), as the original did.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { ALBUM_MIN, ALBUM_SIZE, AlbumView, PL_MIN, PlaylistView, VIS_MIN, VisView } from "./side-views"

const ID = assets.id
const MAIN_W = 270
const MAIN_H = 297

type SideView = "pl" | "vis" | "album"

export default function Frostbite({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The playlist doubles as the music library; whether it shows is one setting for every skin
  // (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (art and info about the playing album; not in the original): one setting
  // for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, vis, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, vis: setVis, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const views = {
    pl: isShown("pl"),
    vis: isShown("vis"),
    album: isShown("album"),
    // toggleView() (js:418-427), reached through the remoteCallPl / remoteCallVis mailbox.
    toggle: (v: SideView) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="Frostbite player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow {...place(272, -10, PL_MIN.w)} w={PL_MIN.w} h={PL_MIN.h} minW={PL_MIN.w} minH={PL_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(-196, 10, VIS_MIN.w)} w={VIS_MIN.w} h={VIS_MIN.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} />}
        </SkinWindow>
      )}
      {/* Left of the main window (the playlist is on the right); the visualization window, closed
          by default, opens over its top. */}
      {views.album && (
        <SkinWindow
          {...place(-ALBUM_SIZE.w - 2, -10, ALBUM_SIZE.w)}
          w={ALBUM_SIZE.w}
          h={ALBUM_SIZE.h}
          minW={ALBUM_MIN.w}
          minH={ALBUM_MIN.h}
          label="Album"
        >
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
