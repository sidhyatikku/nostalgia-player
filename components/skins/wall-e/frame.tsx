"use client"

// WALL-E's frame and colour themes, shared by the main window and the windows this port adds
// (album, library). wall-e.wms draws the main window from two sets of eight slices: sub1_*
// (f_*_1.png, swapped to f_*_4.png by toggleFrame(4)) and sub2_* (f_*_2.png, shown by
// toggleFrameVisibility(2, true)). The theme button cycles colorStatus 0 → 1 → 2 → 0
// (toggleSkinTheme, wall-e.js:15-151):
//   0 WALL-E: the rusty frame (_1), yellow sliders, WALL-E in the display;
//   1 EVE:    the white frame (_2 over _4), blue sliders, EVE in space;
//   2 BnL:    EVE's frame with the Buy n Large logo faded in over the EVE logo and the resize
//             grip, red sliders and theme buttons, AUTO on the Axiom's bridge.

import { usePlayer } from "@/contexts/player-context"
import { useViewedAlbum, type AlbumInfoLook } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import type { PlaylistStyle } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import type { SkinImage } from "@/components/wmp/types"
import { assets, type ImageName } from "./assets.gen"

export const ID = assets.id
const I = assets.images

/** mainView's width / height (also its minWidth / minHeight): where the slices meet exactly. */
export const MAIN_W = 392
export const MAIN_H = 298

/** The smallest window the slices can frame: the top corners meet at 344 (216 + 128). */
export const FRAME_MIN = { w: 344, h: 298 }

/** colorStatus as toggleSkinTheme() leaves it: 0 WALL-E, 1 EVE, 2 BnL. */
export type ColorState = 0 | 1 | 2

/** An image by name, or undefined where the skin has none (toggleButtons asks for m_min_dis_1.png and the like). */
export const img = (name: string): SkinImage | undefined => I[name as ImageName]

/** A button's normal / hover / down / disabled images from one set (toggleButtons: base + state + "_" + set). */
export const buttonImages = (base: string, set: number) => ({
  img: img(`${base}no_${set}.png`),
  hover: img(`${base}hov_${set}.png`),
  down: img(`${base}do_${set}.png`),
  disabledImg: img(`${base}dis_${set}.png`),
})

/** The colorStatus preference (onLoadMain: '--' reads as 0; toggleSkinTheme saves 0, 1 or 2). */
export function useColorState(): ColorState {
  const [v] = usePref(ID, "colorStatus", "--")
  const n = parseInt(v, 10)
  return n === 1 || n === 2 ? n : 0
}

export type FadeProps = { opacity: number; fadeMs?: number }

/**
 * The sixteen subviews sub1_1..8 and sub2_1..8 (wall-e.wms:30-48), at w x h. Corners keep their
 * size at zIndex 4; tiles (zIndex 3) stretch by the window's growth from 392 x 298, as their
 * horizontal / verticalAlignment="stretch" does. bnlLogoFade (f_bnl_fade.png) and bnlResizeFade
 * (f_bnl_resize_fade.png) are children of sub2_1 / sub2_5.
 *
 * `logoOnTop` (the album and library windows, which may be narrower than 378): sub2_3 (the
 * WALL-E logo) is drawn over sub2_5 instead of under it, so the logo is never cut where they
 * overlap.
 */
export function Frame({
  w,
  h,
  sub1,
  sub2,
  bnlLogo,
  bnlResize,
  logoOnTop,
}: {
  w: number
  h: number
  /** toggleFrame(id): 1 or 4. */
  sub1: 1 | 4
  /** toggleFrameVisibility(2, state). */
  sub2: boolean
  bnlLogo: FadeProps
  bnlResize: FadeProps
  logoOnTop?: boolean
}) {
  const dw = w - MAIN_W
  const dh = h - MAIN_H
  const f = (name: string, id: number) => I[`f_${name}_${id}.png` as ImageName]
  const tile = (key: string, x: number, y: number, tw: number, th: number, image: SkinImage) =>
    tw > 0 && th > 0 && <Layer key={key} x={x} y={y} z={3} w={tw} h={th} img={image} tiled />
  return (
    <>
      {/* sub1_1 .. sub1_8 */}
      <Layer x={0} y={0} z={4} img={f("top_left", sub1)} shaped />
      {tile("sub1_2", 0, 119, f("left_tile", sub1).w, 7 + dh, f("left_tile", sub1))}
      <Layer x={0} y={h - 172} z={4} img={f("bot_left", sub1)} shaped />
      {tile("sub1_4", 116, h - 172, 57 + dw, 172, f("bot_tile", sub1))}
      <Layer x={w - 220} y={h - 174} z={4} img={f("bot_right", sub1)} shaped />
      {tile("sub1_6", w - 166, 119, 166, 5 + dh, f("right_tile", sub1))}
      <Layer x={w - 128} y={0} z={4} img={f("top_right", sub1)} shaped />
      {tile("sub1_8", 216, 0, 50 + dw, 119, f("top_tile", sub1))}

      {/* sub2_1 .. sub2_8 (visible="false" until the EVE theme) */}
      {sub2 && (
        <>
          <Layer x={0} y={0} z={4} img={I["f_top_left_2.png"]} shaped>
            <Layer x={10} y={0} z={5} img={I["f_bnl_fade.png"]} opacity={bnlLogo.opacity} fadeMs={bnlLogo.fadeMs} />
          </Layer>
          {tile("sub2_2", 0, 112, 226, 20 + dh, I["f_left_tile_2.png"])}
          {!logoOnTop && <Layer x={0} y={h - 172} z={4} img={I["f_bot_left_2.png"]} shaped />}
          {tile("sub2_4", 116, h - 172, 57 + dw, 172, I["f_bot_tile_2.png"])}
          <Layer x={w - 262} y={h - 172} z={4} img={I["f_bot_right_2.png"]} shaped>
            <Layer x={243} y={153} z={5} img={I["f_bnl_resize_fade.png"]} opacity={bnlResize.opacity} fadeMs={bnlResize.fadeMs} />
          </Layer>
          {logoOnTop && <Layer x={0} y={h - 172} z={4} img={I["f_bot_left_2.png"]} shaped />}
          {tile("sub2_6", w - 166, 112, 166, 20 + dh, I["f_right_tile_2.png"])}
          <Layer x={w - 161} y={0} z={4} img={I["f_top_right_2.png"]} shaped />
          {tile("sub2_8", 216, 0, 15 + dw, 112, I["f_top_tile_2.png"])}
        </>
      )}

      {/* The black subview behind the display (zIndex 2, 18,48, width-36 x height-99). */}
      <Layer x={18} y={48} z={2} w={w - 36} h={h - 99} style={{ background: "#000000" }} />
    </>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The windows this port adds (album, library): the main window's frame in the saved theme    */
/* ------------------------------------------------------------------------------------------ */

/** The display's inside, where an added window puts its contents (the black area inside the frame's screen). */
export function contentBox(c: ColorState, w: number, h: number) {
  return c === 0 ? { x: 11, y: 33, w: w - 22, h: h - 87 } : { x: 18, y: 39, w: w - 36, h: h - 100 }
}

/** The frame as the main window shows it in theme `c` (BnL's logos at full alpha). */
export function ThemedFrame({ c, w, h }: { c: ColorState; w: number; h: number }) {
  const bnl = { opacity: c === 2 ? 1 : 0 }
  return <Frame w={w} h={h} sub1={c === 0 ? 1 : 4} sub2={c !== 0} bnlLogo={bnl} bnlResize={bnl} logoOnTop />
}

/**
 * An added window's title bar, laid out like mainView's: the metadata marker between the
 * meta_left / meta_right caps (Tahoma 10 bold, white on the rust, black on the white), and the
 * close button where btnClose sits (topSub + 56).
 */
export function TitleBar({ c, w, title, onClose }: { c: ColorState; w: number; title: string; onClose: () => void }) {
  const set = c === 0 ? 1 : 2
  const metaX = c === 0 ? 23 : 58
  const metaW = w - (c === 0 ? 124 : 160)
  const topSub = c === 0 ? { x: w - 87, y: 4 } : { x: w - 89, y: 3 }
  return (
    <>
      <Layer x={metaX} y={3} z={60} img={img(`meta_left_${set}.png`)} />
      <Layer x={w - 127} y={3} z={60} img={img(`meta_right_${set}.png`)} />
      <SkinText
        x={metaX}
        y={7}
        z={50}
        w={metaW}
        h={30}
        value={title}
        font="Tahoma"
        sizePt={10}
        bold
        color={c === 0 ? "#ffffff" : "#000000"}
        align="center"
        scrolling
        scrollDelay={40}
        scrollAmount={1}
        passThrough
      />
      <ImageButton x={topSub.x + 56} y={topSub.y} z={20} {...buttonImages("m_close_", set)} tooltip="Close" onClick={onClose} />
    </>
  )
}

/** The album window's palette: the display's black, the theme's slider colour as the accent. */
export const ALBUM_LOOK: Record<ColorState, AlbumInfoLook> = {
  0: { background: "#0c0703", color: "#eadfc6", accent: "#FFF456", muted: "#a48d63", border: "#4d3014", font: "Tahoma", sizePt: 8 },
  1: { background: "#030303", color: "#e6e9ee", accent: "#2F9FED", muted: "#8a96a6", border: "#26323f", font: "Tahoma", sizePt: 8 },
  2: { background: "#030303", color: "#e6e9ee", accent: "#F13531", muted: "#9a8a8a", border: "#43201e", font: "Tahoma", sizePt: 8 },
}

/** The library window's palette, the same colours. */
export const LIBRARY_LOOK: Record<ColorState, PlaylistStyle> = {
  0: {
    background: "#0c0703",
    color: "#eadfc6",
    playingColor: "#0c0703",
    playingBackground: "#FFF456",
    selectedBackground: "rgba(255, 244, 86, 0.18)",
    headerBackground: "#24160a",
    headerColor: "#FFF456",
    border: "#4d3014",
    font: "Tahoma",
    sizePt: 8,
  },
  1: {
    background: "#030303",
    color: "#e6e9ee",
    playingColor: "#ffffff",
    playingBackground: "#1d89ef",
    selectedBackground: "rgba(47, 159, 237, 0.22)",
    headerBackground: "#101418",
    headerColor: "#2F9FED",
    border: "#26323f",
    font: "Tahoma",
    sizePt: 8,
  },
  2: {
    background: "#030303",
    color: "#e6e9ee",
    playingColor: "#ffffff",
    playingBackground: "#de312d",
    selectedBackground: "rgba(241, 53, 49, 0.22)",
    headerBackground: "#180c0c",
    headerColor: "#F13531",
    border: "#43201e",
    font: "Tahoma",
    sizePt: 8,
  },
}

/** "Artist - Album" of the album the album window shows (the one picked with View Album, else the playing one). */
export function useAlbumTitle() {
  const player = usePlayer()
  const picked = useViewedAlbum()
  const artist = picked?.artist ?? player.current?.artist ?? player.playlist?.artist
  const album = picked?.album ?? player.current?.album ?? player.playlist?.album
  return album ? (artist ? `${artist.name} - ${album.name}` : album.name) : ""
}
