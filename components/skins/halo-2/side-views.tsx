"use client"

// Halo 2 playlist, visualization and equalizer windows (halo2.wms plView / visView / eqView),
// plus the album window (not in the original: the playing album's art and info).

import { useEffect, useState, type KeyboardEvent } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { EQ_PRESETS, useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { CloseButton, Frame, ResizeGrip } from "./frame"
import type { SoundName } from "./main-view"

const I = assets.images
const P = assets.positions
const ID = assets.id

type ViewProps = { win: WindowApi; onClose: () => void; playSound: (name: SoundName) => void }

/** saveViewSize() on close, here on every resize: the size comes back next time (autoSizeView). */
function useSavedSize(win: WindowApi, key: "pl" | "vis") {
  const [, setW] = usePref(ID, `${key}Width`, "--")
  const [, setH] = usePref(ID, `${key}Height`, "--")
  useEffect(() => {
    setW(String(win.w))
    setH(String(win.h))
  }, [win.w, win.h, setW, setH])
}

const buttonImg = (name: string) => ({
  img: I[`${name}_no.png` as "f_close_no.png"],
  hover: I[`${name}_hov.png` as "f_close_no.png"],
  down: I[`${name}_do.png` as "f_close_no.png"],
})

// ---------------------------------------------------------------------------------------------

export function PlaylistView({ win, onClose, playSound }: ViewProps) {
  const player = usePlayer()
  useSavedSize(win, "pl")
  return (
    <Frame w={win.w} h={win.h}>
      <ImageButton
        x={23}
        y={3}
        z={20}
        {...buttonImg("pl_shuff")}
        isDown={player.shuffle}
        tooltip="Turn Shuffle On"
        downTooltip="Turn Shuffle Off"
        onClick={() => {
          playSound("button.wav")
          player.setShuffle(!player.shuffle)
        }}
      />
      <ImageButton
        x={53}
        y={3}
        z={20}
        {...buttonImg("pl_repeat")}
        isDown={player.repeat}
        tooltip="Turn Repeat On"
        downTooltip="Turn Repeat Off"
        onClick={() => {
          playSound("button.wav")
          player.setRepeat(!player.repeat)
        }}
      />
      <CloseButton w={win.w} onClick={onClose} />

      {/* plFrame (22,34): onLoadPl() sets the playlist colours at run time. */}
      <div style={{ position: "absolute", left: 22, top: 34, zIndex: 10, background: "#000", pointerEvents: "auto" }}>
        <PlaylistControl
          w={win.w - 43}
          h={win.h - 81}
          columns={win.w > 520 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "artist", "length"]}
          look={{
            background: "#2e2e2e",
            color: "#fec017",
            playingColor: "#000000",
            playingBackground: "#fec017",
            selectedBackground: "#a0a0a0",
            headerBackground: "#000000",
            headerColor: "#fec017",
            border: "#5c4a1c",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------

/**
 * The album window: the playlist's armour frame and grip, with the visualization window's
 * previous / next buttons in the shuffle / repeat slots, which here flip between the album info
 * page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose, playSound }: ViewProps) {
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }
  return (
    <Frame w={win.w} h={win.h}>
      <ImageButton x={23} y={3} z={20} {...buttonImg("vis_prev")} tooltip={tip} onClick={flip} />
      <ImageButton x={53} y={3} z={20} {...buttonImg("vis_next")} tooltip={tip} onClick={flip} />
      <CloseButton w={win.w} onClick={onClose} />

      <div style={{ position: "absolute", left: 22, top: 34, zIndex: 10, background: "#2e2e2e", pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={win.w - 43}
          h={win.h - 81}
          page={page}
          onPage={setPage}
          look={{
            background: "#2e2e2e",
            color: "#e6dcc0",
            accent: "#fec017",
            muted: "#a0a0a0",
            border: "#5c4a1c",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------

/**
 * Song ratings. WMP stored UserRating (1-99) in the library; here it's a per-song preference.
 * There's no play history for WMP's "auto rating", so unrated songs just say "Rate Song".
 */
function useRating(songId: string | undefined) {
  const [raw, set] = usePref(ID, `rating:${songId ?? "none"}`, "0")
  return [Number(raw) || 0, (v: number) => set(String(v))] as const
}

const STARS = [10, 40, 60, 80, 99] as const

export function VisView({ win, onClose, playSound }: ViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  useSavedSize(win, "vis")
  const frameW = win.w - 40
  const frameH = win.h - 49

  // setVisEffectsText(): the effect name bar fades in (200 ms) and the view timer hides it again
  // after 6 s (hideVisEffectsText, 500 ms fade). Restarted by prev/next and by hovering them.
  const [nameShown, setNameShown] = useState(true)
  const [nameKey, setNameKey] = useState(0)
  const setVisEffectsText = () => {
    setNameShown(true)
    setNameKey((k) => k + 1)
  }
  useEffect(() => {
    const id = window.setTimeout(() => setNameShown(false), 6000)
    return () => window.clearTimeout(id)
  }, [nameKey])

  // showVisElements() / hideVisElements(): the now-playing and rating overlays fade in on mouse
  // movement over the visualization and fade out on leaving, but only with media open.
  const [overlay, setOverlay] = useState<{ on: boolean; ms: number }>({ on: true, ms: 0 })
  const showVisElements = () => setOverlay({ on: true, ms: 200 })
  const hideVisElements = () => {
    if (!player.mediaOpen) return
    setOverlay({ on: false, ms: 400 })
  }

  // getVisRating() / rateSong()
  const song = player.current
  const [rating, setRating] = useRating(song?.song.id)
  // "Rated" right after a click, until getVisRating() runs again on the next player state change.
  const [rated, setRated] = useState<{ song: string; state: string } | null>(null)
  const empty = !player.playlist
  const userStars = Math.round(rating * 0.05)
  const autoStars = userStars // UserEffectiveRating: the user rating when there is one
  const rateText = empty ? "" : rated && rated.song === song?.song.id && rated.state === player.playState ? "Rated" : rating === 0 ? "Rate Song" : "Rating"

  const overlayStyle = { opacity: overlay.on ? 200 / 255 : 0, fadeMs: overlay.ms }

  return (
    <Frame w={win.w} h={win.h} set="vis">
      <ImageButton
        x={23}
        y={3}
        z={20}
        {...buttonImg("vis_prev")}
        tooltip="Previous Visualization"
        onHover={setVisEffectsText}
        onClick={() => {
          playSound("button.wav")
          vis.previous()
          setVisEffectsText()
        }}
      />
      <ImageButton
        x={53}
        y={3}
        z={20}
        {...buttonImg("vis_next")}
        tooltip="Next Visualization"
        onHover={setVisEffectsText}
        onClick={() => {
          playSound("button.wav")
          vis.next()
          setVisEffectsText()
        }}
      />
      <CloseButton w={win.w} onClick={onClose} />

      {/* visFrame (z 1, under the frame's see-through panel) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={showVisElements}
        onPointerLeave={hideVisElements}
        style={{
          position: "absolute",
          left: 20,
          top: 30,
          width: frameW,
          height: frameH,
          zIndex: 1,
          background: "#000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <Visualizer w={frameW} h={frameH} preset={vis.index} playing={player.playState === "playing"} />

        {/* visMeta: artist and (despite its id, visAlbum) the track name */}
        <Layer w={frameW - 100} h={49} z={26} style={{ background: "#2f1f09" }} opacity={overlayStyle.opacity} fadeMs={overlayStyle.fadeMs}>
          <SkinText x={5} y={5} w={frameW - 104} value={empty ? "There are no items in playlist" : (song?.artist.name ?? "")} font="Tahoma" sizePt={12} color="#fec017" />
          <SkinText x={5} y={24} w={frameW - 104} value={empty ? "" : (song?.song.title ?? "")} font="Tahoma" sizePt={14} bold color="#fec017" />
        </Layer>

        {/* visRating: an invisible hover button under three rows of stars */}
        <Layer x={frameW - 100} w={100} h={49} z={28} style={{ background: "#2f1f09" }} opacity={overlayStyle.opacity} fadeMs={overlayStyle.fadeMs}>
          {!empty &&
            STARS.map((value, i) => (
              <div key={value}>
                {i < autoStars && <Layer x={i * 20} y={5} z={30} img={I["vis_star_auto.png"]} passThrough />}
                <ImageButton
                  x={i * 20}
                  y={5}
                  z={31}
                  img={I["vis_star_off.png"]}
                  hover={I["vis_star_on.png"]}
                  tooltip={i === 0 ? "1 Star" : `${i + 1} Stars`}
                  onClick={() => {
                    setRating(value)
                    if (song) setRated({ song: song.song.id, state: player.playState })
                  }}
                />
                <ImageButton
                  x={i * 20}
                  y={5}
                  z={33}
                  img={I["vis_star_on.png"]}
                  hover={I["vis_star_hov.png"]}
                  visible={i < userStars}
                  tooltip={i === 0 ? "1 Star" : `${i + 1} Stars`}
                  onClick={() => {
                    setRating(value)
                    if (song) setRated({ song: song.song.id, state: player.playState })
                  }}
                />
              </div>
            ))}
          <SkinText y={27} w={95} value={rateText} font="Tahoma" sizePt={12} color="#fec017" align="right" passThrough />
          {empty && <Layer x={10} y={5} img={I["vis_star_big.png"]} passThrough />}
        </Layer>

        {/* visName: the effect name, bottom bar (horizontalAlignment="center" centres the text). */}
        <Layer
          y={frameH - 28}
          w={frameW}
          h={30}
          z={28}
          style={{ background: "#2f1f09" }}
          opacity={nameShown ? 200 / 255 : 0}
          fadeMs={nameShown ? 200 : 500}
        >
          <SkinText
            w={frameW}
            align="center"
            value={`${vis.current.effect} - ${vis.current.preset}`}
            font="Tahoma"
            sizePt={12}
            color="#fec017"
            passThrough
          />
        </Layer>
      </div>
      <ResizeGrip win={win} />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const EQ_X = [21, 38, 56, 74, 92, 110, 128, 146, 164, 182]

export function EqView({
  win,
  onClose,
  playSound,
  soundFx,
  toggleSkinFx,
}: ViewProps & { soundFx: boolean; toggleSkinFx: () => void }) {
  const eq = useEqualizer()
  const [balanceTip, setBalanceTip] = useState("Balance")
  // presetText: eq_<eq.currentPreset>.png, 0-20 in WMP's preset order, 21 = Custom.
  const presetIndex = EQ_PRESETS.findIndex((p) => p.name === eq.presetTitle)
  const presetImg = I[`eq_${presetIndex < 0 ? 21 : presetIndex}.png` as "eq_0.png"]
  // setSrsEffect() / onLoadEq(): with SRS off, its labels dim to alpha 70 (300 ms) and the
  // TruBass / WOW sliders hide.
  const srsAlpha = eq.enhancedAudio ? 1 : 70 / 255
  const label = (x: number, y: number, img: (typeof I)[keyof typeof I], tip: string, dim: boolean) => (
    <Layer x={x} y={y} img={img} title={tip} opacity={dim ? srsAlpha : undefined} fadeMs={dim ? 300 : undefined} />
  )
  const arrows = (e: KeyboardEvent, current: number, step: number, set: (v: number) => void, lo: number, hi: number) => {
    if (e.key === "ArrowUp" || e.key === "ArrowRight") set(Math.min(hi, current + step))
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") set(Math.max(lo, current - step))
  }

  return (
    <Frame w={win.w} h={win.h}>
      <ImageButton
        x={23}
        y={3}
        z={20}
        {...buttonImg("eq_reset")}
        tooltip="Reset Equalizer"
        onClick={() => {
          playSound("button.wav")
          eq.reset()
          eq.setBalance(0)
        }}
      />
      <ImageButton
        x={53}
        y={3}
        z={20}
        {...buttonImg("eq_xfade")}
        isDown={eq.crossFade}
        tooltip="Turn On Crossfading"
        downTooltip="Turn Off Crossfading"
        onClick={() => {
          playSound("button.wav")
          eq.setCrossFade(!eq.crossFade)
        }}
      />
      {/* btnSoundFx, the "wavelength" icon: TheSkinsFactory's documented way to shorten the intro.
          Its own click sound plays before the toggle, so turning sounds off clicks and turning
          them back on is silent. */}
      <ImageButton
        x={win.w - 77}
        y={3}
        z={20}
        {...buttonImg("eq_fx")}
        isDown={!soundFx}
        tooltip="Turn Off Skin Sounds"
        downTooltip="Turn On Skin Sounds"
        onClick={() => {
          playSound("button.wav")
          toggleSkinFx()
        }}
      />
      <CloseButton w={win.w} onClick={onClose} />

      <Layer x={16} y={25} z={22} img={I["eq_glare.png"]} passThrough />
      <Layer x={16} y={25} z={20} img={I["eq_back.png"]}>
        <ImageButton
          x={20}
          y={21}
          {...buttonImg("eq_prev")}
          tooltip="Previous Equalizer Preset"
          onClick={() => {
            playSound("button.wav")
            eq.previousPreset()
          }}
        />
        <ImageButton
          x={182}
          y={21}
          {...buttonImg("eq_next")}
          tooltip="Next Equalizer Preset"
          onClick={() => {
            playSound("button.wav")
            eq.nextPreset()
          }}
        />

        {eq.gains.map((g, i) => (
          <CustomSlider
            key={i}
            x={EQ_X[i]}
            y={42}
            img={I["eq_slider.png"]}
            hoverImg={I["eq_slider_hov.png"]}
            pos={P["eq_slider_map.png"]}
            min={-14}
            max={14}
            value={g}
            tooltip={EQ_BANDS[i]}
            onChange={(v) => eq.setGain(i, v)}
            onKeyDown={(e) => arrows(e, g, 1, (v) => eq.setGain(i, v), -14, 14)}
          />
        ))}

        <CustomSlider
          x={271}
          y={33}
          img={I["balance_slider.png"]}
          pos={P["balance_slider_map.png"]}
          min={-100}
          max={100}
          value={eq.balance}
          tooltip={balanceTip}
          onChange={(v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v)))
          }}
          onCommit={() => setBalanceTip("Balance")}
          onKeyDown={(e) => arrows(e, eq.balance, 10, eq.setBalance, -100, 100)}
        />

        <ImageButton
          x={219}
          y={59}
          {...buttonImg("eq_srs")}
          isDown={eq.enhancedAudio}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => {
            playSound("button.wav")
            eq.setEnhancedAudio(!eq.enhancedAudio)
          }}
        />
        <ImageButton
          x={219}
          y={88}
          {...buttonImg("eq_speaker")}
          enabled={eq.enhancedAudio}
          tooltip="Next Speaker Size"
          onClick={() => {
            playSound("button.wav")
            eq.nextSpeaker()
          }}
        />

        <CustomSlider
          x={87}
          y={132}
          img={I["srs_slider.png"]}
          pos={P["srs_slider_map.png"]}
          max={100}
          value={eq.truBassLevel}
          visible={eq.enhancedAudio}
          tooltip="TruBass"
          onChange={eq.setTruBassLevel}
          onKeyDown={(e) => arrows(e, eq.truBassLevel, 6, eq.setTruBassLevel, 0, 100)}
        />
        <CustomSlider
          x={275}
          y={132}
          img={I["srs_slider.png"]}
          pos={P["srs_slider_map.png"]}
          max={100}
          value={eq.wowLevel}
          visible={eq.enhancedAudio}
          tooltip="WOW Effect"
          onChange={eq.setWowLevel}
          onKeyDown={(e) => arrows(e, eq.wowLevel, 6, eq.setWowLevel, 0, 100)}
        />

        {label(279, 94, I[`speaker_${eq.speakerSize}.png` as "speaker_0.png"] ?? I["speaker_1.png"], eq.speakerName, true)}
        {label(23, 131, I["trubass_text.png"], "TruBass", true)}
        {label(188, 131, I["wow_text.png"], "WOW Effect", true)}
        {label(279, 66, I["srs_text.png"], "SRS WOW Effects", true)}
        {label(66, 19, presetImg, eq.presetTitle, false)}
        {label(279, 19, I["balance_text.png"], "Balance", false)}
      </Layer>
    </Frame>
  )
}
