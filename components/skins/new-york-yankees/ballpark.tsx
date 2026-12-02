"use client"

// TheSkinsFactory's 2002 baseball template, shared by "New York Yankees XP" (yankees.wms/.js)
// and "Major League Baseball XP" (mlb.wms/.js). The two skins are the same script and layout
// with different art; `BallparkConfig` holds everything that differs (coordinates, logo
// buttons, the intro layering, the EQ tooltips and MLB's remembered vis mode). Diffing the
// sources also shows a `<!-- diamondback logo -->` comment: the template started life as an
// Arizona Diamondbacks skin.
//
// Not ported: the video window and its settings drawer (they only open for video media; music
// plays here as audio) and the file-open dialog ("Open File" shows the library instead).

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { loadViewSize } from "@/components/wmp/tsf"
import type { HitMap, PositionMap, SkinImage } from "@/components/wmp/types"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { MainView } from "./main-view"
import { AlbumView, EqView, PlaylistView } from "./side-views"

type Pt = { x: number; y: number }

export type BallparkConfig = {
  /** Skin id (preference namespace). */
  id: string
  /** Main window label for assistive tech. */
  label: string
  images: Readonly<Record<string, SkinImage>>
  maps: Readonly<Record<string, HitMap>>
  positions: Readonly<Record<string, PositionMap>>
  /** mainButtons / mainButtonsVis: the subview box and its buttons' positions inside it. */
  transport: { x: number; y: number; w: number; h: number; play: Pt; prev: Pt; stop: Pt; open: Pt; next: Pt }
  /** visButtons: left, resting top (under the bezel), raised top (in vis mode), visNext's left. */
  visButtons: { x: number; downY: number; upY: number; nextX: number }
  /** visGlare's left (37 in yankees, 36 in mlb). */
  visGlareX: number
  /** Logo buttons in mainBody (mlbLogo, yankeeY): hidden while the shutter is closed. */
  logos: { img: string; x: number; y: number; z: number; tooltip: string; url: string }[]
  /** introAnim: plays its initial image at load; toggleShutter() swaps its backgroundImage. */
  shutterAnim: { y: number; z: number; initial: "intro_anim.gif" | "reverse_anim_back.gif" }
  /** mlb's "quick hack to make sure the animations are properly aligned": the intro on its own layer. */
  introTop?: { y: number; z: number }
  /** plFrame backgroundColor. */
  playlistBackground: string
  /** eqButton.upToolTip after toggleEQ() closes / opens the EQ (the initial tip is "EQ Settings"). */
  eqTips: { closed: string; opened: string }
  /** mlb only: loadPrefs() restores visOn and runs toggleVis(); savePrefs() saves it. */
  persistVis: boolean
}

type SideView = "pl" | "eq" | "album"

export type BallparkViews = {
  pl: boolean
  eq: boolean
  /** The album window (not in the original): the metadata text toggles it. */
  album: boolean
  toggle: (v: SideView) => void
  openLibrary: () => void
}

const MAIN_W = 447
const MAIN_H = 226
/** plView is 430x460, but its bottom 134 px are the video drawer's (transparent) slot. */
const PL_PAINTED_H = 326
/** The album window: plView's frame at 400x450 (316 painted), shrinkable to the frame's 361x391. */
const ALBUM = { w: 400, h: 450, painted: 316 }

export function BallparkSkin({ cfg, origin, compact, windowManager }: SkinProps & { cfg: BallparkConfig }) {
  const ready = useImagesReady(cfg.images)
  // loadPrefs(): views whose eqViewer / plViewer preference is "true" reopen with the skin. The
  // playlist doubles as the music library; whether it shows is one setting for every skin
  // (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(cfg.id, "eqViewer", false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()

  if (!ready) return null

  const open: Record<SideView, boolean> = { pl, eq, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { pl: setPl, eq: setEq, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "pl", "eq"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (MAIN_W - w) / 2, y: origin.y + MAIN_H + 6 } : { x: origin.x + x, y: origin.y + y }

  const views: BallparkViews = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    album: isShown("album"),
    toggle: (v) => {
      const next = !isShown(v)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: () => views.pl || views.toggle("pl"),
  }

  // onLoadPL(): the saved PlaylistWidth / PlaylistHeight, else the view's 430x460.
  const plSize = loadViewSize(cfg.id, "PlaylistWidth", "PlaylistHeight", 430, 460)

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label={cfg.label}>
        {() => <MainView cfg={cfg} windowManager={windowManager} views={views} />}
      </SkinWindow>

      {views.pl && (
        <SkinWindow
          {...place(MAIN_W + 6, -(PL_PAINTED_H - MAIN_H) / 2, plSize.w)}
          w={plSize.w}
          h={plSize.h}
          minW={430}
          minH={460}
          label="Playlist"
        >
          {(win) => <PlaylistView cfg={cfg} win={win} onClose={() => setPl(false)} />}
        </SkinWindow>
      )}
      {views.album && (
        <SkinWindow
          {...place(-ALBUM.w - 6, -(ALBUM.painted - MAIN_H) / 2, ALBUM.w)}
          w={ALBUM.w}
          h={ALBUM.h}
          minW={361}
          minH={391}
          label="Album"
        >
          {(win) => <AlbumView cfg={cfg} win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {views.eq && (
        <SkinWindow {...place(49, MAIN_H + 4, 349)} w={349} h={215} label="Equalizer">
          {() => <EqView cfg={cfg} onClose={() => setEq(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
