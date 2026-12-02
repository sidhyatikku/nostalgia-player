"use client"

// Alienware Invader playlist and visualization windows (awi.wms plView / visView), plus the album
// window (not in the original: the playing album's info and cover). All use the silver bezel with
// the blue light strips, built from slices around a 331x277 design size: "stretch" slices grow
// with the window, "center" ones stay centred.

import { useMemo, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets, type ImageName, type SoundName } from "./assets.gen"

const I = assets.images
const M = assets.maps

const DESIGN_W = 331
const DESIGN_H = 277

export const PL_MIN = { w: 531, h: 291 }
export const VIS_MIN = { w: 331, h: 277 }
export const ALBUM_SIZE = { w: 360, h: 300 }

type Left = { top: ImageName; tile: ImageName; mid: ImageName; tile2: ImageName; bot: ImageName }

const VIS_LEFT: Left = {
  top: "f_top_left.png",
  tile: "f_left_tile.png",
  mid: "f_left_mid.png",
  tile2: "f_left_tile2.png",
  bot: "f_bot_left.png",
}
const PL_LEFT: Left = {
  top: "pl_top_left.png",
  tile: "pl_left_tile.png",
  mid: "pl_left_mid.png",
  tile2: "pl_left_tile2.png",
  bot: "pl_bot_left.png",
}

/** The bezel, close button and bottom-right resize grip shared by plView and visView. */
function Bezel({ win, left, onClose, children }: { win: WindowApi; left: Left; onClose: () => void; children: ReactNode }) {
  const { w, h } = win
  const gw = w - DESIGN_W
  const gh = h - DESIGN_H
  const midTop = Math.round((h - 56) / 2)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I[left.top]} />
      <Layer y={60} z={4} h={51 + gh} w={99} img={I[left.tile]} tiled />
      <Layer y={h - 59} z={7} img={I[left.bot]} />
      <Layer x={99} y={h - 59} z={4} w={136 + gw} h={59} img={I["f_bot_tile.png"]} tiled />
      <Layer x={w - 96} y={h - 59} z={7} img={I["f_bot_right.png"]} />
      <Layer x={w - 96} y={60} z={4} w={96} h={51 + gh} img={I["f_right_tile.png"]} tiled />
      <Layer x={w - 96} z={5} img={I["f_top_right.png"]} />
      <Layer x={99} z={4} w={136 + gw} h={218} img={I["f_top_tile.png"]} tiled />

      <Layer x={(w - 136) / 2} z={10} img={I["f_top_mid.png"]} />
      <Layer x={(w - 136) / 2} y={h - 35} z={10} img={I["f_bot_mid.png"]} />
      {/* onPlResize() / onVisResize(): the lower light strips run h/2 down from the centre pieces. */}
      <Layer y={midTop} z={10} img={I[left.mid]} />
      <Layer x={w - 96} y={midTop} z={10} img={I["f_right_mid.png"]} />
      <Layer y={midTop} z={6} w={99} h={Math.min(h / 2, h - midTop)} img={I[left.tile2]} tiled />
      <Layer x={w - 96} y={midTop} z={6} w={96} h={Math.min(h / 2, h - midTop)} img={I["f_right_tile2.png"]} tiled />

      <Layer x={w - 54} z={20} w={33} h={27}>
        <ImageButton img={I["f_close_no.png"]} hover={I["f_close_hov.png"]} down={I["f_close_do.png"]} tooltip="Close" onClick={onClose} />
      </Layer>

      {children}

      <Layer x={w - 38} y={h - 26} z={40} img={I["f_resize.png"]} passThrough />
      <div
        title="Resize"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={win.startResize}
        onKeyDown={(e) => {
          // onViewResize(): arrow keys resize by 20 px.
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          if (e.key === "ArrowRight") win.resizeBy(20, 0)
          if (e.key === "ArrowUp") win.resizeBy(0, -20)
          if (e.key === "ArrowDown") win.resizeBy(0, 20)
        }}
        style={{
          position: "absolute",
          left: w - 38,
          top: h - 26,
          width: 38,
          height: 26,
          zIndex: 41,
          clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
          cursor: "nwse-resize",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// Playlist

/** One entry of plListBox1: "Now Playing" or an album from the library (the skin's playlists). */
type ListEntry = { key: string; label: string; artist: number; album: number } | { key: string; label: string; nowPlaying: true }

export function PlaylistView({
  win,
  onClose,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
}) {
  const player = usePlayer()
  const { w, h } = win
  // toggleAlbumArt(): pref albumArt, default 'false'.
  const [albumArt, setAlbumArt] = usePref(assets.id, "albumArt", "false")
  const artOn = albumArt === "true"
  const [search, setSearch] = useState("Search...")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<number | null>(null)
  const click = (fn: () => void) => () => {
    playSound("click.wav")
    fn()
  }

  // fillListBox(): "Now Playing" first, then every playlist. Here the playlists are the
  // library's albums; onMlSearch() narrows them to albums whose artist, album or songs match.
  const entries = useMemo<ListEntry[]>(() => {
    const q = query.trim().toLowerCase()
    const out: ListEntry[] = q ? [] : [{ key: "now", label: "Now Playing", nowPlaying: true }]
    player.library.forEach((a, ai) =>
      a.albums.forEach((al, bi) => {
        const hit =
          !q ||
          a.name.toLowerCase().includes(q) ||
          al.name.toLowerCase().includes(q) ||
          al.songs.some((s) => s.title.toLowerCase().includes(q))
        if (hit) out.push({ key: `${ai}:${bi}`, label: `${a.name} - ${al.name}`, artist: ai, album: bi })
      }),
    )
    return out
  }, [player.library, query])

  // playSelPlaylist(): double-click plays the selected list.
  const playEntry = (e: ListEntry) => {
    if ("nowPlaying" in e) return player.play()
    const artist = player.library[e.artist]
    player.playAlbum(artist, artist.albums[e.album], 0)
  }
  const searchable = search !== "" && search !== "Search..."
  const runSearch = () => {
    setQuery(search)
    setSelected(null)
  }
  const cover = player.playlist?.album.coverUrl

  const sticky = (x: number, base: string, on: boolean, up: string, downTip: string, onClick: () => void) => (
    <ImageButton
      x={x}
      img={I[`${base}_no.png` as ImageName]}
      hover={I[`${base}_hov.png` as ImageName]}
      // onShuffRepeatModeChange() / toggleAlbumArt(): while on, the down art is the hover art.
      down={I[`${base}_${on ? "hov" : "do"}.png` as ImageName]}
      isDown={on}
      tooltip={up}
      downTooltip={downTip}
      onClick={click(onClick)}
    />
  )

  return (
    <Bezel win={win} left={PL_LEFT} onClose={onClose}>
      <Layer x={18} y={32} z={10} img={I["pl_top_left2.png"]} />
      <Layer x={18} y={192} z={10} w={116} h={Math.max(0, 23 + h - DESIGN_H)} img={I["pl_left_tile3.png"]} tiled />
      <Layer x={18} y={h - 62} z={10} img={I["pl_bot_left2.png"]} />

      <Layer x={21} z={20} w={96} h={26}>
        {sticky(0, "pl_shuff", player.shuffle, "Turn Shuffle On", "Turn Shuffle Off", () => player.setShuffle(!player.shuffle))}
        {sticky(27, "pl_rep", player.repeat, "Turn Repeat On", "Turn Repeat Off", () => player.setRepeat(!player.repeat))}
        {sticky(48, "pl_album", artOn, "Show Album Art", "Hide Album Art", () => setAlbumArt(artOn ? "false" : "true"))}
        {/* btnCdRip: CD ripping is left out, so the button is just part of the bezel art. */}
        <Layer x={69} img={I["pl_rip_no.png"]} />
      </Layer>

      {/* plAlbumArt (WMPImage_AlbumArtLarge), 102x100, stretched. */}
      {artOn && cover && (
        <div
          style={{
            position: "absolute",
            left: 23,
            top: 34,
            width: 102,
            height: 100,
            zIndex: 25,
            backgroundImage: `url(${cover})`,
            backgroundSize: "100% 100%",
          }}
        />
      )}

      {/* Search box + button (enabled once something is typed; Enter searches). */}
      <div style={{ position: "absolute", left: 21, top: 141, width: 105, height: 22, zIndex: 25 }}>
        <input
          aria-label="Search Media Library"
          value={search}
          maxLength={300}
          onPointerDown={(e) => e.stopPropagation()}
          onFocus={() => search === "Search..." && setSearch("")}
          onBlur={() => search === "" && setSearch("Search...")}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && searchable) {
              playSound("click.wav")
              runSearch()
            }
          }}
          style={{
            position: "absolute",
            left: 4,
            top: 4,
            width: 70,
            height: 12,
            padding: 0,
            border: "none",
            outline: "none",
            background: "#ffffff",
            color: "#000000",
            fontFamily: "Verdana, sans-serif",
            fontSize: 10.67,
            lineHeight: "12px",
            pointerEvents: "auto",
          }}
        />
        <ImageButton
          x={76}
          img={I["pl_search_no.png"]}
          hover={I["pl_search_hov.png"]}
          down={I["pl_search_do.png"]}
          enabled={searchable}
          tooltip="Search Media Library"
          onClick={click(runSearch)}
        />
      </div>

      {/* plListBox1 */}
      <div
        role="listbox"
        aria-label="Playlists"
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          left: 23,
          top: 171,
          width: 102,
          height: Math.max(0, h - 207),
          zIndex: 25,
          overflowY: "auto",
          overflowX: "hidden",
          background: "#ffffff",
          color: "#000000",
          fontFamily: "Arial, sans-serif",
          fontSize: 10.67,
          lineHeight: "14px",
          pointerEvents: "auto",
          scrollbarWidth: "thin",
          userSelect: "none",
        }}
      >
        {entries.map((e, i) => (
          <div
            key={e.key}
            role="option"
            aria-selected={selected === i}
            tabIndex={0}
            title={`${e.label} (double-click to play)`}
            onClick={() => setSelected(i)}
            onDoubleClick={() => playEntry(e)}
            onKeyDown={(ev) => ev.key === "Enter" && playEntry(e)}
            onPointerUp={(ev) => ev.pointerType === "touch" && playEntry(e)}
            style={{
              height: 14,
              padding: "0 2px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              background: selected === i ? "#30A3FF" : undefined,
              color: selected === i ? "#ffffff" : undefined,
              outline: "none",
            }}
          >
            {e.label}
          </div>
        ))}
      </div>

      {/* plFrame: the playlist grid. WMP's playlist is a real child window, so it sits on top of
          the bezel slices even though the subview has no zIndex. */}
      <div className="awi-pl" style={{ position: "absolute", left: 134, top: 34, zIndex: 30, pointerEvents: "auto" }}>
        <PlaylistControl
          w={w - 157}
          h={h - 70}
          columns={w > 640 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "artist", "length"]}
          look={{
            // formatPlColors()
            background: "#ffffff",
            color: "#000000",
            playingColor: "#ffffff",
            playingBackground: "#30A3FF",
            selectedBackground: "#B5B8BF",
            headerBackground: "#ECEDF0",
            border: "#9EA2AD",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Bezel>
  )
}

// ---------------------------------------------------------------------------------------------
// Visualization

const STAR_X = [0, 20, 40, 60, 80]
/** rateSong(): the values written to UserRating for 1..5 stars. */
const RATINGS = ["10", "40", "60", "80", "99"]
const overlayBg = { backgroundColor: "#c85c1f", backgroundImage: `url(${I["vis_star_back.png"].src})` }

export function VisView({
  win,
  onClose,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
}) {
  const player = usePlayer()
  const vis = useVisPreset()
  const fw = win.w - 46
  const fh = win.h - 70
  // visMeta / visRating start opaque; showVisElements() fades them in (200 ms) on mouse move,
  // hideVisElements() out (400 ms) on mouse out, but only while media is open.
  const [overlay, setOverlay] = useState<{ on: boolean; ms: number }>({ on: true, ms: 0 })
  const showElements = () => setOverlay({ on: true, ms: 200 })
  const hideElements = () => player.mediaOpen && setOverlay({ on: false, ms: 400 })
  // visName (alphaBlend 0): the effect name fades in (200 ms) over the prev/next buttons, out in 500 ms.
  const [name, setName] = useState<{ on: boolean; ms: number }>({ on: false, ms: 0 })

  // Ratings live in the skin's prefs (WMP wrote UserRating to the media library).
  const song = player.current?.song
  const [ratingRaw, setRating] = usePref(assets.id, `rating:${song?.id ?? ""}`, "0")
  const [justRated, setJustRated] = useState<string | null>(null)
  const hasPlaylist = !!player.playlist
  // getVisRating(): UserRating is 0..99, shown as Math.round(r * 0.05) stars. WMP's
  // UserEffectiveRating (auto rating) equals the user rating once rated; we have no auto rating.
  const usr = Math.round(Number(ratingRaw) * 0.05)
  const rateText = !hasPlaylist ? "" : justRated === song?.id ? "Rated" : usr ? "Rating" : "Rate Song"
  const rate = (i: number) => {
    setRating(RATINGS[i])
    setJustRated(song?.id ?? null)
  }

  const overlayStyle = { opacity: overlay.on ? 1 : 0, transition: overlay.ms ? `opacity ${overlay.ms}ms linear` : undefined }

  return (
    <Bezel win={win} left={VIS_LEFT} onClose={onClose}>
      {/* onMouseOver="showVisEffectsText()" / onMouseOut="hideVisEffectsText()" on either button. */}
      <ButtonGroup
        x={21}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            tooltip: "Previous Visualization",
            onHover: () => setName({ on: true, ms: 200 }),
            onLeave: () => setName({ on: false, ms: 500 }),
            onClick: () => {
              playSound("click.wav")
              vis.previous()
              setName({ on: true, ms: 200 })
            },
          },
          {
            color: "0033ff",
            tooltip: "Next Visualization",
            onHover: () => setName({ on: true, ms: 200 }),
            onLeave: () => setName({ on: false, ms: 500 }),
            onClick: () => {
              playSound("click.wav")
              vis.next()
              setName({ on: true, ms: 200 })
            },
          },
        ]}
      />

      {/* visFrame */}
      <div
        onPointerMove={showElements}
        onPointerLeave={hideElements}
        style={{
          position: "absolute",
          left: 23,
          top: 35,
          width: fw,
          height: fh,
          zIndex: 22,
          background: "#000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <Visualizer w={fw} h={fh} preset={vis.index} playing={player.playState === "playing"} />

        {/* visMeta: title (14 pt bold) over artist (12 pt). */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: fw - 100,
            height: 44,
            ...overlayBg,
            ...overlayStyle,
            pointerEvents: "none",
          }}
        >
          <SkinText x={5} y={hasPlaylist ? 21 : 0} w={fw - 104} value={hasPlaylist ? (player.current?.artist.name ?? "") : "There are no items in playlist"} sizePt={12} color="#ffffff" />
          <SkinText x={5} y={0} w={fw - 104} value={hasPlaylist ? (song?.title ?? "") : ""} sizePt={14} bold color="#ffffff" />
        </div>

        {/* visRating: five stars over "Rate Song" / "Rated" / "Rating". */}
        <div
          style={{ position: "absolute", left: fw - 100, top: 0, width: 100, height: 44, ...overlayBg, ...overlayStyle }}
        >
          {hasPlaylist ? (
            STAR_X.map((x, i) => (
              <ImageButton
                key={i}
                x={x}
                z={i < usr ? 33 : 31}
                img={I[i < usr ? "vis_star_on.png" : "vis_star_off.png"]}
                hover={I[i < usr ? "vis_star_hov.png" : "vis_star_on.png"]}
                tooltip={i === 0 ? "1 Star" : `${i + 1} Stars`}
                onClick={() => rate(i)}
              />
            ))
          ) : (
            <Layer x={10} img={I["vis_star_big.png"]} passThrough />
          )}
          <SkinText y={21} w={95} value={rateText} sizePt={12} color="#ffffff" align="right" passThrough />
        </div>

        {/* visName: "<effect> - <preset>" */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: fh - 20,
            width: fw,
            height: 20,
            backgroundColor: "#c85c1f",
            backgroundImage: `url(${I["vis_star_back2.png"].src})`,
            opacity: name.on ? 1 : 0,
            transition: name.ms ? `opacity ${name.ms}ms linear` : undefined,
            pointerEvents: "none",
          }}
        >
          <SkinText w={fw} value={`${vis.current.effect} - ${vis.current.preset}`} sizePt={12} color="#ffffff" align="center" />
        </div>
      </div>
    </Bezel>
  )
}

// ---------------------------------------------------------------------------------------------
// Album

/**
 * The album window: the visualization window's bezel, close button and ◀ ▶ pair, which here
 * flip between the album info page (first) and the zoomed cover. The panel sits where visFrame does.
 */
export function AlbumView({
  win,
  onClose,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  playSound: (name: SoundName) => void
}) {
  const [page, setPage] = useState<AlbumPage>("info")
  const fw = win.w - 46
  const fh = win.h - 70
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("click.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }

  return (
    <Bezel win={win} left={VIS_LEFT} onClose={onClose}>
      <ButtonGroup
        x={21}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={[
          { color: "0000ff", tooltip: tip, onClick: flip },
          { color: "0033ff", tooltip: tip, onClick: flip },
        ]}
      />
      <div style={{ position: "absolute", left: 23, top: 35, width: fw, height: fh, zIndex: 22, background: "#000", overflow: "hidden", pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={fw}
          h={fh}
          page={page}
          onPage={setPage}
          look={{
            // The metadata bar's blue, the playlist's greys.
            background: "#000000",
            color: "#ECEDF0",
            accent: "#00A1FF",
            muted: "#9EA2AD",
            border: "#3a3d44",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Bezel>
  )
}
