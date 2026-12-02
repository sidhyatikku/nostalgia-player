# Alienware Invader — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/alienware-invader/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `awi.wms` (555 lines), `awi.js` (2119 lines), `preview.js` (14 lines). Line numbers below refer to the UTF-8 copies in `skins-src/alienware-invader/source/`.
Assets: 191 top-level files + `png24/` (568 intro frames + Thumbs.db). About 62 MB total: 53 MB is `png24/`, 6.9 MB is WAV, and under 1 MB is UI bitmaps.

---

## 1. Identity

| Field | Value |
|---|---|
| theme title | `Alienware Invader` (wms:10) |
| author | `TheSkinsFactory.com` |
| copyright | `© Copyright 2005. Alienware Corporation. All Rights Reserved.` |
| year | 2005 |
| header comment | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Alienware Invader" |

### Views

| id | size | purpose | opens / closes |
|---|---|---|---|
| `previewView` (wms:12) | `preview.png` 253×378 | Skin-chooser thumbnail only. | `onLoadSkinPreview()` (preview.js:6-14) sets `view.width = view.height = 0`, clears the background, and sets `theme.currentViewID = "controlView"`, so WMP switches straight to the controller. |
| `controlView` (wms:14-17) | no size (invisible, 0×0) | Hidden controller and message bus. It holds a hidden `<video visible="false">`. | `onLoad="onLoadSkin()"` opens the remembered sub-views and then `mainView` (js:136-171). A 100 ms timer (`checkRemoteViewStatus`) polls preferences to open, close, minimize or exit. Closing it (pref `exitView`) closes the whole skin. |
| `mainView` (wms:20-132) | **406×380**, not resizable | The pod-shaped player: intro animation, shutter, transport, volume, time. | Opened by `onLoadSkin`. Close and minimize do not act directly: they set prefs `exitView` / `minimizeView`, and `controlView` acts on them within 100 ms. `onCloseMain` sets `exitView=true`. |
| `metaView` (wms:135-195) | 349×40, min 349×40, resizable **width only** (`view.size('right')`) | A slim "now playing" bar: Alienware logo link, scrolling metadata, seek bar, a second time readout. | Toggled by the main "metadata" button through pref `remoteCallMeta`. Its own close button calls `onViewClose('metaViewer')`. Its width is remembered in `metaWidth`/`metaHeight`. |
| `eqView` (wms:199-253) | 359×213 (`resizAble="true"` but there is no grip) | Equalizer, balance, SRS WOW, TruBass, plus skin-sound and crossfade toggles. | Toggled via `remoteCallEq`. Close button: `onViewClose('eqViewer')`. |
| `plView` (wms:256-376) | declared 331×277, **min 531×291**. `autoSizeView` makes the default 531×291, height is capped at 600 on load, and width is forced ≥600 in rip mode. | Playlist and media library browser: left column has album art, search, and a playlist listbox. Also has a CD rip mode. | Toggled via `remoteCallPl`. Remembers `plWidth`/`plHeight`. Bottom-right resize grip. |
| `visView` (wms:379-467) | 331×277, min 331×277 | Visualization window with a hover overlay (artist/title plus 5-star rating) and an effect-name bar. | Toggled via `remoteCallVis`. **Closes itself automatically when video media plays** (js:1746-1749). Remembers `visWidth`/`visHeight`. |
| `videoView` (wms:470-552) | 331×432, min 341×412 | Video window. It snaps to video size × zoom, and has a slide-out video-settings drawer. | **Opened automatically** by `controlView` when playing media has `ImageSourceWidth>0` (js:249-267). It closes itself when non-video plays (js:2054-2057). **Its close button stops playback** (js:827-831). |

Views referenced in the JS that **do not exist** in this skin (template leftovers from Alienware Teleport and NVIDIA): `infoView` (js:158-161, 205-209) and `vidRemoteView` (js:210-232). See §8.

Main window dimensions: **406×380**, transparent (`backgroundColor="none"`). `mainBack` is keyed on `transparencyColor="#ff00ff"`.

---

## 2. Look

- **Main view**: a chrome/silver **alien pod shaped like a "C"**. It has electric-blue light strips, a central oval with a black Alienware alien head, and a tall antenna on the upper right. With the shutter open (`main_back.png`), two black glass control panels fan out of the left side:
  - The **upper panel** (m_top) holds a metadata icon, a skewed LCD "00:00" time readout, playlist (≡), equalizer (|||), visualization (✱) and open-folder buttons.
  - The **middle** is a ribbed black drum (the `volume2` knob) beside a curved "VOL" bar meter.
  - The **lower panel** (m_bot) holds mute, prev, stop, next and a large oval play button.
  - Capsule buttons on the right rim: × and − at the top; ⧉ (return to full mode) and ◎ (shutter) at the bottom.
  - Every glyph is cyan-blue (#00A1FF-ish) on black glass.
- **Shutter closed** (intro frame f486, which matches `preview.png`): a smooth closed silver pod. Only the two rim capsules are usable.
- **Sub-windows** (pl/vis/video): brushed light-silver bezels with glowing blue vertical light strips on the left and right edges (`f_left_mid`, `f_right_mid`). A centered "ALIENWARE 👽" wordmark plate sits at the top (`f_top_mid.png` 136×35) with a plain plate at the bottom (`f_bot_mid`). The bezel is assembled from 9-slice tiles. Close buttons are dark tabs with a blue glyph.
- **eqView**: a single bitmap (`eq_back.png` 359×213) of a light-silver panel with "ALIENWARE" at the top, 10 black slider slots, BALANCE / WOW EFFECTS section labels, and blue light strips on both edges.
- **metaView**: an `m_left.png` "ALIENWARE" logo plate, a dark tiled body, a blue seek track and a glare overlay.
- **visView overlay**: charcoal bars (`vis_star_back.png` tiled over `#c85c1f`) with white text and light-blue stars.
- **videoView idle**: `vid_back.jpg` (299×191), a silver plate with a big black ALIENWARE wordmark. The settings drawer (`vid_drawer_back.png` 158×155) holds four silver slider plates.

---

## 3. States & modes

### 3.1 Main view state machine (all in `toggleShutter()`, js:15-101)

Globals: `frameCount=0`, `introStatus=0` (falsy until the intro ends), `shutterStatus=false`.
The view timer is `timerInterval="500"` and `onTimer="toggleShutter()"` (wms:21). So `toggleShutter` is both the frame-tick handler and the shutter click handler.

| State | `mainBack.backgroundImage` | visible groups | timer |
|---|---|---|---|
| A. Pre-intro (0–500 ms) | `""` (empty, so the window is invisible) | none | 500 |
| B. Intro playing | `png24/intro_anim_f{N}.png`, N = 1…567 | none (`mainBackGroup1` is `visible="false"`) | 50 |
| C. Shutter open (normal) | `main_back.png` | `mainBackGroup1` (zIndex 10); `playbackAnim` while playing | 0 |
| D. Shutter closing | frames 567 → 486 (descending) | none | 50 |
| E. Shutter closed | `png24/intro_anim_f486.png` | `mainBackGroup2` (zIndex 20) | 0 |
| F. Shutter opening | frames 487 → 568 (ascending) | none | 50 |

Transitions:
- **A→B**: the first tick at 500 ms. `frameCount++` gives 1, so frame f1 shows and part01 plays.
- **B→C**: when `frameCount==568`, **or** at any tick when `player.playState==3` (playing) **or** `player.openState==12` (MediaOpening) (js:23-32). It sets `main_back.png`, `view.timerInterval=0`, `introStatus=!introStatus` (true), shows `mainBackGroup1`, sets `frameCount=568`, and calls `onChangeMainPlayerState()`.
  - Consequence: **if music is already playing when the skin loads (or starts during the intro), the intro is cut and jumps straight to the open player.**
- **Sound FX off**: on the very first tick, if `frameCount==0 && soundFX=="false"`, then `frameCount=362`. The intro starts at f363 and plays only frames 363–568 (≈206 frames ≈ 12.9 s), silently (js:19-22).
- **C→D**: the user clicks `btnShutter` (wms:63: `checkSoundPref('shutter_close.wav');toggleShutter()`). Because `introStatus` is true, it hides `mainBackGroup1`, `mainBackGroup2` and `playbackAnim`. With `shutterStatus` false it runs `frameCount--` (567), shows that frame, and sets the timer to 50. Each later tick steps down one frame.
- **D→E**: at `frameCount==486`: `timerInterval=0`, `shutterStatus=true`, `mainBackGroup2.visible=true` (js:79-84).
- **E→F**: the user clicks the lower capsule in `mainBackGroup2` (wms:108: `checkSoundPref('alienskin_mix03_part07v2.wav');toggleShutter()`). `shutterStatus` is true, so `frameCount++` runs on each 50 ms tick.
- **F→C**: at `frameCount==568`: `main_back.png`, timer 0, `shutterStatus=false`, `mainBackGroup1` visible, `onChangeMainPlayerState()` (js:91-98).
- The skin has no "mini/compact mode" other than the shutter. The rim capsule "Return To Full Mode" calls `view.returnToMediaCenter()`.

`checkforVid()` (js:103-132) is a dead duplicate of the end-of-intro logic. Nothing calls it.

### 3.2 Video settings drawer (videoView)

- `vidDrawer` (wms:513) is at `top = view.height-155`, `zIndex 1` (behind the video frame), and is `horizontalAlignment="center"`. Its content is `vidDrawerFrame`.
- `toggleVidDrawer(speed)` (js:2093-2107):
  - **open**: `vidDrawer.moveTo(0, view.height-155, speed)` (slides down below the video). Also `vidDrawerFrame.visible=true`, `btnVidDrawer.down=true`, `downImage="vid_drawer_on_no.png"`.
  - **close**: `moveTo(0, view.height-310, speed)` (slides up behind the frame). Also `downImage="vid_drawer_do.png"`.
  - The button passes `'500'` ms (wms:509). On load it is called with `'0'` to restore the saved state.
- `onEndMove="checkVidDrawer()"` hides `vidDrawerFrame` after the close slide ends (js:2109-2112).
- Persistence: `onCloseVid` saves `drawerStatus` (js:1964). `onLoadVid` loads it **inverted** (js:1943-1952) and then toggles once, which restores the saved state. The default is open.
- Note: `moveTo(0, …)` passes x=0 on a center-aligned element. The intent is a vertical slide, so keep it horizontally centered (see §9).

### 3.3 Playlist modes (plView)

- **Library mode** (default): `playlist1` and `plListBox1` are visible.
- **CD-rip mode**: `loadCopyPlaylist()` (js:1440-1481) is toggled by `btnCdRip`. It shows `playlist2` (with checkboxes and rip-status columns), `plListBox2` (CD drives) and the `plCopySub` status bar (bound `visible="wmpprop:playlist2.visible"`). It sets `plLibText` to "Rip Audio CD" and forces `view.width ≥ 600`.
- **Album art**: `toggleAlbumArt()` shows `plAlbumArt` (102×100 at 23,34, `WMPImage_AlbumArtLarge`). It persists in pref `albumArt`.

### 3.4 visView overlays

- `visMeta` (artist/title) and `visRating` (stars) start at alpha 255. They fade **in** in 200 ms on mouse-move over the effect or the rating area (`showVisElements`, js:1907-1911). They fade **out** in 400 ms on mouse-out (`hideVisElements`, js:1913-1919), but only if `player.openState==13`. So they stay up when nothing is open.
- `visName` (effect name bar, `alphaBlend="0"`) fades in over 200 ms when the prev/next buttons are hovered or clicked. It fades out over 500 ms on mouse-out (js:1896-1905).

### 3.5 EQ SRS state

- `setSrsOn()` (js:1641-1657): `speakerText`, `btnLabelTruBass` and `btnLabelWowEffect` run `alphaBlendTo(255,300)`. The TruBass and WOW sliders become enabled with a hand cursor. `btnSrs.down=true` and `downImage=eq_srs_hov.png`.
- `setSrsOff(speed)` (js:1659-1675): the labels run `alphaBlendTo(100,speed)` (dimmed), the sliders are disabled with a system cursor, and `downImage=eq_srs_do.png`. Called with `'0'` on load and `'300'` on click.

---

## 4. Intro/outro & animations

### 4.1 Intro: 568-frame PNG sequence plus a 7-part soundtrack

- Frame pattern: `png24/intro_anim_f{N}.png`, N = 1…568. Each frame is 406×380 RGB with a `#ff00ff` key (handled by the `mainBack` `transparencyColor`). The name is built by concatenation at js:35, 77, 89 and 119.
- Tick: `view.timerInterval = 50`. **The real WMP timer rounds 50 ms up to 4×15.6 = 62.5 ms**, and the sound cue points only line up at about 62.5 ms per frame. Gaps between triggers versus WAV lengths: 106 frames vs 6.52 s, 53 vs 3.41 s, 66 vs 4.06 s, 73 vs 4.37 s, 64 vs 4.03 s, 130 vs 8.17 s. The ratio is consistently about 0.0615 s per frame. The `// good` comments at js:42 and js:58 show the cue frames were tuned by ear. **Port at 16 fps (62.5 ms/frame) or, better, derive the frame from audio time.** The total is 568 × 62.5 ms ≈ 35.5 s; the summed WAVs are 35.0 s.
- First frame appears at t = 500 ms (the initial `timerInterval="500"`).

| frames | content (viewed) | sound cue (js line) |
|---|---|---|
| f1–~32 | Closed vertical capsule rotating, with blue light strips flickering on | f1 → `alienskin_mix03_part01v2.wav` (js:38-41) |
| ~f33–~100 | Hologram card "ALIENWARE® CORP. / **TOP SECRET** / CODENAME: INVADER". A progress bar labelled "INITIALIZING" fills. | — |
| ~f105–~155 | Blue circuit-schematic hologram: "**HOLOGRAPHIC MEDIA ENGINE DIAGNOSTIC**" → "COMPLETE" | f107 → part02 (js:42) |
| ~f160–~230 | Pod rotates to side profile: "**ADVANCED ANTI-GRAV PROPULSION SYSTEMS**" → "ONLINE" | f160 → part03 |
| ~f235–~295 | Pod edge-on with wave graphics: "**SUBSPACE AUDIO RECEPTORS**" → "RECEIVING" | f226 → part04 |
| ~f300–~360 | Side view with radar rings: "**WIRELESS NEURAL TRANSMITTER**" → "CONNECTING" | f299 → part05 |
| ~f360–~485 | Pod spins back around and settles into a ¾ front view, closed (≈ preview.png) | f363 → part06 (js:58) |
| f486–f568 | **Shutter opens**: the shell splits (~f506–530) and the black glass control panels slide out (~f530–568) | f493 → part07 (js:62) |
| end | swap to `main_back.png` (pixel-identical end state) | — |

### 4.2 Shutter close/open (re-uses intro frames 486–568)

- Close: frames 567→486 at 50 (≈62.5) ms ≈ 5.1 s, with `shutter_close.wav` (3.78 s) started on click.
- Open: frames 487→568 ≈ 5.1 s, with `alienskin_mix03_part07v2.wav` (4.46 s) started on click. The open is the same music tail as the intro's opening.

### 4.3 Looping GIF animations (all loop forever)

| file | frames × delay | where | trigger |
|---|---|---|---|
| `m_playback_anim.gif` 20×113 | 25 × 90 ms (2.25 s) | `playbackAnim` at (302,34), the antenna | Visible only while `playState==3` **and** `mainBackGroup1.visible` (js:371-380). Hidden on pause or stop (js:368-370, 387-390) and during shutter motion (js:72). Effect: the antenna's light strip flickers and pulses cyan. |
| `m_top_hov.gif` 86×76 | 10 × 100 ms | hover image of the top button panel | Pulsing glow of all glyphs while hovered |
| `m_bot_hov.gif`, `m_bot_do_hov.gif` 78×72 | 10 × 100 ms | transport panel hover and hover-down (mute sticky) | same |
| `m_pause_hov.gif` 35×27 | 10 × 100 ms | pause hover | same |
| `m_min_hov.gif`, `m_full_hov.gif` 40×63 | 9 × 100 ms | rim capsules hover | same |
| `m_close_hov.gif` 46×61, `m_shutter_hov.gif` 46×60 | 9 × 100 ms | closed-shutter capsules hover | same |

Note: a buttongroup shows `hoverImage` only for the hovered element's mapped region, the same way as `downImage`.

### 4.4 Other animations

- `alphaBlendTo` fades: SRS labels (300 ms), vis overlays (200/400/500 ms), `vidBack.alphaBlendTo(255,400)` when video stops (js:2084).
- `moveTo` slide: the video drawer, 500 ms.
- Filmstrip digits (time): see §7.
- Custom-slider filmstrips: `volume.png` 560×85 holds **16 frames of 35 px** (a curved VOL bar filling up with blue). `volume2.png` 720×64 holds **16 frames of 45 px** (a ribbed drum that rotates as volume changes).
- Scrolling text: `metadata` in metaView uses `scrollingDelay=40`, `scrollingAmount=1`.

---

## 5. Sounds

All sounds go through `checkSoundPref(file)` (js:461-465), which plays only if pref `soundFX == "true"`. `loadSoundPref()` (js:452-459) defaults it to `"true"` on first run.

| file | duration | when |
|---|---|---|
| `alienskin_mix03_part01v2.wav` | 6.52 s | Intro frame 1 (js:40) |
| `alienskin_mix03_part02v2.wav` | 3.41 s | Intro frame 107 (js:44) |
| `alienskin_mix03_part03v2.wav` | 4.06 s | Intro frame 160 (js:48) |
| `alienskin_mix03_part04v2.wav` | 4.37 s | Intro frame 226 (js:52) |
| `alienskin_mix03_part05v2.wav` | 4.03 s | Intro frame 299 (js:56) |
| `alienskin_mix03_part06v2.wav` | 8.17 s | Intro frame 363 (js:60). This is the first cue in the shortened intro, but it is muted then, because the short intro only happens when sounds are off. |
| `alienskin_mix03_part07v2.wav` | 4.46 s | Intro frame 493 (js:64) **and** the "open shutter" click (wms:108) |
| `shutter_close.wav` | 3.78 s | "Close Shutter" click (wms:63) |
| `window.wav` | 0.17 s | Clicking the meta / playlist / EQ / vis toggle buttons (wms:32-35) |
| `click.wav` | 0.03 s | Open file, prev, stop, next, play, pause, the metaView logo, EQ reset / fx / xfade / prev-preset / next-preset / SRS / speaker, playlist shuffle / repeat / album / rip / search, the vis prev/next group, video zoom and drawer. |

All files are 44.1 kHz, 16-bit, stereo.

Silent controls: mute, minimize, close, return-to-full-mode, view close buttons, star ratings, time-digit clicks, the resize grips, and the video reset-to-0 labels.

**What the `alienskin_mix03` parts are:** one ~35 s music/sound-design track ("alienskin mix 03, v2") cut into 7 segments. Each segment is fired at a scene change so the audio stays in sync with the frame animation despite WMP timer drift. Each segment covers one "system boot" scene: TOP SECRET → DIAGNOSTIC → ANTI-GRAV → SUBSPACE AUDIO → NEURAL TRANSMITTER → spin → shutter opening. Part 07 doubles as the shutter-open sound. If the music is concatenated in order it is the full intro score (part06 is the longest, 8.2 s, covering the long return spin).

**Mute setting:** the EQ window's `btnSoundFx` (wms:213; tooltips "Turn Off Skin Sounds Intro Animation" / "Turn On Skin Sounds and Intro Animation") calls `toggleSkinFx()` (js:1602-1611), which flips pref `soundFX`. Side effect: with sounds off, the next skin load plays only the last 206 intro frames (f363–568), silently.

---

## 6. Controls map

### mainView, `mainBackGroup1` (visible only in shutter-open state)

| element (wms line) | position / art | mapping colour → action | tooltip |
|---|---|---|---|
| buttongroup m_top (31-37) | (123,85), `m_top_no.png` / `m_top_hov.gif` / `m_top_do.png` / map `m_top_map.png` 86×76 | `#0000ff` `btnMeta` (top-left square, ≡ in a box): `window.wav` + pref `remoteCallMeta=true` → toggles metaView. `#0033ff` `btnPl` (≡): toggles plView. `#0066ff` `btnEq` (|||): toggles eqView. `#0099ff` `btnVis` (✱): toggles visView. `#00ccff` (folder, bottom): `click.wav` + `openMediaFile('file')`. | meta/pl/eq/vis tooltips are dynamic on mouseover: `updateToolTip(pref,btn,'Meta'|'Pl'|'Eq'|'Vis')` (js:638-648) picks `locShowX`/`locHideX` ("Show Metadata" / "Hide Metadata", "Show Playlist"…). Folder: "Open Media File". |
| customSlider `volume` (39-41) | (142,158) 35×85, `volume.png` (16 frames) + `volume_map.png` (vertical gradient: top white = 100, bottom dark = 0; cyan border = no hit) | Drag or click sets volume; unmutes; tooltip shows the number. Arrow keys ±5 (`onVolKeyPress`, js:757-781). | "Volume", then the value |
| customSlider `volume2` (43-45) | (169,165) 45×64, `volume2.png` (16 drum frames) + `volume_map2.png` | Same binding. A **second, draggable volume control disguised as the drum**. `tabStop=false`, default cursor, no tooltip update. | "Volume" |
| buttongroup m_bot (47-53) | (137,230) 78×72, `m_bot_no` / `m_bot_hov.gif` / `m_bot_do` / `m_bot_do_hov.gif` / map `m_bot_map.png` | `#0000ff` `mute` (sticky, `down=wmpprop:player.settings.mute`), no sound. `#0033ff` prev. `#0066ff` stop. `#0099ff` next. `#00ccff` play (the big oval). Each transport element plays `click.wav`. | mute: "Mute" / "Sound". The transport elements carry WMP default tooltips. |
| pausebutton (54) | (140,274) 35×27, `m_pause_*` | `player.controls.pause()`. `visible="wmpenabled:player.controls.pause"`, so it covers the play oval only while pausing is possible. | default |
| buttongroup m_min (56-59) | (213,48) 40×63 | `#0000ff` (×, top): pref `exitView=true` → controlView closes the skin. `#0033ff` (−): pref `minimizeView=true` → controlView minimizes. | "Close", "Minimize" |
| buttongroup m_full (61-64) | (213,282) 40×63 | `#0000ff` (⧉): `view.returnToMediaCenter()`. `#0033ff` `btnShutter` (◎): `shutter_close.wav` + `toggleShutter()`. | "Return To Full Mode", "Close Shutter" |
| slider `seek` (66-69) | (38,195) 105×9, **`visible="false"`** | Hidden. It exists only so its `value_onchange` drives `drawSeekDigits`. It is also bound to keys and tooltips. | — |
| time digits `time1..time4` (72-96) | in subview (112,106): `time1` clip 13 px at x 0, `time2` 12 px at x 12, `time3` 16 px at x 22, `time4` 16 px at x 35 | Click any digit: `SetTimeShowState()` toggles elapsed/remaining (pref `seekStatus`). | `timeElapsed` / `timeRemaining` tooltip ("Click to show remaining time" / "…elapsed time") |
| `timeSign`, `timeDash` (74-79) | inside `visible="false"` subviews, `image=""` | Never visible. So **remaining time shows no minus sign**. | — |
| `playbackAnim` (98) | (302,34) | Decorative antenna flicker | — |

### mainView, `mainBackGroup2` (shutter-closed state only)

| element | position | action |
|---|---|---|
| m_close group (102-105) | (199,55) 46×61, map `m_close_map.png` | `#0000ff` close (exitView), `#0033ff` minimize |
| m_shutter group (106-109) | (199,278) 46×60 | `#0000ff` return to full mode. `#0033ff` **open shutter**: `part07` + `toggleShutter()`. Its tooltip says "Close Shutter" (a bug; `locOpenShutter` "Open Shutter" exists but is unused). |

### metaView

| element | action |
|---|---|
| logo button (141), (12,12) `m_logo_no` / `m_logo_hov.png` | `click.wav` + `player.launchURL('http://www.alienware.com/')`. Tooltip "Visit Alienware.com". |
| text `metadata` (154) | Scrolling now-playing text. `passThrough`. |
| slider `seek2` (157-160) | Thumb `seek_thumb.png`. Drag end sets `currentPosition`. Arrow keys ±10 s. Its tooltip shows "m:ss / duration". `value_onchange` → `drawSeekDigits2`. |
| close (165) | `onViewClose('metaViewer')` |
| resize grip (167) | `view.size('right')`. Arrow keys ±20 px via `onViewResize`. |
| `time21..time24` (172-189) | Click → `SetTimeShowState2()`. This shares pref `seekStatus` with the main view. |

### eqView

| element | action |
|---|---|
| reset (212) | `eq.reset(); player.settings.balance=0` |
| `btnSoundFx` (213), sticky; `down="jscript:if('false'==theme.loadPreference('soundFX')) btnSoundFx.down=true;"` | `toggleSkinFx()` |
| `btnXfade` (214), sticky, `down=wmpprop:eq.crossFade` | `toggleXfade()`: flips `eq.crossFade` and sets `crossFadeWindow=7000` |
| close (216) | `onViewClose('eqViewer')` |
| `eq1..eq10` (220-229) | vertical, thumb `eq_thumb.png` / `eq_thumb_do`, min −14 / max 14. Tooltips 31hz, 63hz, 125hz, 250hz, 500hz, 1khz, 2khz, 4khz, 8khz, 16khz. |
| prev / next preset (231-232) | `eq.previousPreset()` / `eq.nextPreset()` |
| `eqPresetText` (247) | `wmpprop:eq.currentPresetTitle` (Tahoma 8 bold, black) |
| `balance` (234) | −100…100. Its tooltip shows the value. |
| `btnSrs` (236) sticky | `setSrsEffect()` toggles `eq.enhancedAudio` |
| speaker (237) | `toggleSpeaker()` cycles `eq.speakerSize` 0→1→2→0. Enabled only while SRS is on. |
| `speakerText` (242) | image `speaker_{eq.speakerSize}.png`: 0 = "HEADPHONES", 1 = "NORMAL SPEAKERS", 2 = "LARGE SPEAKERS". Tooltip `wmpprop:eq.currentSpeakerName`. |
| `wowEffect`, `truBass` (239-240) | 0–100; `thumbDisabledImage` used when SRS is off |

### plView

Controls: shuffle (294), repeat (295), album art (296), CD rip (297) buttons; close (301); search editbox (338) plus search button (340, disabled until text is entered; Enter key searches); `plListBox1` (344, select → `getSelPlaylist`, double-click → `playSelPlaylist`); `plListBox2` (346, drives); `playlist1` / `playlist2` (325/330); "Rip Music" / "Abort Copy" text buttons (316/319). The rip buttons move by 1 px on mouse-down (inline `left=1;top=4`). Resize grip (363).

### visView

- prev/next buttongroup (401-404): `vis_set_*`, map `vis_set_map.png`, plus `click.wav` on the group.
- Close (408).
- Rating stars: `blankRateN`, `rateN`, `autoRateN` (419-441). Clicking calls `rateSong('10'|'40'|'60'|'80'|'99')`.
- Effects (449).
- Resize grip (456).

### videoView

- zoom (492): cycles 75/100/150/200 % and snaps the window.
- Close (496): **stops playback**.
- Drawer toggle (509).
- 4 reset labels plus 4 sliders, brightness / contrast / saturation / hue, −127…127 (517-531).
- Resize grip (538): also saves size, sets `vidSnapper=false`, zoom 50.

---

## 7. Media features

- **Playlist** (`playlist1`, wms:325-328): columns `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;UserRating=Rating;Bitrate=Bitrate;duration=Length;`. Item editing and column sorting are on. Background `pl_background.png`. Colors are set in `formatPlColors()` (js:987-1021):
  - background `#2e2e2e`, foreground `#000000`
  - playing item: text `#ffffff` on `#30A3FF`
  - selected: `#000000` on `#B5B8BF`; selected without focus: on `#D1D3D8`
  - disabled: `#666666`
  - Column resize modes are set at js:937-953.
- **Library list** `plListBox1` (`fillListBox`, js:1066-1122):
  - Entries: "Now Playing", one "Drive X: <CD name>" per CD drive, then every `playlistCollection.getAll()` title (auto-playlists such as "All Music", "All Video", genres…).
  - Picture playlists ("All Pictures", "Pictures rated 4 or 5 stars", "Pictures taken in the last month") are deleted with fragile index math.
  - Selecting an entry loads it into `playlist1` (`getSelPlaylist`, js:1178-1233). "All Music" and "All Video" use `mediaCollection.getByAttribute("MediaType",…)`.
  - Double-click plays it and renames the current playlist (js:1235-1259).
  - `resizeListBox` sizes the list at 14 px per row (js:1125-1144).
- **Search** (`onMlSearch`, js:1409-1434): a case-insensitive substring match over Author, Title, WM/AlbumTitle, WM/AlbumArtist and WM/Genre across the whole library, producing a new temporary playlist.
- **Info line** (`updatePlInfo`): "N Items in <list>" plus total size (MB/GB from FileSize) or "CD Drive". The texts `plNameText` / `plCountText` are in **hidden** subviews (wms:355-360), so the line is computed but never shown.
- **CD rip**: `playlist2.copy()` / `abortCopy()` with status messages from `locNoAudioCd` / `locReadyRipCd` / `locNoItemCd`.
- **Album art**: `WMPImage_AlbumArtLarge`, refreshed on `currentMedia_onChange`.
- **Equalizer**: 10 bands (31 Hz–16 kHz), ±14 dB, presets via prev/next with the title text, balance, SRS WOW (`enhancedAudio`), TruBass and WOW levels 0–100, speaker size, crossfade with a 7 s window.
- **Visualization** (`visEffects`, wms:449-451):
  - `windowed=false`, `effectCanGoFullScreen=false`.
  - `currentEffectType` and `currentPreset` are bound to `mediacenter.effectType` / `effectPreset`, so it uses whatever effect WMP last had. No specific preset is hard-coded. They are saved back on close (js:1732-1737).
  - The effect name bar shows `"<currentEffectTitle> - <currentPresetTitle>"` (js:1884-1894).
  - Overlay: "artist" (12 pt) / "title" (14 pt bold), plus a rating area with labels "Rate Song", "Rated", "Rating", "Auto Rated", and "There are no items in playlist" when the list is empty.
  - Rating logic is in js:1795-1868. `UserRating` and `UserEffectiveRating` (0–99) are scaled ×0.05 to stars. Clicking writes `UserRating` 10/40/60/80/99.
- **Video**:
  - `video` element `videoWin`: `fullScreen="true"` (attribute), `maintainAspectRatio`, `stretchToFit`, `shrinkToFit`, black background.
  - Zoom `mediacenter.videoZoom` cycles 75 → 100 → 150 → 200 → 75 % (js:1990-2005).
  - **SnapToVideo** sets view size = source size × zoom + (46, 225) (js:2028-2038).
  - A manual resize stores `videoWidth`/`videoHeight` and `vidSnapper=false`, after which the zoom tooltip reads "Click To Set Video Size".
  - Idle (no media) shows `vidBack` (Alienware plate) fading in over 400 ms, and the view resets to 341×412 (js:2078-2088).
  - The zoom tooltip is built from `vidZoomIn` + current + `vidZoomMid` + next + `vidZoomOut`, giving "Change Video Size - Current: 100% - Next: 150%".
  - Video settings: `videosettings` `vidset` with brightness / contrast / saturation / hue, −127…127. Clicking each label resets that value to 0.
- **Metadata** (metaView `updateMetadata`, js:568-636):
  - On `status_onChange` while `openState==13`: `"<status>[ - <author>] - <name> / <playlist name>"`, scrolling if wider than the field.
  - On `currentPlaylist_onChange`: `"[<author> - ]<name> / <playlist>"`, not scrolling.
  - When not open: empty.
- **Time display** (both are filmstrip clipping):
  - main: `drawSeekDigits` (js:467-491). It sets `time4.left = -(s%10)*16`, `time3.left = -((s%60)/10)*16`, `time2.left = -(min%10)*12`, `time1.left = -(min/10)*13`. Strips: `time_1.png` 130×16, `time_2.png` 120×16, `time_3.png` 160×16, `time_4.png` 160×16. Format MM:SS. The colon is painted in the background art. ≥100 min scrolls off the strip (blank).
  - meta: `drawSeekDigits2` uses 12/15/11/12 px with strips `time2_1..4.png` (13 px tall).
  - Remaining mode: `duration − position`, with no sign shown.
  - Default `seekStatus` is `'false'` (elapsed). If no playlist is loaded the digits do not update.
  - Seek tooltip: `"[HH:]MM:SS / <DurationString>"`.

---

## 8. Easter eggs & hidden behaviors

I searched exhaustively: every handler, key code, timer, binding, hidden element, unused asset, Thumbs.db, and string-built filename. There is **no** secret click-sequence or typed-word egg. The hidden behaviors are:

1. **The cinematic boot intro itself ("CODENAME: INVADER")** (js:15-66).
   - Trigger: load the skin while nothing is playing.
   - It is a 35 s, 568-frame "top secret Alienware prototype boots up" sequence with fake system checks: TOP SECRET / CODENAME: INVADER → INITIALIZING; HOLOGRAPHIC MEDIA ENGINE DIAGNOSTIC → COMPLETE; ADVANCED ANTI-GRAV PROPULSION SYSTEMS → ONLINE; SUBSPACE AUDIO RECEPTORS → RECEIVING; WIRELESS NEURAL TRANSMITTER → CONNECTING.
   - A 7-part music score accompanies it.

2. **Intro auto-skip** (js:23).
   ```js
   else if(frameCount==568||player.playState==3||player.openState==12)
   ```
   Trigger: start playback (or have media already playing or opening) at any point during the intro. The pod jumps instantly to the open player. The music segment that is already playing keeps going.

3. **"Short silent intro" when skin sounds are off** (js:19-22).
   ```js
   if(frameCount==0&&"false"==theme.loadPreference("soundFX"))
   {
       frameCount = 362;
   }
   ```
   Trigger: EQ window → sound-FX button off, then reload the skin. Only the final spin and shutter opening play (f363–568, ≈13 s). The tooltip claims it turns off the "Intro Animation", but it actually only shortens it.

4. **Shutter = replay of the intro tail** (js:68-100; wms:63, 108).
   - Trigger: click ◎ (lower right capsule).
   - The pod animates closed, playing frames 567→486 with `shutter_close.wav`. Clicking again reopens it with frames 487→568 and the intro's final music cue (part07). This is the only way to hear part07 again without reloading.

5. **Hidden second volume control: the drum knob** (wms:43-45).
   - The ribbed black cylinder in the middle of the pod is `customSlider id="volume2"`. Dragging it vertically changes volume, and it **visibly rotates** (16 frames).
   - It has no hover cursor (`cursor="default"`) and `tabStop="false"`, so it is easy to miss.

6. **Hidden antenna "playing" light** (wms:98; js:371-380).
   - The antenna's light strip flickers (25-frame GIF, 90 ms) only while audio is playing and the shutter is open.
   - It is hidden in pause, stop, intro and shutter states.

7. **Winamp-style hotkeys in every view** (`onHotKeyPress`, js:863-892; wired via `onKeyPress` on controlView, mainView, metaView, eqView, plView, visView and videoView). `event.keycode` is a character code; lower and upper case both work.

   | key | code | action |
   |---|---|---|
   | z / Z | 122 / 90 | previous |
   | x / X | 120 / 88 | play |
   | c / C | 99 / 67 | pause |
   | v / V | 118 / 86 | stop |
   | b / B | 98 / 66 | next |
   | l / L | 108 / 76 | `openMediaFile()` |

   **L is broken**: it calls `openMediaFile()` with no argument, so `media=='file'` is false and nothing happens. NVIDIA's copy passes `'file'`.

8. **Keyboard nudges.**
   - Focused volume slider: ←/↓ −5, →/↑ +5 (js:757-781).
   - Focused seek bar: ±10 s (js:783-807), only when `openState==13`.
   - Focused resize grips: arrow keys resize by ±20 px (js:894-914).
   - The search box searches on Enter (js:1378).

9. **Click the time to flip elapsed/remaining.**
   - Main and meta digits share pref `seekStatus`, so flipping in one view flips the other's logic. The other view's display only refreshes on its next tick.
   - Remaining time shows no minus sign, because `timeDash` has an empty image inside a hidden subview.

10. **Alienware logo link.** In metaView, clicking the "ALIENWARE" logo opens `http://www.alienware.com/` (wms:141).

11. **Video window behaviors.**
    - It auto-opens when a video item plays (js:259-262).
    - visView auto-closes when video plays (js:1746-1749).
    - The video view auto-closes when audio plays (js:2054-2057).
    - **Closing the video window stops playback** (js:827-831).
    - "Snap to video" zoom cycles 75/100/150/200 % and resizes the window to fit.

12. **Ratings from the visualizer.** Hovering the top-right of the vis window reveals 5 stars. "Auto Rated" stars show WMP's computed `UserEffectiveRating`, and clicking writes `UserRating`.

13. **Picture playlists are hidden** from the library list (js:1094-1108).

14. **Template leftovers and dead code**, all from the shared TheSkinsFactory engine:
    - The tooltips `locShowInfo` / `locHideInfo`, "Show/Hide **Alienware Information**" (wms:119-120), and the prefs `infoViewer` / `remoteCallInfo` → `toggleView('infoView',…)` (js:158-161, 205-209). Alienware Teleport has an "About Alienware" infoView; this skin has **no** `infoView` and no button sets `remoteCallInfo`. It is an unreachable "Alienware Information" panel. If ever triggered, `theme.openView('infoView')` would fail.
    - `vidRemoteView` / `remoteCallVidRemote` / `remoteCallVidRemoteStart` / `vidRemoteViewer` (js:210-232): from NVIDIA's floating video remote. That view does not exist here. Note that js:229-232 runs every 100 ms; it is harmless because `vidRemoteViewer` is never "true".
    - Unused tooltips: `locHideBars` / `locShowBars` ("Hide/Show **Bars Visualization**", wms:123-124), hinting at a cut bars visualizer. Also `locOpenShutter` / `locCloseShutter` / `locOpenShutter2` ("Close Outer Shutter"), hinting at a cut two-stage shutter.
    - Unused functions:
      - `checkforVid` (103-132), `onFastFwd` / `onRewind` (400-418)
      - `onVolInc` / `onVolDec` (420-449): these reference the missing `btnVolUp` / `btnVolDown`
      - `fixSeek` (719-725): references the missing `screenTrackTime`
      - `test()` (1162-1175), `eqKey` / `sliderKey` (1677-1704)
      - `setPresetText` (1706-1710): would set `presetText.image='eq_<preset>.png'`, a cut graphical preset name with no such images
      - `updateMetadata2` (commented at 1960)
    - Prefs written but never read: `albumArtOn`, `albumArtOff` (js:1051, 1062), `searchPl`.

15. **Unused assets** (no reference in .wms/.js; filenames built by string concatenation were accounted for: `intro_anim_f{N}` and `speaker_{0,1,2}` are used).
    - `meta_back.png` 349×40: a flat one-piece mockup of the metaView bar (ALIENWARE plate plus blue seek glow).
    - `m_bot_dis.png`: a disabled-state transport panel, never used.
    - `eq_set_no/hov/do/map.png`: a commented-out 3-button group (reset / skin-sound / crossfade) at wms:204-210, replaced by individual buttons.
    - `pl_set_no/hov/do/map.png`: a commented-out shuffle / repeat / album / rip group at wms:282-291.
    - Referenced but **missing**: `pl_copy_right.png` (wms:308, active, renders blank), plus the commented `pl_copy_left.png`, `pl_dropdown*.png`.
    - `Thumbs.db` and `png24/Thumbs.db`: Windows thumbnail caches. Their contents match the shipped files and reveal nothing extra.

16. **Binding typos that change behavior.** These are not eggs, but the runtime must reproduce them:
    - `visEffects visible="wmppprop:visFrame.visible"` (wms:451, triple "p"): treat it as visible = true.
    - `visMeta`/`visRating visible="wmpprop:mainModeVis.visible"`: `mainModeVis` does not exist in this skin (copied from NVIDIA); treat as true.
    - `playlist1 visible="wmpprop:plMode.visible"`: `plMode` does not exist; treat as true.
    - metaView digits `visible="wmpprop:mainBackGroup1.visible"`: that is a cross-view reference; treat as true.

---

## 9. Runtime requirements

**Theme / view API**
- `theme.openView(id)`, `theme.closeView(id)`
- `theme.currentViewID = "controlView"`
- `theme.loadPreference(key)`: returns the string `"--"` when the key is unset
- `theme.savePreference(key, value)`: stores strings; booleans and numbers are coerced to strings
- `theme.playSound(file)`
- `theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')`
- **Case-insensitive member names**: the script calls `theme.loadpreference` and `theme.savepreference`.
- `view.width`, `view.height` (read/write; strings from prefs are assigned)
- `view.minWidth`, `view.minHeight`
- `view.timerInterval` (0 = stop) with `onTimer`
- `view.close()`, `view.minimize()`
- `view.size('right'|'bottomright')`: starts an interactive resize drag
- `view.returnToMediaCenter()`
- View events: `onLoad`, `onClose`, `onResize`, `onKeyPress`, `onTimer`

**Player**
- `player.playState`: 2 = paused, 3 = playing, 8 = media ended
- `player.openState`: 12 = MediaOpening, 13 = MediaOpen
- `player.status`, `player.URL`, `player.fullScreen`
- `player.controls`: `play`, `pause`, `stop`, `next`, `previous`, `currentPosition` (r/w), `isAvailable("Stop")`
- `player.settings`: `volume`, `mute`, `balance`, `getMode` / `setMode('shuffle'|'loop')`
- `player.currentMedia`:
  - `duration`, `DurationString`, `name`
  - `getItemInfo("author"|"UserRating"|"UserEffectiveRating"|"FileSize")`, `setItemInfo("UserRating",v)`
  - `ImageSourceWidth` / `imageSourceWidth` / `imageSourceHeight` (case variance)
- `player.currentPlaylist`: `count`, `Name` (r/w)
- `player.playlistCollection`: `getAll()`, `getByName()`
- `player.mediaCollection`: `getAll()`, `getByAttribute`, `getMediaAtom`; items use `getItemInfoByAtom`
- `player.cdromCollection`: `Count`, `item(i)` with `.driveSpecifier` and `.Playlist`
- `player.newPlaylist("","")`, `.appendItem`
- `player.launchURL(url)`

**Player event attributes**
- `PlayState_onchange`, `OpenState_onchange`, `currentPlaylist_onChange`, `status_onChange`
- `CdromMediaChange`, `modeChange`, `PlayStateChange`, `currentMedia_onChange`, `currentEffectType_onchange`

**mediacenter**
- `effectType`, `effectPreset`, `videoZoom`

**Element types**
- `subview`: `backgroundImage`, `backgroundTiled`, `transparencyColor`, `resizeBackgroundImage`, `alphaBlend`, `passThrough`, zIndex. **Subviews must clip their children**; the digit filmstrip depends on it.
- `button`: image / hover / down / disabled / hoverDown, `sticky`, `down`, `upToolTip` / `downToolTip`, `cursor`, `tabStop`
- `buttongroup` + `buttonelement` / `prevelement` / `stopelement` / `nextelement` / `playelement`: per-pixel `mappingImage` hit-testing by exact `mappingColor`. Each element's `hoverImage` / `downImage` is shown only within that element's mapped pixels.
- `pausebutton`
- `customSlider`: `image` filmstrip; the frame count is derived from the `positionImage` size; the value comes from the grayscale map pixel under the cursor (non-gray = no hit)
- `slider`: `thumbImage` / `thumbDownImage` / `thumbDisabledImage`, `borderSize`, `direction`, `slide`, `onDragEnd`, `onPositionChange`, `value_onchange`
- `text`: `scrolling`, `scrollingDelay`, `scrollingAmount`, `textWidth`, `hoverForegroundColor`, `disabledForegroundColor`, `passThrough`, `justification`, `fontFace` / `fontSize` / `fontStyle` / `fontWeight`
- `editbox`
- `listbox`: `appendItem`, `deleteAll`, `deleteItem`, `getItem`, `selectedItem`, `itemCount`, `selectedItem_onChange`, `onDblClick`
- `playlist`: `columns`, `setColumnResizeMode`, colour properties, `playlist`, `copy()`, `abortCopy()`, `checkboxesVisible`, `playlist_onChange`
- `equalizerSettings`, `effects`, `video`, `videosettings`

**Element methods and events**
- `alphaBlendTo(alpha, ms)`, `moveTo(x, y, ms)`
- `onEndMove`, `onEndAlphaBlend`
- `onMouseOver` / `Out` / `Move` / `Down` / `Up`, `onFocus` / `onBlur`, `onKeyDown` / `onkeyup`

**Bindings**
- `wmpprop:obj.prop`: two-way property binding, including element-to-element (`wmpprop:playlist2.visible`, `wmpprop:plLeftCenter.top`)
- `wmpenabled:player.controls.pause`
- `jscript:expr` for computed geometry: `jscript:view.width-96`, `jscript:plCopySub.width-43`. These must re-evaluate on resize, or follow the `horizontalAlignment` / `verticalAlignment` stretch/right/bottom/center rules.
- Elements with `horizontalAlignment="center"` and no `left` (`f_top_mid`, `f_bot_mid`, the drawer and its button) are evidently expected to sit centered. Treat center alignment as "centered in parent" and keep it centered after `moveTo(0,y)`.

**JScript quirks to support**
- Inline handlers run with the **element as scope**, like `with(element){…}`: `onMouseUp="toolTip='Volume'"`, `onMouseDown="left=1;top=4"`, `onClick="player.settings.setMode('shuffle',down)"`, `value_onchange="eq.gainLevel1=value"`.
- `wmpprop:` and `jscript:` prefixes inside event code are parsed as JS **labels**, for example `value_onchange="wmpprop:player.settings.volume = value;…"` and `onClick="jscript:player.launchURL(…)"`. That is legal JS.
- The `down` attribute evaluates a statement, not an expression: `jscript:if(...) btnSoundFx.down=true;`.
- `eval` on element ids: `eval(button + ".upToolTip = locHide" + tip + ".toolTip")`, `eval("autoRate"+x+".visible='true'")` (assigns the **string** `'true'` to `visible`; the runtime must coerce it), `eval("speakerText.image='speaker_"+n+".png'")`.
- All element ids, and the hidden `loc*` text elements used as a string table, are globals inside the view's script scope. Each view gets its **own** instance of `awi.js` globals, so `frameCount` and the others are per-view.
- The global `event` object (`event.keycode`/`keyCode`, both casings) is used inside `onHotKeyPress()`, which takes no parameter.
- Case-insensitive COM members: `currentmedia`, `foregroundcolor`, `Count`/`count`, `Name`/`name`, `Playlist`/`playlist`.
- Implicit globals: `seconds`, `frame`, `vol`, `metaString`, `x`, `i`, `tsize`, `nextZoom`.
- Octal-looking `seekHours==00`.
- `!player.currentMedia.ImageSourceWidth>0` precedence (`(!w)>0`).
- `introStatus = !introStatus` on a number.
- Attribute names are case-insensitive: `resizAble`, `downToolTIp` (wms:236), `upTooltip`, `zindex`.

**Preferences used**
`soundFX`, `seekStatus`, `exitView`, `minimizeView`, `vidViewer`, `plViewer`, `eqViewer`, `visViewer`, `metaViewer`, `infoViewer`, `vidRemoteViewer`, `remoteCallMeta`/`Pl`/`Eq`/`Vis`/`Info`/`VidRemote`/`VidRemoteStart`, `metaWidth`/`metaHeight`, `plWidth`/`plHeight`, `visWidth`/`visHeight`, `videoWidth`/`videoHeight`, `vidSnapper`, `drawerStatus`, `albumArt`, `albumArtOn`, `albumArtOff`, `loadList`, `loadCopyList`, `searchPl`, `selectAudioCd`.

**Inter-view messaging**
Buttons in mainView only write prefs. `controlView`'s 100 ms timer reads them and opens or closes views, then resets the flag. The port can keep this pattern, with the prefs store shared across views of the skin, or patch the buttons to call `toggleView` directly.

**Fonts**
Tahoma 8–9, Verdana 8, Arial 8; vis overlay text is the default face at 12/14 pt. Colours: `#00A1FF` metadata, white vis text.

**Not used**
`clippingColor`, `clippingImage`.

---

## 10. Web port notes

**Risks / non-direct mappings**
1. **Intro asset weight**: 568 × ~96 KB PNG ≈ 53 MB.
   - Convert to a single **sprite-sheet video**: WebM VP9 with alpha (Chrome/Firefox) plus HEVC-alpha MOV or animated AVIF/WebP for Safari. Or use lossy WebP with alpha per frame, about 10–20 KB each, so 6–10 MB.
   - Bake the magenta key into real alpha at build time (shared rule for every `transparencyColor="#ff00ff"` asset).
   - Frames 1–485 are needed only for the intro; preload them lazily after the main art. The shutter only needs 486–568 (83 frames); ship those as a separate small sprite.
   - Concatenate the 7 WAV parts (6.9 MB) into one Opus/AAC file (≈0.5 MB) with cue offsets. Better still, drive `frameIndex = f(audio.currentTime)` so picture and score never drift. Keep part07 also as its own clip for the shutter.
2. **Intro skip in a carousel**: the original skips the intro whenever audio is playing. When the user switches skins mid-song the intro will never show. Offer a per-skin patch ("play intro on skin switch, duck the music" or "first switch only"), and otherwise default to faithful behavior. Browser autoplay rules mean the intro audio must start from the user's carousel click.
3. **Multiple floating views**: main, meta, eq, playlist, vis and video are separate OS windows in WMP. Render them as draggable absolutely-positioned panels on the stage, persisting position. `view.size()` must become a pointer-drag resize. `view.minimize` and `returnToMediaCenter` should map to app-level actions (collapse the skin, or exit to the app's default UI).
4. **"Video" semantics with YouTube**: every YouTube item is technically video. If `ImageSourceWidth` reports >0, the video window will auto-open, the vis window will auto-close, and closing the video window **stops playback**. Expose `ImageSourceWidth=0` by default (audio-first) and only report video dimensions when the user opts into the video pane. Otherwise visView becomes unusable.
5. **Audio DSP is impossible on the YouTube iframe**: EQ bands, balance, SRS WOW/TruBass, speaker size and crossfade can only be cosmetic. The iframe API only exposes volume and mute. Keep the state (`eq.*` values, presets list, `currentPresetTitle`) so the UI behaves. Crossfade could be faked with two players.
6. **CD / library / file features**: CD drives, rip, `theme.openDialog`, `mediaCollection` atoms and "Pictures" playlists need replacements:
   - `openDialog` → a YouTube search / URL input
   - cdromCollection → empty
   - mediaCollection → our library index
   - ratings → local store
7. **launchURL**: `www.alienware.com` is still a live domain (now Dell-owned). Open it in a new tab.
8. **Timer fidelity**: WMP's 50 ms timer is effectively ~62.5 ms. Use 62.5 ms for the intro and shutter, or audio-clock sync.
9. **Visualization**: simulate (no samples). Map `effects` to a canvas visualizer list with "effect title – preset title" names.

**Where Artist → Album → Song browsing fits**
In **plView's left column**: `plListBox1` (102 px wide, under the search box at 21,141 and the album-art tile at 23,34). It already lists "Now Playing", "All Music" and playlists, and selecting an entry fills `playlist1` (the right-hand grid). Add "Artists" / "Albums" entries that drill down inside the listbox (with a "‹ Back" row), or repurpose `plLibText` ("Media Library") as a breadcrumb. The grid shows the songs, the search box already does library search, and album art is shown in the left tile.

---

## Port notes

Hand-port in `components/skins/alienware-invader/` (December 2026): `index.tsx` (windows, prefs, sounds), `main-view.tsx` (intro + shutter state machine, controls), `frames.tsx` (intro frame streaming + canvas), `digits.tsx` (LCD time strips), `meta-view.tsx`, `eq-view.tsx`, `side-views.tsx` (playlist + visualization bezel).

Album window: the visualization window's silver bezel, close button and ◀ ▶ pair, which flip between the info page and the zoomed cover (`side-views.tsx` `AlbumView`), 360×300 (min 331×277) left of the pod (where the closed-by-default EQ also opens), opened by clicking the metadata bar's scrolling title (the pod itself has no now-playing text; the bar opens from the pod's first top button). That title's click area is cut to its first line (15 px of WMP's 30) so the LCD time under it keeps its click. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

### What was ported

- **mainView**: `toggleShutter()` statement for statement (intro, intro skip, short silent intro, shutter close 567→486 and reopen 487→568), both button groups, the pause button, both volume controls, the four-strip LCD time with the elapsed/remaining flip, the antenna playback animation, close / minimize / return-to-full-mode (mapped to `windowManager`).
- **metaView**: logo link, scrolling metadata (`updateMetadata` status/playlist variants), `seek2` with the "[HH:]MM:SS / duration" tooltip and ±10 s arrow keys, the second time readout (shares `seekStatus`), width-only resize (`view.size('right')`, arrows ±20 px). Slices stack in WMP document order, which hides the glare slices at minimum width exactly as in WMP (matches the unused `meta_back.png` mockup).
- **eqView**: ten bands, preset prev/next + title, reset (also balance 0), balance, SRS WOW toggle (labels fade 300 ms to alpha 255 / 100), speaker cycle with the `speaker_N.png` label, TruBass / WOW sliders with the disabled thumb, crossfade, and the skin-sounds button. Sticky buttons swap their down art to the hover art while on, as `toggleSkinFx` / `toggleXfade` / `setSrsOn` do.
- **plView**: the full bezel (stretch / centre slices around the 331×277 design size), shuffle / repeat / album-art sticky buttons, album art (the album's cover), search box + button (disabled until text is typed, Enter searches), the `plListBox1` list, and `PlaylistControl` in `plFrame` styled with `formatPlColors()` (playing #30A3FF / white, selected #B5B8BF, Tahoma 8).
- **visView**: bezel, prev/next preset group (name bar fades in 200 ms on hover/click, out 500 ms), the artist/title and rating overlays (fade in 200 ms on mouse move over the visualizer, out 400 ms on mouse out), the five clickable rating stars with "Rate Song" / "Rated" / "Rating".
- **Hotkeys** Z/X/C/V/B everywhere.
- **Sounds**: every `checkSoundPref` call, gated on the `soundFX` pref.

### Intro timing and streaming

- Frames advance on a wall-clock grid of **62.5 ms** (WMP's 50 ms timer rounded up to 4 × 15.6 ms ticks), which is the rate the seven music cues were tuned against. Each frame step runs `toggleShutter()`, so the cues fire at frames 1, 107, 160, 226, 299, 363 and 493 exactly as in the script; a throttled tab catches up by running the missed steps (up to 32 at a time).
- The 568 WebP frames (11 MB) are not part of the skin's preload. `frames.tsx` streams them in playhead order, six at a time, from the intro's first frame (1, or 363 with sounds off). The intro waits only until the next 64 frames (~1.3 MB, 4 s) are in; after that a frame that hasn't arrived simply leaves the previous one on screen while the clock and music carry on. Once the intro ends or is skipped, only frames 486–568 (the shutter) are still fetched.
- Frames are drawn on a `<canvas>` so streaming never blanks the pod. While it animates the whole 406×380 frame drags the window; at rest (open pod, closed pod) only the pod's own pixels do, via shape regions added to the importer config (`shapes: ["main_back.png", "png24/intro_anim_f486.png"]`).

### Easter eggs and hidden behaviours implemented

1. **"TOP SECRET / CODENAME: INVADER" boot intro** with its seven-part score: load the skin with nothing playing and click to power on.
2. **Intro auto-skip**: start playback (or load the skin while music plays) and the pod jumps straight to the open player; the music part already playing keeps going.
3. **Short silent intro**: EQ window → skin-sounds button (second button, tooltip "Turn Off Skin Sounds Intro Animation"), then reload or switch back to the skin. Only frames 363–568 play, silently, and they don't wait for the first click.
4. **Shutter replays the intro's tail**: the ◎ capsule (bottom right) closes the pod over frames 567→486 with `shutter_close.wav`; the capsule on the closed pod reopens it over 487→568 with part 07. Its tooltip still says "Close Shutter" (original bug kept).
5. **The drum is a second volume control**: drag the ribbed cylinder up/down; it turns through 16 frames. Default cursor and no tab stop, like the original.
6. **Antenna light**: the antenna's strip flickers only while playing with the pod open.
7. **Click the time** (main or meta readout) to flip elapsed/remaining; both windows share the setting. No minus sign in remaining mode (the original's `timeDash` is an empty image).
8. **Logo link**: the ALIENWARE plate in the meta bar opens alienware.com, via `https://web.archive.org/web/2005/http://www.alienware.com/`.
9. **Broken L hotkey**: L does nothing, as in the original (`openMediaFile()` without its argument).
10. **Keyboard nudges**: focused volume slider ±5 (and unmute on any key), focused meta seek bar ±10 s, focused resize grips ±20 px.

### Deviations

- **Before the first click** the window shows the intro's first frame (frame 363 with sounds off) as a poster; WMP showed an empty window for the first 500 ms.
- **Intro start waits for frames** (see above); WMP started at 500 ms regardless.
- **"Open Media File"** opens the playlist/library window instead of a file dialog.
- **Library list**: `plListBox1` lists "Now Playing" plus every album in the library; double-click (or Enter, or tap) plays it. Single-click only selects (the kit's playlist grid can't be pointed at another album from outside). Search filters that list to albums whose artist, album or song titles match, rather than building a temporary playlist.
- **Ratings** are kept per song in the skin's prefs (`rating:<videoId>`). There is no WMP auto-rating, so "Auto Rated" never appears.
- **Left out**: the video window and its settings drawer (music plays as audio), CD rip mode (the rip button is drawn but inert), the dead `infoView` / `vidRemoteView` references.
- **Slider thumbs**: the kit slider shows the "down" thumb on hover as well as while dragging (WMP: only while dragging).
- **View sizes** of the meta, playlist and vis windows aren't remembered across sessions (`metaWidth`, `plWidth`, ...): the kit window doesn't persist sizes.

### Kit gaps worked around locally

- `frames.tsx`: progressive frame-sequence loader and canvas frame player (the kit only has all-up-front preloading).
- `main-view.tsx`: a drift-free, catch-up view clock (the kit's `useViewTimer` is a plain `setInterval`).
- `meta-view.tsx`: width-only window resize (`view.size('right')`); the kit's grip resizes both ways.
- `index.tsx` CSS: `cursor: default` for the drum slider and `opacity: 1` for disabled sliders (the kit slider has no `cursor`, `thumbDisabledImage` or `thumbDownImage` props), and a light `color-scheme` for the playlist's album drop-down (the kit hard-codes dark).
- `main-view.tsx`: drops the drum slider out of the tab order after render (the kit slider has no `tabStop`).
- `side-views.tsx`: the vis prev/next group's mouse-out is caught by a wrapper's `onPointerLeave` because `GroupElement` has `onHover` but no leave callback.

### Not verified

- The intro's music cues against the picture by ear (the frame rate and cue frames were checked; sound output wasn't audible in the test browser).
- The intro with a slow network (the hold-last-frame path).
- Drag behaviour of the meta bar's width-only resize on touch devices.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `frames.tsx`'s module loader and canvas → kit `FrameSequence` / `FrameCanvas` (`components/wmp/frames`). `frames.tsx` now keeps only the frame constants and `INTRO` (frames 1–568, 406×380, `main_back.png` as extra frame `MAIN_BACK`, frames the playhead passed revisited from 486); `wantFrames` / `setPlayhead` / `bufferedAhead` → `INTRO.want` / `INTRO.setPlayhead` / `INTRO.bufferedAhead`.
- The drift-free catch-up view clock → kit `useCatchUpTimer(timer, clockRunning, toggleShutter, () => machine.timer, 32)` (`timers`).
- `digits.tsx`: the drawSeekDigits arithmetic → kit `seekDigits`, the cells → kit `DigitCell` (per-strip `step`, one accessible button per readout). `useSeekStatus` and the cell tables stay local.
- Drum slider: `CustomSlider cursor="default" tabStop={false}` replaces the CSS cursor override and the post-render tabIndex patch.
- EQ TruBass / WOW and the meta seek bar: kit `Slider` with `dimDisabled={false}` replaces the CSS `opacity: 1` override; TruBass / WOW use `thumbDisabled` (same 18×9 size as the thumb, so the same position) instead of swapping `thumb`. The meta seek bar's ±10 s keys moved from a wrapper div onto the slider's `onKeyDown`.
- Vis prev/next: the wrapper's `onPointerLeave` → `GroupElement.onLeave` on both buttons (moving straight from one button to the other still ends on the 200 ms fade-in).
- Logo link → kit `openArchived(2005, …)` (`links`).
- Kept local: the meta bar's width-only resize (`view.size('right')`, no kit equivalent); the bezel's resize grip (no role, arrow keys without preventDefault, art drawn by a separate passThrough layer, unlike kit `ResizeGrip`); the light `color-scheme` CSS for the playlist drop-down (kit `PlaylistControl` hard-codes dark); ratings in `rating:<id>` prefs; the "down thumb on hover" deviation (still `thumbHover`).
- Checked in the browser: the full intro (≈35 s at 62.5 ms a frame), shutter close (567→486, ≈5.1 s) and reopen, the short silent intro with skin sounds off (starts without a click, ≈13 s), volume and drum frames and a drum drag, the meta seek bar's ±10 s key with both readouts during playback, SRS off (disabled thumb, undimmed), the vis name bar fading in and out on the buttons, the logo URL; no console errors.
