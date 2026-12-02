"use client"

// TDK Digital MixMaster's playlist / information module (tdk.wms <VIEW id="module_pl"> and
// <VIEW id="module_info">, 157x297). Both windows are the same tabbed module: the playlist window
// starts on the Playlist tab, the info window on the Info tab, and either can switch.

import { useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openLink } from "@/components/wmp/links"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText, WrapText } from "@/components/wmp/skin-text"
import { I, M } from "./art"
import { bigTextArray, imageArray, linkTextArray, linkURLArray, pageArray, titleArray } from "./pages"

export const MODULE_W = 157
export const MODULE_H = 297
/** The link map's rows: one per 12-px text line. */
const LINE = 12
/** The info pages' word-wrapped text: Arial, "\n" line breaks kept, on the link map's 12-px lines. */
const PAGE_TEXT = { font: "Arial", fallback: "Arial, Tahoma, sans-serif", preserveBreaks: true, sizePt: 7, linePx: LINE } as const

type Tab = "pl" | "info"

export function ModuleView({ start, closeTip, onClose }: { start: Tab; closeTip: string; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>(start)
  const [currentPage, setCurrentPage] = useState(1)

  // showPage() / nextPage() / prevPage() (js:556-585): ten pages, wrapping both ways.
  const showPage = (n: number) => setCurrentPage(n)
  const nextPage = () => showPage(currentPage < pageArray.length ? currentPage + 1 : 1)
  const prevPage = () => showPage(currentPage > 1 ? currentPage - 1 : pageArray.length)
  const i = currentPage - 1
  const links = linkURLArray[i]
  // launchLink() (js:548-554)
  const launchLink = (url: string) => (url.startsWith("subpage:") ? showPage(Number(url.slice(8))) : openLink(url))
  const image = imageArray[i] ? I[imageArray[i]] : null

  return (
    <div style={{ position: "relative", width: MODULE_W, height: MODULE_H }}>
      {/* info subview: info_bg.jpg clipped by info_bgmask.gif */}
      <Layer z={1} w={MODULE_W} h={MODULE_H} style={{ clipPath: `path('${I["info_bgmask.gif"].region}')` }}>
        <Layer img={I["info_bg.jpg"]} />
        <ImageButton
          x={117}
          y={0}
          z={2}
          w={20}
          h={25}
          hover={I["info_close_hover.gif"]}
          down={I["info_close_down.gif"]}
          tooltip={closeTip}
          onClick={onClose}
        />
      </Layer>

      {/* The tabs: the one already showing is disabled. */}
      <ButtonGroup
        x={19}
        y={254}
        z={5}
        hover={I["info_buttons_hover.gif"]}
        down={I["info_buttons_down.gif"]}
        disabledImg={I["info_buttons_disabled.gif"]}
        map={M["info_buttons_mask.gif"]}
        elements={[
          { color: "ff0000", tooltip: "Playlist", enabled: tab === "info", onClick: () => setTab("pl") },
          {
            color: "ffff00",
            tooltip: "Info",
            enabled: tab === "pl",
            onClick: () => {
              setTab("info")
              showPage(1)
            },
          },
        ]}
      />

      {tab === "pl" ? (
        <>
          <Layer x={20} y={25} z={3} img={I["info_playlist.gif"]} />
          <div style={{ position: "absolute", left: 8, top: 55, width: 141, height: 175, zIndex: 2, pointerEvents: "auto" }}>
            <PlaylistControl
              w={141}
              h={175}
              columns={["title", "length"]}
              look={{
                background: "#d2d0c4",
                color: "#000000",
                playingColor: "#EBE8DC",
                playingBackground: "#4B483C",
                selectedBackground: "rgba(75,72,60,0.18)",
                border: "#9e9b92",
                font: "Tahoma",
                sizePt: 8,
              }}
            />
          </div>
        </>
      ) : (
        <>
          <Layer x={20} y={25} z={3} img={I["info_info.gif"]}>
            <ImageButton w={118} h={29} tooltip="Info Menu" onClick={() => showPage(1)} />
          </Layer>

          {/* content_bg */}
          <Layer x={8} y={51} z={2} w={141} h={197}>
            <SkinText
              x={6}
              y={0}
              z={2}
              w={129}
              h={20}
              value={titleArray[i]}
              font="Trebuchet MS"
              sizePt={12}
              bold
              color="#54534E"
              align="center"
              passThrough
            />
            <WrapText {...PAGE_TEXT} x={8} y={23} z={1} w={125} h={155} value={bigTextArray[i] ?? ""} color="#54534E" />
            <WrapText {...PAGE_TEXT} x={8} y={23} z={2} w={125} h={155} value={pageArray[i]} color="#000000" />
            {image && <Layer x={8} y={23} z={3} img={image} passThrough />}
            <WrapText
              {...PAGE_TEXT}
              x={8}
              y={23}
              z={3}
              w={125}
              h={155}
              value={linkTextArray[i] ?? ""}
              underline
              color="#000066"
            />
            {links && (
              <ButtonGroup
                x={8}
                y={23}
                z={5}
                map={M["info_linkmask.gif"]}
                elements={Object.entries(links).map(([row, url]) => ({
                  color: `${Number(row).toString(16).padStart(2, "0")}0000`,
                  onClick: () => launchLink(url),
                }))}
              />
            )}
            <ImageButton
              x={7}
              y={182}
              z={3}
              img={I["info_prevpage.gif"]}
              hover={I["info_prevpage_hover.gif"]}
              tooltip="Previous Page"
              onClick={prevPage}
            />
            <ImageButton
              x={74}
              y={182}
              z={3}
              img={I["info_nextpage.gif"]}
              hover={I["info_nextpage_hover.gif"]}
              tooltip="Next Page"
              onClick={nextPage}
            />
          </Layer>
        </>
      )}
    </div>
  )
}
