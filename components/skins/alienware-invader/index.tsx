"use client"

// Alienware Invader Windows Media Player skin (TheSkinsFactory for Alienware, 2005), hand-ported
// from skins-src/alienware-invader/source/awi.wms + awi.js.
//
// The hidden controlView (a 100 ms timer polling remoteCall* / exitView / minimizeView prefs) is
// folded into direct calls. Not ported: the video window (opened only for video media; music
// plays here as audio), CD ripping, and the file-open dialog ("Open" shows the library instead).

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { EQ_H, EQ_W, EqView } from "./eq-view"
import { MainView } from "./main-view"
import { META_H, META_W, MetaView } from "./meta-view"
import { ALBUM_SIZE, AlbumView, PL_MIN, PlaylistView, VIS_MIN, VisView } from "./side-views"

const ID = assets.id
// The intro frames stream in on their own (frames.tsx INTRO), so they don't hold up the skin.
const skipPreload = (name: string) => name.startsWith("png24/") || name === "preview.png" || name === "meta_back.png"

type SideView = "meta" | "pl" | "eq" | "vis" | "album"

/** Kit gap worked around with CSS: the playlist's album drop-down is light-themed. */
const SKIN_CSS = `
.awi-pl select { color-scheme: light !important; }
`

export default function AlienwareInvader({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // onLoadSkin() reopens the remembered windows. The playlist doubles as the music library;
  // whether it shows is one setting for every skin (useLibraryWindow), hidden until the user
  // shows it.
  const [meta, setMeta] = useBoolPref(ID, "metaViewer", false)
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (art and info about the playing album): one setting for every skin, open by
  // default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // loadSoundPref(): soundFX defaults to "true".
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  const playSound = useSkinSounds(assets.sounds, soundFx)

  if (!ready) return null

  const open: Record<SideView, boolean> = { meta, pl, eq, vis, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { meta: setMeta, pl: setPl, eq: setEq, vis: setVis, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "meta", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (406 - w) / 2, y: origin.y + 380 + 6 } : { x: origin.x + x, y: origin.y + y }

  const views = {
    meta: isShown("meta"),
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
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
      <style>{SKIN_CSS}</style>
      <SkinWindow x={origin.x} y={origin.y} w={406} h={380} label="Alienware Invader player">
        {() => (
          <MainView windowManager={windowManager} powered={powered} soundFx={soundFx} playSound={playSound} views={views} />
        )}
      </SkinWindow>

      {views.meta && (
        <SkinWindow {...place(30, 384, META_W)} w={META_W} h={META_H} minW={META_W} minH={META_H} label="Alienware Invader metadata">
          {(win) => (
            <MetaView
              win={win}
              onClose={() => setMeta(false)}
              playSound={playSound}
              album={views.album}
              toggleAlbum={() => views.toggle("album")}
            />
          )}
        </SkinWindow>
      )}
      {views.pl && (
        <SkinWindow {...place(400, 10, PL_MIN.w)} w={PL_MIN.w} h={PL_MIN.h} minW={PL_MIN.w} minH={PL_MIN.h} label="Playlist">
          {(win) => <PlaylistView win={win} onClose={() => setPl(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {/* The album window: left of the pod (where the closed-by-default EQ also opens). */}
      {views.album && (
        <SkinWindow {...place(-366, 10, ALBUM_SIZE.w)} w={ALBUM_SIZE.w} h={ALBUM_SIZE.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Album">
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.vis && (
        <SkinWindow {...place(400, 300, VIS_MIN.w)} w={VIS_MIN.w} h={VIS_MIN.h} minW={VIS_MIN.w} minH={VIS_MIN.h} label="Visualizations">
          {(win) => <VisView win={win} onClose={() => setVis(false)} playSound={playSound} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(-330, 120, EQ_W)} w={EQ_W} h={EQ_H} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} soundFx={soundFx} setSoundFx={setSoundFx} />}
        </SkinWindow>
      )}
    </>
  )
}
