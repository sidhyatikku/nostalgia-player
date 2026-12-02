"use client"

// Combat Flight Simulator 3 content window (cfs3.wms contentView, 360x436), opened from the
// "i" button on the cowling: About (1 page), Game Screenshots (9), Game Units: The Ground Forces
// (6) and a Mission Headquarters link.

import { useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { wmpGif } from "@/components/wmp/gif-timing"
import { Layer } from "@/components/wmp/layer"
import { assets, type ImageName } from "./assets.gen"
import { Frame } from "./side-views"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

export const CONTENT_W = 360
export const CONTENT_H = 436

/** The 2002 Mission Headquarters page, sent to the Internet Archive. */
const MISSION_HQ = "https://web.archive.org/web/2002/http://www.microsoft.com/games/combatfs3/default.asp"

const MENU = {
  hover: wmpGif(I["content_menugroup_hover.gif"]),
  down: wmpGif(I["content_menugroup_down.gif"], [1, 1, 1]),
  map: M["content_menugroup_map.png"],
}
const ARROWS = {
  img: I["content_arrowgroup.gif"],
  hover: wmpGif(I["content_arrowgroup_hover.gif"]),
  down: wmpGif(I["content_arrowgroup_down.gif"]),
  dis: I["content_arrowgroup_disabled.gif"],
  map: M["content_arrowgroup_map.png"],
}

// var maxPage = new Array(); maxPage[1]=1; maxPage[2]=9; maxPage[3]=6; (js:426-429)
const MAX_PAGE: Record<number, number> = { 1: 1, 2: 9, 3: 6 }

/** A page image built at run time; pages that don't exist (page 0) draw nothing. */
const page = (name: string) => (name in I ? I[name as ImageName] : null)

type Content = {
  /** contentArea.visible / backgroundImage */
  area: boolean
  areaBg: string
  /** contentShots.visible / backgroundImage */
  shots: boolean
  shotsBg: string
  /** navArrows.visible */
  arrows: boolean
  /** navArrowNext.enabled / upTooltip */
  next: boolean
  nextTip: string
}

export function ContentView({ onClose }: { onClose: () => void }) {
  const [c, setC] = useState<Content>({
    area: false,
    areaBg: "content_bg.jpg",
    shots: false,
    shotsBg: "",
    arrows: false,
    next: true,
    nextTip: "Next page",
  })
  // contentMode = 1, currentPage = 1 (js:424-425)
  const machine = useRef({ contentMode: 1, currentPage: 1, c })
  const set = (patch: Partial<Content>) => {
    const m = machine.current
    m.c = { ...m.c, ...patch }
    setC(m.c)
  }

  // contentGoToMenu() (js:418-422). Its last line, `contentMenu.visible = true`, names an id
  // the .wms never declares: a script error, after the two lines that matter.
  const contentGoToMenu = () => set({ shots: false, area: false })

  // contentShowPage(pageToShow) (js:461-477)
  const contentShowPage = (n: number) => {
    switch (machine.current.contentMode) {
      case 1:
        set({ shots: false, areaBg: `content_about_${n}.jpg` })
        break
      case 2:
        set({ areaBg: "content_bg.jpg", shots: true, shotsBg: `content_shot_${n}.jpg` })
        break
      case 3:
        set({ shots: false, areaBg: `content_unit_${n}.jpg` })
        break
    }
  }

  // contentNextPage() (js:440-452)
  const contentNextPage = () => {
    const m = machine.current
    m.currentPage++
    if (m.currentPage + 1 > MAX_PAGE[m.contentMode]) set({ next: false, nextTip: "" })
    else set({ next: true, nextTip: "Next Page" })
    contentShowPage(m.currentPage)
  }

  // contentPrevPage() (js:454-459): on page 1, "Previous page" goes back to the menu.
  const contentPrevPage = () => {
    const m = machine.current
    m.currentPage--
    set({ next: true, nextTip: "Next Page" })
    if (m.currentPage - 1 < 0) contentGoToMenu()
    contentShowPage(m.currentPage)
  }

  // contentSwitch(_contentMenu) (js:432-438)
  const contentSwitch = (mode: number) => {
    const m = machine.current
    m.contentMode = mode
    set({ area: true, arrows: true })
    m.currentPage = 0
    contentNextPage()
  }

  return (
    <Frame w={CONTENT_W} h={CONTENT_H} bottomRight="content_bottom_right.png" onClose={onClose}>
      {/* The menu page with its hover-only buttongroup */}
      <Layer x={10} y={37} z={12} img={I["content_menu_bg.jpg"]}>
        <ButtonGroup
          x={46}
          y={154}
          hover={MENU.hover}
          down={MENU.down}
          map={MENU.map}
          elements={[
            { color: "ffff00", tooltip: "About Combat Flight Simulator III", onClick: () => contentSwitch(1) },
            { color: "ff0000", tooltip: "Game Screenshots", onClick: () => contentSwitch(2) },
            { color: "00ff00", tooltip: "Game Units: The Ground Forces", onClick: () => contentSwitch(3) },
            {
              color: "0000ff",
              tooltip: "Launch Mission Headquarters",
              onClick: () => openExternal(MISSION_HQ),
            },
          ]}
        />
      </Layer>

      {/* contentArea */}
      <Layer x={10} y={37} z={20} w={340} h={380} img={page(c.areaBg)} visible={c.area}>
        <Layer x={22} y={71} z={21} w={295} h={223} img={page(c.shotsBg)} visible={c.shots} />
        <ButtonGroup
          x={18}
          y={347}
          z={22}
          img={ARROWS.img}
          hover={ARROWS.hover}
          down={ARROWS.down}
          disabledImg={ARROWS.dis}
          map={ARROWS.map}
          visible={c.arrows}
          elements={[
            { color: "ff0000", tooltip: "Previous page", onClick: contentPrevPage },
            { color: "ffff00", tooltip: "Back to menu", onClick: contentGoToMenu },
            { color: "00ff00", tooltip: c.nextTip || undefined, onClick: contentNextPage, enabled: c.next },
          ]}
        />
      </Layer>
    </Frame>
  )
}
