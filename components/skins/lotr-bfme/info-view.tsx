"use client"

// Lord of the Rings: The Battle for Middle-earth information window (lotr.wms infoView, forced
// to its 465x374 minimum on load): a menu over the Minas Tirith art with Screenshots (16 pages)
// and Web Destinations (one page with two links). showInfo / infoNavNext / infoNavPrev /
// navCheck / endAlphaBlend (js:1842-1945) are ported statement for statement.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { useAlphaBlend } from "@/components/wmp/motion"
import { assets, type ImageName } from "./assets.gen"
import { Frame, fPieces } from "./side-views"

const I = assets.images
const M = assets.maps

export const INFO_W = 465
export const INFO_H = 374

/**
 * The skin's two links, opened as Internet Archive snapshots. The EA page went up in late 2004;
 * windowsgaming.com was Microsoft's "Games for Windows" portal.
 */
const wayback = (url: string) => () => openArchived(2005, url)
const LINK = {
  bfme: wayback("http://www.eagames.com/official/lordoftherings/thebattleformiddleearth/us/home.jsp"),
  windowsGaming: wayback("http://windowsgaming.com/"),
}

// menuBack's position; every other info element is placed relative to it.
const MX = 19
const MY = 48

/** infoNavSub / infoMenuBack / infoNavSub2 are 30 px tall subviews holding 33 px buttons: WMP clips the bottom 3 px. */
function Clip({ x, w, z, visible, children }: { x: number; w: number; z: number; visible: boolean; children: ReactNode }) {
  return (
    <Layer x={MX + x} y={MY + 257} z={z} w={w} h={30} visible={visible} style={{ overflow: "hidden" }}>
      {children}
    </Layer>
  )
}

export function InfoView({ onClose }: { onClose: () => void }) {
  // The script's globals: infoMode, navGo, navLimit.
  const g = useRef({ infoMode: 0, navGo: 1, navLimit: 1 })
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [subImg, setSubImg] = useState<ImageName | null>(null)
  const subImgRef = useRef<ImageName | null>(null)
  const [menuButtons, setMenuButtons] = useState(true)
  const [returnVisible, setReturnVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [nav, setNav] = useState({ prev: true, next: true })
  const [link1, setLink1] = useState(false)

  // endAlphaBlend(): link1 would wait for a full fade in infoMode 3, which no button reaches, so
  // it never fires. A finished fade-out returns early; a finished fade-in becomes menuBack's
  // background, so the next page cross-fades over it.
  const endAlphaBlend = (alpha: number) => {
    const { infoMode, navGo } = g.current
    if (infoMode === 3 && navGo === 1 && alpha === 255) setLink1(true)
    if (alpha === 0) return
    if (subImgRef.current) setMenuBg(subImgRef.current)
  }
  const infoSub = useAlphaBlend(0, endAlphaBlend)

  // The pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  // navCheck(): bounds for the arrows, then the page fades in from 50 to 255 over 400 ms.
  const navCheck = () => {
    const { navGo, navLimit } = g.current
    if (navGo === 1) setNav({ prev: false, next: true })
    else if (navGo === navLimit) setNav({ prev: true, next: false })
    else setNav({ prev: true, next: true })
    infoSub.alphaBlendTo(255, 400)
  }

  // infoNavNext() / infoNavPrev(): identical bodies.
  const infoNav = () => {
    const { infoMode, navGo } = g.current
    infoSub.setAlpha(50)
    const img = `c_sub_${infoMode}_${navGo}.jpg` as ImageName
    subImgRef.current = img
    setSubImg(img)
    navCheck()
  }

  // showInfo(menu, nav, infoGo). Cases 3 ("links") and 4 ("bleh") exist in the script but no
  // button calls them and there is no art for them.
  const showInfo = (menu: boolean, navOn: boolean, infoGo: 0 | 1 | 2) => {
    setReturnVisible(menu)
    setNavVisible(navOn)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    const m = g.current
    switch (infoGo) {
      case 0:
        setMenuButtons(true)
        infoSub.alphaBlendTo(0, 500)
        setLink1(false)
        break
      case 1: // "story" in the script; the button says Screenshots
        m.infoMode = 1
        m.navGo = 1
        m.navLimit = 16
        infoNav()
        break
      case 2: // "screenshots" in the script; the button says Web Destinations
        m.infoMode = 2
        m.navGo = 1
        m.navLimit = 1
        infoNav()
        setLink1(true) // straight away, before the page has faded in
        break
    }
  }

  return (
    <div style={{ position: "relative", width: INFO_W, height: INFO_H }}>
      <Frame pieces={fPieces(INFO_W, INFO_H, "i_top_right.png")} />
      <div style={{ position: "absolute", left: 20, top: 50, zIndex: 6, width: INFO_W - 48, height: INFO_H - 84, background: "#000" }} />

      <ImageButton
        x={INFO_W - 59}
        y={25}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.gif"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />

      {/* menuBack */}
      <Layer x={MX} y={MY} z={20} img={I[menuBg]}>
        <ButtonGroup
          x={99}
          y={142}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "Screenshots", onClick: () => showInfo(true, true, 1) },
            { color: "0033ff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 2) },
          ]}
        />
      </Layer>

      {/* infoSub */}
      <Layer
        x={MX}
        y={MY}
        z={22}
        w={418}
        h={292}
        img={subImg ? I[subImg] : null}
        opacity={infoSub.opacity}
        fadeMs={infoSub.fadeMs}
        passThrough
      />

      {/* link1: the two lines of the Web Destinations page */}
      <ButtonGroup
        x={MX + 53}
        y={MY + 85}
        z={25}
        img={I["c_link_1_no.jpg"]}
        hover={I["c_link_1_hov.jpg"]}
        down={I["c_link_1_do.jpg"]}
        map={M["c_link_1_map.png"]}
        visible={link1}
        elements={[
          { color: "0000ff", tooltip: "Lord of the Rings: Battle for Middle Earth", onClick: LINK.bfme },
          { color: "0033ff", tooltip: "Game with Windows XP", onClick: LINK.windowsGaming },
        ]}
      />

      {/* Prev / Return To Menu / Next. The arrows run infoNavPrev(navGo--) / infoNavNext(navGo++):
          the argument expression moves the global page number before the page is built. */}
      <Clip x={138} w={29} z={23} visible={navVisible}>
        <ImageButton
          img={I["c_nav_prev_no.png"]}
          hover={I["c_nav_prev_hov.png"]}
          down={I["c_nav_prev_do.png"]}
          disabledImg={I["c_nav_prev_dis.png"]}
          enabled={nav.prev}
          tooltip="Previous"
          onClick={() => {
            g.current.navGo--
            infoNav()
          }}
        />
      </Clip>
      <Clip x={167} w={117} z={25} visible={returnVisible}>
        <ImageButton
          img={I["c_menu_return_no.png"]}
          hover={I["c_menu_return_hov.png"]}
          down={I["c_menu_return_do.png"]}
          tooltip="Return To Menu"
          onClick={() => showInfo(false, false, 0)}
        />
      </Clip>
      <Clip x={252} w={29} z={23} visible={navVisible}>
        <ImageButton
          img={I["c_nav_next_no.png"]}
          hover={I["c_nav_next_hov.png"]}
          down={I["c_nav_next_do.png"]}
          disabledImg={I["c_nav_next_dis.png"]}
          enabled={nav.next}
          tooltip="Next"
          onClick={() => {
            g.current.navGo++
            infoNav()
          }}
        />
      </Clip>
    </div>
  )
}
