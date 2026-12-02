"use client"

// Tomb Raider's "links" view (tombraider.wms <VIEW id="links">, 372x254): Lara by the sea and a
// column of gold links. "Showtimes" reveals MOVIEFONE / FANDANGO, which hide again as soon as you
// hover any other link.

import { useState } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { archiveUrl, openExternal } from "@/components/wmp/links"
import { SkinText } from "@/components/wmp/skin-text"
import { assets } from "./assets.gen"

const I = assets.images

/** The side windows; "album" (the playing album's art and info) isn't in the original. */
export type SideView = "pl" | "vis" | "eq" | "links" | "album"

// The 2003 links, from the Internet Archive.
export const TOMBRAIDERMOVIE = archiveUrl("http://www.tombraidermovie.com/", 2003)
const MOVIEFONE = archiveUrl("http://www.moviefone.com/showtimes/movie.adp?movieid=14228", 2003)
const FANDANGO = archiveUrl("http://www.fandango.com/movie_page.asp?mv=64426", 2003)
const MSN_MUSIC = archiveUrl("http://entertainment.msn.com/netcal/?netcal=101", 2003)
const WMP9 = archiveUrl("http://go.microsoft.com/fwlink/?LinkId=17562", 2003)

const open = (url: string) => openExternal(url)

export function LinksView({ onClose }: { onClose: () => void }) {
  // text1 / text2 (MOVIEFONE, FANDANGO), hidden at load.
  const [showtimes, setShowtimes] = useState(false)
  const hide = () => setShowtimes(false)

  /** A gold link over its black copy 1 px right and down (the two TEXTs per link). */
  const link = (x: number, y: number, value: string, onClick?: () => void, onHover?: () => void, sizePt = 10) => (
    <>
      <SkinText x={x + 1} y={y + 1} value={value} font="Arial" bold sizePt={sizePt} color="#000000" passThrough />
      <SkinText x={x} y={y} value={value} font="Arial" bold sizePt={sizePt} color="#FCF49D" hoverColor="#F9F6E8" onClick={onClick} onHover={onHover} />
    </>
  )

  return (
    <div style={{ position: "relative", width: 372, height: 254 }}>
      <Layer img={I["links.bmp"]} shaped />
      <Layer x={330} y={2} z={20} img={I["closebutton.gif"]}>
        <ImageButton
          img={I["closebuttonreg.gif"]}
          hover={I["closebuttonhov.gif"]}
          down={I["closebutton.gif"]}
          tooltip="Close"
          onClick={onClose}
        />
      </Layer>

      {link(198, 116, "Official Website", () => open(TOMBRAIDERMOVIE), hide)}
      {/* Showtimes: text1/text2 visible, then showShowtime(), which doesn't exist. */}
      {link(198, 130, "Showtimes", () => setShowtimes(true))}
      {showtimes && (
        <>
          <SkinText
            x={280}
            y={132}
            value="MOVIEFONE"
            font="Arial"
            bold
            sizePt={8}
            color="#FCF49D"
            hoverColor="#F9F6E8"
            onClick={() => {
              hide()
              open(MOVIEFONE)
            }}
          />
          <SkinText
            x={280}
            y={144}
            value="FANDANGO"
            font="Arial"
            bold
            sizePt={8}
            color="#FCF49D"
            hoverColor="#F9F6E8"
            onClick={() => {
              hide()
              open(FANDANGO)
            }}
          />
        </>
      )}
      {link(198, 144, "MSN Music", () => open(MSN_MUSIC), hide)}
      {link(198, 158, "Windows Media Player", () => open(WMP9), hide)}
      {link(293, 172, "9 Series", () => open(WMP9), hide)}
    </div>
  )
}
