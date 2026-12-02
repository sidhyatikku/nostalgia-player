"use client"

// Star Wars playlist window (sw.wms <view id="plView">): the playlist, a "Media Library" list box
// on the right, a library search box and an item-count footer.
//
// The list box lists "Now Playing" and every album (the original listed WMP's playlists).
// Picking an album shows its tracks (getSelPlaylist), double-clicking it plays it and jumps back
// to "Now Playing" (playSelPlaylist). "Now Playing" is the kit's PlaylistControl, the library.
// Not ported: the CD-rip mode behind the third top-left button.

import { useMemo, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { CornerFrame } from "@/components/wmp/layer"
import { PlaylistControl, TrackList, totalDuration, type TrackRow } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import type { SoundName } from "./main-view"
import { FrameControls } from "./side-views"

const I = assets.images
const M = assets.maps

const PL_FRAME = {
  topLeft: I["pl_top_left.png"],
  top: I["pl_top_tile.png"],
  topRight: I["pl_top_right.png"],
  left: I["pl_left_tile.png"],
  right: I["pl_right_tile.png"],
  bottomLeft: I["pl_bot_left.png"],
  bottom: I["pl_bot_tile.png"],
  bottomRight: I["pl_bot_right.png"],
}

/** formatPlColors() */
const LOOK = {
  color: "#F5A317",
  playingColor: "#ffffff",
  playingBackground: "#E77100",
  selectedColor: "#A0A0A0",
  selectedBackground: "#232323",
  headerColor: "#EAA62F",
  border: "#5a3a10",
  font: "Tahoma",
  sizePt: 8,
}
const LIB_BG = "#261800"
const LIB_FG = "#EAA62F"
const PLACEHOLDER = "Search..."

export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }) {
  const player = usePlayer()
  const { w, h } = win
  const click = () => playSound("button.wav")

  // plListBox1: "Now Playing" + albums.
  const lists = useMemo(
    () => player.library.flatMap((artist) => artist.albums.map((album) => ({ artist, album }))),
    [player.library],
  )
  const [listIndex, setListIndex] = useState(0)
  const [search, setSearch] = useState(PLACEHOLDER) // plSearchEdit.value
  const [results, setResults] = useState<TrackRow[] | null>(null) // searchPl
  const [selected, setSelected] = useState<number | null>(null)

  const picked = listIndex > 0 ? lists[listIndex - 1] : null
  const albumRows = (artist: (typeof lists)[number]["artist"], album: (typeof lists)[number]["album"]): TrackRow[] =>
    album.songs.map((song, index) => ({ artist, album, song, index }))
  const rows = results ?? (picked ? albumRows(picked.artist, picked.album) : null)

  // onMlSearch(): every track whose artist, title or album contains the text.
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
  const searchEnabled = search !== "" && search !== PLACEHOLDER

  const pickList = (i: number) => {
    setListIndex(i)
    setResults(null)
    setSelected(null)
  }
  // playSelPlaylist()
  const playList = (i: number) => {
    if (i === 0) {
      player.play()
      return
    }
    const l = lists[i - 1]
    player.playAlbum(l.artist, l.album, 0)
    pickList(0)
  }

  // updatePlInfo(): "N Items in <list>" and the list's size (here: its length).
  const currentList = listIndex === 0 ? "Now Playing" : `${picked!.album.name}`
  const shownSongs = rows ? rows.map((r) => r.song) : (player.playlist?.album.songs ?? [])
  const listBoxH = Math.min((lists.length + 1) * 14 + 1, h - 168)
  const frameW = w - 186
  const frameH = h - 112

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <CornerFrame w={w} h={h} p={PL_FRAME} />

      <ButtonGroup
        x={20}
        y={11}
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
        ]}
      />
      <FrameControls win={win} onClose={onClose} />

      {/* plFrame: playlist1 over pl_background.png */}
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 37,
          width: frameW,
          height: frameH,
          zIndex: 10,
          backgroundColor: "#2e2e2e",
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

      {/* search: edit box + button */}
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
          left: w - 154,
          top: 47,
          width: 98,
          height: 14,
          zIndex: 25,
          padding: 0,
          border: "none",
          outline: "none",
          background: LIB_BG,
          color: LIB_FG,
          font: `${(8 * 96) / 72}px Verdana, sans-serif`,
          pointerEvents: "auto",
        }}
      />
      <ImageButton
        x={w - 46}
        y={44}
        z={25}
        img={I["pl_search_no.png"]}
        hover={I["pl_search_hov.png"]}
        down={I["pl_search_do.png"]}
        enabled={searchEnabled}
        tooltip="Search Media Library"
        onClick={() => {
          click()
          onSearch(search)
        }}
      />

      <SkinText x={w - 145} y={76} z={25} w={109} value="Media Library" font="Tahoma" sizePt={8} bold color={LIB_FG} align="center" passThrough />

      {/* plListBox1 */}
      <div
        role="listbox"
        aria-label="Media Library"
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          left: w - 156,
          top: 93,
          width: 129,
          height: listBoxH,
          zIndex: 25,
          overflowY: "auto",
          background: LIB_BG,
          color: LIB_FG,
          font: `${(8 * 96) / 72}px Arial, sans-serif`,
          scrollbarWidth: "thin",
          scrollbarColor: `${LIB_FG} ${LIB_BG}`,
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
              background: listIndex === i ? LIB_FG : undefined,
              color: listIndex === i ? LIB_BG : undefined,
              outline: "none",
            }}
          >
            {name}
          </div>
        ))}
      </div>

      <SkinText x={35} y={h - 58} z={20} w={400} value={`${shownSongs.length} Items in ${currentList}`} font="Verdana" sizePt={8} color={LIB_FG} passThrough />
      <SkinText x={w - 97} y={h - 58} z={20} w={62} value={totalDuration(shownSongs)} font="Verdana" sizePt={8} color={LIB_FG} align="center" passThrough />
    </div>
  )
}
