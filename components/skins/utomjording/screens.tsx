"use client"

// Utomjording's screen (utomjording.wms:23-393): a 200x148 LCD at 127,104 with five pages in
// document order: Videoview, vis (the visualization over the UTOMJORDING logo), sPlView (the
// playlist), sInfo (credits and links) and sEq (equalizer and seek). Which ones show is
// Utomjording.js's business (main-view.tsx); this file only draws them.

import type { ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { Visualizer } from "@/components/wmp/visualizer"
import { assets } from "./assets.gen"
import { launchURL, type Script } from "./script"

const I = assets.images

// "this is.bmp": the kit draws images as an unquoted CSS url(), which a space breaks.
const THIS_IS = { ...I["this is.bmp"], src: encodeURI(I["this is.bmp"].src) }

/** The screen's colours (BaseScreen*.bmp and the playlist's attributes, wms:94-111). */
export const SCREEN = {
  background: "#A4ADAF",
  playlistText: "#5D6769",
  title: "#383F41",
  outline: "#424C4F",
  link: "#122035",
  linkHover: "#596C70",
}

/** WMP onMouseDown: the EQ preset arrows act on press, not on click. */
function OnMouseDown({ onPress, children }: { onPress: () => void; children: ReactNode }) {
  return (
    <div
      style={{ pointerEvents: "none" }}
      onPointerDownCapture={(e) => {
        if (e.button === 0) onPress()
      }}
    >
      {children}
    </div>
  )
}

type ScreenProps = {
  s: Script
  playing: boolean
  visPreset: number
  onVisClick: () => void
}

export function Screen({ s, playing, visPreset, onVisClick }: ScreenProps) {
  const player = usePlayer()
  const eq = useEqualizer()

  return (
    <Layer x={127} y={104} z={0} w={200} h={148} style={{ overflow: "hidden" }}>
      {/* Videoview (wms:30-45): the logo screen; its windowed video is left out (music only). */}
      <Layer z={1} img={I["basescreen.bmp"]} />

      {/* vis (wms:47-84): the logo screen again, and the windowless visualization over it.
          Click: visEffects.next(). Double-click: visEffects.settings() (WMP's options dialog,
          nothing here), so the double-click's second click doesn't advance. The "Previous /
          Next visualization" group (wms:62-82) sits at 236,260, outside this 200x148 subview,
          with art missing from the archive: never drawn. */}
      <Layer z={2} img={I["basescreen.bmp"]}>
        {s.visEffects && (
          <div
            onClick={(e) => {
              if (e.detail % 2 === 1) onVisClick()
            }}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ position: "absolute", left: 0, top: 0, width: 200, height: 148, pointerEvents: "auto" }}
          >
            <Visualizer w={200} h={148} preset={visPreset} playing={playing} />
          </div>
        )}
      </Layer>

      {/* sPlView (wms:88-112): its own background, under the windowed playlist (drawn last). */}
      <Layer z={3} img={I["basescreen.bmp"]} visible={s.sPlView} />

      {/* sInfo (wms:116-201): every link tooltipped "HL Design" but the first; the labels are
          dead buttons. Links have no down image, so a press shows the normal art. */}
      <Layer z={4} img={I["basescreen.bmp"]} visible={s.sInfo}>
        <ImageButton x={15} y={30} z={1} img={THIS_IS} />
        <ImageButton
          x={15}
          y={47}
          z={1}
          img={I["moredesigns.bmp"]}
          hover={I["moredesignsdn.bmp"]}
          tooltip="Click to go to designers website"
          onClick={() => launchURL("http://www.hl-design.com")}
        />
        <ImageButton x={15} y={95} z={1} img={I["getmoreskins.bmp"]} />
        <ImageButton
          x={20}
          y={105}
          z={1}
          img={I["hldesign.bmp"]}
          hover={I["hldesigndn.bmp"]}
          tooltip="HL Design"
          onClick={() => launchURL("http://www.hl-design.com")}
        />
        <ImageButton
          x={20}
          y={115}
          z={1}
          img={I["deskmod.com.bmp"]}
          hover={I["deskmod.comdn.bmp"]}
          tooltip="HL Design"
          onClick={() => launchURL("http://www.deskmod.com")}
        />
        <ImageButton
          x={20}
          y={125}
          z={1}
          img={I["byteaudio.bmp"]}
          hover={I["byteaudiodn.bmp"]}
          tooltip="HL Design"
          onClick={() => launchURL("http://www.byteaudio.com")}
        />
        <ImageButton x={95} y={95} z={1} img={I["getmoremusic.bmp"]} />
        <ImageButton
          x={100}
          y={105}
          z={1}
          img={I["byteaudio.bmp"]}
          hover={I["byteaudiodn.bmp"]}
          tooltip="HL Design"
          onClick={() => launchURL("http://www.byteaudio.com")}
        />
        <ImageButton
          x={100}
          y={115}
          z={1}
          img={I["windowsmedia.bmp"]}
          hover={I["windowsmediadn.bmp"]}
          tooltip="HL Design"
          onClick={() => launchURL("http://www.windowsmedia.com/music")}
        />
      </Layer>

      {/* sEq (wms:205-391) */}
      <Layer z={5} img={I["basescreeneq.bmp"]} visible={s.sEq}>
        {eq.gains.map((g, i) => (
          // eq1..eq10: left="jscript:eqN.left+9;", top="jscript:eq1.top;"
          <WmpSlider
            key={i}
            x={94 + 9 * i}
            y={18}
            direction="vertical"
            background={I["vertical_slider.bmp"]}
            thumb={I["eqbutton.bmp"]}
            borderSize={6}
            min={-14}
            max={14}
            value={g}
            rejectOutOfRange
            onChange={(v) => eq.setGain(i, v)}
            tooltip="Graphic equalizer control"
          />
        ))}
        <ImageButton
          x={63}
          y={19}
          z={1}
          img={I["reset.bmp"]}
          hover={I["resetdn.bmp"]}
          tooltip="Reset graphic equalizer controls"
          onClick={eq.reset}
        />
        <OnMouseDown onPress={eq.previousPreset}>
          <ImageButton x={6} y={78} img={I["prevpreset.bmp"]} hover={I["prevpresetdn.bmp"]} down={I["prevpresetdn.bmp"]} />
        </OnMouseDown>
        <SkinText x={21} y={76} w={50} value={eq.presetTitle} sizePt={7} color={SCREEN.outline} align="center" passThrough />
        <OnMouseDown onPress={eq.nextPreset}>
          <ImageButton x={79} y={78} img={I["nextpreset.bmp"]} hover={I["nextpresetdn.bmp"]} down={I["nextpresetdn.bmp"]} />
        </OnMouseDown>
        {/* seek: only here, under "PROGRESS"; it seeks on release (onDragEnd). */}
        <WmpSlider
          x={5}
          y={115}
          w={189}
          h={5}
          background={I["progressbar.bmp"]}
          tiled="caps"
          thumb={I["progressbutton.bmp"]}
          borderSize={2}
          min={0}
          max={player.duration}
          value={player.position}
          rejectOutOfRange
          onCommit={(v) => player.duration > 0 && player.seek(v)}
          tooltip="Seek"
        />
      </Layer>

      {/* pl (wms:94-111): a windowed control, so it covers the info page when both are
          "visible" (Info, then Playlist: SetVisibility's playlist case never hides sInfo).
          fontType / fontSize aren't PLAYLIST attributes: the system font, Tahoma 8 pt; selection
          in Windows 2000's highlight. */}
      <Layer z={6} w={200} h={148} visible={s.sPlView && s.pl}>
        <MiniPlaylist
          w={200}
          h={148}
          look={{
            background: SCREEN.background,
            color: SCREEN.playlistText,
            playingColor: "#FFFFFF",
            playingBackground: SCREEN.background,
            selectedColor: "#FFFFFF",
            selectedBackground: "#0A246A",
            border: SCREEN.playlistText,
            font: "Tahoma",
            sizePt: 8,
            backgroundImage: I["basescreenpl.bmp"].src,
          }}
        />
      </Layer>
    </Layer>
  )
}
