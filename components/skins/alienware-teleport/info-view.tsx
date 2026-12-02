"use client"

// Alienware Teleport "Alienware Information" window (alienware_dl.wms infoView, 389x366), opened
// from the morphing logo on the main display: a menu over a product photo, a two-page "About
// Alienware" slideshow with 400 ms fades, and a "Web Destination" link (alienware.js showInfo /
// infoNavNext / infoNavPrev / navCheck / endAlphaBlend).

import { useEffect, useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { assets, type ImageName } from "./assets.gen"
import { Bezel } from "./side-views"

const I = assets.images
const M = assets.maps

/** onLoadInfo(): view.height = view.minHeight (366). */
export const INFO_SIZE = { w: 389, h: 366 }

/** menuBack: (30,42), 329x297. */
const MX = 30
const MY = 42

type Info = {
  /** menuBack.backgroundImage */
  menuBack: ImageName
  /** menuBackButtons.visible */
  menuButtons: boolean
  /** infoMenuBack.visible ("RETURN TO MENU") */
  returnVisible: boolean
  /** infoNavSub.visible (PREVIOUS) */
  navSub: boolean
  /** infoNavSub2.visible (NEXT, drawn over PREVIOUS in the same slot) */
  navSub2: boolean
  prevEnabled: boolean
  nextEnabled: boolean
  /** infoSub: the page fading in over menuBack. */
  sub: ImageName | null
  alpha: number
  fadeMs: number
}

const INITIAL: Info = {
  menuBack: "c_back.jpg",
  menuButtons: true,
  returnVisible: false,
  navSub: false,
  navSub2: false,
  prevEnabled: true,
  nextEnabled: true,
  sub: null,
  alpha: 0,
  fadeMs: 0,
}

export function InfoView({ onClose }: { onClose: () => void }) {
  const [info, setInfo] = useState<Info>(INITIAL)
  const machine = useRef({ infoMode: 0, navGo: 1, navLimit: 1, info: INITIAL })
  const commit = (v: Info) => {
    machine.current.info = v
    setInfo(v)
  }

  // The slideshow pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    ;(["c_sub_1_1.jpg", "c_sub_1_2.jpg"] as const).forEach((n) => {
      new Image().src = I[n].src
    })
  }, [])

  // navCheck(): enable / disable the nav buttons, then infoSub.alphaBlendTo(255, 400).
  const navCheck = (v: Info) => {
    const m = machine.current
    if (m.navGo === 1) {
      v.prevEnabled = false
      v.nextEnabled = true
    } else if (m.navGo === m.navLimit) {
      v.nextEnabled = false
      v.prevEnabled = true
    } else {
      v.nextEnabled = true
      v.prevEnabled = true
    }
    commit(v)
    requestAnimationFrame(() => requestAnimationFrame(() => commit({ ...machine.current.info, alpha: 255, fadeMs: 400 })))
  }

  // infoNavNext() / infoNavPrev(): infoSub.alphaBlend = 50; backgroundImage = "c_sub_<mode>_<n>.jpg".
  const showPage = (v: Info) => {
    const m = machine.current
    v.alpha = 50
    v.fadeMs = 0
    v.sub = `c_sub_${m.infoMode}_${m.navGo}.jpg` as ImageName
    navCheck(v)
  }

  // showInfo(menu, nav, infoGo)
  const showInfo = (menu: boolean, nav: boolean, infoGo: 0 | 1) => {
    const m = machine.current
    const v = { ...m.info }
    v.returnVisible = menu
    v.navSub = v.navSub2 = nav
    v.menuButtons = false
    v.menuBack = "c_back.jpg"
    switch (infoGo) {
      case 0:
        v.menuButtons = true
        v.alpha = 0
        v.fadeMs = 500
        commit(v)
        break
      case 1:
        m.infoMode = 1 // info
        m.navGo = 1
        m.navLimit = 2
        showPage(v)
        break
      // case 2 ("web", c_sub_2_1.jpg) is never called and its page doesn't exist: a cut
      // multi-page Web Destinations section.
    }
  }

  // endAlphaBlend(): once page 2 is fully in, NEXT hides to reveal PREVIOUS in the same slot
  // (and the reverse on page 1); a finished fade becomes the new menuBack.
  const endAlphaBlend = () => {
    const m = machine.current
    const v = { ...m.info }
    if (m.infoMode === 1 && m.navGo === 2 && v.alpha === 255) v.navSub2 = false
    if (m.infoMode === 1 && m.navGo === 1 && v.alpha === 255) v.navSub2 = true
    if (v.alpha !== 0 && v.sub) v.menuBack = v.sub
    commit(v)
  }

  return (
    <Bezel size={INFO_SIZE} onClose={onClose}>
      <Layer x={MX} y={MY} z={20} img={I[info.menuBack]}>
        <ButtonGroup
          x={113}
          y={253}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={info.menuButtons}
          elements={[
            { color: "0000ff", tooltip: "About Alienware", onClick: () => showInfo(true, true, 1) },
            {
              color: "0033ff",
              tooltip: "Web Destination - www.alienware.com",
              // player.launchURL('http://www.alienware.com'), via the Internet Archive's 2004 snapshot.
              onClick: () => openArchived(2004, "http://www.alienware.com/"),
            },
          ]}
        />
      </Layer>

      <Layer
        x={MX}
        y={MY}
        z={22}
        w={329}
        h={297}
        img={info.sub ? I[info.sub] : null}
        opacity={info.alpha / 255}
        fadeMs={info.fadeMs}
        onEndFade={endAlphaBlend}
        passThrough
      />

      <Layer x={MX + 193} y={MY + 253} z={23} w={136} h={21} visible={info.navSub}>
        <ImageButton
          img={I["c_nav_prev_no.png"]}
          hover={I["c_nav_prev_hov.png"]}
          down={I["c_nav_prev_do.png"]}
          disabledImg={I["c_nav_prev_dis.png"]}
          enabled={info.prevEnabled}
          tooltip="Previous"
          onClick={() => {
            machine.current.navGo--
            showPage({ ...machine.current.info })
          }}
        />
      </Layer>
      <Layer x={MX + 193} y={MY + 253} z={23} w={136} h={21} visible={info.navSub2}>
        <ImageButton
          img={I["c_nav_next_no.png"]}
          hover={I["c_nav_next_hov.png"]}
          down={I["c_nav_next_do.png"]}
          disabledImg={I["c_nav_next_dis.png"]}
          enabled={info.nextEnabled}
          tooltip="Next"
          onClick={() => {
            machine.current.navGo++
            showPage({ ...machine.current.info })
          }}
        />
      </Layer>
      <Layer x={MX + 124} y={MY + 274} z={25} w={205} h={21} visible={info.returnVisible}>
        <ImageButton
          img={I["c_menu_return_no.png"]}
          hover={I["c_menu_return_hov.png"]}
          down={I["c_menu_return_do.png"]}
          tooltip="Return To Menu"
          onClick={() => showInfo(false, false, 0)}
        />
      </Layer>
    </Bezel>
  )
}
