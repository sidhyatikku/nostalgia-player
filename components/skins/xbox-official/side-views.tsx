"use client"

// Official Xbox playlist window (xbox.wms plBox) and "XBOX Info" window (contentBox), plus the
// album window (not in the original: the playing album's info and art, in the playlist's bezel).
// The video window (videoBox) isn't ported: it only ever opened for video.

import { useEffect, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { PlaylistControl } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images

const closeButton = {
  img: I["x_vid_close_no.gif"],
  hover: I["x_vid_close_hov.gif"],
  down: I["x_vid_close_do.gif"],
}

// ---------------------------------------------------------------------------------------------

/**
 * plBox's frame: a chunky black bezel (77 px corners, tiled edges) around an inner green-glow
 * frame, the × top-right and the resize corner. `buttons` sit on the top-left corner; `children`
 * go in the black box at (46, 47). It shrinks to 393x310, where the glow frame's tiles run out.
 */
function Bezel({
  win,
  closeTip,
  onClose,
  buttons,
  children,
}: {
  win: WindowApi
  closeTip: string
  onClose: () => void
  buttons: ReactNode
  children: ReactNode
}) {
  const { w, h } = win
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* Outer bezel */}
      <Layer z={4} img={I["x_top_left.png"]} shaped>
        {buttons}
      </Layer>
      <Layer y={h - 77} z={4} img={I["x_bot_left.png"]} shaped />
      <Layer x={w - 77} z={4} img={I["x_top_right.png"]} shaped>
        <ImageButton x={30} y={2} {...closeButton} tooltip={closeTip} onClick={onClose} />
      </Layer>
      <Layer x={65} z={2} w={w - 130} h={24} img={I["x_top.png"]} tiled />
      <Layer y={65} z={2} w={24} h={h - 130} img={I["x_left.png"]} tiled />
      <Layer x={w - 24} y={65} z={2} w={24} h={h - 130} img={I["x_right.png"]} tiled />
      <Layer x={65} y={h - 24} z={2} w={w - 130} h={24} img={I["x_bot.png"]} tiled />

      {/* Inner green-glow frame */}
      <Layer x={77} y={24} z={3} img={I["x_f_top.png"]} />
      <Layer x={230} y={24} z={2} w={w - 163 - 230} h={36} img={I["x_f_top_s.png"]} tiled />
      <Layer x={w - 163} y={24} z={3} img={I["x_f_top2.png"]} />
      <Layer x={77} y={h - 60} z={3} img={I["x_f_bot.png"]} />
      <Layer x={230} y={h - 60} z={2} w={w - 163 - 230} h={47} img={I["x_f_bot_s.png"]} tiled />
      <Layer x={w - 163} y={h - 60} z={3} img={I["x_f_bot2.png"]} />
      <Layer x={24} y={77} z={3} img={I["x_f_left.png"]} />
      <Layer x={24} y={177} z={2} w={36} h={h - 133 - 177} img={I["x_f_left_s.png"]} tiled />
      <Layer x={24} y={h - 133} z={3} img={I["x_f_left2.png"]} />
      <Layer x={w - 60} y={77} z={3} img={I["x_f_right.png"]} />
      <Layer x={w - 60} y={177} z={2} w={36} h={h - 133 - 177} img={I["x_f_right_s.png"]} tiled />
      <Layer x={w - 60} y={h - 133} z={3} img={I["x_f_right2.png"]} />

      {children}

      {/* The whole bottom-right corner is the resize button (view.size('bottomright')). */}
      <Layer x={w - 77} y={h - 77} z={4} img={I["x_bot_right.png"]} passThrough />
      <div
        title="Resize"
        className="wmp-focus"
        onPointerDown={win.startResize}
        style={{
          position: "absolute",
          left: w - 77,
          top: h - 77,
          width: 77,
          height: 77,
          zIndex: 5,
          clipPath: I["x_bot_right.png"].region ? `path('${I["x_bot_right.png"].region}')` : undefined,
          cursor: "pointer",
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </div>
  )
}

/** plBox: the bezel with shuffle / repeat, and the playlist in its black box. */
export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const { w, h } = win
  // onClosePL() saves PlaylistWidth / PlaylistHeight; here every resize is saved.
  const [, setW] = usePref(assets.id, "PlaylistWidth", "--")
  const [, setH] = usePref(assets.id, "PlaylistHeight", "--")
  useEffect(() => {
    setW(String(w))
    setH(String(h))
  }, [w, h, setW, setH])
  return (
    <Bezel
      win={win}
      closeTip="Close Playlist Window"
      onClose={onClose}
      buttons={
        <>
          <ImageButton
            x={15}
            y={3}
            img={I["shuff_no.png"]}
            hover={I["shuff_hov.gif"]}
            down={I["shuff_do.png"]}
            hoverDown={I["shuff_hov.gif"]}
            isDown={player.shuffle}
            tooltip="Enable Shuffle"
            downTooltip="Disable Shuffle"
            onClick={() => player.setShuffle(!player.shuffle)}
          />
          {/* Its downHoverImage, rep_shuff.gif, isn't in the skin: down + hover shows the down image. */}
          <ImageButton
            x={38}
            y={3}
            img={I["rep_no.png"]}
            hover={I["rep_hov.gif"]}
            down={I["rep_do.png"]}
            isDown={player.repeat}
            tooltip="Enable Repeat"
            downTooltip="Disable Repeat"
            onClick={() => player.setRepeat(!player.repeat)}
          />
        </>
      }
    >
      {/* plCenterBox */}
      <div style={{ position: "absolute", left: 46, top: 47, zIndex: 6, background: "#000", pointerEvents: "auto" }}>
        <PlaylistControl
          w={w - 91}
          h={h - 96}
          columns={w > 520 ? ["title", "artist", "album", "length"] : ["title", "artist", "length"]}
          look={{
            background: "#000000",
            color: "#7ec509",
            playingColor: "#ffffff",
            playingBackground: "#369108",
            selectedBackground: "rgba(126,197,9,0.22)",
            border: "#2c4a05",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Bezel>
  )
}

/**
 * The album window: plBox's bezel, with the XBOX Info window's ▼ / ▲ page arrows where the
 * playlist has shuffle / repeat. Page 1 is the album info, page 2 the zoomed cover.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  return (
    <Bezel
      win={win}
      closeTip="Close Album Window"
      onClose={onClose}
      buttons={
        <>
          <ImageButton
            x={15}
            y={3}
            img={I["c_up_no.gif"]}
            hover={I["c_up_hov.gif"]}
            down={I["c_up_do.gif"]}
            visible={page === "art"}
            tooltip="Album Info"
            onClick={() => setPage("info")}
          />
          <ImageButton
            x={38}
            y={3}
            img={I["c_down_no.gif"]}
            hover={I["c_down_hov.gif"]}
            down={I["c_down_do.gif"]}
            visible={page === "info"}
            tooltip="Album Art"
            onClick={() => setPage("art")}
          />
        </>
      }
    >
      <div style={{ position: "absolute", left: 46, top: 47, zIndex: 6, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={win.w - 91}
          h={win.h - 96}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#c9e8a4",
            accent: "#9ef161",
            muted: "#6f9a3c",
            border: "#2c4a05",
            font: "Tahoma",
            titleFont: "Arial",
            sizePt: 8,
          }}
        />
      </div>
    </Bezel>
  )
}

// ---------------------------------------------------------------------------------------------

/** The XBOX Info window's 2002 links, sent to the Internet Archive. */
const LINKS = {
  system: "http://www.xbox.com/system/default.htm",
  games: "http://www.xbox.com/games/default.htm",
  xbox: "http://www.xbox.com/",
  windowsMedia: "http://www.windowsmedia.com/",
  gamesGuide: "http://www.windowsmedia.com/mg/Games.asp",
  coolStuff: "http://www.microsoft.com/windows/windowsmedia/coolstuff.asp",
}
const launch = (url: string) => () => openArchived(2002, url)

type Banner = "c_xbox.jpg" | "c_games.jpg" | "c_web.jpg" | "c_winmedia.jpg" | "c_winmedia_cs.jpg"
type Text = "xbox" | "games" | "web" | "winmedia" | "winmediaCS"
type Content = {
  contentStatus: number
  banner: Banner
  /** Which invisible 284x100 button over the banner is live. */
  bannerLink: keyof typeof LINKS
  cPrev: boolean
  cNext: boolean
  xLink: boolean
  wLink: boolean
  wLink2: boolean
  /** Paragraph tops: 172 shows; 235 hides behind the nav bar, 92 behind the banner. */
  top: Record<Text, number>
}

const TEXT_IMG: Record<Text, keyof typeof I> = {
  xbox: "c_xbox_text.gif",
  games: "c_games_text.gif",
  web: "c_web_text.gif",
  winmedia: "c_winmedia_text.gif",
  winmediaCS: "c_winmedia_text_cs.gif",
}

const START: Content = {
  contentStatus: 1,
  banner: "c_xbox.jpg",
  bannerLink: "system",
  cPrev: false,
  cNext: true,
  xLink: true,
  wLink: false,
  wLink2: false,
  top: { xbox: 172, games: 235, web: 235, winmedia: 235, winmediaCS: 235 },
}

/** contentSwitcher(), case for case. Each step slides one paragraph up out of view and the next in. */
function contentSwitcher(c: Content): Content {
  const top = { ...c.top }
  switch (c.contentStatus) {
    case 1:
      top.xbox = 172
      top.games = 235
      return { ...c, banner: "c_xbox.jpg", cPrev: false, bannerLink: "system", top }
    case 2:
      top.xbox = 92
      top.games = 172
      top.web = 235
      return { ...c, banner: "c_games.jpg", cPrev: true, bannerLink: "games", top }
    case 3:
      top.games = 92
      top.web = 172
      top.winmedia = 235
      // ...then winmediaTextL.moveTo(65, 255, 300): no such element, the handler just stops.
      return { ...c, bannerLink: "xbox", banner: "c_web.jpg", wLink: false, xLink: true, cNext: true, top }
    case 4:
      top.web = 92
      top.winmedia = 175
      top.winmediaCS = 235
      return { ...c, banner: "c_winmedia.jpg", wLink: true, wLink2: false, xLink: false, cNext: true, bannerLink: "windowsMedia", top }
    case 5:
      top.winmedia = 92
      top.winmediaCS = 175
      return { ...c, wLink: false, wLink2: true, banner: "c_winmedia_cs.jpg", cNext: false, bannerLink: "coolStuff", top }
  }
  return c
}

/**
 * contentBox (398x316, not resizable), opened by clicking the Xbox X logo: five promo pages,
 * each a banner over a paragraph that slides up like a ticker, masked by the banner above and
 * the nav bar below. The arrows blink while hovered.
 */
export function ContentView({ onClose }: { onClose: () => void }) {
  const [c, setC] = useState<Content>(START)

  return (
    <div style={{ position: "relative", width: 398, height: 316 }}>
      <Layer z={4} img={I["content_mode.png"]} shaped>
        <ImageButton x={350} y={2} {...closeButton} tooltip="Close Content Window" onClick={onClose} />
      </Layer>
      <Layer x={60} y={60} z={6} w={278} h={196} style={{ background: "#000" }} />

      <Layer x={59} y={54} z={10} w={284} img={I[c.banner]}>
        <div
          role="link"
          tabIndex={0}
          aria-label="Open the page for this banner"
          className="wmp-focus"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={launch(LINKS[c.bannerLink])}
          onKeyDown={(e) => e.key === "Enter" && launch(LINKS[c.bannerLink])()}
          style={{ position: "absolute", left: 0, top: 0, width: 284, height: 100, cursor: "pointer", pointerEvents: "auto" }}
        />
      </Layer>
      <Layer x={59} y={234} z={10} img={I["c_nav.png"]} />
      <Layer x={234} y={150} z={8} img={I["c_patch.png"]} passThrough />

      {(Object.keys(TEXT_IMG) as Text[]).map((t) => (
        <Layer key={t} x={65} y={c.top[t]} z={8} img={I[TEXT_IMG[t]]} moveMs={500} />
      ))}

      <Layer z={18} w={398} h={316}>
        <ImageButton
          x={310}
          y={157}
          img={I["c_up_no.gif"]}
          hover={I["c_up_hov.gif"]}
          down={I["c_up_do.gif"]}
          visible={c.cPrev}
          tooltip="Previous"
          onClick={() => setC((s) => contentSwitcher({ ...s, contentStatus: s.contentStatus - 1 }))}
        />
        <ImageButton
          x={70}
          y={245}
          img={I["xbox_text.png"]}
          hover={I["xbox_text2.png"]}
          visible={c.xLink}
          tooltip="XBOX.com"
          onClick={launch(LINKS.xbox)}
        />
        <ImageButton
          x={70}
          y={247}
          img={I["winmedia_link1.png"]}
          hover={I["winmedia_link2.png"]}
          visible={c.wLink}
          tooltip="WindowsMedia.com Games Guide"
          onClick={launch(LINKS.gamesGuide)}
        />
        <ImageButton
          x={70}
          y={247}
          img={I["winmedia_link_cs1.png"]}
          hover={I["winmedia_link_cs2.png"]}
          visible={c.wLink2}
          tooltip="WindowsMedia Cool Stuff"
          onClick={launch(LINKS.coolStuff)}
        />
        <ImageButton
          x={310}
          y={235}
          img={I["c_down_no.gif"]}
          hover={I["c_down_hov.gif"]}
          down={I["c_down_do.gif"]}
          visible={c.cNext}
          tooltip="Next"
          onClick={() => setC((s) => contentSwitcher({ ...s, contentStatus: s.contentStatus + 1 }))}
        />
      </Layer>
    </div>
  )
}
