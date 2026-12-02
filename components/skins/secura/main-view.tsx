"use client"

// Secura / "DBS MediaPlayer" (e-monee.wms <view id="MainPlayer">, 420x420): the whole skin.
// e-monee.js is ported as functions over one state record (script globals + every visible /
// enabled flag the script writes), applied with functional updates.

import { useEffect, useState } from "react"
import { formatTime, usePlayer, type PlayState } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Clipped } from "@/components/wmp/clip"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ptToPx } from "@/components/wmp/geometry"
import { ImageButton } from "@/components/wmp/image-button"
import { archiveUrl, openExternal } from "@/components/wmp/links"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, WmpSlider } from "@/components/wmp/sliders"
import type { StaticImage } from "@/components/wmp/types"
import { Visualizer, VIS_PRESETS } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets, type ImageName } from "./assets.gen"
import { img } from "./extras"

const I = assets.images
const M = assets.maps
const P = assets.positions
/** The playlist's playing colour and font size (px). */
const PL_PLAYING = "#456878"
const PL_FS = ptToPx(7)

/** E-monee's 2001 sites, from the Internet Archive (mailto: links open in a new window too). */
const launch = (url: string) => openExternal(url.startsWith("mailto:") ? url : archiveUrl(url, 2001))

// ---------------------------------------------------------------------------------------------
// State: e-monee.js globals (js:1-7) and the attributes its functions write.

const PAGES = ["info1", "info2", "info3", "info4", "links", "contact", "contact2", "credits"] as const
type Page = (typeof PAGES)[number]

type S = {
  keyopen: boolean
  visopen: boolean
  mainopen: boolean
  playlistopen: boolean
  eqopen: boolean
  shutter: boolean
  eanim: boolean
  controlsen: boolean
  cont1: boolean
  cont2: boolean
  /** emoneelink, Time, volume, seek, metadata, stopped, ready, display .enabled: always set together. */
  lcd: boolean
  playlistsub: boolean
  PlaylistFrame: boolean
  eqsub: boolean
  backb: boolean
  visual: boolean
  visEffects: boolean
  keysub: boolean
  key: boolean
  keyfreeze: boolean
  info: boolean
  page: Record<Page, boolean>
  visTip: string
}

type Avail = { pause: boolean; play: boolean }

const noPages = () => Object.fromEntries(PAGES.map((p) => [p, false])) as Record<Page, boolean>

/** detplay() (js:345-360). vidIsPlaying is always false here (audio only). */
function detplay(s: S) {
  if (s.visopen) s.visTip = "Show Main Display"
  else if (s.mainopen) s.visTip = "Show Key Animation"
  else s.visTip = "Show Visualization"
}

/** endVideo() (js:100-126). */
function endVideo(s: S) {
  s.cont1 = true
  s.cont2 = true
  s.controlsen = true
  s.lcd = true
  s.eqopen = false
  s.playlistopen = false
  detplay(s)
}

/** Init() (js:9-19): drawer.moveTo(...) starts the intro clock (see MainView); then endVideo(). */
function initial(a: Avail): S {
  const s: S = {
    keyopen: true,
    visopen: false,
    mainopen: false,
    playlistopen: false,
    eqopen: false,
    shutter: true,
    eanim: true,
    controlsen: true,
    cont1: true,
    cont2: true,
    lcd: true,
    playlistsub: false,
    PlaylistFrame: true,
    eqsub: false,
    backb: false,
    // wmpenabled: bindings, as first evaluated
    visual: a.pause,
    visEffects: false,
    keysub: a.pause,
    key: true,
    keyfreeze: a.play,
    info: false,
    page: noPages(),
    visTip: "",
  }
  endVideo(s)
  return s
}

/** onPlayStateChange() (js:50-71). It calls updateMetadata(), which doesn't exist (the script
 *  defines UpdateMetadata), and dies there: the "disable the LCD" lines after it never run. */
function onPlayStateChange(s: S) {
  endVideo(s)
  s.visual = true
  s.playlistsub = false
  s.backb = false
  s.eqsub = false
  // updateMetadata();  -> throws
}

/** wipem() (js:362-401): BACK TO MAIN. */
function wipem(s: S) {
  s.cont1 = true
  s.cont2 = true
  s.controlsen = true
  s.lcd = true
  s.eqopen = false
  s.playlistopen = false
  s.playlistsub = false
  s.eqsub = false
  s.visual = false
  s.backb = false
  s.key = false
  s.keysub = false
  s.info = false
  s.page = noPages()
  detplay(s)
}

/** playlist() (js:138-170). */
function playlist(s: S) {
  if (s.playlistopen) {
    wipem(s)
    s.playlistopen = false
  } else {
    s.PlaylistFrame = true
    s.playlistsub = true
    s.eqsub = false
    s.visual = false
    s.backb = true
    s.key = false
    s.keysub = false
    s.lcd = false
    s.playlistopen = true
    s.eanim = false
  }
}

/** showeq() (js:271-303). */
function showeq(s: S) {
  if (s.eqopen) {
    wipem(s)
    s.eqopen = false
  } else {
    s.eqsub = true
    s.playlistsub = false
    s.visual = false
    s.backb = true
    s.key = false
    s.keysub = false
    s.lcd = false
    s.eqopen = true
    s.eanim = false
  }
}

/** showvis() (js:173-267): key → visualization → main display → key. */
function showvis(s: S) {
  if (s.keyopen) {
    s.playlistsub = false
    s.eqsub = false
    s.visual = true
    s.backb = false
    s.visEffects = true
    s.keyfreeze = false
    s.key = false
    s.keysub = false
    s.keyopen = false
    s.visopen = true
    s.mainopen = false
    s.visTip = "Show Main Display"
    s.lcd = false
  } else if (s.visopen) {
    s.playlistsub = false
    s.eqsub = false
    s.visual = false
    s.backb = false
    s.visEffects = false
    s.key = false
    s.keysub = false
    s.mainopen = true
    s.visopen = false
    s.keyopen = false
    s.visTip = "Show Key Animation"
    s.lcd = true
  } else if (s.mainopen) {
    s.playlistsub = false
    s.eqsub = false
    s.visual = true
    s.backb = false
    s.visEffects = false
    s.key = true
    s.keysub = true
    s.keyopen = true
    s.visopen = false
    s.mainopen = false
    s.visTip = "Show Visualization"
    s.lcd = false
  }
}

/** showinfo() (js:305-343): the € handle. */
function showinfo(s: S) {
  s.info = true
  s.page = { ...noPages(), info1: true }
  s.cont1 = false
  s.cont2 = false
  s.controlsen = false
  s.PlaylistFrame = false
  s.visual = false
  s.playlistsub = false
  s.lcd = false
}

/** showinfo1..4 / showlinks / showcontact(2) / showcredits (js:424-510): one page at a time. */
function showPage(s: S, page: Page) {
  s.page = { ...noPages(), [page]: true }
  if (page === "credits") {
    s.visual = false
    s.PlaylistFrame = false
  }
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the LCD's title toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const playing = player.playState === "playing"
  const avail: Avail = { pause: playing, play: !!player.playlist && !playing }
  const canStop = playing || player.playState === "paused" || player.playState === "buffering"

  const [s, setS] = useState(() => initial(avail))
  const act = (fn: (d: S) => void) =>
    setS((prev) => {
      const d = { ...prev }
      fn(d)
      return d
    })

  // <PLAYER playState_onchange="onPlayStateChange()">. The wmpenabled: bindings that changed
  // are applied first, then the handler (whose visual.visible = true wins over the binding).
  const [seen, setSeen] = useState<{ state: PlayState; avail: Avail }>({ state: player.playState, avail })
  if (seen.state !== player.playState) {
    const was = seen.avail
    setSeen({ state: player.playState, avail })
    setS((prev) => {
      const d = { ...prev }
      if (was.pause !== avail.pause) {
        d.visual = avail.pause
        d.keysub = avail.pause
      }
      if (was.play !== avail.play) d.keyfreeze = avail.play
      onPlayStateChange(d)
      return d
    })
  }

  // The intro clock (js:11, 128-136): drawer slides for 6 s → sudda() hides the shutter and
  // starts drawerb's 3-s slide → sudda2() hides the E-monee coin-flip. No sound, so it runs at once.
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setS((prev) => ({ ...prev, shutter: false }))
    }, 6000)
    const t2 = window.setTimeout(() => {
      setS((prev) => ({ ...prev, eanim: false }))
    }, 9000)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])
  // shuttermask.gif (the shutter's background): a black disc for 3 s, then an empty frame.
  const [maskSolid, setMaskSolid] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setMaskSolid(false), 3000)
    return () => window.clearTimeout(t)
  }, [])

  // visEffects: currentEffectType="ambience", not bound to mediacenter; a click is next().
  const [visPreset, setVisPreset] = useState(0)
  // eq10 is bound to "eq.gainLeve110" (a typo): it shows and sets nothing, and its knob starts
  // at the slider's default value, the minimum.
  const [deadBand, setDeadBand] = useState(-14)

  const openFile = () => {
    // player.URL = theme.openDialog(...): here the playlist panel is the library.
    if (!s.playlistopen) act(playlist)
  }

  const page = s.page
  const lcd = s.lcd
  const button = (name: string) => ({
    img: img(`${name}.gif` as ImageName),
    hover: img(`${name}ho.gif` as ImageName),
    down: img(`${name}dn.gif` as ImageName),
  })

  return (
    <div style={{ position: "relative", width: 420, height: 420 }}>
      {/* The body: body.jpg clipped to bodymask.gif (a disabled button: the mask underneath drags). */}
      <Clipped z={8} clip={I["bodymask.gif"]} img={I["body.jpg"]} interactive />
      {/* The outer pads light up once at load: antiglow.gif clipped to glowmask.gif. */}
      <Layer z={8} w={420} h={420} style={{ clipPath: `path('${I["glowmask.gif"].region}')` }}>
        <Picture img={img("antiglow.gif")} style={{ position: "absolute" }} />
      </Layer>

      {/* Hidden credits: the bezel's two side knobs (wms:34-35). Their image is the fully
          transparent trans.gif, so they are image-less hotspots here (as the credits links are). */}
      <ImageButton x={47} y={196} z={105} w={32} h={20} hover={I["creditbutton.gif"]} tooltip="Credits" onClick={() => act((d) => showPage(d, "credits"))} />
      <ImageButton x={339} y={196} z={105} w={32} h={20} hover={I["creditbutton2.gif"]} tooltip="Credits" onClick={() => act((d) => showPage(d, "credits"))} />

      <ButtonGroup
        x={180}
        y={20}
        z={110}
        img={I["fullminclose.gif"]}
        hover={img("fullmincloseho.gif")}
        down={I["fullminclosedn.gif"]}
        map={M["fullminclosemap.gif"]}
        elements={[
          { color: "00ffff", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "00ff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          { color: "ff0000", tooltip: "Close", onClick: windowManager.close },
        ]}
      />

      {/* The E-monee ball (z100) until sudda() at 6 s. */}
      <Layer x={84} y={81} z={100} w={250} h={250} visible={s.shutter}>
        <Picture img={img("shuttermask.gif")} style={{ position: "absolute", pointerEvents: maskSolid ? "auto" : "none", borderRadius: "50%" }} />
        <Picture img={img("shutteranim.gif")} style={{ position: "absolute" }} />
      </Layer>

      {/* Transport cross (controlsen, z28) */}
      <Layer z={28} w={420} h={420} visible={s.controlsen}>
        <ImageButton x={188} y={92} z={19} {...button("play")} enabled={avail.play} tooltip="Play" onClick={player.play} />
        <ImageButton x={188} y={92} z={20} {...button("pause")} visible={avail.pause} tooltip="Pause" onClick={player.pause} />
        <ImageButton x={284} y={186} z={19} {...button("next")} enabled={!!player.playlist} tooltip="Next" onClick={player.next} />
        <ImageButton x={188} y={283} z={19} {...button("stop")} enabled={canStop} tooltip="Stop" onClick={player.stop} />
        <ImageButton x={94} y={186} z={19} {...button("prev")} enabled={!!player.playlist} tooltip="Previous" onClick={player.previous} />
      </Layer>

      <ButtonGroup
        x={92}
        y={94}
        z={45}
        {...button("cont1")}
        map={M["cont1map.gif"]}
        visible={s.cont1}
        elements={[
          { color: "00ff00", tooltip: s.visTip || undefined, onClick: () => act(showvis) },
          {
            color: "0000ff",
            down: player.shuffle,
            tooltip: player.shuffle ? "Turn off Shuffle" : "Shuffle",
            onClick: () => player.setShuffle(!player.shuffle),
          },
          {
            color: "ff0000",
            down: player.repeat,
            tooltip: player.repeat ? "Turn off loop" : "Loop",
            onClick: () => player.setRepeat(!player.repeat),
          },
        ]}
      />
      <ButtonGroup
        x={235}
        y={231}
        z={45}
        {...button("cont2")}
        map={M["cont2map.gif"]}
        visible={s.cont2}
        elements={[
          { color: "ff0000", tooltip: "Equalizer", onClick: () => act(showeq) },
          { color: "0000ff", tooltip: "Open", onClick: openFile },
          { color: "00ff00", tooltip: "Playlist", onClick: () => act(playlist) },
        ]}
      />

      {/* E-monee coin flip over the LCD until sudda2() at 9 s (wms:193-205). */}
      <Layer x={157} y={154} z={50} img={I["displaybg2.gif"]} visible={s.eanim}>
        <Layer x={26} y={34} img={img("e-anim.gif")} />
      </Layer>

      {/* The LCD (display, z19) */}
      <Layer x={157} y={154} z={19} img={I["displaybg.gif"]}>
        <Layer x={28} y={48} img={img("ready.gif")} />
        <Layer x={28} y={48} z={3} img={I["stopped.gif"]} visible={avail.play} />
        <ImageButton
          x={24}
          y={68}
          z={9}
          img={I["e-monee.gif"]}
          hover={I["e-moneeho.gif"]}
          enabled={lcd}
          tooltip="Visit Homepage"
          onClick={() => launch("http://www.e-monee.com")}
        />
        <SkinText
          x={35}
          y={24}
          z={10}
          w={35}
          h={13}
          value={canStop ? formatTime(player.position) : ""}
          font="Verdana"
          sizePt={8}
          bold
          color="#235A72"
          align="center"
          passThrough
        />
        <Layer x={4} y={47} z={4} w={97} h={11} visible={canStop} style={{ background: "#A1CBFF" }}>
          <SkinText
            w={97}
            h={11}
            value={player.current?.song.title ?? ""}
            sizePt={7}
            bold
            color="#235A72"
            align="center"
            scrolling
            scrollDelay={85}
            scrollAmount={2}
            tooltip={album ? "Hide Album Info" : "Show Album Info"}
            onClick={onToggleAlbum}
          />
        </Layer>
        <CustomSlider
          x={8}
          y={89}
          z={20}
          img={I["bar.gif"] as StaticImage}
          hoverImg={I["barhover.gif"] as StaticImage}
          pos={P["barpos.gif"]}
          max={player.duration}
          value={player.position}
          enabled={lcd && player.duration > 0}
          tooltip="Seek"
          onCommit={(v) => player.seek(v)}
        />
        <CustomSlider
          x={8}
          y={11}
          z={55}
          img={I["bar.gif"] as StaticImage}
          hoverImg={I["barhover.gif"] as StaticImage}
          pos={P["barpos.gif"]}
          max={100}
          value={player.volume}
          enabled={lcd}
          tooltip="Volume"
          onChange={(v) => player.setVolume(v)}
        />
      </Layer>

      {/* Playlist panel (wms:323-344) */}
      <Layer x={157} y={154} z={20} img={I["playlistbg.gif"]} visible={s.playlistsub}>
        <div style={{ position: "absolute", left: 4, top: 12, display: s.PlaylistFrame ? undefined : "none" }}>
          {/* The 97x90 PlaylistFrame: album drop-down (playing colour, no years, "Playlist"
              until an album is cued) and Name / Time rows with no fixed height; double-click
              (or a tap) plays, rows aren't selectable. */}
          <MiniPlaylist
            w={97}
            h={90}
            duration="always"
            years={false}
            placeholder="Playlist"
            selectable={false}
            look={{ background: "#A1CBFF", color: "#789BAB", playingColor: PL_PLAYING, playingBackground: "#95B9E5", font: "Tahoma", sizePt: 7 }}
            selectStyle={{
              margin: 0,
              width: 97,
              height: Math.round(PL_FS * 1.6),
              minHeight: undefined,
              minWidth: undefined,
              color: PL_PLAYING,
              padding: 0,
              colorScheme: undefined,
            }}
            rowStyle={() => ({
              gap: 3,
              padding: "0 2px",
              height: undefined,
              minHeight: undefined,
              alignItems: undefined,
              lineHeight: `${Math.round(PL_FS * 1.35)}px`,
              whiteSpace: "nowrap",
            })}
          />
        </div>
      </Layer>

      {/* EQ panel (wms:348-405) */}
      <Layer x={157} y={154} z={20} img={I["eqbg.gif"]} visible={s.eqsub}>
        {eq.gains.map((g, i) => (
          // nvidia-reactor's ThumbSlider preset: unrounded positions centred by the knob shown, no
          // built-in arrow keys, presses swallowed even when disabled, the knob never takes the mouse.
          <WmpSlider
            key={i}
            snap="none"
            keys="none"
            disabledPointer="block"
            thumbTakesMouse={false}
            x={3 + 10 * i}
            y={12}
            w={9}
            h={67}
            direction="vertical"
            borderSize={4}
            thumb={I["eqknob.gif"] as StaticImage}
            thumbDown={I["eqknobdn.gif"] as StaticImage}
            min={-14}
            max={14}
            value={i === 9 ? deadBand : g}
            onChange={(v) => (i === 9 ? setDeadBand(v) : eq.setGain(i, v))}
            tooltip="Equaliser Adjustment"
          />
        ))}
        {/* onMouseDown: the preset arrows act on press, not on click. */}
        <div style={{ pointerEvents: "none" }} onPointerDownCapture={() => eq.previousPreset()}>
          <ImageButton x={3} y={81} img={I["prevpres.gif"]} hover={img("prevpresho.gif")} down={img("prevpresdn.gif")} tooltip="Previous Preset" />
        </div>
        <SkinText x={23} y={81} w={60} value={eq.presetTitle} sizePt={7} bold color="#4C6F7F" align="center" passThrough />
        <div style={{ pointerEvents: "none" }} onPointerDownCapture={() => eq.nextPreset()}>
          <ImageButton x={82} y={81} img={I["nextpres.gif"]} hover={img("nextpresho.gif")} down={img("nextpresdn.gif")} tooltip="Next Preset" />
        </div>
        <ImageButton
          x={46}
          y={95}
          z={1}
          img={I["reset.gif"]}
          hover={img("resetho.gif")}
          down={img("resetdn.gif")}
          tooltip="Reset graphic equalizer controls"
          onClick={eq.reset}
        />
      </Layer>

      {/* visual (z22): the visualization and the key, both on the centre disc. */}
      <Layer z={22} w={420} h={420} visible={s.visual}>
        <Clipped
          mode="alpha"
          clip={I["vismask.gif"]}
          keepMounted
          visible={s.visEffects}
          w={420}
          h={420}
          z={31}
          style={{ pointerEvents: "auto", cursor: "pointer" }}
        >
          <div title="Click for the next visualization" onClick={() => setVisPreset((p) => (p + 1) % VIS_PRESETS.length)}>
            <Visualizer w={420} h={420} preset={visPreset} playing={playing} />
          </div>
        </Clipped>
        <Layer x={116} y={114} z={32} w={185} h={185} visible={s.keysub}>
          <Clipped mode="alpha" clip={I["keymask.gif"]} keepMounted visible={s.key} w={185} h={185} z={33}>
            <Picture img={img("keyanim.gif")} />
          </Clipped>
          <Clipped mode="alpha" clip={I["keymask.gif"]} keepMounted visible={s.keyfreeze} w={185} h={185} z={34}>
            <Picture img={I["keyanimfreeze.gif"]} />
          </Clipped>
        </Layer>
      </Layer>

      {/* BACK TO MAIN (wms:522-525) */}
      <Layer x={173} y={262} z={35} visible={s.backb}>
        <ImageButton img={I["backtomain.gif"]} tooltip="Back to Main" onClick={() => act(wipem)} />
      </Layer>

      {/* Info disc (wms:529-595) */}
      <Layer x={84} y={81} z={422} img={I["infobg.gif"]} visible={s.info} shaped>
        <ImageButton x={50} y={51} img={I["info-about.gif"]} hover={I["info-aboutho.gif"]} onClick={() => act((d) => showPage(d, "info1"))} />
        <ImageButton x={139} y={51} img={I["info-contact.gif"]} hover={I["info-contactho.gif"]} onClick={() => act((d) => showPage(d, "contact"))} />
        <ImageButton x={102} y={51} img={I["info-links.gif"]} hover={I["info-linksho.gif"]} onClick={() => act((d) => showPage(d, "links"))} />
        <ImageButton x={81} y={204} img={I["infoback.gif"]} hover={I["infobackho.gif"]} onClick={() => act(wipem)} />

        {(["info1", "info2", "info3", "info4"] as const).map((p, n) => (
          <Layer key={p} z={1} w={250} h={250} visible={page[p]}>
            {/* each page repeats its tab as a dead picture over the live one */}
            <Layer x={50} y={51} img={I["info-aboutho.gif"]} />
            {n > 0 && (
              <ImageButton x={188} y={62} img={I["infoup.gif"]} hover={I["infoupho.gif"]} onClick={() => act((d) => showPage(d, PAGES[n - 1]))} />
            )}
            <Layer x={45} y={69} img={I[`${p}.gif` as ImageName]} />
            {n < 3 && (
              <ImageButton x={188} y={183} img={I["infodown.gif"]} hover={I["infodownho.gif"]} onClick={() => act((d) => showPage(d, PAGES[n + 1]))} />
            )}
          </Layer>
        ))}

        <Layer z={1} w={250} h={250} visible={page.links}>
          <Layer x={102} y={51} img={I["info-linksho.gif"]} />
          <ButtonGroup
            x={45}
            y={69}
            img={I["infolinks.gif"]}
            hover={I["infolinksho.gif"]}
            map={M["infolinksmap.gif"]}
            elements={[
              { color: "000000", tooltip: "Visit Homepage", onClick: () => launch("http://www.e-monee.com/") },
              { color: "ffffff", tooltip: "Help and FAQ's", onClick: () => launch("http://www.e-monee.com/pagehelp.htm") },
              { color: "ff0000", tooltip: "New Account", onClick: () => launch("https://secure.e-monee.com/e-monee/forms/signup.htm") },
              { color: "00ff00", tooltip: "Access Account", onClick: () => launch("http://secure2.e-monee.com/e-monee/members.php3") },
              { color: "0000ff", tooltip: "News", onClick: () => launch("http://www.e-monee.com/pagenews.htm") },
              { color: "ffff00", tooltip: "College By College", onClick: () => launch("http://www.collegebycollege.com/indexIE.html") },
            ]}
          />
        </Layer>

        <Layer z={1} w={250} h={250} visible={page.contact}>
          <Layer x={139} y={51} img={I["info-contactho.gif"]} />
          <ButtonGroup
            x={45}
            y={69}
            img={I["infocontact.gif"]}
            hover={I["infocontactho.gif"]}
            map={M["infocontactmap.gif"]}
            elements={[
              { color: "ff00ff" },
              { color: "0000ff", onClick: () => launch("mailto:info@e-monee.net") },
              { color: "ffffff", onClick: () => launch("mailto:support@e-monee.net") },
            ]}
          />
          <ImageButton x={188} y={183} img={I["infodown.gif"]} hover={I["infodownho.gif"]} onClick={() => act((d) => showPage(d, "contact2"))} />
        </Layer>

        <Layer z={1} w={250} h={250} visible={page.contact2}>
          <Layer x={139} y={51} img={I["info-contactho.gif"]} />
          <ImageButton x={188} y={62} img={I["infoup.gif"]} hover={I["infoupho.gif"]} onClick={() => act((d) => showPage(d, "contact"))} />
          <ButtonGroup
            x={45}
            y={69}
            img={I["infocontact2.gif"]}
            hover={I["infocontact2ho.gif"]}
            map={M["infocontact2map.gif"]}
            elements={[{ color: "ff00ff" }, { color: "000000", onClick: () => launch("mailto:customerservice@e-monee.net") }]}
          />
        </Layer>
      </Layer>

      {/* Credits disc (wms:600-606): its logo and e-mail are hidden hover links. */}
      <Layer x={84} y={81} z={422} img={I["creditsbg.gif"]} visible={page.credits} shaped>
        <ImageButton x={49} y={58} w={150} h={16} hover={I["theskinsho.gif"]} onClick={() => launch("http://www.theskinsfactory.com")} />
        <ImageButton x={81} y={204} img={I["infoback.gif"]} hover={I["infobackho.gif"]} onClick={() => act(wipem)} />
        <ImageButton x={58} y={162} w={132} h={13} hover={I["infomailho.gif"]} onClick={() => launch("mailto:info@theskinsfactory.com")} />
      </Layer>

      <ImageButton
        x={176}
        y={363}
        z={450}
        img={I["e-button.gif"]}
        hover={img("e-buttonho.gif")}
        down={I["e-buttondn.gif"]}
        tooltip="E-monee Information"
        onClick={() => act(showinfo)}
      />
    </div>
  )
}
