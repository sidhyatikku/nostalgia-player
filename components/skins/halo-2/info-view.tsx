"use client"

// Halo 2 info window (halo2.wms infoView, forced to 406x243 on load): three hex buttons lead to
// About The Game (2 pages), Screenshots (9) and Web Links, with 400 ms cross-fades between pages
// (halo2.js showInfo / infoNavNext / infoNavPrev / navCheck / endAlphaBlend).
// The code also has an unreachable fourth section (infoMode 4, "bleh") with no images; left out.

import { useEffect, useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { assets } from "./assets.gen"
import { CloseButton, Frame } from "./frame"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

type ImageName = keyof typeof I

/** The Web Links page's 2004 links, sent to the Internet Archive. */
const LINKS = {
  halo2: "https://web.archive.org/web/2004/http://www.halo2.com/",
  wmp: "https://web.archive.org/web/2004/http://go.microsoft.com/fwlink/?LinkId=20219",
  xbox: "https://web.archive.org/web/2004/http://www.xbox.com/",
  bungie: "https://web.archive.org/web/2004/http://www.bungie.net/",
}
const open = (url: string) => () => openExternal(url)

/** menuBack's position; infoSub, link1 and the nav buttons are placed from it. */
const MX = 21
const MY = 23

/** Nav button lefts (relative to menuBack) per section: screenshots shift them right. */
const NAV_LEFT: Record<number, [number, number, number]> = {
  1: [41, 88, 220],
  2: [76, 123, 255],
  3: [41, 88, 220],
}

export function InfoView({ w, h, onClose }: { w: number; h: number; onClose: () => void }) {
  // Script globals: infoMode, navGo, navLimit.
  const nav = useRef({ infoMode: 0, navGo: 1, navLimit: 1 })
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [menuButtons, setMenuButtons] = useState(true)
  const [menuBackVisible, setMenuBackVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [navLeft, setNavLeft] = useState(NAV_LEFT[1])
  const [navState, setNavState] = useState({ prev: false, next: true })
  const [link1, setLink1] = useState(false)
  const [sub, setSub] = useState<{ img: ImageName | null; alpha: number; fadeMs: number }>({ img: null, alpha: 0, fadeMs: 0 })

  // The pages aren't preloaded with the skin; fetch them once the window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  /** navCheck(): page 1 can't go back; the last page can't go forward. Then the fade starts. */
  const navCheck = (img: ImageName) => {
    const { navGo, navLimit } = nav.current
    if (navGo === 1) setNavState({ prev: false, next: true })
    // (the original also tests "infoMode==infoMode", always true)
    else if (navGo === navLimit) setNavState({ prev: true, next: false })
    else setNavState({ prev: true, next: true })
    // infoSub.alphaBlendTo(255, 400), two frames after alphaBlend = 50 so the fade runs from there.
    requestAnimationFrame(() => requestAnimationFrame(() => setSub({ img, alpha: 255, fadeMs: 400 })))
  }

  /** infoNavNext() / infoNavPrev() are identical: alphaBlend = 50, new page, navCheck(). */
  const infoNav = () => {
    const { infoMode, navGo } = nav.current
    const img = `c_sub_${infoMode}_${navGo}.jpg` as ImageName
    setSub({ img, alpha: 50, fadeMs: 0 })
    navCheck(img)
  }

  const showInfo = (menu: boolean, navOn: boolean, infoGo: 0 | 1 | 2 | 3) => {
    setMenuBackVisible(menu)
    setNavVisible(navOn)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    if (infoGo === 0) {
      setMenuButtons(true)
      setSub((s) => ({ ...s, alpha: 0, fadeMs: 500 }))
      setLink1(false)
      return
    }
    nav.current = { infoMode: infoGo, navGo: 1, navLimit: infoGo === 1 ? 2 : infoGo === 2 ? 9 : 1 }
    infoNav()
    setNavLeft(NAV_LEFT[infoGo])
  }

  // endAlphaBlend(): the links appear once the Web Links page has fully faded in, and a finished
  // fade-in becomes menuBack's background, so the next page cross-fades over it.
  const endAlphaBlend = () => {
    const { infoMode, navGo } = nav.current
    if (infoMode === 3 && navGo === 1 && sub.alpha === 255) setLink1(true)
    if (sub.alpha === 0 || !sub.img) return
    setMenuBg(sub.img)
  }

  return (
    <Frame w={w} h={h}>
      <CloseButton w={w} onClick={onClose} />

      <Layer x={MX} y={MY} z={20} img={I[menuBg]}>
        <ButtonGroup
          y={51}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "About The Game", onClick: () => showInfo(true, true, 1) },
            { color: "0033ff", tooltip: "Screenshots", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Web Links", onClick: () => showInfo(true, false, 3) },
          ]}
        />
      </Layer>

      <Layer
        x={MX}
        y={MY}
        z={22}
        w={364}
        h={203}
        img={sub.img ? I[sub.img] : null}
        opacity={sub.alpha / 255}
        fadeMs={sub.fadeMs}
        onEndFade={endAlphaBlend}
        passThrough
      />

      <Layer x={MX + 83} y={MY + 51} z={25} img={I["c_link_1_no.jpg"]} visible={link1}>
        <ButtonGroup
          img={I["c_link_1_no.jpg"]}
          hover={I["c_link_1_hov.jpg"]}
          down={I["c_link_1_no.jpg"]}
          map={M["c_link_1_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Halo 2", onClick: open(LINKS.halo2) },
            { color: "0033ff", tooltip: "Enjoy Music & Video with Windows Media Player", onClick: open(LINKS.wmp) },
            { color: "0066ff", tooltip: "Xbox.com", onClick: open(LINKS.xbox) },
            { color: "0099ff", tooltip: "Bungie Studios", onClick: open(LINKS.bungie) },
          ]}
        />
      </Layer>

      <ImageButton
        x={MX + navLeft[0]}
        y={MY + 165}
        z={23}
        img={I["c_nav_prev_no.png"]}
        hover={I["c_nav_prev_hov.png"]}
        down={I["c_nav_prev_do.png"]}
        disabledImg={I["c_nav_prev_dis.png"]}
        enabled={navState.prev}
        visible={navVisible}
        tooltip="Previous"
        onClick={() => {
          nav.current.navGo--
          infoNav()
        }}
      />
      <ImageButton
        x={MX + navLeft[1]}
        y={MY + 165}
        z={25}
        img={I["c_menu_return_no.png"]}
        hover={I["c_menu_return_hov.png"]}
        down={I["c_menu_return_do.png"]}
        visible={menuBackVisible}
        tooltip="Return To Menu"
        onClick={() => showInfo(false, false, 0)}
      />
      <ImageButton
        x={MX + navLeft[2]}
        y={MY + 165}
        z={23}
        img={I["c_nav_next_no.png"]}
        hover={I["c_nav_next_hov.png"]}
        down={I["c_nav_next_do.png"]}
        disabledImg={I["c_nav_next_dis.png"]}
        enabled={navState.next}
        visible={navVisible}
        tooltip="Next"
        onClick={() => {
          nav.current.navGo++
          infoNav()
        }}
      />
    </Frame>
  )
}
