"use client"

// Age of Mythology content window (aom.wms contentView, 375x415), opened from the AoM logo in
// the glass: a menu page and five sections (game intro, concept art, units, screenshots, web
// links). Each page fades in over 0.5 s; each section remembers its page after "Menu".

import { useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { wmpTimed } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useOneShotTimer } from "@/components/wmp/timers"
import { useAlphaBlend } from "@/components/wmp/tsf"
import { assets, type ImageName } from "./assets.gen"
import { CloseButton, Frame } from "./side-views"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

export const CONTENT_W = 375
export const CONTENT_H = 415

/** The 2002 links, sent to the Internet Archive. */
const LINKS = {
  aom: "https://web.archive.org/web/2002/http://www.ensemblestudios.com/aom/index.html",
  ensemble: "https://web.archive.org/web/2002/http://www.ensemblestudios.com/",
  mgs: "https://web.archive.org/web/2002/http://www.microsoft.com/games/home/default.asp",
}

type Section = "aom" | "concept" | "units" | "ss"

/**
 * The four page switchers (aomSwitch, conceptSwitch, unitsSwitch, screenshotsSwitch; js:627-785).
 * `rules[id]` is what each `case` does to the Back / More buttons (undefined = left alone).
 */
const PAGES: Record<Section, { image: (id: number) => ImageName; rules: Record<number, [boolean?, boolean?]> }> = {
  aom: {
    image: (id) => `c_aom_${id}.jpg` as ImageName,
    rules: { 1: [false, true], 2: [true, true], 3: [true, false] },
  },
  concept: {
    image: (id) => `c_art_${id}.jpg` as ImageName,
    rules: { 1: [false, true], 2: [true], 9: [undefined, true], 10: [true, false] },
  },
  units: {
    image: (id) => `c_units_${id}.jpg` as ImageName,
    rules: { 1: [false, true], 2: [true], 4: [undefined, true], 5: [true, false] },
  },
  ss: {
    image: (id) => `c_ss_${id}.jpg` as ImageName,
    rules: { 1: [false, true], 2: [true], 7: [undefined, true], 8: [true, false] },
  },
}

type PageState = { img: ImageName; back: boolean; more: boolean }

const BACK = { img: I["c_back_no.gif"], hover: wmpTimed(I["c_back_hov.gif"]), down: I["c_back_do.gif"], dis: wmpTimed(I["c_back_dis.gif"]) }
const MORE = { img: I["c_more_no.gif"], hover: wmpTimed(I["c_more_hov.gif"]), down: I["c_more_do.gif"], dis: wmpTimed(I["c_more_dis.gif"]) }
const MENU = { img: I["c_menu_no.gif"], hover: wmpTimed(I["c_menu_hov.gif"]), down: I["c_menu_do.gif"] }

/** One page layer that fades in: `alphaBlendTo(0,0); backgroundImage = …; alphaBlendTo(255,500)`. */
function usePages(section: Section) {
  const fade = useAlphaBlend(255)
  const id = useRef(1)
  const [state, setState] = useState<PageState>({ img: PAGES[section].image(1), back: false, more: true })
  const go = (delta: 1 | -1) => {
    id.current += delta // onClick="aomSwitch(aomID--)": the decrement runs before the switch
    const n = id.current
    fade.setAlpha(0)
    const [back, more] = PAGES[section].rules[n] ?? []
    setState((s) => ({ img: PAGES[section].image(n), back: back ?? s.back, more: more ?? s.more }))
    fade.alphaBlendTo(255, 500)
  }
  return { ...state, opacity: fade.opacity, fadeMs: fade.fadeMs, go }
}

/** aomContentNav / aomConceptNav / ...: Back, Menu, More along the bottom (y 369). */
function Nav({ pages, onMenu }: { pages?: ReturnType<typeof usePages>; onMenu: () => void }) {
  return (
    <>
      {pages && (
        <ImageButton
          x={45}
          y={369}
          z={14}
          img={BACK.img}
          hover={BACK.hover}
          down={BACK.down}
          disabledImg={BACK.dis}
          enabled={pages.back}
          tooltip="Back"
          onClick={() => pages.go(-1)}
        />
      )}
      <ImageButton x={155} y={369} z={14} img={MENU.img} hover={MENU.hover} down={MENU.down} tooltip="Menu" onClick={onMenu} />
      {pages && (
        <ImageButton
          x={268}
          y={369}
          z={14}
          img={MORE.img}
          hover={MORE.hover}
          down={MORE.down}
          disabledImg={MORE.dis}
          enabled={pages.more}
          tooltip="More"
          onClick={() => pages.go(1)}
        />
      )}
    </>
  )
}

function PageLayer({ x, y, z, pages }: { x: number; y: number; z: number; pages: ReturnType<typeof usePages> }) {
  return <Layer x={x} y={y} z={z} img={I[pages.img]} opacity={pages.opacity} fadeMs={pages.fadeMs} passThrough />
}

// mainContentButtons (wms:231-237). Images are module constants so the hover GIFs keep playing
// across re-renders.
const menuItem = (y: number, name: string, tooltip: string) => ({
  y,
  name,
  tooltip,
  img: I[`${name}_no.gif` as ImageName],
  hover: wmpTimed(I[`${name}_hov.gif` as ImageName]),
  down: I[`${name}_do.gif` as ImageName],
})
const MENU_ITEMS = [
  menuItem(93, "c_enter_aom", "Enter the Age of Mythology"),
  menuItem(113, "c_concept", "Conceptual Artwork"),
  menuItem(133, "c_units", "Game Units"),
  menuItem(153, "c_ss", "Game Screenshots"),
  menuItem(173, "c_web", "Web Destinations"),
]

export function ContentView({ onClose }: { onClose: () => void }) {
  // contentGo: 0 = menu, 1..5 = section (contentSwitch shows one, returnToContent hides all).
  const [contentGo, setContentGo] = useState(0)
  // mainContentBack: the menu art over everything (z30, passThrough), faded out into a section.
  const mainContentBack = useAlphaBlend(255)
  // mainContentButtons.visible; its zero-distance moveTo(0,0,500) re-shows it after "Menu".
  const [menuButtons, setMenuButtons] = useState(true)
  const mainContentButtonsMove = useOneShotTimer()

  const aom = usePages("aom")
  const concept = usePages("concept")
  const units = usePages("units")
  const ss = usePages("ss")

  // contentSwitch() (js:592-625)
  const contentSwitch = (go: number) => {
    mainContentBack.alphaBlendTo(0, 500)
    setMenuButtons(false)
    setContentGo(go)
  }

  // returnToContent() (js:561-588): the menu fades back in, its buttons return 0.5 s later.
  const returnToContent = () => {
    mainContentBack.alphaBlendTo(255, 500)
    mainContentButtonsMove(500, () => setMenuButtons(true))
    setContentGo(0)
  }

  // The sections' own c_all_back.jpg layers (aomContentExtra, aomConceptSub, ...) repeat the
  // always-visible one at 27,28, so they're drawn once.
  return (
    <Frame w={CONTENT_W} h={CONTENT_H}>
      <Layer x={344} y={352} z={5} img={I["f_content_patch.png"]} shaped />
      <CloseButton x={CONTENT_W - 33} y={7} z={60} onClick={onClose} />

      <Layer x={16} y={16} z={10} img={I["c_main_back.jpg"]} passThrough />
      <Layer x={27} y={28} z={10} img={I["c_all_back.jpg"]} />

      {/* 1: Enter the Age of Mythology */}
      <Layer z={12} w={CONTENT_W} h={CONTENT_H} visible={contentGo === 1}>
        <PageLayer x={27} y={28} z={12} pages={aom} />
        <Nav pages={aom} onMenu={returnToContent} />
      </Layer>

      {/* 2: Conceptual Artwork */}
      <Layer z={12} w={CONTENT_W} h={CONTENT_H} visible={contentGo === 2}>
        <PageLayer x={36} y={66} z={14} pages={concept} />
        <Layer x={40} y={37} z={14} img={I["c_concept_text.jpg"]} />
        <Nav pages={concept} onMenu={returnToContent} />
      </Layer>

      {/* 3: Game Units (348 px wide at left 7: over the frame's left border) */}
      <Layer z={12} w={CONTENT_W} h={CONTENT_H} visible={contentGo === 3}>
        <PageLayer x={7} y={28} z={12} pages={units} />
        <Nav pages={units} onMenu={returnToContent} />
      </Layer>

      {/* 4: Game Screenshots */}
      <Layer z={12} w={CONTENT_W} h={CONTENT_H} visible={contentGo === 4}>
        <PageLayer x={36} y={85} z={14} pages={ss} />
        <Layer x={40} y={37} z={14} img={I["c_ss_text.jpg"]} />
        <Nav pages={ss} onMenu={returnToContent} />
      </Layer>

      {/* 5: Web Destinations */}
      <Layer z={12} w={CONTENT_W} h={CONTENT_H} visible={contentGo === 5}>
        <Layer x={40} y={37} z={14} img={I["c_web_text.jpg"]} />
        <ButtonGroup
          x={86}
          y={148}
          z={14}
          img={I["c_links_no.gif"]}
          hover={I["c_links_hov.gif"]}
          down={I["c_links_do.gif"]}
          map={M["c_links_map.gif"]}
          elements={[
            {
              color: "3300ff",
              tooltip: "Age of Mythology Web Site",
              onClick: () => openExternal(LINKS.aom),
            },
            {
              color: "3300cc",
              tooltip: "Ensemble Studios",
              onClick: () => openExternal(LINKS.ensemble),
            },
            {
              color: "330099",
              tooltip: "Microsoft Game Studios",
              onClick: () => openExternal(LINKS.mgs),
            },
          ]}
        />
        <Nav onMenu={returnToContent} />
      </Layer>

      {/* mainContentBack + mainContentButtons (z30) */}
      <Layer
        x={16}
        y={16}
        z={30}
        img={I["c_main_back.jpg"]}
        opacity={mainContentBack.opacity}
        fadeMs={mainContentBack.fadeMs}
        passThrough
      />
      <Layer z={31} w={CONTENT_W} h={CONTENT_H} visible={menuButtons}>
        {MENU_ITEMS.map((item, i) => (
          <ImageButton
            key={item.name}
            x={30}
            y={item.y}
            img={item.img}
            hover={item.hover}
            down={item.down}
            tooltip={item.tooltip}
            onClick={() => contentSwitch(i + 1)}
          />
        ))}
      </Layer>
    </Frame>
  )
}
