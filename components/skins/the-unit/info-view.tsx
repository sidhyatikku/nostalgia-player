"use client"

// The Unit "InfoMode" (unit.wms <view id="contentunit">, 379x287): an E-moneeNtertainment
// brochure in a small sibling of the main body, with a hidden credits page.
//
// The pages are subviews of `textholder` (z 1), drawn under contentbody.png (z 4) and seen through
// its oval. Every button just flips `visible` flags, so they are kept as independent flags here and
// drawn in the original z / document order. That reproduces a hidden quirk for free: the Credits
// switch only hides the main menu, so pressed from the links or a text page it opens the credits
// *underneath* that page.

import { useState } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openLink } from "@/components/wmp/links"
import { I } from "./art"
import type { ImageName } from "./assets.gen"

export const INFO_W = 379
export const INFO_H = 287

type Page = "mode3" | "maintext" | "mainlinks" | "text1" | "text2" | "text3" | "text4"

const INITIAL: Record<Page, boolean> = {
  mode3: false,
  maintext: true,
  mainlinks: false,
  text1: false,
  text2: false,
  text3: false,
  text4: false,
}

const EMONEE_ENT = "http://www.e-moneentertainment.com"

export function InfoView({ onClose }: { onClose: () => void }) {
  const [shown, setShown] = useState(INITIAL)
  const flip = (changes: Partial<Record<Page, boolean>>) => () => setShown((v) => ({ ...v, ...changes }))

  /** The ▲ / ▼ page arrows (upToolTip="": no tooltip). */
  const arrow = (dir: "up" | "down", onClick: () => void) => (
    <ImageButton
      x={98}
      y={dir === "up" ? 1 : 137}
      img={I[`text_${dir}_d.gif`]}
      hover={I[`text_${dir}_h.gif`]}
      down={I[`text_${dir}_d.gif`]}
      onClick={onClick}
    />
  )
  /** The text links: a still with a highlighted hover still. */
  const link = (x: number, y: number, name: ImageName, hoverName: ImageName, tooltip: string, onClick: () => void) => (
    <ImageButton
      x={x}
      y={y}
      img={I[name]}
      hover={I[hoverName]}
      down={I[name]}
      tooltip={tooltip}
      onClick={onClick}
    />
  )

  return (
    <div style={{ position: "relative", width: INFO_W, height: INFO_H }}>
      {/* textholder */}
      <Layer x={94} y={27} z={1} img={I["contentbody_screen.png"]} shaped>
        {/* mode3: the credits */}
        <Layer z={1} img={I["aboutmode.gif"]} shaped visible={shown.mode3}>
          {arrow("up", flip({ mode3: false, maintext: true }))}
          {link(63, 21, "sf_link_d.gif", "sf_link_h.gif", "visit The Skins Factory Website", () =>
            openLink("http://www.theskinsfactory.com/"),
          )}
          {link(40, 111, "infoemail_d.gif", "infoemail_h.gif", "For more information  - info@theskinsfactory.com", () =>
            openLink("mailto:info@theskinsfactory.com?subject=SkinsFactory Info"),
          )}
        </Layer>

        {/* maintext: the menu */}
        <Layer z={1} img={I["maintext.gif"]} shaped visible={shown.maintext}>
          {link(62, 62, "information_d.gif", "information_h.gif", "Information", flip({ maintext: false, text1: true }))}
          {link(75, 80, "link_d.gif", "links_h.gif", "Links", flip({ maintext: false, mainlinks: true }))}
          {link(98, 99, "contact_d.gif", "contact_h.gif", "Contact E-moneeNtertainment", () =>
            openLink("mailto:Entertainment@multicredit.com?subject=E-moneeNtertainment Skin"),
          )}
        </Layer>

        {/* mainlinks */}
        <Layer z={1} img={I["maintextlinks.gif"]} shaped visible={shown.mainlinks}>
          {arrow("up", flip({ mainlinks: false, maintext: true }))}
          {link(53, 66, "l_homepage_d.gif", "l_homepage_h.gif", "visit the E-moneeNtertainment Home Page", () =>
            openLink(EMONEE_ENT),
          )}
          {link(65, 81, "l_emonee_d.gif", "l_emonee_h.gif", "visit the E-monee website", () =>
            openLink("http://www.e-monee.com"),
          )}
          {link(76, 96, "l_eplaza_d.gif", "l_eplaza_h.gif", "visit the E-monee Plaza website", () =>
            openLink("http://www.e-moneeplaza.com"),
          )}
          {link(89, 111, "l_cc_d.gif", "l_cc_h.gif", "visit the College by College website", () =>
            openLink("http://www.collegebycollege.com"),
          )}
        </Layer>

        {/* text1..text4: the "Information" pages; ▼ on the last one wraps to the menu */}
        <Layer z={1} img={I["text1.gif"]} shaped visible={shown.text1}>
          {arrow("up", flip({ text1: false, maintext: true }))}
          {arrow("down", flip({ text1: false, text2: true }))}
        </Layer>
        <Layer z={2} img={I["text2.gif"]} shaped visible={shown.text2}>
          {arrow("up", flip({ text2: false, text1: true }))}
          {arrow("down", flip({ text3: true, text2: false }))}
        </Layer>
        <Layer z={3} img={I["text3.gif"]} shaped visible={shown.text3}>
          {arrow("up", flip({ text3: false, text2: true }))}
          {arrow("down", flip({ text3: false, text4: true }))}
        </Layer>
        <Layer z={4} img={I["text4.gif"]} shaped visible={shown.text4}>
          {arrow("up", flip({ text4: false, text3: true }))}
          {arrow("down", flip({ text4: false, maintext: true }))}
        </Layer>
      </Layer>

      {/* contentbody */}
      <Layer z={4} img={I["contentbody.png"]} shaped>
        <Layer x={47} y={24} z={10} img={I["e_link_rotate.gif"]} passThrough />
        <ImageButton
          x={46}
          y={214}
          img={I["e_link_i.gif"]}
          hover={I["e_link_h.gif"]}
          down={I["e_link_d.gif"]}
          tooltip="E-moneeNtertainment Website"
          onClick={() => openLink(EMONEE_ENT)}
        />
        <ImageButton
          x={113}
          y={16}
          img={I["infomode_close_d.gif"]}
          hover={I["infomode_close_h.gif"]}
          down={I["infomode_close_dd.gif"]}
          tooltip="Close InfoMode"
          onClick={onClose}
        />
        {/* Hidden: the little ▸▸ switch under the screen opens the credits page. */}
        <ImageButton
          x={176}
          y={198}
          img={I["aboutmode_d.gif"]}
          hover={I["aboutmode_h.gif"]}
          down={I["aboutmode_d.gif"]}
          tooltip="Credits"
          onClick={flip({ maintext: false, mode3: true })}
        />
      </Layer>
    </div>
  )
}
