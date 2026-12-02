"use client"

// The touchscreen's menus (pioneer.wms wms:303-2512): every <subview> keeps its own zIndex in
// the main view's single stacking context, so each component returns its subviews as siblings
// positioned in view coordinates, children in subview coordinates.

import type { ReactNode } from "react"
import type { Player } from "@/contexts/player-context"
import type { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { FadeLayer } from "@/components/wmp/motion"
import { WmpSlider } from "@/components/wmp/sliders"
import { Visualizer } from "@/components/wmp/visualizer"
import { assets, type ImageName } from "./assets.gen"
import { Btn, HoldBtn, Label, SLIDER } from "./extras"
import type { PioneerScript, Ui } from "./script"
import { openExternal } from "@/components/wmp/links"

const I = assets.images

/** The 410×197 screen area every menu subview covers (wms:304 etc.). */
const SX = 62
const SY = 57
const SW = 410
const SH = 197

/** Dead 2006 links, sent to the Internet Archive. */
export const LINKS = {
  pioneer: "https://web.archive.org/web/2006/http://www.pioneerelectronics.com/",
  driveHappier: "https://web.archive.org/web/2006/http://www.drivehappier.com/",
}

export type ScreenProps = {
  ui: Ui
  call: (fn: (s: PioneerScript) => void) => void
  player: Player
  eq: ReturnType<typeof useEqualizer>
  visIndex: number
  visNext: () => void
  visPrevious: () => void
  /** The album window (not in the original): open, and the "Current:" text's toggle. */
  album: { open: boolean; toggle: () => void }
}

const Screen = ({ z, visible, children }: { z: number; visible: boolean; children: ReactNode }) => (
  <Layer x={SX} y={SY} z={z} w={SW} h={SH} visible={visible}>
    {children}
  </Layer>
)

/** The ▶/II ■ ⏮ ⏭ cross shared by the main menu and the playlist (wms:434-464, 737-769). */
function Transport({ call, player, tip }: Pick<ScreenProps, "call" | "player"> & { tip: string }) {
  return (
    <>
      <Btn
        x={308}
        y={82}
        img="control_play_pause.gif"
        down="control_play_pause_down.gif"
        map="control_play_pause_map.gif"
        tip={tip}
        onClick={() => call((s) => s.PlayPause())}
      />
      <Btn
        x={308}
        y={132}
        img="control_stop.gif"
        down="control_stop_down.gif"
        map="control_stop_map.gif"
        tip="Stop"
        onClick={() => call((s) => s.Stop())}
      />
      {/* <prevelement> / <nextelement>: WMP's predefined previous / next */}
      <Btn x={284} y={107} img="control_prev.gif" down="control_prev_down.gif" map="button_p_map.gif" tip="Previous" onClick={player.previous} />
      <Btn x={341} y={107} img="control_next.gif" down="control_next_down.gif" map="button_p_map.gif" tip="Next" onClick={player.next} />
    </>
  )
}

/** repeat / shuffle sticky buttons (wms:527-542, 814-828). */
function Modes({ player, visible }: { player: Player; visible: [boolean, boolean] }) {
  return (
    <>
      <ImageButton
        x={283}
        y={47}
        img={I["repeat.gif"]}
        down={I["repeat_down.gif"]}
        isDown={player.repeat}
        visible={visible[0]}
        tooltip="Turn Repeat On"
        downTooltip="Turn Repeat Off"
        onClick={() => player.setRepeat(!player.repeat)}
      />
      <ImageButton
        x={340}
        y={47}
        img={I["shuffle.gif"]}
        down={I["shuffle_down.gif"]}
        isDown={player.shuffle}
        visible={visible[1]}
        tooltip="Turn Shuffle On"
        downTooltip="Turn Shuffle Off"
        onClick={() => player.setShuffle(!player.shuffle)}
      />
    </>
  )
}

/** Wallpaper and visualization behind the menus (wms:304-324). */
export function Backdrop({ ui, player, visIndex }: ScreenProps) {
  return (
    <>
      <Layer
        x={SX}
        y={SY}
        z={11}
        img={I[`background${ui.bgImage}.png` as ImageName]}
        visible={ui.v.background}
      />
      {ui.v.vis && (
        <div style={{ position: "absolute", left: SX, top: SY, zIndex: 11, width: SW, height: SH, pointerEvents: "auto" }}>
          <Visualizer w={SW} h={SH} preset={visIndex} playing={player.playState === "playing"} />
        </div>
      )}
    </>
  )
}

/** Main menu (currentMenu 1): wms:381-610. */
export function MainMenu({ ui, call, player, album }: ScreenProps) {
  const v = ui.v
  const tile = (x: number, y: number, name: string, tip: string, menu: number, visible: boolean) => (
    <Btn
      x={x}
      y={y}
      img={`${name}.gif` as ImageName}
      down={`${name}_down.gif` as ImageName}
      map="button_g_map.gif"
      tip={tip}
      visible={visible}
      onClick={() => call((s) => s.showMenu(menu))}
    />
  )
  return (
    <>
      <Layer x={342} y={134} z={13} img={I["controls_back.gif"]} visible={v.backControlButtons} />
      <Screen z={14} visible={v.mainMenu}>
        {tile(20, 63, "playlist_button", "Playlist", 3, v.playlist_b)}
        {tile(95, 63, "vis_button", "Visualizations", 4, v.vis_b)}
        {tile(20, 123, "equalizer_button", "Equalizer", 6, v.equalizer_b)}
        {tile(95, 123, "setup_button", "Setup", 5, v.setup_b)}
        <Transport call={call} player={player} tip={ui.tip.play_pause} />
        <Btn
          x={225}
          y={134}
          img="file_info.gif"
          down="file_info_down.gif"
          map="button_p_map.gif"
          tip="Additional Media Info"
          visible={v.MainAddMediaInfo}
          onClick={() => call((s) => s.showMenu(2))}
        />
        <Btn
          x={340}
          y={168}
          img="folder.gif"
          down="folder_down.gif"
          map="button_p_map.gif"
          tip="Open Media File"
          onClick={() => call((s) => s.openFile())}
        />
        <Btn
          x={283}
          y={168}
          img="disp_b.gif"
          down="disp_b_down.gif"
          map="button_p_map.gif"
          tip={ui.tip.hideOptions}
          onClick={() => call((s) => s.optionsHide())}
        />
        <Btn
          x={225}
          y={168}
          img="right_arrow.gif"
          down="right_arrow_down.gif"
          map="button_p_map.gif"
          tip={ui.tip.mainHideAddControls}
          visible={v.hideAddControls_b}
          onClick={() => call((s) => s.hideMainAddControls())}
        />
        <ImageButton
          x={225}
          y={47}
          img={I["mute.gif"]}
          down={I["mute_down.gif"]}
          isDown={player.mute}
          visible={v.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />
        <Modes player={player} visible={[v.repeat, v.shuffle]} />
      </Screen>
      <StatusBar ui={ui} call={call} player={player} album={album} />
    </>
  )
}

/** MainMenuBar (wms:546-610): file type, seek bar, min/sec, "Current:" metadata. */
function StatusBar({ ui, call, player, album }: Pick<ScreenProps, "ui" | "call" | "player" | "album">) {
  return (
    <Layer x={77} y={62} z={15} img={I["main_menu_bar.png"]} visible={ui.v.MainMenuBar}>
      <Label x={32} y={14} w={30} value={ui.text.mediaType} />
      <WmpSlider
        {...SLIDER}
        x={136}
        y={6}
        w={126}
        h={8}
        borderSize={3}
        min={0}
        max={player.duration}
        value={ui.progress}
        foreground={I["seek_back.gif"]}
        slide={false}
        thumb={I["seek_thumb.gif"]}
        enabled={player.duration > 0}
        visible={ui.v.progressMain}
        tooltip={ui.tip.progressMain || undefined}
        onChange={(v) =>
          call((s) => {
            s.u.progress = v
          })
        }
        // onmouseup="player.controls.currentPosition = progressMain.value"
        onCommit={(v) => player.seek(v)}
      />
      <Label x={262} y={3} w={24} value={ui.text.min} align="right" />
      <Label x={308} y={3} w={24} value={ui.text.sec} align="right" />
      <Label
        x={136}
        y={20}
        w={216}
        value={ui.text.metadata}
        tooltip={album.open ? "Hide Album Info" : "Show Album Info"}
        onClick={album.toggle}
      />
    </Layer>
  )
}

/** Additional Media Info (currentMenu 2): wms:615-728. */
export function MediaInfo({ ui, call }: ScreenProps) {
  const t = ui.text
  const rows: [number, string][] = [
    [7, t.infotitle],
    [30, t.tracktitle],
    [56, t.foldertitle],
    [81, t.filename],
    [105, t.artistname],
    [130, t.genre],
    [153, t.year],
  ]
  return (
    <>
      <Layer x={107} y={74} z={20} img={I["media_info_back.png"]} visible={ui.v.InfoBackground} />
      <Layer x={112} y={80} z={21} img={I["media_info_labels.gif"]} visible={ui.v.InfoLabels} />
      <Layer x={107} y={74} z={20} w={271} h={171} visible={ui.v.MediaInfo}>
        {rows.map(([y, value]) => (
          <Label key={y} x={83} y={y} w={186} value={value} tooltip={value} />
        ))}
      </Layer>
      <Layer x={402} y={225} z={20} w={54} h={22} visible={ui.v.MediaInfoButtons}>
        <Btn
          img="back.gif"
          down="back_down.gif"
          map="button_p_map.gif"
          tip="Back to Previous Menu"
          onClick={() => call((s) => s.mediaInfoBack())}
        />
      </Layer>
    </>
  )
}

/** Visualization screen buttons (currentMenu 4, wms:326-376), faded by hideVisButtons(). */
export function VisButtons({ ui, call, visNext, visPrevious }: ScreenProps) {
  return (
    <FadeLayer fade={ui.fades.visButtons} x={326} y={225} z={21} w={130} h={22} visible={ui.v.vis_buttons}>
      <Btn
        x={76}
        img="esc.gif"
        down="esc_down.gif"
        map="button_p_map.gif"
        tip="Back to Main Menu"
        onClick={() => call((s) => s.showMenu(1))}
      />
      {/* id "visprev", but it says and does "Next" */}
      <Btn x={38} img="right.gif" down="right_down.gif" map="button_pp_map.gif" tip="Next Visualization" onClick={visNext} />
      <Btn x={0} img="left.gif" down="left_down.gif" map="button_pp_map.gif" tip="Previous Visualization" onClick={visPrevious} />
    </FadeLayer>
  )
}

/** Playlist (currentMenu 3): wms:732-1025, the skin's own six-row browser. */
export function PlaylistMenu({ ui, call, player }: ScreenProps) {
  const v = ui.v
  return (
    <Screen z={30} visible={v.PlaylistMenu}>
      <Transport call={call} player={player} tip={ui.tip.play_pause2} />
      <Btn
        x={340}
        y={168}
        img="esc.gif"
        down="esc_down.gif"
        map="button_p_map.gif"
        tip="Back to Main Menu"
        onClick={() => call((s) => s.showMenu(1))}
      />
      <Btn
        x={283}
        y={168}
        img="disp_b.gif"
        down="disp_b_down.gif"
        map="button_p_map.gif"
        tip={ui.tip.playlistDisp}
        onClick={() => call((s) => s.hidePlaylistSelection())}
      />
      <Btn
        x={225}
        y={168}
        img="right_arrow.gif"
        down="right_arrow_down.gif"
        map="button_p_map.gif"
        tip={ui.tip.playlistHideButtons}
        onClick={() => call((s) => s.hidePlaylistButtons())}
      />
      <Btn
        x={225}
        y={134}
        img="file_info.gif"
        down="file_info_down.gif"
        map="button_p_map.gif"
        tip="Additional Media Info"
        visible={v.playlistFileInfo}
        onClick={() => call((s) => s.showMenu(2))}
      />
      <Modes player={player} visible={[v.repeat2, v.shuffle2]} />
      <Btn
        x={225}
        y={47}
        img={ui.img.upFolder}
        down={ui.img.upFolderDown}
        map="button_p_map.gif"
        tip="Up"
        visible={v.upFolder}
        onClick={() => call((s) => s.upFolder())}
      />

      {ui.rows.map((r, k) => (
        <div key={k}>
          <Btn
            x={45}
            y={43 + 25 * k}
            img={r.img}
            down={r.down}
            map="folder_list_button_map.gif"
            tip={r.tip}
            visible={r.visible}
            onClick={() => call((s) => s.PlaylistButton(k + 1))}
          />
          <Label x={71} y={47 + 25 * k} w={127} value={r.label} visible={r.visible} />
        </div>
      ))}

      <HoldBtn
        x={15}
        y={43}
        img="scroll_up.gif"
        down="scroll_up_down.gif"
        map="scroll_b_map.gif"
        visible={v.scroll_up_b}
        onDown={() => call((s) => s.startScrollUp())}
        onUp={() => call((s) => s.stopScrollUp())}
        onClick={() => call((s) => s.scrollFolderUp())}
      />
      <HoldBtn
        x={15}
        y={152}
        img="scroll_down.gif"
        down="scroll_down_down.gif"
        map="scroll_b_map.gif"
        visible={v.scroll_down_b}
        onDown={() => call((s) => s.startScrollDown())}
        onUp={() => call((s) => s.stopScrollDown())}
        onClick={() => call((s) => s.scrollFolderDown())}
      />
      <WmpSlider
        {...SLIDER}
        x={20}
        y={81}
        w={16}
        h={71}
        direction="vertical"
        background={I["scroll_background.gif"]}
        thumb={I["scroll_thumb.gif"]}
        borderSize={6}
        min={0}
        max={ui.scroll.max}
        value={ui.scroll.value}
        visible={v.scroll_seeker}
        onChange={(value) =>
          call((s) => {
            // The original reads the raw float (item(2.4)); rows step whole items here.
            const next = Math.round(value)
            if (next === s.u.scroll.value) return
            s.u.scroll.value = next
            s.updatePlaylistFolders()
          })
        }
      />
    </Screen>
  )
}

/** Setup (currentMenu 5): wms:1030-1110. */
export function SetupMenu({ ui, call }: ScreenProps) {
  const tile = (x: number, name: string, tip: string, menu: number) => (
    <Btn
      x={x}
      y={45}
      img={`${name}.gif` as ImageName}
      down={`${name}_down.gif` as ImageName}
      map="button_g_map.gif"
      tip={tip}
      onClick={() => call((s) => s.showMenu(menu))}
    />
  )
  return (
    <>
      <Screen z={35} visible={ui.v.setupMenu}>
        {tile(24, "back_vis_button", "", 7)}
        {tile(98, "video_settings_button", "Video Settings", 8)}
        {tile(172, "balance_cross_button", "Balance/Crossfade", 9)}
        {tile(246, "srs_wow_button", "SRS WOW Effects", 10)}
        {tile(320, "pioneer_info", "Pioneer Product Information", 12)}
        <Btn
          x={340}
          y={168}
          img="esc.gif"
          down="esc_down.gif"
          map="button_p_map.gif"
          tip="Back to Main Menu"
          onClick={() => call((s) => s.showMenu(1))}
        />
      </Screen>
      <Layer x={77} y={62} z={36} img={I["setup_menu_bar.png"]} visible={ui.v.setupMenuBar} />
    </>
  )
}

/** The file type in the disc icon of the title bars (wms:1112-1128). */
export function MediaTypeDisp({ ui }: Pick<ScreenProps, "ui">) {
  return (
    <Layer x={109} y={76} z={62} w={31} h={15} visible={ui.v.mediaTypeDisp}>
      <Label x={0} y={0} w={30} value={ui.text.mediaType} />
    </Layer>
  )
}

const ESC = ({ call }: Pick<ScreenProps, "call">) => (
  <Btn
    x={340}
    y={168}
    img="esc.gif"
    down="esc_down.gif"
    map="button_p_map.gif"
    tip="Back to Main Menu"
    onClick={() => call((s) => s.showMenu(1))}
  />
)

const BACK = ({ x = 283, onClick }: { x?: number; onClick: () => void }) => (
  <Btn x={x} y={168} img="back.gif" down="back_down.gif" map="button_p_map.gif" tip="Back to Previous Menu" onClick={onClick} />
)

/** ◀ ▶ step buttons: 35×22 (EQ) or 25×22 (settings rows). */
const Step = ({
  x,
  y,
  left,
  img,
  down,
  enabled = true,
  onClick,
}: {
  x: number
  y: number
  left: boolean
  img?: ImageName
  down?: ImageName
  enabled?: boolean
  onClick: () => void
}) => (
  <Btn
    x={x}
    y={y}
    img={img ?? (left ? "left_p.gif" : "right_p.gif")}
    down={down ?? (left ? "left_p_down.gif" : "right_p_down.gif")}
    map="button_ppp_map.gif"
    enabled={enabled}
    onClick={onClick}
  />
)

/** EQ (currentMenu 6): wms:1133-1470. */
export function EqScreen({ ui, call }: ScreenProps) {
  const v = ui.v
  const arrow = (x: number, y: number, kind: "left" | "right" | "minus" | "plus", fn: (s: PioneerScript) => void) => (
    <Btn
      x={x}
      y={y}
      img={`${kind}.gif` as ImageName}
      down={`${kind}_down.gif` as ImageName}
      map="button_pp_map.gif"
      onClick={() => call(fn)}
    />
  )
  const FREQ_X = [179, 234, 288, 179, 234, 288, 179, 220, 261, 302]
  return (
    <>
      <Layer x={77} y={62} z={40} img={I["eq_menu_bar.png"]} visible={v.EqMenuBar} />
      {[106, 134, 162, 190].map((y) => (
        <Layer key={y} x={77} y={y} z={40} img={I["eq_back_bar.png"]} visible={v.eqBackBars} />
      ))}
      <Layer x={54} y={57} z={41} img={I["eq_labels.gif"]} visible={v.EqLabels} />
      <Screen z={42} visible={v.EqMenu}>
        <ESC call={call} />
        {arrow(127, 51, "left", (s) => s.stepBand(-1))}
        {arrow(359, 51, "right", (s) => s.stepBand(1))}
        {arrow(127, 79, "minus", (s) => s.stepLevel(-1))}
        {arrow(359, 79, "plus", (s) => s.stepLevel(1))}
        {arrow(127, 107, "left", (s) => s.stepFreq(-1))}
        {arrow(359, 107, "right", (s) => s.stepFreq(1))}
        {arrow(127, 135, "left", (s) => s.prevPreset())}
        {arrow(359, 135, "right", (s) => s.proxPreset())}
      </Screen>
      <Layer x={227} y={101} z={42} img={I["bandlow.png"]} visible={v.BandLow} />
      <Layer x={227} y={101} z={42} img={I["bandmid.png"]} visible={v.BandMid} />
      <Layer x={227} y={101} z={42} img={I["bandhigh.png"]} visible={v.BandHigh} />
      <Layer x={239} y={193} z={42} img={I["presets_label_back.gif"]} visible={v.PresetsLabelBack}>
        <Label x={3} y={3} w={162} h={16} value={ui.text.presetLabel} color="#FFFF00" shadow="#083840" align="center" />
      </Layer>
      <Screen z={43} visible={v.EqButtons}>
        {FREQ_X.map((x, i) => (
          <Btn
            key={i}
            x={x}
            y={108}
            img={ui.freqImg[i]}
            down={ui.freqImg[i].replace(/(_down)?\.gif$/, "_down.gif") as ImageName}
            map={i < 6 ? "hz_map.gif" : "khz_map.gif"}
            visible={ui.freqVisible[i]}
            onClick={() => call((s) => s.selectFreq(i + 1))}
          />
        ))}
        <Label
          x={320}
          y={83}
          w={24}
          value={ui.text.levelLabel}
          color="#FFFF00"
          shadow="#083840"
          tooltip={ui.tip.levelLabel}
        />
        <WmpSlider
          {...SLIDER}
          x={179}
          y={81}
          w={132}
          h={17}
          thumb={I["balance_thumb.gif"]}
          borderSize={8}
          min={-20}
          max={20}
          value={ui.levelSlider}
          tooltip={ui.tip.levelSlider || undefined}
          onChange={(value) => call((s) => s.levelDragged(value))}
          onCommit={() => call((s) => s.levelReleased())}
        />
      </Screen>
    </>
  )
}

/** Background menu (currentMenu 7): wms:1474-1524. */
export function BackgroundMenu({ ui, call }: ScreenProps) {
  const row = (y: number, img: ImageName, down: ImageName, tip: string, fn: (s: PioneerScript) => void) => (
    <Btn x={225} y={y} img={img} down={down} map="done_map.gif" tip={tip} onClick={() => call(fn)} />
  )
  return (
    <Screen z={41} visible={ui.v.BackgrounMenu}>
      {row(168, "done.gif", "done_down.gif", "Done", (s) => s.showMenu(5))}
      {row(140, "select_picture.gif", "select_picture_down.gif", "Select another Picture", (s) => s.showMenu(16))}
      {row(112, ui.img.picAsBack, "pic_as_back_down.gif", "Set a Picture as Background", (s) => s.setPicAsBack())}
      {row(84, ui.img.visAsBack, "vis_as_back_down.gif", "Set Visualization as Background", (s) => s.setVisAsBack())}
    </Screen>
  )
}

const PICTURES = ["NONE", "ORIGINAL", "GRID", "HAWK", "ORCA", "STREAM"]

/** Picture selection (currentMenu 16): wms:2352-2512. */
export function PictureSelection({ ui, call }: ScreenProps) {
  return (
    <Screen z={30} visible={ui.v.BgImageSelection}>
      {/* Says "Back to Main Menu"; goes back to the background menu. */}
      <Btn
        x={340}
        y={168}
        img="back.gif"
        down="back_down.gif"
        map="button_p_map.gif"
        tip="Back to Main Menu"
        onClick={() => call((s) => s.showMenu(7))}
      />
      {PICTURES.map((name, i) => (
        <div key={name}>
          <Btn
            x={45}
            y={18 + 25 * i}
            img={ui.pictureImg[i]}
            down="file_list_button_down.gif"
            map="folder_list_button_map.gif"
            onClick={() => call((s) => s.SetBgPicture(i))}
          />
          <Label x={55} y={22 + 25 * i} w={127} value={name} />
        </div>
      ))}
    </Screen>
  )
}

/** Video settings (currentMenu 8): wms:1529-1712. State only: music plays as audio. */
export function VideoSettings({ ui, call }: ScreenProps) {
  const v = ui.v
  const rows = [
    ["brightness", 56],
    ["contrast", 81],
    ["saturation", 106],
    ["hue", 131],
  ] as const
  return (
    <>
      <Layer x={77} y={62} z={40} img={I["video_set_menu_bar.png"]} visible={v.VideoSetMenuBar} />
      <Layer x={SX} y={SY} z={40} img={I["video_set_back.png"]} visible={v.VideoSetBack} />
      <Layer x={SX} y={SY} z={41} img={I["video_set_labels.gif"]} visible={v.VideoSetLabels} />
      <Screen z={41} visible={v.VideoSetMenu}>
        <ESC call={call} />
        <BACK onClick={() => call((s) => s.BackVideoSet())} />
        {rows.map(([k, y]) => (
          <div key={k}>
            <Step x={204} y={y} left onClick={() => call((s) => s.setVidset(k, s.u.vidset[k] - 1))} />
            <Step x={332} y={y} left={false} onClick={() => call((s) => s.setVidset(k, s.u.vidset[k] + 1))} />
            <WmpSlider
              {...SLIDER}
              x={229}
              y={y + 2}
              w={103}
              h={17}
              thumb={I["balance_thumb.gif"]}
              borderSize={8}
              min={-127}
              max={127}
              value={ui.vidset[k]}
              tooltip={ui.tip[k] || undefined}
              onChange={(value) => call((s) => s.setVidset(k, value))}
            />
          </div>
        ))}
        <Btn
          x={225}
          y={168}
          img="reset.gif"
          down="reset_down.gif"
          map="button_p_map.gif"
          tip="Reset Settings"
          onClick={() => call((s) => s.resetVideoSet())}
        />
      </Screen>
    </>
  )
}

/** Balance / crossfade (currentMenu 9): wms:1716-1841. */
export function BalanceMenu({ ui, call, eq }: ScreenProps) {
  const v = ui.v
  return (
    <>
      <Layer x={77} y={62} z={40} img={I["balance_menu_bar.png"]} visible={v.balanceMenuBar} />
      <Layer x={104} y={118} z={40} img={I["balance_back.png"]} visible={v.balanceBack} />
      <Layer x={114} y={131} z={41} img={I["balance_label.gif"]} visible={v.balanceLabel} />
      <Layer x={104} y={167} z={40} img={I["cross_back.png"]} visible={v.crossBack} />
      <Layer x={114} y={180} z={40} img={I["crossfading_label.gif"]} visible={v.crossLabel} />
      <Layer x={SX} y={SY} z={40} img={I["balance_slider_back.gif"]} visible={v.balanceSliderBack} />
      <Screen z={42} visible={v.balanceMenu}>
        <ESC call={call} />
        <BACK onClick={() => call((s) => s.showMenu(5))} />
        <Step x={204} y={68} left onClick={() => call((s) => s.stepBalance(-1))} />
        <Step x={332} y={68} left={false} onClick={() => call((s) => s.stepBalance(1))} />
        <WmpSlider
          {...SLIDER}
          x={229}
          y={70}
          w={103}
          h={17}
          thumb={I["balance_thumb.gif"]}
          borderSize={8}
          min={-100}
          max={100}
          value={eq.balance}
          tooltip={ui.tip.balanceSlider || undefined}
          onChange={(value) =>
            call((s) => {
              eq.setBalance(value)
              s.updateBalToolTip(value)
            })
          }
        />
        {/* Both call turnCrossfade(): either one toggles. */}
        <Btn
          x={283}
          y={117}
          img={ui.img.cross_on}
          down="on_down.gif"
          map="on_map.gif"
          onClick={() => call((s) => s.turnCrossfade())}
        />
        <Btn
          x={204}
          y={117}
          img={ui.img.cross_off}
          down="off_down.gif"
          map="on_map.gif"
          onClick={() => call((s) => s.turnCrossfade())}
        />
      </Screen>
    </>
  )
}

/** SRS WOW (currentMenu 10): wms:1845-2016. */
export function SrsMenu({ ui, call, eq }: ScreenProps) {
  const v = ui.v
  const on = eq.enhancedAudio
  return (
    <>
      <Layer x={77} y={62} z={40} img={I["srs_menu_bar.png"]} visible={v.SRSMenuBar} />
      <Layer x={SX} y={SY} z={40} img={I["video_set_back.png"]} visible={v.SRSBack} />
      <Layer x={SX} y={SY} z={41} img={I["srs_labels.gif"]} visible={v.SRSLabels} />
      <Screen z={42} visible={v.SRSMenu}>
        <ESC call={call} />
        <BACK onClick={() => call((s) => s.showMenu(5))} />
        {/* Both call turnSRSeffects(): either one toggles. */}
        <Btn x={283} y={56} img={ui.img.srs_on} down="on_down.gif" map="on_map.gif" onClick={() => call((s) => s.turnSRSeffects())} />
        <Btn x={204} y={56} img={ui.img.srs_off} down="off_down.gif" map="on_map.gif" onClick={() => call((s) => s.turnSRSeffects())} />

        <Step x={204} y={81} left img={ui.img.speaker_b1} enabled={on} onClick={() => call((s) => s.stepSpeaker(-1))} />
        <Step x={332} y={81} left={false} img={ui.img.speaker_b2} enabled={on} onClick={() => call((s) => s.stepSpeaker(1))} />
        <Label x={231} y={84} w={100} h={16} value={ui.text.speakerLabel} color={ui.speakerColor} shadow="#083840" align="center" />

        <Step x={204} y={106} left img={ui.img.wow_b1} enabled={on} onClick={() => call((s) => s.stepWow(-2))} />
        <Step x={332} y={106} left={false} img={ui.img.wow_b2} enabled={on} onClick={() => call((s) => s.stepWow(2))} />
        <WmpSlider
          {...SLIDER}
          x={229}
          y={108}
          w={103}
          h={17}
          thumb={I["balance_thumb.gif"]}
          borderSize={8}
          min={0}
          max={100}
          value={eq.wowLevel}
          enabled={on}
          tooltip={ui.tip.wowEffect || String(eq.wowLevel)}
          onChange={(value) => call((s) => s.setWow(value))}
        />

        <Step x={204} y={131} left img={ui.img.tru_b1} enabled={on} onClick={() => call((s) => s.stepTruBass(-2))} />
        <Step x={332} y={131} left={false} img={ui.img.tru_b2} enabled={on} onClick={() => call((s) => s.stepTruBass(2))} />
        <WmpSlider
          {...SLIDER}
          x={229}
          y={133}
          w={103}
          h={17}
          thumb={I["balance_thumb.gif"]}
          borderSize={8}
          min={0}
          max={100}
          value={eq.truBassLevel}
          enabled={on}
          tooltip={ui.tip.truBass || String(eq.truBassLevel)}
          onChange={(value) => call((s) => s.setTruBass(value))}
        />
      </Screen>
    </>
  )
}

/** Product info, its text page, the gallery and Web Destinations (menus 12-15, wms:2132-2348). */
export function ProductScreens({ ui, call }: ScreenProps) {
  const v = ui.v
  const tile = (x: number, name: string, tip: string, menu: number) => (
    <Btn
      x={x}
      y={77}
      img={`${name}.gif` as ImageName}
      down={`${name}_down.gif` as ImageName}
      map="product_gallery_map.gif"
      tip={tip}
      onClick={() => call((s) => s.showMenu(menu))}
    />
  )
  const link = (y: number, name: "pioneer_link" | "avic_link", url: string) => (
    <Btn
      x={93}
      y={y}
      z={1}
      img={`${name}.png`}
      hover={`${name}_hover.png`}
      down={`${name}_hover.png`}
      map="avic_link_map.gif"
      onClick={() => openExternal(url)}
    />
  )
  return (
    <>
      <Layer x={77} y={62} z={40} img={I["product_info_menu_bar.png"]} visible={v.ProductMenuBar} />
      <Screen z={60} visible={v.ProductInfoMainMenu}>
        <ESC call={call} />
        <BACK onClick={() => call((s) => s.showMenu(5))} />
        {/* The 2004 skin was for the AVIC-N1; this tooltip never got updated. */}
        {tile(54, "avic_info", "AVIC-N1 Information", 13)}
        {tile(158, "product_gallery", "Product Gallery", 14)}
        {tile(262, "web_dest", "Web Destinations", 15)}
      </Screen>

      <Layer x={77} y={62} z={40} img={I["product_info_menu_bar2.png"]} visible={v.ProductTextBar} />
      <Screen z={60} visible={v.ProductInfoTextMenu}>
        <BACK x={340} onClick={() => call((s) => s.showMenu(12))} />
        <Layer x={16} y={46} img={I["product_info_text_back.png"]} visible={v.text_back} />
        {/* InfoLayerText (52,62): text_info1.gif is missing from the archive; nothing to draw. */}
      </Screen>

      <Screen z={60} visible={v.GalleryMenu}>
        <BACK x={320} onClick={() => call((s) => s.showMenu(12))} />
        <Btn x={280} y={168} img="right.gif" down="right_down.gif" map="button_pp_map.gif" onClick={() => call((s) => s.stepGallery(1))} />
        <Btn x={240} y={168} img="left.gif" down="left_down.gif" map="button_pp_map.gif" onClick={() => call((s) => s.stepGallery(-1))} />
        <Layer img={I[ui.img.GalleryImage]} visible={v.GalleryImage} />
        <Layer x={37} y={168} img={I[ui.img.GalleryImageTitle]} visible={v.GalleryImageTitle} />
      </Screen>

      <Layer x={77} y={62} z={40} img={I["product_info_menu_bar3.png"]} visible={v.WebDestBar} />
      <Screen z={60} visible={v.WebDestMenu}>
        <BACK x={340} onClick={() => call((s) => s.showMenu(12))} />
        <Layer x={16} y={46} z={0} img={I["web_dest_back.png"]} visible={v.WebDestBack} />
        {link(50, "pioneer_link", LINKS.pioneer)}
        {link(100, "avic_link", LINKS.driveHappier)}
      </Screen>
    </>
  )
}
