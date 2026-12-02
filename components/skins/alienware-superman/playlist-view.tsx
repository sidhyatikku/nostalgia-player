"use client"

// Alienware Superman playlist window (superman.wms <view id="plView">, 555x302 by default): an
// inner red frame whose top-right panel shows a Superman shield or, with the album-art button
// down, the current album's cover; the playlist; search; and the "Media Library" list box.
//
// As in Star Wars, the list box lists "Now Playing" + every album, an album picked there shows
// its tracks, and a double-click plays it. Not ported: the CD-rip mode (fourth strip button).

import { useMemo, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame, Layer } from "@/components/wmp/layer"
import { PlaylistControl, TrackList, totalDuration, type TrackRow } from "@/components/wmp/playlist"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import type { SoundName } from "./main-view"
import { FrameControls, OUTER_FRAME, YELLOW } from "./side-views"

const I = assets.images
const M = assets.maps
const ID = assets.id

/** formatPlColors() */
const LOOK = {
  color: YELLOW,
  playingColor: "#000000",
  playingBackground: YELLOW,
  selectedColor: "#ffffff",
  selectedBackground: "#993133",
  headerColor: YELLOW,
  border: "#7a0c0e",
  font: "Tahoma",
  sizePt: 8,
}
const LIST_BG = "#B51417"
const PLACEHOLDER = "Search..."

/** plLayer's authored size (view 222x192 minus 38x58): its stretched pieces grow from here. */
const PL_W0 = 184
const PL_H0 = 134

export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }) {
  const player = usePlayer()
  const { w, h } = win
  const click = () => playSound("button.wav")
  // pref albumArt, created "false" by onLoadPl().
  const [albumArt, setAlbumArt] = useBoolPref(ID, "albumArt", false)

  const lists = useMemo(
    () => player.library.flatMap((artist) => artist.albums.map((album) => ({ artist, album }))),
    [player.library],
  )
  const [listIndex, setListIndex] = useState(0)
  const [search, setSearch] = useState(PLACEHOLDER)
  const [results, setResults] = useState<TrackRow[] | null>(null)
  const [selected, setSelected] = useState<number | null>(null)

  const picked = listIndex > 0 ? lists[listIndex - 1] : null
  const rows: TrackRow[] | null =
    results ?? (picked ? picked.album.songs.map((song, index) => ({ artist: picked.artist, album: picked.album, song, index })) : null)

  const onSearch = (value: string) => {
    if (value === "" || value === PLACEHOLDER) return
    const q = value.toUpperCase()
    const found: TrackRow[] = []
    for (const artist of player.library)
      for (const album of artist.albums)
        album.songs.forEach((song, index) => {
          if ([artist.name, song.title, album.name].some((t) => t.toUpperCase().includes(q))) found.push({ artist, album, song, index })
        })
    setResults(found)
    setSelected(null)
  }
  const pickList = (i: number) => {
    setListIndex(i)
    setResults(null)
    setSelected(null)
  }
  const playList = (i: number) => {
    if (i === 0) {
      player.play()
      return
    }
    const l = lists[i - 1]
    player.playAlbum(l.artist, l.album, 0)
    pickList(0)
  }

  const pw = w - 38
  const ph = h - 58
  const dw = pw - PL_W0
  const dh = ph - PL_H0
  const frameW = pw - 130
  const frameH = ph - 24
  const cover = player.current?.album.coverUrl ?? player.playlist?.album.coverUrl
  const currentList = listIndex === 0 ? "Now Playing" : picked!.album.name
  const shownSongs = rows ? rows.map((r) => r.song) : (player.playlist?.album.songs ?? [])
  const listBoxH = Math.min((lists.length + 1) * 14 + 1, h - 230)

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={OUTER_FRAME} />

      {/* plLayer: the inner red frame */}
      <Layer x={19} y={39} z={5} w={pw} h={ph} style={{ background: "#000" }}>
        <Layer z={7} img={I["pl_top_left.png"]} />
        <Layer y={87} z={6} w={169} h={Math.max(0, 9 + dh)} img={I["pl_left_tile.png"]} tiled />
        <Layer y={ph - 44} z={7} img={I["pl_bot_left.png"]} />
        <Layer x={169} y={ph - 21} z={6} w={Math.max(0, 10 + dw)} h={21} img={I["pl_bot_tile.png"]} tiled />
        <Layer x={pw - 139} y={ph - 21} z={7} img={I["pl_bot_right.png"]} />
        <Layer x={pw - 139} y={114} z={6} w={139} h={Math.max(0, 5 + dh)} img={I["pl_right_tile.png"]} tiled />
        <Layer x={pw - 139} z={7} img={I["pl_top_right.png"]}>
          {/* plAlbumArt (resizeBackgroundImage) under its glass glare */}
          {albumArt && cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt=""
              draggable={false}
              style={{ position: "absolute", left: 21, top: 3, width: 115, height: 115, zIndex: 9, objectFit: "fill" }}
            />
          )}
          <Layer x={21} y={4} z={10} img={I["pl_album_art_glare.png"]} passThrough />
        </Layer>
        <Layer x={169} z={6} w={Math.max(0, 10 + dw)} h={51} img={I["pl_top_tile.png"]} tiled />
        <Layer x={pw - 120} y={122} z={8} img={I["pl_listbox_top.png"]} />
      </Layer>

      <ButtonGroup
        x={15}
        y={4}
        z={20}
        img={I["pl_set_no.png"]}
        hover={I["pl_set_hov.png"]}
        down={I["pl_set_do.png"]}
        map={M["pl_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            down: player.shuffle,
            tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
            onClick: () => {
              click()
              player.setShuffle(!player.shuffle)
            },
          },
          {
            color: "0033ff",
            down: player.repeat,
            tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
            onClick: () => {
              click()
              player.setRepeat(!player.repeat)
            },
          },
          {
            // toggleAlbumArt()
            color: "0066ff",
            down: albumArt,
            tooltip: albumArt ? "Hide Album Art" : "Show Album Art",
            onClick: () => {
              click()
              setAlbumArt(!albumArt)
            },
          },
        ]}
      />
      <FrameControls win={win} onClose={onClose} />

      {/* plFrame */}
      <div
        style={{
          position: "absolute",
          left: 23,
          top: 43,
          width: frameW,
          height: frameH,
          zIndex: 10,
          backgroundColor: LIST_BG,
          backgroundImage: `url(${I["pl_background.png"].src})`,
          pointerEvents: "auto",
        }}
      >
        {rows ? (
          <TrackList w={frameW} h={frameH} rows={rows} look={LOOK} selected={selected} onSelect={setSelected} />
        ) : (
          <PlaylistControl
            w={frameW}
            h={frameH}
            columns={frameW > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "album", "length"]}
            look={{
              background: "transparent",
              color: LOOK.color,
              playingColor: LOOK.playingColor,
              playingBackground: LOOK.playingBackground,
              selectedBackground: LOOK.selectedBackground,
              headerColor: LOOK.headerColor,
              border: LOOK.border,
              font: LOOK.font,
              sizePt: LOOK.sizePt,
            }}
          />
        )}
      </div>

      <input
        aria-label="Search Media Library"
        value={search}
        maxLength={300}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={() => search === PLACEHOLDER && setSearch("")}
        onBlur={() => search === "" && setSearch(PLACEHOLDER)}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSearch(search)
        }}
        style={{
          position: "absolute",
          left: w - 131,
          top: 169,
          width: 85,
          height: 12,
          zIndex: 25,
          padding: 0,
          border: "none",
          outline: "none",
          background: "#000",
          color: YELLOW,
          font: `${(8 * 96) / 72}px Verdana, sans-serif`,
          pointerEvents: "auto",
        }}
      />
      <ImageButton
        x={w - 41}
        y={167}
        z={25}
        img={I["pl_search_no.png"]}
        hover={I["pl_search_hov.png"]}
        down={I["pl_search_do.png"]}
        enabled={search !== "" && search !== PLACEHOLDER}
        tooltip="Search Media Library"
        onClick={() => {
          click()
          onSearch(search)
        }}
      />
      <SkinText x={w - 133} y={191} z={25} w={109} value="Media Library" font="Tahoma" sizePt={8} bold color={YELLOW} align="center" passThrough />

      <div
        role="listbox"
        aria-label="Media Library"
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          left: w - 135,
          top: 207,
          width: 111,
          height: listBoxH,
          zIndex: 25,
          overflowY: "auto",
          background: LIST_BG,
          color: YELLOW,
          font: `${(8 * 96) / 72}px Arial, sans-serif`,
          scrollbarWidth: "thin",
          scrollbarColor: `${YELLOW} ${LIST_BG}`,
          pointerEvents: "auto",
          userSelect: "none",
        }}
      >
        {["Now Playing", ...lists.map((l) => l.album.name)].map((name, i) => (
          <div
            key={i}
            role="option"
            aria-selected={listIndex === i}
            tabIndex={0}
            title={i === 0 ? name : `${lists[i - 1].artist.name} - ${name} (double-click to play)`}
            onClick={() => pickList(i)}
            onDoubleClick={() => playList(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter") playList(i)
            }}
            style={{
              height: 14,
              lineHeight: "14px",
              padding: "0 3px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              background: listIndex === i ? YELLOW : undefined,
              color: listIndex === i ? LIST_BG : undefined,
              outline: "none",
            }}
          >
            {name}
          </div>
        ))}
      </div>

      <SkinText x={26} y={h - 37} z={20} w={400} value={`${shownSongs.length} Items in ${currentList}`} font="Verdana" sizePt={8} color={YELLOW} passThrough />
      <SkinText x={w - 216} y={h - 37} z={20} w={62} value={totalDuration(shownSongs)} font="Verdana" sizePt={8} color={YELLOW} align="right" passThrough />
    </div>
  )
}
