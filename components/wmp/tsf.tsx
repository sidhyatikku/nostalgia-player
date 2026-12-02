"use client"

// TheSkinsFactory's 2005 multi-window WMP template (warcraft.js, stalker.js and their siblings
// are the same template script), shared by a dozen ports:
//   - the invisible controlView that opens/closes windows through preference "mailboxes",
//   - alphaBlendTo with WMP's onEndAlphaBlend semantics (useAlphaBlend, from ./motion),
//   - the resize grip (ResizeGrip, from ./window) and the remembered window sizes
//     (autoSizeView / saveViewSize),
//   - the playlist window's library listbox + search box (plListBox1, plSearchEdit),
//   - the visualization window's overlays (artist/title band, star rating, effect-name band).

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { usePlayer } from "@/contexts/player-context"
import type { SkinProps } from "@/components/skins/types"
import { ptToPx } from "./geometry"
import { ImageButton } from "./image-button"
import { Layer } from "./layer"
import { useAlphaBlend } from "./motion"
import { loadPref, savePref } from "./prefs"
import { RATE_VALUES, STAR_TIPS, starsOf, useUserRating } from "./ratings"
import { SkinText } from "./skin-text"
import { useViewTimer } from "./timers"
import type { SkinImage, StaticImage } from "./types"
import { useVisPreset, Visualizer } from "./visualizer"
import type { WindowApi } from "./window"

export { useAlphaBlend } from "./motion"
export { ResizeGrip } from "./window"

/* ------------------------------------------------------------------------------------------ */
/* controlView                                                                                */
/* ------------------------------------------------------------------------------------------ */

/** `theme.savePreference('remoteCallX', 'true')`: how every window button talks to the controller. */
export const remoteCall = (skinId: string, mailbox: string) => savePref(skinId, mailbox, "true")

/**
 * The invisible controlView (onLoadSkin + checkRemoteViewStatus): every 100 ms it reads the
 * preference mailboxes, toggles the matching window and clears the mailbox; `minimizeView`
 * minimizes the skin and `exitView` closes it. The first tick only ran
 * onChangeControlPlayerState(), which auto-opened the video window for video media (music
 * plays as audio here, so that branch is left out).
 */
export function useControlView(
  skinId: string,
  mailboxes: Record<string, () => void>,
  windowManager: SkinProps["windowManager"],
) {
  const controlStatus = useRef(true)

  // onLoadSkin(): reset the exit/video mailboxes left over from the last session.
  useEffect(() => {
    savePref(skinId, "vidViewer", "false")
    savePref(skinId, "exitView", "false")
  }, [skinId])

  useViewTimer(100, () => {
    if (controlStatus.current) {
      // onChangeControlPlayerState(): video auto-open, not ported.
      controlStatus.current = false
      return
    }
    for (const [mailbox, toggleView] of Object.entries(mailboxes)) {
      if (loadPref(skinId, mailbox, "--") === "true") {
        toggleView()
        savePref(skinId, mailbox, "false")
      }
    }
    if (loadPref(skinId, "minimizeView", "--") === "true") {
      windowManager.minimize()
      savePref(skinId, "minimizeView", "false")
    }
    if (loadPref(skinId, "exitView", "--") === "true") windowManager.close()
  })
}

/* ------------------------------------------------------------------------------------------ */
/* Window sizes and the resize grip                                                           */
/* ------------------------------------------------------------------------------------------ */

/** autoSizeView(width, height): the saved size, else the view's minimum. */
export function loadViewSize(skinId: string, wKey: string, hKey: string, minW: number, minH: number) {
  const w = Number(loadPref(skinId, wKey, "--"))
  const h = Number(loadPref(skinId, hKey, "--"))
  return { w: Number.isFinite(w) && w > 0 ? Math.max(minW, w) : minW, h: Number.isFinite(h) && h > 0 ? Math.max(minH, h) : minH }
}

/** saveViewSize(width, height), which the skins ran on close; saved on every change here. */
export function useSaveViewSize(skinId: string, wKey: string, hKey: string, win: WindowApi) {
  useEffect(() => {
    savePref(skinId, wKey, String(win.w))
    savePref(skinId, hKey, String(win.h))
  }, [skinId, wKey, hKey, win.w, win.h])
}

/* ------------------------------------------------------------------------------------------ */
/* Playlist window: library listbox + search box                                              */
/* ------------------------------------------------------------------------------------------ */

export type LibraryLook = {
  background: string
  color: string
  selectedBackground: string
  selectedColor: string
  /** Listbox font (Arial 8 in both skins). */
  font: string
  sizePt: number
  searchBackground: string
  searchColor: string
  /** Edit box font (Verdana 8 in both skins). */
  searchFont: string
}

type Box = { x: number; y: number; w: number; h: number }

type LibraryPanelProps = {
  z?: number
  /** plSearchEdit. */
  search: Box
  /** btnPlSearch ("Search Media Library"), disabled until something is typed. */
  button: { x: number; y: number; img: StaticImage; hover?: StaticImage; down?: StaticImage; disabled?: StaticImage }
  /** plListBoxSub: the listbox grows 14 px per item up to this box (resizeListBox). */
  list: Box
  look: LibraryLook
  /** A list was played from the listbox (playSelPlaylist): the playlist view shows it. */
  onPlayed?: () => void
}

const NOW_PLAYING = "Now Playing"
const LIST_ROW = 14

/**
 * plListBox1 + plSearchEdit. The original listbox listed "Now Playing" and every WMP playlist,
 * and the search box filled playlist1 with library matches (onMlSearch: Author, Title, Album,
 * Album Artist, Genre). Here the playlists are the library's albums and a search narrows the
 * listbox to the albums with a match; double-click plays one (from its first matching track),
 * exactly as playSelPlaylist() played the selected list and jumped back to "Now Playing".
 */
export function LibraryPanel({ z = 25, search, button, list, look, onPlayed }: LibraryPanelProps) {
  const player = usePlayer()
  const [value, setValue] = useState("Search...")
  const [query, setQuery] = useState<string | null>(null)
  const [selected, setSelected] = useState(0)

  type Item = { label: string; title: string; play: () => void }
  const items = useMemo<Item[]>(() => {
    const q = query?.toUpperCase() ?? ""
    const out: Item[] = [{ label: NOW_PLAYING, title: NOW_PLAYING, play: () => player.play() }]
    for (const artist of player.library) {
      for (const album of artist.albums) {
        const hit = !q || artist.name.toUpperCase().includes(q) || album.name.toUpperCase().includes(q)
        const first = hit ? 0 : album.songs.findIndex((s) => s.title.toUpperCase().includes(q))
        if (!hit && first < 0) continue
        out.push({
          label: album.name,
          title: `${artist.name} - ${album.name} (double-click to play)`,
          play: () => player.playAlbum(artist, album, first),
        })
      }
    }
    return out
  }, [player, query])

  const searchEnabled = value !== "" && value !== "Search..."
  // onMlSearch(value): an empty search leaves the list alone.
  const onMlSearch = (v: string) => {
    if (v === "") return
    setQuery(v)
    setSelected(0)
  }
  // getSelPlaylist(): picking "Now Playing" leaves search mode.
  const select = (i: number) => {
    setSelected(i)
    if (i === 0) setQuery(null)
  }
  // playSelPlaylist()
  const playSel = (i: number) => {
    items[i]?.play()
    select(0)
    onPlayed?.()
  }

  const font = `"${look.font}", Arial, sans-serif`
  const fontSize = ptToPx(look.sizePt)
  const listH = Math.min(list.h, items.length * LIST_ROW + 1)
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()

  return (
    <>
      <input
        aria-label="Search Media Library"
        value={value}
        maxLength={300}
        onPointerDown={stop}
        onFocus={() => value === "Search..." && setValue("")}
        onBlur={() => value === "" && setValue("Search...")}
        onChange={(e) => setValue(e.target.value)}
        onKeyUp={(e) => e.key === "Enter" && onMlSearch(value)}
        style={{
          position: "absolute",
          left: search.x,
          top: search.y,
          zIndex: z,
          width: search.w,
          height: search.h,
          padding: "0 2px",
          boxSizing: "border-box",
          border: "none",
          outline: "none",
          background: look.searchBackground,
          color: look.searchColor,
          fontFamily: `"${look.searchFont}", Verdana, sans-serif`,
          fontSize: ptToPx(8),
          pointerEvents: "auto",
        }}
      />
      <ImageButton
        x={button.x}
        y={button.y}
        z={z}
        img={button.img}
        hover={button.hover}
        down={button.down}
        disabledImg={button.disabled}
        enabled={searchEnabled}
        tooltip="Search Media Library"
        onClick={() => onMlSearch(value)}
      />
      <div
        role="listbox"
        aria-label="Media Library"
        onPointerDown={stop}
        style={{
          position: "absolute",
          left: list.x,
          top: list.y,
          zIndex: z,
          width: list.w,
          height: listH,
          overflowY: items.length * LIST_ROW + 1 > list.h ? "auto" : "hidden",
          overflowX: "hidden",
          background: look.background,
          color: look.color,
          fontFamily: font,
          fontSize,
          pointerEvents: "auto",
          scrollbarWidth: "thin",
          scrollbarColor: `${look.color} ${look.background}`,
          userSelect: "none",
        }}
      >
        {items.map((item, i) => (
          <div
            key={`${i}:${item.title}`}
            role="option"
            aria-selected={i === selected}
            tabIndex={0}
            title={item.title}
            onClick={() => select(i)}
            onDoubleClick={() => playSel(i)}
            onPointerUp={(e) => e.pointerType === "touch" && playSel(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter") playSel(i)
              if (e.key === "ArrowDown") select(Math.min(items.length - 1, i + 1))
              if (e.key === "ArrowUp") select(Math.max(0, i - 1))
            }}
            style={{
              height: LIST_ROW,
              lineHeight: `${LIST_ROW}px`,
              padding: "0 2px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              background: i === selected ? look.selectedBackground : undefined,
              color: i === selected ? look.selectedColor : undefined,
              outline: "none",
              cursor: "default",
            }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Visualization window                                                                       */
/* ------------------------------------------------------------------------------------------ */

export type VisLook = {
  /** visMeta / visRating background (tiled over #c85c1f). */
  back: SkinImage
  /** visName band background. */
  back2: SkinImage
  starOn: SkinImage
  starOff: SkinImage
  starHov: SkinImage
  starAuto: SkinImage
  starBig: SkinImage
}

/**
 * visFrame's contents: the effect, the artist/title band (visMeta), the star rating
 * (visRating) and the effect-name band (visName, faded by the window's prev/next buttons).
 * The overlays sit above the effect: WMP's zIndex put the windowless effect on top, but the
 * script fades them in on mouse move, so they were meant to be seen.
 */
export function VisScreen({
  w,
  h,
  look,
  name,
}: {
  w: number
  h: number
  look: VisLook
  /** visName's blend, driven by showVisEffectsText() / hideVisEffectsText(). */
  name: { opacity: number; fadeMs: number }
}) {
  const player = usePlayer()
  const vis = useVisPreset()
  const elements = useAlphaBlend(255)
  const song = player.current?.song
  const count = player.playlist?.album.songs.length ?? 0
  const [userRating, setUserRating] = useUserRating(song?.id)
  const [rated, setRated] = useState<{ song?: string; state: string } | null>(null)

  // showVisElements() / hideVisElements(). (WMP restarted the fade on every mouse move; it is
  // only started once here, which looks the same.)
  const shown = useRef(true)
  const showVisElements = () => {
    if (shown.current) return
    shown.current = true
    elements.alphaBlendTo(255, 200)
  }
  const hideVisElements = () => {
    if (!player.mediaOpen) return
    shown.current = false
    elements.alphaBlendTo(0, 400)
  }

  // getVisMeta()
  const artist = count === 0 ? "There are no items in playlist" : (player.current?.artist.name ?? "")
  const title = count === 0 ? "" : (song?.title ?? "")

  // getVisRating() / rateSong(): text is "Rated" right after a click, until the next play-state change.
  const usr = starsOf(userRating)
  const rateText =
    count === 0
      ? ""
      : rated && rated.song === song?.id && rated.state === player.playState
        ? "Rated"
        : usr === 0
          ? "Rate Song"
          : "Rating"
  const rateSong = (val: number) => {
    setUserRating(val)
    setRated({ song: song?.id, state: player.playState })
  }

  const band: CSSProperties = { backgroundColor: "#c85c1f" }
  return (
    <div
      onPointerMove={showVisElements}
      onPointerLeave={hideVisElements}
      style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
    >
      <Visualizer w={w} h={h} preset={vis.index} playing={player.playState === "playing"} />

      <Layer z={26} w={w - 100} h={44} img={look.back} tiled opacity={elements.opacity} fadeMs={elements.fadeMs} passThrough style={band}>
        <SkinText x={5} w={w - 104} value={artist} sizePt={12} color="#ffffff" />
        <SkinText x={5} y={18} w={w - 104} value={title} sizePt={14} bold color="#ffffff" />
      </Layer>

      <Layer x={w - 100} z={28} w={100} h={44} img={look.back} tiled opacity={elements.opacity} fadeMs={elements.fadeMs} passThrough style={band}>
        {count > 0 &&
          RATE_VALUES.map((v, i) => (
            <ImageButton
              key={`blank${i}`}
              x={i * 20}
              z={31}
              img={look.starOff}
              hover={look.starOn}
              tooltip={STAR_TIPS[i]}
              onClick={() => rateSong(v)}
            />
          ))}
        {count > 0 &&
          RATE_VALUES.map((v, i) => (
            <ImageButton
              key={`rate${i}`}
              x={i * 20}
              z={33}
              img={look.starOn}
              hover={look.starHov}
              visible={i < usr}
              tooltip={STAR_TIPS[i]}
              onClick={() => rateSong(v)}
            />
          ))}
        <SkinText y={21} w={95} value={rateText} sizePt={12} color="#ffffff" align="right" passThrough />
        {count === 0 && <Layer x={10} img={look.starBig} passThrough />}
      </Layer>

      <Layer y={h - 20} z={28} w={w} h={20} img={look.back2} tiled opacity={name.opacity} fadeMs={name.fadeMs} passThrough style={band}>
        <SkinText value={`${vis.current.effect} - ${vis.current.preset}`} sizePt={12} color="#ffffff" />
      </Layer>
    </div>
  )
}
