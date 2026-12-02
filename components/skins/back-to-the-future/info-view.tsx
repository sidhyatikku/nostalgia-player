"use client"

// Back to the Future Trilogy information window (bttf.wms infoView, 532x302): the Trilogy
// DVD's menu, synopses, cast and crew, movie images and web links (bttf.js showInfo /
// infoNavNext / infoNavPrev / navCheck). Pages swap instantly: this 2002 template has no fades.

import { useEffect, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { assets, type ImageName } from "./assets.gen"
import { visitBttf } from "./main-view"
import { Frame } from "./side-views"

const I = assets.images
const M = assets.maps

/** loadInfoPrefs(): height 302; the declared width 515 is below minWidth 532. */
export const INFO_SIZE = { w: 532, h: 302 }

/**
 * The 2002 links, via the Internet Archive. The Amazon one keeps TSF's associate tag
 * (backtothefuture-20) as it was in the skin.
 */
const LINKS = {
  amazon: () => openArchived(2002, "http://www.amazon.com/exec/obidos/ASIN/B00006AL1E/backtothefuture-20"),
  bttf: visitBttf,
}

/** Pages per section (navLimit). 4 = Movie Images, 5 = Cast Crew. */
const NAV_LIMIT: Record<number, number> = { 1: 2, 2: 2, 3: 2, 4: 7, 5: 5, 6: 1 }

export function InfoView({ onClose }: { onClose: () => void }) {
  const [infoMode, setInfoMode] = useState(0)
  const [navGo, setNavGo] = useState(1)
  const [menuBack, setMenuBack] = useState(false) // infoMenuBack.visible
  const [navSub, setNavSub] = useState(false) // infoNavSub.visible
  const [web, setWeb] = useState(false) // infoWeb.visible

  // The pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  // showInfo(menu, nav, infoGo)
  const showInfo = (menu: boolean, nav: boolean, go: number) => {
    setMenuBack(menu)
    setNavSub(nav)
    setWeb(false)
    if (go === 0) {
      setInfoMode(0) // infoSub.backgroundImage = ""
      return
    }
    setInfoMode(go)
    setNavGo(1)
    if (go === 6) setWeb(true)
  }

  const navLimit = NAV_LIMIT[infoMode] ?? 1
  // navCheck() (its `infoMode==infoMode` test is always true)
  const prevEnabled = navGo !== 1
  const nextEnabled = navGo === 1 || navGo !== navLimit
  const page = infoMode ? I[`c_sub_${infoMode}_${navGo}.jpg` as ImageName] : null

  return (
    <Frame w={INFO_SIZE.w} h={INFO_SIZE.h} onClose={onClose}>
      <Layer x={43} y={23} z={20} img={I["c_back.jpg"]}>
        {/* dvd_date.jpg: "ON DVD AND VIDEO DECEMBER 17, 2002" */}
        <Layer x={21} img={I["dvd_date.jpg"]} passThrough />
        <ButtonGroup
          x={2}
          y={26}
          img={I["c_menu_no.png"]}
          hover={I["c_menu_hov.png"]}
          down={I["c_menu_do.png"]}
          map={M["c_menu_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Back To The Future", onClick: () => showInfo(true, true, 1) },
            { color: "0033ff", tooltip: "Back To The Future Part II", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Back To The Future Part III", onClick: () => showInfo(true, true, 3) },
            // The menu's fourth and fifth buttons open sections 5 and 4.
            { color: "0099ff", tooltip: "Cast Crew", onClick: () => showInfo(true, true, 5) },
            { color: "00ccff", tooltip: "Movie Images", onClick: () => showInfo(true, true, 4) },
            { color: "00ffff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 6) },
          ]}
        />
      </Layer>

      {/* infoSub: the page covers the menu (and takes its clicks) while one is shown */}
      {page && <Layer x={43} y={23} z={20} w={316} h={216} img={page} />}

      <ImageButton
        x={65}
        y={217}
        z={25}
        img={I["c_menu_return_no.png"]}
        hover={I["c_menu_return_hov.png"]}
        down={I["c_menu_return_do.png"]}
        visible={menuBack}
        tooltip="Return To Menu"
        onClick={() => showInfo(false, false, 0)}
      />

      <ButtonGroup
        x={277}
        y={217}
        z={20}
        img={I["c_nav_no.png"]}
        hover={I["c_nav_hov.png"]}
        down={I["c_nav_do.png"]}
        disabledImg={I["c_nav_dis.png"]}
        map={M["c_nav_map.png"]}
        visible={navSub}
        elements={[
          // infoNavPrev(navGo--) / infoNavNext(navGo++)
          { color: "0000ff", tooltip: "Previous", enabled: prevEnabled, onClick: () => setNavGo((n) => n - 1) },
          { color: "0099ff", tooltip: "Next", enabled: nextEnabled, onClick: () => setNavGo((n) => n + 1) },
        ]}
      />

      <ButtonGroup
        x={65}
        y={121}
        z={20}
        img={I["c_links_no.png"]}
        hover={I["c_links_hov.png"]}
        down={I["c_links_do.png"]}
        map={M["c_links_map.png"]}
        visible={web}
        elements={[
          { color: "0000ff", tooltip: "Purchase The Back To The Future Trilogy", onClick: LINKS.amazon },
          { color: "0066ff", tooltip: "Visit The Back To The Future Website", onClick: LINKS.bttf },
        ]}
      />
    </Frame>
  )
}
