"use client"

// Alienware Invader "now playing" bar (awi.wms <view id="metaView">, 349x40, width-resizable):
// the ALIENWARE logo link, scrolling metadata, a seek bar and a second LCD time readout.

import { useContext, type PointerEvent as ReactPointerEvent } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { StageContext, type WindowApi } from "@/components/wmp/window"
import { assets, type SoundName } from "./assets.gen"
import { META_CELLS, TimeDigits } from "./digits"

const I = assets.images

export const META_W = 349
export const META_H = 40

/** updateSeekToolTip2(): "[HH:]MM:SS / <DurationString>". */
function seekTooltip(value: number, duration: number) {
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
  const h = Math.floor(value / 3600)
  const m = Math.floor((value - h * 3600) / 60)
  const s = Math.floor(value - m * 60 - h * 3600)
  return `${h === 0 ? "" : `${pad(h)}:`}${pad(m)}:${pad(s)} / ${formatTime(duration)}`
}

export function MetaView({
  win,
  onClose,
  playSound,
  album,
  toggleAlbum,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
  /** The album window (port addition): clicking the metadata shows or hides it. */
  album: boolean
  toggleAlbum: () => void
}) {
  const player = usePlayer()
  const stage = useContext(StageContext)
  const w = win.w
  const grow = w - META_W

  // updateMetadata(): while media is open, "<status>[ - <author>] - <name> / <playlist>" (scrolling);
  // otherwise the quieter "[<author> - ]<name> / <playlist>". The playlist is the album here.
  const song = player.current?.song.title ?? ""
  const author = player.current?.artist.name ?? ""
  const list = player.playlist?.album.name ?? ""
  const open = player.mediaOpen && player.status !== "Ready"
  const metadata = !player.current
    ? ""
    : open
      ? `${player.status}${author ? ` - ${author}` : ""} - ${song} / ${list}`
      : `${author ? `${author} - ` : ""}${song} / ${list}`

  // view.size('right'): a width-only resize (the kit's grip resizes both ways).
  const startResize = (e: ReactPointerEvent) => {
    e.stopPropagation()
    const sx = e.clientX
    const start = win.w
    const move = (ev: PointerEvent) => win.setSize(start + (ev.clientX - sx) / (stage.scale * win.zoom), META_H)
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const duration = player.duration
  const seekable = player.mediaOpen && duration > 0

  return (
    <div style={{ position: "relative", width: w, height: META_H }}>
      {/* Drawn in WMP's order: same-zIndex subviews stack by document order. */}
      <Layer img={I["m_left.png"]}>
        <ImageButton
          x={12}
          y={12}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_no.png"]}
          tooltip="Visit Alienware.com"
          onClick={() => {
            playSound("click.wav")
            // player.launchURL('http://www.alienware.com/'), via the Internet Archive's 2005 snapshot.
            openArchived(2005, "http://www.alienware.com/")
          }}
        />
      </Layer>
      <Layer x={144} w={2 + grow} h={META_H} img={I["m_tile.png"]} tiled />
      <Layer x={143} img={I["glare_left.png"]} />
      <Layer x={226} w={7 + grow} h={META_H} img={I["glare_tile.png"]} tiled />
      <Layer x={w - 116} img={I["glare_right.png"]} />
      <Layer x={w - 203} img={I["m_right.png"]}>
        <ImageButton
          x={170}
          y={6}
          img={I["w_close_no.png"]}
          hover={I["w_close_hov.png"]}
          down={I["w_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />
        <div
          role="button"
          aria-label="Resize"
          title="Resize"
          tabIndex={0}
          className="wmp-focus"
          onPointerDown={startResize}
          onKeyDown={(e) => {
            // onViewResize(): arrows resize by 20 px (height is fixed by minHeight = height).
            if (e.key === "ArrowLeft") win.setSize(win.w - 20, META_H)
            if (e.key === "ArrowRight") win.setSize(win.w + 20, META_H)
          }}
          style={{
            position: "absolute",
            left: 191,
            top: 0,
            width: 12,
            height: 40,
            backgroundImage: `url(${I["m_resize.png"].src})`,
            cursor: "ew-resize",
            pointerEvents: "auto",
            touchAction: "none",
          }}
        />
      </Layer>

      <Layer x={205} y={23} z={10} img={I["seek_left.png"]} />
      <Layer x={219} y={23} z={10} w={w - 248} h={11} img={I["seek_tile.png"]} tiled />
      <Layer x={w - 29} y={23} z={10} img={I["seek_right.png"]} />

      <Layer z={20} w={w} h={META_H}>
        {/* Port addition: clicking the metadata toggles the album window. Its click area stops at
            the first text line (WMP's box was 30 high) so the LCD time under it keeps its click. */}
        <SkinText
          x={151}
          y={6}
          w={w - 187}
          h={15}
          value={metadata}
          font="Tahoma"
          sizePt={9}
          color="#00A1FF"
          scrolling={open}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={toggleAlbum}
        />
        {/* seek2: arrow keys jump 10 s (onSeekKeyPress), only while media is open. */}
        <Slider
          x={209}
          y={24}
          w={w - 228}
          h={9}
          thumb={I["seek_thumb.png"]}
          borderSize={4}
          min={0}
          max={duration || 1}
          value={seekable ? player.position : 0}
          onCommit={(v) => player.seek(v)}
          enabled={seekable}
          dimDisabled={false}
          tooltip={(v) => (seekable ? seekTooltip(v, duration) : "Seek")}
          onKeyDown={(e) => {
            if (!seekable) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(duration, player.position + 10))
          }}
        />
      </Layer>

      <TimeDigits x={149} y={21} h={13} cells={META_CELLS} />
    </div>
  )
}
