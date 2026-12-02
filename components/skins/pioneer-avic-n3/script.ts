// pioneer.js, ported statement for statement. The skin is one view whose ~70 subviews are
// shown and hidden by a big imperative state machine (showMenu / AnimateScreen), so the port
// keeps that shape: `Ui` holds every runtime-changed attribute (visible, image, toolTip, value),
// `Vars` holds the script's globals, and the functions below mutate them exactly like the
// original. MainView copies `ui` into React state after every call.
//
// Line references are to skins-src/pioneer-avic-n3/source/pioneer.js (js:N) / pioneer.wms (wms:N).

import type { Player } from "@/contexts/player-context"
import { EQ_PRESETS, SPEAKER_NAMES } from "@/components/wmp/equalizer"
import { fadeValue, type Fade as KitFade } from "@/components/wmp/motion"
import type { Album, Artist, Song } from "@/lib/music-library"
import type { ImageName } from "./assets.gen"

export type Track = { artist: Artist; album: Album; song: Song; index: number }

/** A WMP playlist as the browser sees it (currentpl). */
export type Playlist = {
  count: number
  item: (i: number) => Track | undefined
  /** Global album index (for Next/Previous Playlist numbering), when it is one album. */
  albumIndex?: number
  /** The artist whose album list it was opened from (UP returns there). */
  fromArtist?: number
}

/**
 * WMP alphaBlend fade (the kit's Fade: linear from `from` to `to`, 0..255, over `ms` from
 * `start`; read mid-fade with the kit's fadeValue), numbered so every alphaBlendTo is a new one.
 */
export type Fade = KitFade & { seq: number }

/** Elements whose `visible` the script changes, with their wms defaults. */
const VISIBLE = {
  lcd: false,
  open_b: true,
  fold_b: true,
  pgm_b: true,
  disp_b: true,
  SystemButtons2: false,
  Touchscreen: false,
  TouchscreenButtons: false,
  logo: true,
  Touchscreen_back: false,
  animation: false,
  background: false,
  vis: false,
  vis_buttons: false,
  backControlButtons: false,
  mainMenu: false,
  playlist_b: true,
  vis_b: true,
  equalizer_b: true,
  setup_b: true,
  MainAddMediaInfo: true,
  hideAddControls_b: true,
  backtovideo: false,
  mute: true,
  repeat: true,
  shuffle: true,
  MainMenuBar: false,
  progressMain: true,
  Videoprogress: true,
  InfoBackground: false,
  InfoLabels: false,
  MediaInfo: false,
  MediaInfoButtons: false,
  PlaylistMenu: false,
  playlistFileInfo: true,
  repeat2: true,
  shuffle2: true,
  upFolder: true,
  scroll_up_b: true,
  scroll_down_b: true,
  scroll_seeker: false,
  setupMenu: false,
  setupMenuBar: false,
  mediaTypeDisp: false,
  EqMenuBar: false,
  eqBackBars: false,
  EqLabels: false,
  EqMenu: false,
  BandLow: false,
  BandMid: false,
  BandHigh: false,
  PresetsLabelBack: false,
  EqButtons: false,
  BackgrounMenu: false,
  VideoSetMenuBar: false,
  VideoSetBack: false,
  VideoSetLabels: false,
  VideoSetMenu: false,
  balanceMenuBar: false,
  balanceBack: false,
  crossBack: false,
  balanceMenu: false,
  balanceLabel: false,
  crossLabel: false,
  balanceSliderBack: false,
  SRSBack: false,
  SRSLabels: false,
  SRSMenu: false,
  SRSMenuBar: false,
  VideoMenu: false,
  vid: false,
  ProductInfoMainMenu: false,
  ProductMenuBar: false,
  ProductInfoTextMenu: false,
  text_back: false,
  InfoLayerText: false,
  ProductTextBar: false,
  GalleryMenu: false,
  GalleryImage: false,
  GalleryImageTitle: false,
  WebDestBar: false,
  WebDestMenu: false,
  WebDestBack: false,
  BgImageSelection: false,
  SystemButtons: false,
  TopButtons: false,
}
export type VisibleKey = keyof typeof VISIBLE

/** One of the six playlist rows: playlistFolderN_b, FolderLabelN(_dark), playlistFolderN. */
export type Row = { visible: boolean; label: string; tip: string; img: ImageName; down: ImageName }

const FREQ_IMAGES = [
  "31hz",
  "62hz",
  "125hz",
  "250hz",
  "500hz",
  "1khz",
  "2khz",
  "4khz",
  "8khz",
  "16khz",
] as const
const freqImg = (i: number, down: boolean) => `${FREQ_IMAGES[i - 1]}${down ? "_down" : ""}.gif` as ImageName

const ROW_FOLDER = { img: "folder_list_button.gif", down: "folder_list_button_down.gif" } as const
const ROW_FILE = { img: "file_list_button.gif", down: "file_list_button_down.gif" } as const

export function initialUi() {
  return {
    v: { ...VISIBLE } as Record<VisibleKey, boolean>,
    /** animation.backgroundImage */
    animation: "open2.png" as ImageName,
    /** background.backgroundImage = "background" + bgImage + ".png" */
    bgImage: "1",
    img: {
      picAsBack: "pic_as_back.gif" as ImageName,
      visAsBack: "vis_as_back.gif" as ImageName,
      cross_on: "on.gif" as ImageName,
      cross_off: "off.gif" as ImageName,
      srs_on: "on.gif" as ImageName,
      srs_off: "off.gif" as ImageName,
      speaker_b1: "left_p.gif" as ImageName,
      speaker_b2: "right_p.gif" as ImageName,
      wow_b1: "left_p.gif" as ImageName,
      wow_b2: "right_p.gif" as ImageName,
      tru_b1: "left_p.gif" as ImageName,
      tru_b2: "right_p.gif" as ImageName,
      upFolder: "up_disable.png" as ImageName,
      upFolderDown: null as ImageName | null,
      GalleryImage: "gallery1.jpg" as ImageName,
      GalleryImageTitle: "gallery1_title.png" as ImageName,
    },
    upFolderHand: false,
    rows: Array.from({ length: 6 }, (): Row => ({ visible: false, label: "", tip: "", ...ROW_FOLDER })),
    pictureImg: Array.from({ length: 6 }, (): ImageName => "file_list_button.gif"),
    freqVisible: Array.from({ length: 10 }, () => false),
    freqImg: Array.from({ length: 10 }, (_, i) => freqImg(i + 1, false)),
    tip: {
      play_pause: "Play",
      play_pause2: "Play",
      mainHideAddControls: "Hide Additional Controls",
      hideOptions: "Hide Menu",
      playlistHideButtons: "Hide Additional Controls",
      playlistDisp: "Hide Playlist",
      disp: "",
      levelSlider: "Balance",
      levelLabel: "",
      balanceSlider: "Balance",
      volume: "",
      progressMain: "",
      brightness: "0",
      contrast: "0",
      saturation: "0",
      hue: "0",
      wowEffect: "",
      truBass: "",
    },
    text: {
      disp: "",
      metadata: "",
      mediaType: "",
      min: "",
      sec: "",
      presetLabel: "",
      levelLabel: "",
      speakerLabel: "",
      infotitle: "",
      tracktitle: "",
      foldertitle: "",
      filename: "",
      artistname: "",
      genre: "",
      year: "",
    },
    speakerColor: "#FFFF00",
    levelSlider: 0,
    scroll: { value: 1, max: 1 },
    progress: 0,
    vidset: { brightness: 0, contrast: 0, saturation: 0, hue: 0 },
    fades: {
      visButtons: { from: 255, to: 255, ms: 0, start: 0, seq: 0 } as Fade,
      sys2: { from: 255, to: 255, ms: 0, start: 0, seq: 0 } as Fade,
    },
  }
}
export type Ui = ReturnType<typeof initialUi>

/** What the script reaches outside itself: WMP's player, eq, mediacenter, theme. */
export type Env = {
  player: Player
  eq: {
    gains: number[]
    setGain: (band: number, value: number) => void
    presetTitle: string
    nextPreset: () => void
    previousPreset: () => void
    balance: number
    setBalance: (v: number) => void
    crossFade: boolean
    setCrossFade: (on: boolean) => void
    enhancedAudio: boolean
    setEnhancedAudio: (on: boolean) => void
    speakerSize: number
    nextSpeaker: () => void
    truBassLevel: number
    setTruBassLevel: (v: number) => void
    wowLevel: number
    setWowLevel: (v: number) => void
  }
  visNext: () => void
  visPrevious: () => void
  playSound: (name: "open.wav" | "close.wav") => void
  loadPref: (key: string) => string
  savePref: (key: string, value: string) => void
  launchURL: (url: string) => void
  allMedia: () => Track[]
  allAlbums: () => { artist: Artist; album: Album }[]
}

/** The current media's attributes (player.currentMedia.getItemInfo). */
function itemInfo(player: Player, attr: string): string {
  const t = player.current
  if (!t) return ""
  switch (attr) {
    case "FileType":
      // A stream has no file type; MP3 is what the skin's art ("MPG" in the preview) expects.
      return "mp3"
    case "author":
    case "Artist":
      return t.artist.name
    case "Name":
      return t.song.title
    case "Album":
      return t.album.name
    case "SourceURL":
      return t.song.deezerId ? `https://www.deezer.com/track/${t.song.deezerId}` : ""
    case "WM/Year":
      return t.album.year ?? ""
    default:
      return ""
  }
}

const albumPlaylist = (artist: Artist, album: Album, albumIndex?: number, fromArtist?: number): Playlist => ({
  count: album.songs.length,
  item: (i) => {
    const song = album.songs[Math.round(i)]
    return song ? { artist, album, song, index: Math.round(i) } : undefined
  },
  albumIndex,
  fromArtist,
})

export class PioneerScript {
  u: Ui = initialUi()

  // js:17-84 globals
  playing = false
  currentMenu = 1
  currentDispMode = 1
  band = 1
  freq = 1
  currentpl: Playlist | null = null
  currentpl_n = -1
  displayFolder = true
  seekdown = false
  seekup = false
  playlistOn = false
  vidMenuOn = false
  vidIsRunning = false
  isPicAsBack = "true"
  isScreenOpen = "false"
  counter = 0
  imageGallery = 1
  bgImage = "1"
  frame = 2
  opened = false
  change = false
  scrollOn = false
  /** view.timerInterval (wms:35). */
  timerInterval = 2000

  /** Port addition: the playlist browser's extra artist level (see browseArtist). */
  artistLevel: number | null = null
  /** Port addition: "open file" while the screen is folded lands on the playlist screen. */
  libraryPending = false

  /** The EQ as this script last wrote it (the kit's hook state only catches up on the next render). */
  eqLocal: { gains: number[]; title: string; speaker: number; wow: number; truBass: number; crossFade: boolean; srs: boolean } | null = null

  constructor(public env: () => Env) {}

  private get player() {
    return this.env().player
  }

  private info(attr: string) {
    return itemInfo(this.player, attr)
  }

  private eq() {
    const e = this.env().eq
    if (!this.eqLocal)
      this.eqLocal = {
        gains: [...e.gains],
        title: e.presetTitle,
        speaker: e.speakerSize,
        wow: e.wowLevel,
        truBass: e.truBassLevel,
        crossFade: e.crossFade,
        srs: e.enhancedAudio,
      }
    return this.eqLocal
  }

  /** eq.gainLevels(i), bands 1..10. */
  private gainLevels(i: number) {
    return this.eq().gains[i - 1] ?? 0
  }

  private setGainLevel(i: number, v: number) {
    if (i < 1 || i > 10) return
    this.eq().gains[i - 1] = v
    this.eq().title = "Custom"
    this.env().eq.setGain(i - 1, v)
  }

  /** eq.nextPreset() / previousPreset(), mirroring components/wmp/equalizer.ts. */
  private stepPreset(dir: 1 | -1) {
    const local = this.eq()
    const idx = EQ_PRESETS.findIndex((p) => p.name === local.title)
    const target = dir === 1 ? idx + 1 : idx < 0 ? 0 : idx - 1
    const p = EQ_PRESETS[(target + EQ_PRESETS.length) % EQ_PRESETS.length]
    local.title = p.name
    local.gains = [...p.gains]
    if (dir === 1) this.env().eq.nextPreset()
    else this.env().eq.previousPreset()
  }

  // ---------------------------------------------------------------------------------------------
  // Load / close

  /** OnLoad() (js:97-160). */
  OnLoad() {
    const u = this.u
    this.vidIsRunning = false // player.currentMedia.ImageSourceWidth > 0: audio only

    if (this.player.playState === "playing") {
      this.playing = true
      u.tip.play_pause = "Pause"
    } else {
      this.playing = false
      u.tip.play_pause = "Play"
    }

    this.updateMetadata()

    if ("false" === this.env().loadPref("PictureAsBackground")) this.isPicAsBack = "false"

    if ("true" === this.env().loadPref("isScreenOpen")) {
      u.v.Touchscreen = true
      u.v.TouchscreenButtons = true
      u.v.logo = true
      u.v.Touchscreen_back = true
      u.v.open_b = false
      u.v.fold_b = false
      u.v.pgm_b = false
      u.v.disp_b = false
      u.v.animation = false
      u.v.TopButtons = true
      u.v.SystemButtons = true
      this.change = false
      this.opened = true
      this.isScreenOpen = "true"
      this.showBackground()
      if (this.vidIsRunning) this.StartVideo()
      else if (this.currentMenu === 11) this.showMenu(1)
      else this.showMenu(this.currentMenu)
      u.v.lcd = false
      this.frame = 13
    } else {
      this.isScreenOpen = "false"
      this.opened = false
      this.change = true
      this.AnimateScreen()
    }

    const temp = this.env().loadPref("bgImage")
    if (temp !== "0" && temp !== "1" && temp !== "2" && temp !== "3" && temp !== "4" && temp !== "5") this.bgImage = "1"
    else this.bgImage = temp
    u.bgImage = this.bgImage
  }

  /** OnClose() (js:164-172). */
  OnClose() {
    this.env().savePref("PictureAsBackground", this.isPicAsBack)
    this.env().savePref("isScreenOpen", this.isScreenOpen)
    this.env().savePref("bgImage", this.bgImage)
  }

  // ---------------------------------------------------------------------------------------------
  // Player events

  /** updateMetadata() (js:174-254), on currentPlaylist / status change. */
  updateMetadata() {
    const u = this.u
    u.text.metadata = ""
    // getItemInfo on a null currentMedia throws: the rest of the handler never runs.
    if (!this.player.current) return
    let type = this.info("FileType").toUpperCase()

    let authorppl = this.info("author")
    if (authorppl !== "") authorppl += " - "

    u.text.metadata += authorppl
    u.text.metadata += this.info("Name")
    if (type === "AUDIO") type = "CD"
    u.text.mediaType = type

    this.getMediaInfo()
    this.updateDisp()
    this.vidIsRunning = false
    if (this.currentMenu === 11 && !this.vidIsRunning && this.opened) this.showMenu(1)

    if (this.currentMenu === 3) {
      if (this.displayFolder === false && this.currentpl_n === 0 && u.rows[0].visible === true) {
        this.currentpl = this.currentPlaylist()
        let n = this.currentpl.count
        let pos = 0
        if (n <= 6) {
          u.v.scroll_seeker = false
          u.v.scroll_up_b = false
          u.v.scroll_down_b = false
        }
        if (n > 6) {
          n = n - 6
          pos = n - u.scroll.value
        }
        // esconde os botões
        this.hideRows()
        let i = 0
        while (i <= 6 && n + 6 > i + pos) {
          const f = this.currentpl.item(i + pos)
          if (!f) break // item() out of range throws
          this.setFolderLabel(i, Math.round(i + pos + 1) + ": " + f.song.title)
          i++
        }
      }
    }
  }

  /** player.currentPlaylist, as a browser playlist. */
  private currentPlaylist(): Playlist {
    const pl = this.player.playlist
    if (!pl) return { count: 0, item: () => undefined }
    return albumPlaylist(pl.artist, pl.album)
  }

  /** updateTime() (js:290-324), with updateSliders() and updateSeekToolTip(): currentPosition_onchange. */
  positionChanged() {
    const u = this.u
    const p = this.player
    // updateSliders() (js:1866-1872)
    if (this.currentMenu !== 4) u.progress = p.position
    // updateTime()
    if (!p.mediaOpen) {
      u.text.min = ""
      u.text.sec = ""
    } else {
      const pos = p.position
      const seekHours = Math.floor(pos / 3600)
      let seekMinutes: number | string = Math.floor((pos - seekHours * 3600) / 60)
      if (seekMinutes < 10) seekMinutes = "0" + seekMinutes
      let seekSeconds: number | string = Math.floor(pos - Number(seekMinutes) * 60 - seekHours * 3600)
      if (seekSeconds < 10) seekSeconds = "0" + seekSeconds
      if (seekHours > 0) seekMinutes = Number(seekMinutes) * 1 + 60 * seekHours
      u.text.min = "" + seekMinutes
      u.text.sec = "" + seekSeconds

      this.counter++
      if (this.counter === 3) {
        this.counter = 0
        this.updateDisp()
      }
    }
    // updateSeekToolTip() (js:1055-1062)
    u.tip.progressMain = "Seek - [" + positionString(p) + "]"
  }

  // ---------------------------------------------------------------------------------------------
  // Transport

  /** PlayPause() (js:256-272): the skin's own idea of the play state. */
  PlayPause() {
    const u = this.u
    if (this.playing) {
      this.playing = false
      u.tip.play_pause = "Play"
      u.tip.play_pause2 = "Play"
      this.player.pause()
      u.text.disp = "PAUSE"
    } else {
      this.playing = true
      u.tip.play_pause = "Pause"
      u.tip.play_pause2 = "Pause"
      this.player.play()
      this.updateDisp()
      if (this.vidIsRunning) this.StartVideo()
    }
  }

  /** Stop() (js:282-288). */
  Stop() {
    const u = this.u
    this.playing = false
    u.tip.play_pause = "Play"
    u.tip.play_pause2 = "Play"
    this.player.stop()
    this.updateDisp()
  }

  // ---------------------------------------------------------------------------------------------
  // The motorised screen

  /** AnimateScreen() (js:327-443), the view's onTimer. */
  AnimateScreen() {
    const u = this.u
    if (this.change) {
      // If closed
      if (!this.opened) {
        if (this.frame < 7) {
          if (this.frame === 2) {
            this.env().playSound("open.wav")
            u.v.SystemButtons2 = false
          }
          u.animation = `open${this.frame}.png` as ImageName
          this.timerInterval = 150
          u.v.animation = true
          this.frame++
        } else if (this.frame < 12) {
          u.animation = `open${this.frame}.png` as ImageName
          this.timerInterval = 90
          u.v.animation = true
          this.frame++
        } else if (this.frame === 12) {
          this.timerInterval = 1000
          u.v.Touchscreen = true
          u.v.TouchscreenButtons = true
          u.v.logo = true
          u.v.Touchscreen_back = true
          u.v.open_b = false
          u.v.fold_b = false
          u.v.pgm_b = false
          u.v.disp_b = false
          u.v.animation = false
          u.v.TopButtons = true
          u.v.SystemButtons = true
          this.frame++
        } else {
          this.timerInterval = 1000
          this.change = false
          this.opened = true
          this.showBackground()
          if (this.vidIsRunning) this.StartVideo()
          else if (this.libraryPending) {
            // Port addition: openFile() while folded.
            this.libraryPending = false
            this.showMenu(3)
          } else if (this.currentMenu === 11) this.showMenu(1)
          else this.showMenu(this.currentMenu)
          u.v.lcd = false
          this.isScreenOpen = "true"
          this.env().savePref("isScreenOpen", this.isScreenOpen)
        }
      }
      // If opened
      else {
        if (this.frame === 13) {
          this.hideBackground()
          this.hideMenu()
          u.v.vid = false
          this.timerInterval = 700
          this.frame = 11
        } else if (this.frame > 6) {
          if (this.frame === 11) this.env().playSound("close.wav")
          u.animation = `open${this.frame}.png` as ImageName
          this.timerInterval = 110
          u.v.animation = true
          u.v.open_b = true
          u.v.fold_b = true
          u.v.pgm_b = true
          u.v.disp_b = true
          u.v.Touchscreen = false
          u.v.TouchscreenButtons = false
          u.v.logo = false
          u.v.Touchscreen_back = false
          u.v.TopButtons = false
          u.v.SystemButtons = false
          this.frame--
        } else if (this.frame > 1) {
          u.v.lcd = true
          u.animation = `open${this.frame}.png` as ImageName
          this.timerInterval = 150
          u.v.animation = true
          u.v.open_b = true
          u.v.fold_b = true
          u.v.pgm_b = true
          u.v.disp_b = true
          u.v.Touchscreen = false
          u.v.TouchscreenButtons = false
          u.v.logo = false
          u.v.Touchscreen_back = false
          // SystemButtons2.alphablend = 0; visible = true; alphablendto(255, 1500)
          u.fades.sys2 = fade(u.fades.sys2, 0, 0)
          u.v.SystemButtons2 = true
          u.fades.sys2 = fade(u.fades.sys2, 255, 1500)
          this.frame--
        } else if (this.frame === 1) {
          u.v.animation = false
          this.timerInterval = 700
          this.frame--
        } else {
          this.timerInterval = 1500
          this.change = false
          this.opened = false
          this.frame = 2
          this.isScreenOpen = "false"
          this.env().savePref("isScreenOpen", this.isScreenOpen)
        }
      }
    }

    if (this.seekdown) this.scrollFolderDown()
    if (this.seekup) this.scrollFolderUp()
  }

  /** Close() (js:979-982): the "Close Screen" strip. */
  Close() {
    this.timerInterval = 150
    this.change = true
  }

  /** Open() (js:985-988): the faceplate's OPEN/CLOSE key. */
  Open() {
    this.timerInterval = 150
    this.change = true
  }

  /** StartVideo() (js:990-998). Never reached here: music plays as audio. */
  StartVideo() {
    if (this.opened) {
      this.showMenu(11)
      this.hideBackground()
    }
    this.vidMenuOn = true
  }

  /**
   * openFile() (js:1006-1014) showed WMP's file-open dialog. Here the playlist screen is the
   * music library: show it, unfolding the screen first if needed.
   */
  openFile() {
    if (this.opened && !this.change) {
      this.showMenu(3)
      return
    }
    this.libraryPending = true
    if (!this.opened && !this.change) this.Open()
  }

  // ---------------------------------------------------------------------------------------------
  // Menus

  /** showMenu(menu) (js:446-519). */
  showMenu(menu: number) {
    const u = this.u
    this.displayFolder = true
    this.hideMenu()
    u.v.vid = false
    this.showBackground()

    switch (menu) {
      case 1:
        this.showMainMenu()
        if (this.vidIsRunning) {
          u.v.backtovideo = true
          u.v.hideAddControls_b = false
        } else {
          u.v.backtovideo = false
          u.v.hideAddControls_b = true
        }
        break
      case 2:
        this.ShowMediaInfoMenu()
        break
      case 3:
        this.showPlaylistMenu()
        break
      case 4:
        this.showVisMenu()
        break
      case 5:
        this.showSetupMenu()
        u.v.mediaTypeDisp = true
        break
      case 6:
        this.showEqMenu()
        u.v.mediaTypeDisp = true
        break
      case 7:
        this.showBackgroundMenu()
        break
      case 8:
        this.ShowVideoSetMenu()
        u.v.mediaTypeDisp = true
        break
      case 9:
        this.showBalanceMenu()
        u.v.mediaTypeDisp = true
        break
      case 10:
        this.showSRSMenu()
        u.v.mediaTypeDisp = true
        break
      case 11:
        this.showVideoMenu()
        break
      case 12:
        this.showProductInfoMainMenu()
        u.v.mediaTypeDisp = true
        break
      case 13:
        this.showProductInfoText()
        u.v.mediaTypeDisp = true
        break
      case 14:
        this.showGalleryMenu()
        break
      case 15:
        this.showWebDest()
        u.v.mediaTypeDisp = true
        break
      case 16:
        this.showBgImageSelection()
        break
      default:
        this.showMainMenu()
    }
  }

  /** hideMenu() (js:521-582): hides the *current* menu only. */
  hideMenu() {
    this.u.v.mediaTypeDisp = false
    switch (this.currentMenu) {
      case 1:
        this.hideMainMenu()
        break
      case 2:
        this.hideMediaInfoMenu()
        break
      case 3:
        this.hidePlaylistMenu()
        break
      case 4:
        this.hideVisMenu()
        break
      case 5:
        this.hideSetupMenu()
        break
      case 6:
        this.hideEqMenu()
        break
      case 7:
        this.hideBackgroundMenu()
        break
      case 8:
        this.hideVideoSetMenu()
        break
      case 9:
        this.hideBalanceMenu()
        break
      case 10:
        this.hideSRSMenu()
        break
      case 11:
        this.hideVideoMenu()
        break
      case 12:
        this.hideProductInfoMainMenu()
        break
      case 13:
        this.hideProductInfoText()
        break
      case 14:
        this.hideGalleryMenu()
        break
      case 15:
        this.hideWebDest()
        break
      case 16:
        this.hideBgImageSelection()
        break
      default:
        this.hideMainMenu()
        this.hideMediaInfoMenu()
        this.hidePlaylistMenu()
        this.hideVisMenu()
        this.hideSetupMenu()
        this.hideBalanceMenu()
        this.hideEqMenu()
        this.hideVideoMenu()
    }
  }

  showMainMenu() {
    const v = this.u.v
    v.backControlButtons = true
    v.mainMenu = true
    v.MainMenuBar = true
    v.MainAddMediaInfo = true
    v.repeat = true
    v.shuffle = true
    v.mute = true
    this.u.tip.mainHideAddControls = "Hide Additional Controls"
    this.playlistOn = false
    this.vidMenuOn = false
    this.currentMenu = 1
  }

  hideMainMenu() {
    const v = this.u.v
    v.backControlButtons = false
    v.mainMenu = false
    v.MainMenuBar = false
  }

  ShowMediaInfoMenu() {
    this.getMediaInfo()
    const v = this.u.v
    v.InfoBackground = true
    v.InfoLabels = true
    v.MediaInfo = true
    v.MediaInfoButtons = true
    this.currentMenu = 2
  }

  hideMediaInfoMenu() {
    const v = this.u.v
    v.InfoBackground = false
    v.InfoLabels = false
    v.MediaInfo = false
    v.MediaInfoButtons = false
  }

  showPlaylistMenu() {
    const v = this.u.v
    v.backControlButtons = true
    v.MainMenuBar = true
    // show playlist
    v.playlistFileInfo = true
    v.repeat2 = true
    v.shuffle2 = true
    v.upFolder = true
    v.PlaylistMenu = true
    this.playlistOn = true
    this.getPlaylistFolders()
    this.currentMenu = 3
  }

  hidePlaylistMenu() {
    const v = this.u.v
    v.backControlButtons = false
    v.MainMenuBar = false
    // hide playlist
    v.PlaylistMenu = false
    v.playlistFileInfo = false
    v.repeat2 = false
    v.shuffle2 = false
    v.upFolder = false
  }

  showVisMenu() {
    const v = this.u.v
    v.Videoprogress = false
    v.progressMain = false
    v.vis_buttons = true
    v.vis = true
    this.currentMenu = 4
  }

  /** hideVisMenu() (js:672-679) leaves `vis` itself on; showBackground() sorts it out. */
  hideVisMenu() {
    const v = this.u.v
    v.Videoprogress = true
    v.progressMain = true
    v.vis_buttons = false
  }

  showSetupMenu() {
    this.u.v.setupMenu = true
    this.u.v.setupMenuBar = true
    this.currentMenu = 5
  }

  hideSetupMenu() {
    this.u.v.setupMenu = false
    this.u.v.setupMenuBar = false
  }

  showEqMenu() {
    const v = this.u.v
    v.eqBackBars = true
    v.EqLabels = true
    v.EqMenu = true
    v.PresetsLabelBack = true
    v.EqButtons = true
    v.EqMenuBar = true
    this.updateFreq()
    this.currentMenu = 6
  }

  hideEqMenu() {
    const v = this.u.v
    v.eqBackBars = false
    v.EqLabels = false
    v.EqMenu = false
    v.EqButtons = false
    v.PresetsLabelBack = false
    v.EqMenuBar = false
    v.BandLow = false
    v.BandMid = false
    v.BandHigh = false
  }

  showBackgroundMenu() {
    const u = this.u
    u.v.BackgrounMenu = true
    if (this.isPicAsBack === "true") {
      u.img.picAsBack = "pic_as_back_down.gif"
      u.img.visAsBack = "vis_as_back.gif"
    } else {
      u.img.picAsBack = "pic_as_back.gif"
      u.img.visAsBack = "vis_as_back_down.gif"
    }
    this.currentMenu = 7
  }

  hideBackgroundMenu() {
    this.u.v.BackgrounMenu = false
  }

  ShowVideoSetMenu() {
    const v = this.u.v
    v.VideoSetBack = true
    v.VideoSetLabels = true
    v.VideoSetMenu = true
    v.VideoSetMenuBar = true
    this.currentMenu = 8
  }

  hideVideoSetMenu() {
    const v = this.u.v
    v.VideoSetBack = false
    v.VideoSetLabels = false
    v.VideoSetMenu = false
    v.VideoSetMenuBar = false
  }

  showBalanceMenu() {
    const u = this.u
    if (this.eq().crossFade === true) {
      u.img.cross_on = "on_down.gif"
      u.img.cross_off = "off.gif"
    } else {
      u.img.cross_on = "on.gif"
      u.img.cross_off = "off_down.gif"
    }
    u.v.balanceMenuBar = true
    u.v.balanceBack = true
    u.v.crossBack = true
    u.v.balanceMenu = true
    u.v.balanceLabel = true
    u.v.crossLabel = true
    u.v.balanceSliderBack = true
    this.currentMenu = 9
  }

  hideBalanceMenu() {
    const v = this.u.v
    v.balanceMenuBar = false
    v.balanceBack = false
    v.crossBack = false
    v.balanceMenu = false
    v.balanceLabel = false
    v.crossLabel = false
    v.balanceSliderBack = false
  }

  showSRSMenu() {
    this.paintSrs(this.eq().srs)
    const v = this.u.v
    v.SRSBack = true
    v.SRSLabels = true
    v.SRSMenu = true
    v.SRSMenuBar = true
    this.updateSpeaker()
    this.currentMenu = 10
  }

  hideSRSMenu() {
    const v = this.u.v
    v.SRSBack = false
    v.SRSLabels = false
    v.SRSMenu = false
    v.SRSMenuBar = false
  }

  /** The image swaps shared by showSRSMenu (js:796-817) and turnSRSeffects (js:1909-1935). */
  private paintSrs(on: boolean) {
    const u = this.u
    u.img.srs_on = on ? "on_down.gif" : "on.gif"
    u.img.srs_off = on ? "off.gif" : "off_down.gif"
    const l = on ? "left_p.gif" : "left_p_disabled.gif"
    const r = on ? "right_p.gif" : "right_p_disabled.gif"
    u.img.speaker_b1 = l
    u.img.speaker_b2 = r
    u.speakerColor = on ? "#FFFF00" : "#FFFFFF"
    u.img.wow_b1 = l
    u.img.wow_b2 = r
    u.img.tru_b1 = l
    u.img.tru_b2 = r
  }

  showVideoMenu() {
    const v = this.u.v
    v.vid = true
    v.VideoMenu = true
    this.currentMenu = 11
  }

  hideVideoMenu() {
    this.u.v.VideoMenu = false
    this.u.v.vid = false
  }

  showProductInfoMainMenu() {
    this.u.v.ProductInfoMainMenu = true
    this.u.v.ProductMenuBar = true
    this.currentMenu = 12
  }

  hideProductInfoMainMenu() {
    this.u.v.ProductInfoMainMenu = false
    this.u.v.ProductMenuBar = false
  }

  showProductInfoText() {
    const v = this.u.v
    v.ProductInfoTextMenu = true
    v.text_back = true
    v.InfoLayerText = true
    v.ProductTextBar = true
    this.currentMenu = 13
  }

  hideProductInfoText() {
    const v = this.u.v
    v.ProductInfoTextMenu = false
    v.text_back = false
    v.InfoLayerText = false
    v.ProductTextBar = false
  }

  showGalleryMenu() {
    const u = this.u
    u.v.GalleryMenu = true
    u.v.GalleryImage = true
    u.v.GalleryImageTitle = true
    this.imageGallery = 1
    u.img.GalleryImage = "gallery1.jpg"
    u.img.GalleryImageTitle = "gallery1_title.png"
    this.currentMenu = 14
    this.hideBackground()
  }

  hideGalleryMenu() {
    const v = this.u.v
    v.GalleryMenu = false
    v.GalleryImage = false
    v.GalleryImageTitle = false
  }

  showWebDest() {
    const v = this.u.v
    v.WebDestBar = true
    v.WebDestMenu = true
    v.WebDestBack = true
    this.currentMenu = 15
  }

  hideWebDest() {
    const v = this.u.v
    v.WebDestBar = false
    v.WebDestMenu = false
    v.WebDestBack = false
  }

  showBgImageSelection() {
    const u = this.u
    u.v.vis = false
    u.v.background = true
    u.v.BgImageSelection = true
    u.pictureImg = u.pictureImg.map(() => "file_list_button.gif" as ImageName)
    const n = Number(this.bgImage)
    if (n >= 0 && n <= 5) u.pictureImg[n] = "file_list_button_down.gif"
    this.currentMenu = 16
  }

  hideBgImageSelection() {
    this.u.v.BgImageSelection = false
  }

  hideBackground() {
    this.u.v.vis = false
    this.u.v.background = false
  }

  /** showBackground() (js:963-973): the wallpaper, or the visualization behind the menus. */
  showBackground() {
    const v = this.u.v
    if (this.isPicAsBack === "true") {
      v.background = true
      v.vis = false
    } else {
      v.vis = true
      v.background = false
    }
  }

  // ---------------------------------------------------------------------------------------------
  // Media info and the LCD

  /** getMediaInfo() (js:1018-1047). */
  getMediaInfo() {
    const t = this.u.text
    t.infotitle = this.info("Album")
    t.tracktitle = this.info("Name")
    t.foldertitle = getFolderName(this.info("SourceURL"))
    t.filename = getFileName(this.info("SourceURL"))
    t.artistname = this.info("Artist")
    t.genre = this.info("Genre")
    t.year = this.info("WM/Year")
  }

  /** updateVolToolTip() (js:1049-1053). */
  updateVolToolTip(volume: number) {
    this.u.tip.volume = "Volume - [" + Math.round(volume) + "%]"
  }

  /** updateDisp() (js:1086-1115). */
  updateDisp() {
    const u = this.u
    let info = ""
    u.text.disp = ""
    switch (this.currentDispMode) {
      case 1:
        info = this.info("Name")
        if (info !== "") {
          u.text.disp = info
          u.tip.disp = "Track Name: " + info
        }
        break
      case 2:
        info = this.info("Artist")
        if (info !== "") {
          u.text.disp = info
          u.tip.disp = "Artist Name: " + info
        }
        break
      case 3:
        info = this.info("Album")
        if (info !== "") {
          u.text.disp = info
          u.tip.disp = "Disc Title: " + info
        }
        break
      default:
        u.text.disp = this.info("Name")
        u.tip.disp = "Track Name: " + info
    }
  }

  /** nextDispMode() (js:1117-1125): the faceplate's DISP key. */
  nextDispMode() {
    if (this.currentDispMode === 3) this.currentDispMode = 1
    else this.currentDispMode += 1
    this.updateDisp()
  }

  // ---------------------------------------------------------------------------------------------
  // The playlist browser (js:1129-1449). WMP's playlistCollection is the music library: the
  // top level lists " : Current Playlist", " : All Media Files" and then the artists; an artist
  // opens a list of its albums (a level the original didn't need), an album its tracks.

  private hideRows() {
    for (const r of this.u.rows) r.visible = false
  }

  private setRowImages(kind: typeof ROW_FOLDER | typeof ROW_FILE) {
    for (const r of this.u.rows) {
      r.img = kind.img
      r.down = kind.down
    }
  }

  private showScroll(on: boolean) {
    const v = this.u.v
    v.scroll_seeker = on
    v.scroll_up_b = on
    v.scroll_down_b = on
  }

  private get artists() {
    return this.player.library
  }

  /** getPlaylistFolders() (js:1129-1203): the top level, also the UP button. */
  getPlaylistFolders() {
    const u = this.u
    u.img.upFolder = "up_disable.png"
    u.img.upFolderDown = "up_disable.png"
    u.upFolderHand = false
    this.displayFolder = true
    this.artistLevel = null

    // troco os botões
    this.setRowImages(ROW_FOLDER)
    // esconde os botões
    this.hideRows()

    const folders = this.artists
    const n = folders.length
    const drivers = 0 // player.cdromCollection.count
    const n_system_playlists = drivers + 2

    let i = 0
    while (i <= 6 && n + n_system_playlists > i) {
      if (i === 0) this.setFolderLabel(i, " : Current Playlist")
      else if (i === 1) this.setFolderLabel(i, " : All Media Files")
      else this.setFolderLabel(i, " : " + folders[i - n_system_playlists].name)
      i++
    }
    if (n <= 6 - n_system_playlists) this.showScroll(false)
    else {
      u.scroll.max = n - (6 - n_system_playlists)
      this.showScroll(true)
      u.scroll.value = n - (6 - n_system_playlists)
    }
  }

  /** The albums of one artist: the port's extra level, listed like getPlaylistFiles(). */
  private browseArtist(a: number) {
    const u = this.u
    this.artistLevel = a
    this.displayFolder = true
    this.setRowImages(ROW_FOLDER)
    this.hideRows()
    const albums = this.artists[a]?.albums ?? []
    const n = albums.length
    let i = 0
    while (i <= 6 && n > i) {
      this.setFolderLabel(i, " : " + albumLabel(albums[i]))
      i++
    }
    if (n <= 6) this.showScroll(false)
    else {
      u.scroll.max = n - 6
      this.showScroll(true)
      u.scroll.value = n - 6
    }
  }

  /** updatePlaylistFolders() (js:1205-1248): the scroller moved, or the list was re-shown. */
  updatePlaylistFolders() {
    const u = this.u
    let n: number
    let pos = 0
    let i: number

    if (this.displayFolder === true && this.artistLevel === null) {
      const folders = this.artists
      const drivers = 0
      const n_system_playlists = drivers + 2

      n = folders.length - (6 - n_system_playlists)
      pos = n - u.scroll.value
      i = pos
      while (i < 6 + pos) {
        if (i === 0) this.setFolderLabel(i, " : Current Playlist")
        else if (i === 1) this.setFolderLabel(i - pos, " : All Media Files")
        else {
          const f = folders[i - n_system_playlists]
          if (!f) break // folders.item() out of range throws
          this.setFolderLabel(i - pos, " : " + f.name)
        }
        i++
      }
    } else if (this.displayFolder === true) {
      const albums = this.artists[this.artistLevel!]?.albums ?? []
      n = albums.length
      pos = 0
      if (u.v.scroll_seeker === true) {
        n = n - 6
        pos = n - u.scroll.value
      }
      i = 0
      while (i <= 6 && n + 6 > i + pos) {
        const al = albums[i + pos]
        if (!al) break
        this.setFolderLabel(i, " : " + albumLabel(al))
        i++
      }
    } else {
      const pl = this.currentpl
      if (!pl) return
      n = pl.count
      pos = 0
      if (u.v.scroll_seeker === true) {
        n = n - 6
        pos = n - u.scroll.value
      }
      i = 0
      while (i <= 6 && n + 6 > i + pos) {
        const f = pl.item(i + pos)
        if (!f) break
        this.setFolderLabel(i, Math.round(i + pos + 1) + ": " + f.song.title)
        i++
      }
    }
  }

  /** setFolderLabel(index, name) (js:1250-1302): rows 1..6; a 7th is silently dropped. */
  setFolderLabel(index: number, name: string) {
    const r = this.u.rows[index]
    if (!r) return
    r.label = name
    r.tip = name
    r.visible = true
  }

  scrollFolderUp() {
    const s = this.u.scroll
    if (s.value !== s.max) s.value++
    this.updatePlaylistFolders()
  }

  scrollFolderDown() {
    const s = this.u.scroll
    if (s.value !== 0) s.value--
    this.updatePlaylistFolders()
  }

  /** startScroll*() / stopScroll*() (js:1318-1336): the view timer drives the auto-repeat. */
  startScrollDown() {
    this.seekdown = true
    this.timerInterval = 150
  }

  stopScrollDown() {
    this.seekdown = false
    this.timerInterval = 1500
  }

  startScrollUp() {
    this.seekup = true
    this.timerInterval = 150
  }

  stopScrollUp() {
    this.seekup = false
    this.timerInterval = 1500
  }

  /** PlaylistButton(index) (js:1339-1358): a row was clicked (index 1..6). */
  PlaylistButton(index: number) {
    const u = this.u
    if (this.displayFolder === true) {
      this.getPlaylistFiles(index)
      u.img.upFolder = "up.gif"
      u.img.upFolderDown = "up_down.gif"
      u.upFolderHand = true
    } else {
      const pl = this.currentpl
      if (!pl) return
      let n = pl.count
      let pos = 0
      if (u.v.scroll_seeker === true) {
        n = n - 6
        pos = n - u.scroll.value
      }
      pos = pos + index
      // player.currentPlaylist = currentpl; currentItem = currentpl.item(pos - 1); play()
      const t = pl.item(pos - 1)
      if (!t) return
      if (this.player.playlist?.album === t.album) this.player.playIndex(t.index)
      else this.player.playAlbum(t.artist, t.album, t.index)
    }
  }

  /** getPlaylistFiles(index) (js:1360-1449), with the artist level in between. */
  getPlaylistFiles(index: number) {
    const u = this.u
    const albumsAll = this.env().allAlbums()

    if (this.artistLevel !== null) {
      // An album of the open artist.
      const artist = this.artists[this.artistLevel]
      let n = artist.albums.length
      let pos = 0
      if (u.v.scroll_seeker === true) {
        n = n - 6
        pos = n - u.scroll.value
      }
      pos = pos + index
      const album = artist.albums[pos - 1]
      if (!album) return
      const g = albumsAll.findIndex((x) => x.album === album)
      this.currentpl = albumPlaylist(artist, album, g, this.artistLevel)
      this.currentpl_n = g + 2
    } else {
      const folders = this.artists
      const drivers = 0
      const n_system_playlists = drivers + 2

      let n = folders.length
      let pos = 0
      if (u.v.scroll_seeker === true) {
        n = n - (6 - n_system_playlists)
        pos = n - u.scroll.value
      }
      pos = pos + index

      if (pos > n_system_playlists) {
        // A saved playlist in the original; an artist here.
        this.browseArtist(pos - n_system_playlists - 1)
        return
      } else if (pos === 1) {
        this.currentpl = this.currentPlaylist()
        this.currentpl_n = 0
      } else if (pos === 2) {
        const all = this.env().allMedia()
        this.currentpl = { count: all.length, item: (i) => all[Math.round(i)] }
        this.currentpl_n = 1
      }
    }

    // troco os botões
    this.setRowImages(ROW_FILE)
    // esconde os botões
    this.hideRows()

    const pl = this.currentpl!
    const n = pl.count
    let i = 0
    while (i <= 6 && n > i) {
      const f = pl.item(i)!
      this.setFolderLabel(i, i + 1 + ": " + f.song.title)
      i++
    }
    if (n <= 6) this.showScroll(false)
    else {
      u.scroll.max = n - 6
      this.showScroll(true)
      u.scroll.value = n - 6
    }
    this.displayFolder = false
    this.artistLevel = null
  }

  /** The UP button: getPlaylistFolders() in the original; an album returns to its artist here. */
  upFolder() {
    const from = this.displayFolder ? null : this.currentpl?.fromArtist
    if (from !== undefined && from !== null) {
      this.browseArtist(from)
      return
    }
    this.getPlaylistFolders()
  }

  /** hidePlaylistButtons() (js:1491-1506): → in the playlist screen. */
  hidePlaylistButtons() {
    const u = this.u
    if (u.v.playlistFileInfo) {
      u.v.playlistFileInfo = false
      u.v.repeat2 = false
      u.v.shuffle2 = false
      u.v.upFolder = false
      u.tip.playlistHideButtons = "Show Additional Controls"
    } else {
      u.v.playlistFileInfo = true
      u.v.repeat2 = true
      u.v.shuffle2 = true
      u.v.upFolder = true
      u.tip.playlistHideButtons = "Hide Additional Controls"
    }
  }

  /** hidePlaylistSelection() (js:1511-1552): DISP in the playlist screen. */
  hidePlaylistSelection() {
    const u = this.u
    if (u.rows[0].visible) {
      this.hideRows()
      if (u.v.scroll_seeker) {
        this.showScroll(false)
        this.scrollOn = true
      } else {
        this.scrollOn = false
      }
      u.tip.playlistDisp = "Show Playlist"
    } else {
      this.updatePlaylistFolders()
      u.tip.playlistDisp = "Hide Playlist"
      if (this.scrollOn) this.showScroll(true)
    }
  }

  mediaInfoBack() {
    if (this.playlistOn) this.showMenu(3)
    else this.showMenu(1)
  }

  /** sourceFunction() (js:1555-1557): the unit's SRC key. */
  sourceFunction() {
    if (this.opened) this.showMenu(1)
  }

  /** nextPlaylist() (js:2044-2072): the dial's bottom. */
  nextPlaylist() {
    const folders = this.env().allAlbums()
    const drivers = 0
    const n_system_playlists = drivers + 1
    const n = folders.length + n_system_playlists
    if (this.currentpl_n < n) this.currentpl_n++
    else this.currentpl_n = 1
    this.selectPlaylist(folders, drivers, n_system_playlists)
  }

  /** prevPlaylist() (js:2074-2101): the dial's top. */
  prevPlaylist() {
    const folders = this.env().allAlbums()
    const drivers = 0
    const n_system_playlists = drivers + 1
    const n = folders.length + n_system_playlists
    if (this.currentpl_n > 1) this.currentpl_n--
    else this.currentpl_n = n
    this.selectPlaylist(folders, drivers, n_system_playlists)
  }

  private selectPlaylist(folders: { artist: Artist; album: Album }[], drivers: number, n_system_playlists: number) {
    let target: { artist: Artist; album: Album } | undefined
    if (this.currentpl_n === 1) {
      // player.mediaCollection.getAll(): All Media Files, from its first track.
      const first = this.env().allMedia()[0]
      if (first) target = { artist: first.artist, album: first.album }
    } else if (this.currentpl_n < drivers + 1) {
      // player.cdromCollection.item(currentpl - 2): an object minus 2 is NaN, item(NaN) throws
      // and nothing plays. currentpl_n is 0 on the first "Next Playlist" press.
      return
    } else {
      target = folders[this.currentpl_n - (n_system_playlists + 1)]
      if (target) this.currentpl = albumPlaylist(target.artist, target.album, this.currentpl_n - 2)
    }
    if (!target) return
    this.player.playAlbum(target.artist, target.album, 0)
  }

  // ---------------------------------------------------------------------------------------------
  // Main menu

  /** hideMainAddControls() (js:1832-1847): → in the main menu. */
  hideMainAddControls() {
    const u = this.u
    if (u.v.MainAddMediaInfo) {
      u.v.MainAddMediaInfo = false
      u.v.repeat = false
      u.v.shuffle = false
      u.v.mute = false
      u.tip.mainHideAddControls = "Show Additional Controls"
    } else {
      u.v.MainAddMediaInfo = true
      u.v.repeat = true
      u.v.shuffle = true
      u.v.mute = true
      u.tip.mainHideAddControls = "Hide Additional Controls"
    }
  }

  /** optionsHide() (js:1849-1864): DISP in the main menu hides the four tiles. */
  optionsHide() {
    const u = this.u
    const on = !u.v.playlist_b
    u.v.playlist_b = on
    u.v.vis_b = on
    u.v.equalizer_b = on
    u.v.setup_b = on
    u.tip.hideOptions = on ? "Hide Menu" : "Show Menu"
  }

  // ---------------------------------------------------------------------------------------------
  // Visualization screen

  /** hideVisButtons() (js:1451-1480), the view's onmousemove. x/y are view coordinates. */
  hideVisButtons(x: number, y: number) {
    if (this.currentMenu !== 4) return
    const f = this.u.fades
    const a = fadeValue(f.visButtons, performance.now())
    const inside = x > 62 && x < 472 && y > 57 && y < 254
    if (inside) {
      if (a === 0) f.visButtons = fade(f.visButtons, 255, 1500)
    } else if (a === 255) {
      f.visButtons = fade(f.visButtons, 0, 1500)
    }
  }

  // ---------------------------------------------------------------------------------------------
  // Balance / crossfade, SRS, video settings

  /** updateBalToolTip() (js:1559-1562). */
  updateBalToolTip(balance: number) {
    this.u.tip.balanceSlider = "" + Math.round(balance)
  }

  /** bal_1 / bal_2: balanceSlider.value-- / ++ (rejected outside -100..100). */
  stepBalance(d: number) {
    const v = Math.round(this.env().eq.balance) + d
    if (v < -100 || v > 100) {
      this.updateBalToolTip(this.env().eq.balance)
      return
    }
    this.env().eq.setBalance(v)
    this.updateBalToolTip(v)
  }

  /** turnCrossfade() (js:1564-1575): both OFF and ON call it, so either one toggles. */
  turnCrossfade() {
    const u = this.u
    const e = this.eq()
    if (e.crossFade === true) {
      e.crossFade = false
      this.env().eq.setCrossFade(false)
      u.img.cross_on = "on.gif"
      u.img.cross_off = "off_down.gif"
    } else {
      e.crossFade = true
      this.env().eq.setCrossFade(true)
      u.img.cross_on = "on_down.gif"
      u.img.cross_off = "off.gif"
    }
  }

  /** turnSRSeffects() (js:1909-1935): both OFF and ON toggle. */
  turnSRSeffects() {
    const e = this.eq()
    e.srs = !e.srs
    this.env().eq.setEnhancedAudio(e.srs)
    this.paintSrs(e.srs)
  }

  updateSpeaker() {
    const name = SPEAKER_NAMES[this.eq().speaker] ?? SPEAKER_NAMES[1]
    this.u.text.speakerLabel = name
  }

  /** prevSpeakerSize() / nextSpeakerSize() (js:1942-1956). */
  stepSpeaker(d: 1 | -1) {
    const e = this.eq()
    if (d === -1) e.speaker = e.speaker >= 1 ? e.speaker - 1 : 2
    else e.speaker = e.speaker <= 1 ? e.speaker + 1 : 0
    // The kit only steps forward; going back one is two steps forward (mod 3).
    this.env().eq.nextSpeaker()
    if (d === -1) this.env().eq.nextSpeaker()
    this.updateSpeaker()
  }

  /** prev/nextWowLevel() (js:1968-1983): ±2, rejected by the slider outside 0..100. */
  stepWow(d: number) {
    const e = this.eq()
    const i = e.wow + d
    if (i >= 0 && i <= 100) {
      e.wow = i
      this.env().eq.setWowLevel(i)
    }
    this.u.tip.wowEffect = "" + Math.round(e.wow)
  }

  /** prev/nextTruBassLevel() (js:1985-1999). */
  stepTruBass(d: number) {
    const e = this.eq()
    const i = e.truBass + d
    if (i >= 0 && i <= 100) {
      e.truBass = i
      this.env().eq.setTruBassLevel(i)
    }
    this.u.tip.truBass = "" + Math.round(e.truBass)
  }

  setWow(v: number) {
    this.eq().wow = Math.round(v)
    this.env().eq.setWowLevel(v)
    this.u.tip.wowEffect = "" + Math.round(v)
  }

  setTruBass(v: number) {
    this.eq().truBass = Math.round(v)
    this.env().eq.setTruBassLevel(v)
    this.u.tip.truBass = "" + Math.round(v)
  }

  /** brightness/contrast/saturation/hue ± and drags (wms:1580-1699): state only. */
  setVidset(k: keyof Ui["vidset"], value: number) {
    if (value < -127 || value > 127) return
    this.u.vidset[k] = value
    this.u.tip[k] = "" + Math.round(value)
  }

  /** resetVideoSet() (js:1894-1907). */
  resetVideoSet() {
    for (const k of ["brightness", "contrast", "saturation", "hue"] as const) this.setVidset(k, 0)
  }

  /** BackVideoSet() (js:2121-2127). */
  BackVideoSet() {
    if (this.vidMenuOn) this.StartVideo()
    else this.showMenu(5)
  }

  // ---------------------------------------------------------------------------------------------
  // EQ screen (js:1577-1830)

  /** prevPreset() (js:1577-1582). */
  prevPreset() {
    this.stepPreset(-1)
    const t = this.eq().title.toUpperCase()
    this.u.text.presetLabel = t
    this.updateFreq()
  }

  /** proxPreset() (js:1584-1592): also the unit's EQ key, which shows the preset on the LCD. */
  proxPreset() {
    const u = this.u
    this.stepPreset(1)
    const t = this.eq().title.toUpperCase()
    u.text.presetLabel = t
    if (this.change === false && this.opened === true && this.currentMenu === 6) this.updateFreq()
    u.text.disp = t
    u.tip.disp = "EQ PRESET: " + t
    this.counter = 0
  }

  /** updateFreq() (js:1594-1731). */
  updateFreq() {
    const u = this.u
    u.freqVisible = u.freqVisible.map(() => false)
    const show = (from: number, to: number) => {
      if (this.freq < from || this.freq > to) this.freq = from
      for (let i = from; i <= to; i++) {
        u.freqVisible[i - 1] = true
        u.freqImg[i - 1] = freqImg(i, i === this.freq)
      }
      this.updateLevel(this.freq)
    }
    switch (this.band) {
      case 1:
        u.v.BandLow = true
        u.v.BandMid = false
        u.v.BandHigh = false
        show(1, 3)
        break
      case 2:
        u.v.BandLow = false
        u.v.BandMid = true
        u.v.BandHigh = false
        show(4, 6)
        break
      case 3:
        u.v.BandLow = false
        u.v.BandMid = false
        u.v.BandHigh = true
        show(7, 10)
        break
    }
    const t = this.eq().title.toUpperCase()
    u.text.presetLabel = t
  }

  /** updateLevel(i) (js:1733-1746). */
  updateLevel(i: number) {
    const u = this.u
    const level = this.gainLevels(i)
    u.text.levelLabel = level > 0 ? "+" + level : "" + level
    u.levelSlider = level
    u.tip.levelLabel = u.text.levelLabel
  }

  /** levelSlider onPositionChange: updateGinLevels(); updateLevelToolTip() (wms:1463). */
  levelDragged(value: number) {
    this.u.levelSlider = value
    this.updateGinLevels()
    this.u.tip.levelSlider = "" + Math.round(this.gainLevels(this.freq))
  }

  /** levelSlider onMouseUp (wms:1464). */
  levelReleased() {
    this.u.tip.levelSlider = "Level"
  }

  /** level − / +: levelSlider.value−− / ++ (rejected outside −20..20), then updateGinLevels(). */
  stepLevel(d: number) {
    const v = this.u.levelSlider + d
    if (v >= -20 && v <= 20) this.u.levelSlider = v
    this.updateGinLevels()
  }

  /** updateGinLevels() (js:1757-1760). */
  updateGinLevels() {
    this.setGainLevel(this.freq, Math.round(this.u.levelSlider))
    this.updateFreq()
  }

  selectFreq(f: number) {
    this.freq = f
    this.updateFreq()
  }

  /** prevFreq() / nextFreq() (js:1762-1796): clamped inside the band. */
  stepFreq(d: 1 | -1) {
    const [lo, hi] = this.band === 1 ? [1, 3] : this.band === 2 ? [4, 6] : [7, 10]
    if (d === -1) this.freq = this.freq <= lo ? lo : this.freq - 1
    else this.freq = this.freq >= hi ? hi : this.freq + 1
    this.updateFreq()
  }

  /** prevBand() / nextBand() (js:1798-1830). */
  stepBand(d: 1 | -1) {
    if (d === -1) {
      if (this.band === 2) {
        this.band = 1
        this.freq = 1
      } else if (this.band === 3) {
        this.band = 2
        this.freq = 4
      }
    } else if (this.band === 1) {
      this.band = 2
      this.freq = 4
    } else if (this.band === 2) {
      this.band = 3
      this.freq = 7
    }
    this.updateFreq()
  }

  // ---------------------------------------------------------------------------------------------
  // Backgrounds and the product gallery

  setPicAsBack() {
    this.isPicAsBack = "true"
    this.u.img.picAsBack = "pic_as_back_down.gif"
    this.u.img.visAsBack = "vis_as_back.gif"
    this.showBackground()
    // OnClose saved it; a closed browser tab never runs OnClose, so save it now.
    this.env().savePref("PictureAsBackground", this.isPicAsBack)
  }

  setVisAsBack() {
    this.isPicAsBack = "false"
    this.u.img.picAsBack = "pic_as_back.gif"
    this.u.img.visAsBack = "vis_as_back_down.gif"
    this.showBackground()
    this.env().savePref("PictureAsBackground", this.isPicAsBack)
  }

  /** SetBgPicture(i) (js:2144-2184). */
  SetBgPicture(i: number) {
    const u = this.u
    u.pictureImg = u.pictureImg.map(() => "file_list_button.gif" as ImageName)
    if (i >= 0 && i <= 5) {
      u.pictureImg[i] = "file_list_button_down.gif"
      this.bgImage = "" + i
    }
    u.bgImage = this.bgImage
    this.env().savePref("bgImage", this.bgImage)
  }

  /** next/prevGalleryImage() (js:2129-2141): 9 pictures, wrapping. */
  stepGallery(d: 1 | -1) {
    if (d === 1) this.imageGallery = this.imageGallery === 9 ? 1 : this.imageGallery + 1
    else this.imageGallery = this.imageGallery === 1 ? 9 : this.imageGallery - 1
    this.u.img.GalleryImage = `gallery${this.imageGallery}.jpg` as ImageName
    this.u.img.GalleryImageTitle = `gallery${this.imageGallery}_title.png` as ImageName
  }
}

/** Starts an alphaBlendTo (or, with ms 0, an alphaBlend assignment) from the live value. */
function fade(f: Fade, to: number, ms: number): Fade {
  const now = performance.now()
  return { from: ms ? fadeValue(f, now) : to, to, ms, start: now, seq: f.seq + 1 }
}

/** player.controls.currentPositionString: "" until something plays. */
export function positionString(p: Player) {
  const active = p.playState === "playing" || p.playState === "paused" || p.playState === "buffering"
  return active ? formatPosition(p.position) : ""
}

function formatPosition(seconds: number) {
  const s = Math.max(0, Math.floor(seconds || 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const pad = (n: number) => String(n).padStart(2, "0")
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`
}

const albumLabel = (a: Album) => (a.year ? `${a.name} (${a.year})` : a.name)

/** getFolderName(source) (js:1064-1075): split at backslashes; a URL comes back whole. */
function getFolderName(source: string) {
  if (source.indexOf("\\") !== -1) {
    const i = source.lastIndexOf("\\")
    source = source.substr(0, i)
    if (source.lastIndexOf("\\") !== -1) return source.substr(source.lastIndexOf("\\") + 1)
    return source
  }
  return source
}

/** getFileName(source) (js:1077-1084). */
function getFileName(source: string) {
  if (source.indexOf("\\") !== -1) {
    const i = source.lastIndexOf("\\")
    return source.substr(i + 1)
  }
  return source
}
