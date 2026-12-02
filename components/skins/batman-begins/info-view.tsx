"use client"

// Batman Begins information window (batman.wms infoView, forced to 405x434 by onLoadInfo):
// About the Story, a 9-still Gallery, Trailer and Web Destinations, with the original's
// 400 ms fade-in / 500 ms fade-out (batman.js showInfo / infoNavNext / navCheck / endAlphaBlend).

import { useEffect, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { assets, type ImageName } from "./assets.gen"
import { Frame } from "./side-views"

const I = assets.images
const M = assets.maps

export const INFO_W = 405
export const INFO_H = 434

/** Opens a dead 2005 page through the Internet Archive. */
const archived = (url: string) => () => openArchived(2005, url)

/**
 * The trailer page streamed Windows Media .asx trailers into the player (and its video
 * window). They can't play here, so each speed opens its Internet Archive capture instead.
 */
const TRAILER = (rate: number) =>
  archived(`http://raincloud.warnerbros.com/wbmovies/batmanbegins/trailer_final/trailer_final_${rate}.asx`)

/** menuBack's top-left corner in the view. */
const MX = 28
const MY = 27

type Section = 1 | 2 | 3 | 4

export function InfoView({ onClose }: { onClose: () => void }) {
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [menuButtons, setMenuButtons] = useState(true)
  const [returnVisible, setReturnVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [infoMode, setInfoMode] = useState<Section>(1)
  const [navGo, setNavGo] = useState(1)
  const [navLimit, setNavLimit] = useState(1)
  const [sub, setSub] = useState<{ img: ImageName | null; opacity: number; fadeMs: number }>({
    img: null,
    opacity: 0,
    fadeMs: 0,
  })
  const [link1, setLink1] = useState(false)
  const [link2, setLink2] = useState(false)

  // The pages aren't preloaded with the skin; fetch them once the window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  /** infoNavNext()/infoNavPrev(): alphaBlend = 50, new page, navCheck() -> alphaBlendTo(255, 400). */
  const showPage = (mode: Section, go: number) => {
    const img = `c_sub_${mode}_${go}.jpg` as ImageName
    setSub({ img, opacity: 50 / 255, fadeMs: 0 })
    requestAnimationFrame(() => requestAnimationFrame(() => setSub({ img, opacity: 1, fadeMs: 400 })))
  }

  // showInfo(menu, nav, infoGo)
  const showInfo = (menu: boolean, nav: boolean, go: 0 | Section) => {
    setReturnVisible(menu)
    setNavVisible(nav)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    if (go === 0) {
      setMenuButtons(true)
      setSub((s) => ({ ...s, opacity: 0, fadeMs: 500 }))
      setLink1(false)
      setLink2(false)
      return
    }
    setInfoMode(go)
    setNavGo(1)
    setNavLimit(go === 2 ? 9 : 1)
    showPage(go, 1)
  }

  // endAlphaBlend(): the trailer / web hotspots appear once page 1 has fully faded in; a
  // finished page becomes menuBack's picture, so the next one cross-fades over it.
  const endAlphaBlend = () => {
    if (infoMode === 3 && navGo === 1 && sub.opacity === 1) setLink1(true)
    if (infoMode === 4 && navGo === 1 && sub.opacity === 1) setLink2(true)
    if (sub.opacity === 0 || !sub.img) return
    setMenuBg(sub.img)
  }

  // navCheck() (its `infoMode==infoMode` test is always true).
  const prevEnabled = navGo !== 1
  const nextEnabled = navGo === 1 || navGo !== navLimit

  return (
    <Frame w={INFO_W} h={INFO_H} onClose={onClose}>
      <Layer x={MX} y={MY} z={20} img={I[menuBg]}>
        <ButtonGroup
          x={73}
          y={274}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "About the Story", onClick: () => showInfo(true, false, 1) },
            { color: "0033ff", tooltip: "Gallery", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Trailer", onClick: () => showInfo(true, false, 3) },
            { color: "0099ff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 4) },
          ]}
        />
      </Layer>

      <Layer
        x={MX}
        y={MY}
        z={22}
        w={350}
        h={381}
        img={sub.img ? I[sub.img] : null}
        opacity={sub.opacity}
        fadeMs={sub.fadeMs}
        onEndFade={endAlphaBlend}
        passThrough
      />

      <Layer x={MX + 80} y={MY + 160} z={25} visible={link1} w={189} h={106}>
        <ButtonGroup
          img={I["c_link_1_no.jpg"]}
          hover={I["c_link_1_hov.jpg"]}
          map={M["c_link_1_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "500K Cable/LAN (fast)", onClick: TRAILER(500) },
            { color: "0033ff", tooltip: "300K Cable/LAN (fast)", onClick: TRAILER(300) },
            { color: "0066ff", tooltip: "100K DSL (medium)", onClick: TRAILER(100) },
            { color: "0099ff", tooltip: "56K Modem (slow)", onClick: TRAILER(56) },
          ]}
        />
      </Layer>

      <Layer x={MX + 80} y={MY + 136} z={25} visible={link2} w={192} h={106}>
        <ButtonGroup
          img={I["c_link_2_no.jpg"]}
          hover={I["c_link_2_hov.jpg"]}
          map={M["c_link_2_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Batman Begins website", onClick: archived("http://batmanbegins.warnerbros.com/") },
            { color: "0033ff", tooltip: "Visit the DC Comics website", onClick: archived("http://www.dccomics.com/") },
            { color: "0066ff", tooltip: "Visit the Warner Bros. website", onClick: archived("http://warnerbros.com/") },
            {
              color: "0099ff",
              tooltip: "Enjoy Music & Video with Windows Media Player",
              // go.microsoft.com/fwlink/?LinkId=20219 pointed at the Windows Media Player 10 site.
              onClick: archived("http://www.microsoft.com/windows/windowsmedia/"),
            },
          ]}
        />
      </Layer>

      <Layer x={MX + 24} y={MY + 339} z={23} w={56} h={31} visible={navVisible}>
        <ImageButton
          img={I["c_nav_prev_no.png"]}
          hover={I["c_nav_prev_hov.png"]}
          down={I["c_nav_prev_do.png"]}
          disabledImg={I["c_nav_prev_dis.png"]}
          enabled={prevEnabled}
          tooltip="Previous"
          onClick={() => {
            // infoNavPrev(navGo--)
            setNavGo(navGo - 1)
            showPage(infoMode, navGo - 1)
          }}
        />
      </Layer>
      <Layer x={MX + 144} y={MY + 344} z={25} w={78} h={31} visible={returnVisible}>
        <ImageButton
          img={I["c_menu_return_no.png"]}
          hover={I["c_menu_return_hov.png"]}
          down={I["c_menu_return_do.png"]}
          tooltip="Return To Menu"
          onClick={() => showInfo(false, false, 0)}
        />
      </Layer>
      <Layer x={MX + 300} y={MY + 339} z={23} w={56} h={31} visible={navVisible}>
        <ImageButton
          img={I["c_nav_next_no.png"]}
          hover={I["c_nav_next_hov.png"]}
          down={I["c_nav_next_do.png"]}
          disabledImg={I["c_nav_next_dis.png"]}
          enabled={nextEnabled}
          tooltip="Next"
          onClick={() => {
            // infoNavNext(navGo++)
            setNavGo(navGo + 1)
            showPage(infoMode, navGo + 1)
          }}
        />
      </Layer>
    </Frame>
  )
}
