"use client"

// The album window of the Microsoft Plus! for Windows XP skins (da Vinci, and Aquarium, which
// shares the same script template and imports this): the skin's own 320x240 monitor frame
// (sv320) as a window of its own, grown GROW rows taller so its screen is square (320x320, for
// the zoomed cover). The album fills the screen, its title sits in the name strip where sv320
// shows the track name, two of the screen-size knobs flip the page (Small Screen = album info,
// Size 320x240 = the cover filling the screen) and the skin's close button closes the window.
// Each skin passes its own art (MonitorArt).

import { useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumInfoLook, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Picture } from "@/components/wmp/picture"
import { WmpText } from "@/components/wmp/skin-text"
import type { HitMap, SkinImage } from "@/components/wmp/types"

type Images = { img: SkinImage; hover: SkinImage; down: SkinImage }

/** sv320's screen. */
const SCREEN_W = 320
const SCREEN_H = 240
/** How many rows taller the frame is drawn, so the screen is square (320x320). */
export const GROW = SCREEN_W - SCREEN_H

export type MonitorArt = {
  /** The sv320 frame image. */
  frame: SkinImage
  /** The window's size: the frame image's (unless `clip` trims it), GROW rows taller. */
  w: number
  h: number
  /**
   * Where the frame grows: the band of rows [from, to) beside the screen is drawn GROW rows
   * taller, stretched (for smooth shading) or, with `repeat` (for a grain that would smear),
   * tiled. The rows from `to` down move GROW lower. The frame's own shape applies above `from`.
   */
  grow: { from: number; to: number; repeat?: boolean }
  /** Window shape, in window pixels: an SVG path that trims the frame to the monitor (default: the frame's own shape). */
  clip?: string
  /** Top-left of the frame's screen (320x240 in the bitmap, 320x320 grown). */
  screen: { x: number; y: number }
  /** sv320's name text (here the album title) and, where the strip has a second cell, the year. */
  title: { x: number; y: number; w: number; color: string }
  year?: { x: number; y: number; w: number }
  /** btnScreenCtrls as placed in sv320, and the mapping colours of its Small Screen / 320 knobs. */
  knobs: Images & { x: number; y: number; map: HitMap; info: string; art: string }
  close: Images & { x: number; y: number }
  look: AlbumInfoLook
}

/** Kit gap: rows [sy, sy + sh) of the frame drawn at y, h tall (stretched when h > sh). The kit's Picture draws whole images only. */
function Rows({ img, sy, sh, y, h = sh }: { img: SkinImage; sy: number; sh: number; y: number; h?: number }) {
  const k = h / sh
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: y,
        width: img.w,
        height: h,
        backgroundImage: `url(${img.src})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${img.w}px ${img.h * k}px`,
        backgroundPosition: `0 ${-sy * k}px`,
        pointerEvents: "auto",
      }}
    />
  )
}

/** The frame, grown GROW rows at `art.grow`. */
function Frame({ art }: { art: MonitorArt }) {
  const { frame } = art
  const { from, to, repeat } = art.grow
  const band = to - from
  const tiles: number[] = []
  if (repeat) for (let y = 0; y < band + GROW; y += band) tiles.push(y)
  return (
    <>
      <Picture img={frame} shaped height={from} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "auto" }} />
      {repeat ? (
        tiles.map((y) => <Rows key={y} img={frame} sy={from} sh={Math.min(band, band + GROW - y)} y={from + y} />)
      ) : (
        <Rows img={frame} sy={from} sh={band} y={from} h={band + GROW} />
      )}
      <Rows img={frame} sy={to} sh={frame.h - to} y={to + GROW} />
    </>
  )
}

export function AlbumMonitor({ art, onClose, children }: { art: MonitorArt; onClose: () => void; children?: ReactNode }) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const album = player.current?.album ?? player.playlist?.album
  const text = { sizePt: 9, color: art.title.color, align: "center" } as const
  return (
    <div style={{ position: "relative", width: art.w, height: art.h }}>
      {/* The frame drags the window; its transparent pixels don't (and `clip` trims it). */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, clipPath: art.clip ? `path('${art.clip}')` : undefined }}>
        <Frame art={art} />
      </div>
      <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }}>
        {children}
        <WmpText x={art.title.x} y={art.title.y} w={art.title.w} value={album?.name ?? ""} {...text} />
        {art.year && <WmpText x={art.year.x} y={art.year.y} w={art.year.w} value={album?.year ?? ""} {...text} />}
        <ButtonGroup
          x={art.knobs.x}
          y={art.knobs.y}
          img={art.knobs.img}
          hover={art.knobs.hover}
          down={art.knobs.down}
          map={art.knobs.map}
          elements={[
            { color: art.knobs.info, tooltip: "Album Info", onClick: () => setPage("info") },
            { color: art.knobs.art, tooltip: "Album Art", onClick: () => setPage("art") },
          ]}
        />
        <ImageButton
          x={art.close.x}
          y={art.close.y}
          img={art.close.img}
          hover={art.close.hover}
          down={art.close.down}
          tooltip="Close"
          onClick={onClose}
        />
        <div style={{ position: "absolute", left: art.screen.x, top: art.screen.y }}>
          <AlbumInfoPanel w={SCREEN_W} h={SCREEN_H + GROW} page={page} onPage={setPage} look={art.look} />
        </div>
      </div>
    </div>
  )
}
