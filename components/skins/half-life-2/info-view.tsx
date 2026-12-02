"use client"

// Half-Life 2 info window (hl2_se.wms infoView, 283x388), opened from the lambda logo:
// Artwork and Screenshots galleries (8 pages each) and a Web Destinations page, with the
// original's 500 ms cross-fades (hl2.js showInfo / infoNavNext / navCheck / endAlphaBlend).

import { useEffect, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

type ImageName = keyof typeof I

/**
 * The skin's 2004 links, sent to the Internet Archive since the originals are gone.
 * half-life2.com/wmp was never archived with content (404s, then a redirect to the home
 * page), so it goes to the archived home page instead.
 */
const LINKS = {
  hl2: "https://web.archive.org/web/2004/http://www.half-life2.com/",
  winxp: "https://web.archive.org/web/2004/http://www.microsoft.com/windowsxp/",
}

const MENU_X = 34
const MENU_Y = 48

export function InfoView({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState(0)
  const [navGo, setNavGo] = useState(1)
  const [navLimit, setNavLimit] = useState(1)
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [sub, setSub] = useState<{ img: ImageName | null; opacity: number; fadeMs: number }>({
    img: null,
    opacity: 0,
    fadeMs: 0,
  })
  const [menuButtons, setMenuButtons] = useState(true)
  const [returnVisible, setReturnVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [linkVisible, setLinkVisible] = useState(false)

  // Gallery pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  /** infoSub.alphaBlend = 50; backgroundImage = page; alphaBlendTo(255, 500) */
  const fadeIn = (img: ImageName) => {
    setSub({ img, opacity: 50 / 255, fadeMs: 0 })
    requestAnimationFrame(() => requestAnimationFrame(() => setSub({ img, opacity: 1, fadeMs: 500 })))
  }

  const show = (m: number, n: number) => {
    setNavGo(n)
    fadeIn(`c_sub_${m}_${n}.jpg` as ImageName)
  }

  const showInfo = (menu: boolean, nav: boolean, go: 0 | 1 | 2 | 3) => {
    setReturnVisible(menu)
    setNavVisible(nav)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    if (go === 0) {
      setMenuButtons(true)
      setSub((s) => ({ ...s, opacity: 0, fadeMs: 500 }))
      setLinkVisible(false)
      return
    }
    const limit = go === 3 ? 1 : 8
    setMode(go)
    setNavLimit(limit)
    show(go, 1)
  }

  // endAlphaBlend(): links appear once the web page has fully faded in; a finished fade
  // becomes the new background, so the next page cross-fades over it.
  const endAlphaBlend = () => {
    if (mode === 3 && sub.opacity === 1) setLinkVisible(true)
    if (sub.opacity === 0 || !sub.img) return
    setMenuBg(sub.img)
  }

  const prevEnabled = navGo !== 1
  const nextEnabled = navGo === 1 || navGo !== navLimit

  return (
    <div style={{ position: "relative", width: 283, height: 388 }}>
      <ButtonGroup
        x={205}
        y={5}
        z={20}
        img={I["vid_set_no.png"]}
        hover={I["vid_set_hov.gif"]}
        down={I["vid_set_do.png"]}
        map={M["pl_set_map.png"]}
        elements={[{ color: "0066ff", tooltip: "Close", onClick: onClose }]}
      />
      <Layer z={10} img={I["c_back.png"]} shaped />

      <Layer x={MENU_X} y={MENU_Y} z={20} img={I[menuBg]}>
        <ButtonGroup
          x={4}
          y={199}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "Artwork", onClick: () => showInfo(true, true, 1) },
            { color: "0033ff", tooltip: "Screenshots", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 3) },
          ]}
        />
      </Layer>

      <Layer
        x={MENU_X}
        y={MENU_Y}
        z={20}
        w={217}
        h={302}
        img={sub.img ? I[sub.img] : null}
        opacity={sub.opacity}
        fadeMs={sub.fadeMs}
        onEndFade={endAlphaBlend}
        passThrough
      />

      <ImageButton
        x={MENU_X + 3}
        y={MENU_Y + 283}
        z={25}
        img={I["c_menu_return_no.png"]}
        hover={I["c_menu_return_hov.png"]}
        down={I["c_menu_return_do.png"]}
        visible={returnVisible}
        tooltip="Return To Menu"
        onClick={() => showInfo(false, false, 0)}
      />

      <Layer x={MENU_X + 166} y={MENU_Y + 284} z={20} w={47} h={17} visible={navVisible}>
        <ImageButton
          img={I["c_nav_prev_no.png"]}
          hover={I["c_nav_prev_hov.png"]}
          down={I["c_nav_prev_do.png"]}
          disabledImg={I["c_nav_prev_dis.png"]}
          enabled={prevEnabled}
          tooltip="Previous"
          onClick={() => show(mode, navGo - 1)}
        />
        <ImageButton
          x={28}
          img={I["c_nav_next_no.png"]}
          hover={I["c_nav_next_hov.png"]}
          down={I["c_nav_next_do.png"]}
          disabledImg={I["c_nav_next_dis.png"]}
          enabled={nextEnabled}
          tooltip="Next"
          onClick={() => show(mode, navGo + 1)}
        />
      </Layer>

      <Layer x={MENU_X + 15} y={MENU_Y + 120} z={25} w={188} h={60} visible={linkVisible}>
        <ButtonGroup
          img={I["c_link_no.jpg"]}
          hover={I["c_link_hov.jpg"]}
          down={I["c_link_do.jpg"]}
          map={M["c_link_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Visit the Half-Life 2 website",
              onClick: () => openExternal(LINKS.hl2),
            },
            {
              color: "0033ff",
              tooltip: "Visit the Windows XP website",
              onClick: () => openExternal(LINKS.winxp),
            },
          ]}
        />
      </Layer>
    </div>
  )
}
