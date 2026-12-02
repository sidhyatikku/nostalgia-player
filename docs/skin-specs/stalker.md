# STALKER — "S.T.A.L.K.E.R." WMP skin (TheSkinsFactory, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/stalker/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files analysed (UTF-8 copies): `text/STALKER/stalker_pl.wms` (465 lines), `text/STALKER/stalker.js` (1847 lines), `text/STALKER/preview.js` (14 lines, identical to WoW's). Assets: `skins/STALKER/` (133 files; 4 wav). Line refs: `wms:N`, `js:N`.

Shares the TSF multi-window template with WoW (controlView + preference mailboxes, same playlist/vis/video code). Differences: no colour modes; adds a radiation **shutter** over the dial, a Geiger-counter **needle meter**, a **mini spectrum "bars"** visualizer in the dial, **skin sound effects**, a separate floating **Video Settings** window (`vidRemoteView`), and all-customSlider LED controls.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `S.T.A.L.K.E.R.` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2005, THQ Inc.` |
| Header comment | "The Skins Factory … Stalker" |
| Theme concept | A "DGU-R1 TSF GEIGER UNIT" dosimeter from *S.T.A.L.K.E.R.: Shadow of Chernobyl* |

**Main window: 339 × 288** (`main_back.png` 339×288, magenta = cut-out). Preview `preview.png` 338×288.

### Views

| id | Declared size | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `previewView` (wms:11) | – | 0×0 | chooser thumbnail; `onLoadSkinPreview()` → `theme.currentViewID="controlView"` | WMP | – |
| `controlView` (wms:13-16) | – | invisible | controller; `onLoadSkin()` (js:86-115) reopens persisted views + `mainView`; `timerInterval=100`, `onTimer=checkRemoteViewStatus()` (js:124-181); hidden `<video>`; player state → `onChangeControlPlayerState()` auto-opens `videoView` for video media | theme load | pref `exitView` |
| `mainView` (wms:19-115) | 339×288 | 339×288 | Geiger-counter player; `timerInterval=800`, `onTimer=introStart()` (one-shot intro) | always | Close (pref `exitView`) |
| `eqView` (wms:118-171) | 332×250 | 332×250 (`eq_back.png`) | EQ, balance, SRS, **skin-sound toggle** | main dial `btnEq` → `remoteCallEq` | EQ close / toggle |
| `plView` (wms:174-271) | 407×250 min 407×250, resizable | saved `plWidth/plHeight` or min; height capped 500 (js:756) | playlist + library listbox + search + CD rip | dial `btnPl` → `remoteCallPl` | close / toggle |
| `visView` (wms:274-357) | 407×250, **min 355×218** | 355×218 unless saved `visWidth/visHeight` | visualization + overlays | dial `btnVis` → `remoteCallVis` | close / toggle / auto-closes when video plays |
| `videoView` (wms:360-408) | 407×250, min 355×218 | snaps to video×zoom + (26,69); 402×286 when idle | video | **auto** when playing media has `ImageSourceWidth>0` | close (**stops playback**) / auto-closes for audio |
| `vidRemoteView` (wms:411-437) | 288×156, not resizable | 288×156 | **floating Video Settings** (brightness/contrast/saturation/hue) | video window button `btnRemote` → `remoteCallVidRemote`; **auto-reopens** with the video window if it was open last time (`onLoadVid` → `remoteCallVidRemoteStart`) | its close button; auto-closed by controller whenever `vidViewer=="false"` |
| `infoView` (wms:440-460) | 407×250, min 355×215 | 355×215 | **empty stub** (frame + close only) — unreachable from UI (see §8) | only if pref `infoViewer=="true"` at load | close |

The view open/close protocol (mailbox prefs polled every 100 ms by the controller, `toggleView`, `onViewClose`, `exitView`/`minimizeView`) is identical to WoW (js:124-181, 616-637). Each view's `onLoad` saves `xxxViewer=true`.

---

## 2. Look

- **Main window**: a rugged olive-drab/gunmetal handheld dosimeter. Left side has a padded rubber grip with screws; top-right a stamped "DGU-R1 / TSF GEIGER UNIT" nameplate and a carry loop; bottom-right "SERIAL #: DGUXR…" etching and a vent grille. Centre: a round recessed **dial** with an amber "S.T.A.L.K.E.R. / SHADOW OF CHERNOBYL" display (text pale green #C7DAA2 Tahoma), ringed by **segmented LED arcs**: left arc = volume (labelled VOLUME), right arc = seek (SEEK), green→yellow→red. A dark ring of icon segments around the display (mute 🔈, info i, playlist, open, vis, EQ). Right side: an analogue **mSv/hr radiation meter** with a red/yellow scale and a needle. Outer ring of transport segments (prev, play, pause, stop, next) and window controls (–, ⧉, ×) at top-left of the ring. A small round knob at top-right (286,70) is the shutter switch.
- A glass highlight ring `m_glare.png` sits over the dial (zIndex 30, passThrough).
- **Shutter**: a steel radiation-trefoil cover over the dial; grey/unlit (`m_shutter_static.png`) at power-on, glowing yellow/orange trefoil when closed by the user (`m_shutter_static_2.png`).
- **Secondary windows**: dark olive military-panel 8-piece frames (`pl_*`/`f_*`), black inner panes, small olive pill buttons with pale-green icons in the top-left bezel, a small × top-right, and a centred bottom nameplate `f_mid.png` "DGU-R1 · TSF GEIGER UNIT".
- **EQ** (`eq_back.png` 332×250): dark instrument panel with LED-segment bar meters (amber/green LEDs), "BALANCE" with L/R, "DGU-R1 TSF GEIGER UNIT" plate, glare overlay `eq_glare.png`.
- **Video Settings window** (`vid_remote_back.png` 288×156): four LED bar sliders labelled BRIGHTNESS, CONTRAST, SATURATION, HUE.

---

## 3. States & modes

### 3.1 Shutter (dial cover)
Elements: `shutterSub` (wms:93, zIndex 40, at 75,68, 226×165, passThrough, initial bg `m_shutter_static.png`) with child `shutterStatic` (zIndex 19, `visible=false`); `mainBackGroup1` (zIndex 20: metadata, time, volume, dial ring buttons, seek, bars vis); `btnShutter` (wms:89, 286,70, 14×13, `m_shutter_{no,hov,do}.png`).

- **Power-on → open**: see §4.1.
- **Close** (`toggleShutter()` js:35-84, when `shutterStatus==true`): `shutterStatic.visible=true`; `mainBackGroup1.visible=false` (display, volume, seek, dial buttons disappear); `shutterSub.backgroundImage="m_shutter_close.gif"`; `shutterStatus=false`; tooltip → `locOpenShutter` "Open Shutter"; `shutterStatic.backgroundImage="m_shutter_static_2.png"` (yellow trefoil); `checkSoundPref('shutter2.wav')`.
- **Open** (when `shutterStatus==false`): `shutterSub.backgroundImage="m_shutter_open_2.gif"`; `shutterStatic.visible=false`; `mainBackGroup1.visible=true`; `shutterStatus=true`; tooltip "Close Shutter"; `shutter2.wav`.
- While closed, the outer-ring transport buttons and window buttons (`mainBackGroup2`, zIndex 25) stay visible and working (shutter is passThrough), and the needle meter stays live (the static_2 image is magenta over the meter).
- **Z-order intent**: the close/open GIFs end on a fully transparent frame; the designer clearly intends the static image to sit *under* the animating GIF (it is revealed when the GIF finishes). In literal WMP semantics a child subview draws above its parent's background, which would hide the close animation behind `m_shutter_static_2.png`. Recommended port behaviour: draw the GIF above `shutterStatic`.
- Race: clicking the knob during the first 800 ms (before `introStart`) desynchronises `shutterStatus` (introStart flips it again). Optional guard.
- Vestigial 2-stage shutter (commented block js:47-71): `m_shutter_close_1.gif`/`m_shutter_close_2.gif` (missing), `shutterStatus2`, tooltip `locOpenShutter2` "Close Outer Shutter" (wms:112) — an HL2-style outer shutter that was cut.

### 3.2 Needle meter (play state)
`mainPlaybackAnim` (wms:30, zIndex 31, 253,109, 35×94): `onChangeMainPlayerState()` (js:257-280): playState 2 (paused) → `m_play_idle.png`; 3 (playing) → `m_play_anim.gif`; when Stop is unavailable → idle + `time.value="00:00"`; 8 → return.

### 3.3 Playlist modes
Normal (Media Library) vs CD Rip mode (`btnCdRip`, `loadCopyPlaylist()` js:1206-1241) — same as WoW; leaving rip mode also calls `onPlStateChange()` to re-show now playing.

### 3.4 Vis overlays
Same as WoW: `visMeta`/`visRating` fade in 200 ms on mouse move, out 400 ms on mouse out (only if media open); `visName` effect-name band fades in 200 ms / out 500 ms on prev/next hover (js:1613-1636).

### 3.5 SRS enabled/disabled (eqView)
`setSrsOn()` (js:1375-1389): `speakerText`, `btnLabelTruBass`, `btnLabelWowEffect`, `truBass`, `wowEffect` → `alphaBlendTo(255,300)`; `btnSrs.down=true`; slider cursors "hand". `setSrsOff(speed)` (js:1391-1405): same elements → `alphaBlendTo(100,speed)` (dimmed, still visible — unlike WoW which hides the sliders); `btnSrs.down=false`; cursors "system". Speed 300 on click, '0' on EQ load.

### 3.6 Video Settings window state
Pref `vidRemoteViewer` remembers whether the settings window was open; when video starts again it is reopened (js:1647-1650 → controller js:159-163). The controller closes it whenever the video window is not open (js:164-167). Because closing via the controller doesn't clear `vidRemoteViewer`, it reappears with the next video.

### 3.7 No mini mode, no colour modes. Minimise / "Return To Full Mode" / Close as in WoW.

---

## 4. Intro/outro & animations

### 4.1 Power-on intro (every main-view load)
| t | Event | Source |
|---|---|---|
| 0 ms | `onLoadMain()` (js:210-225): `loadSoundPref()` (defaults pref `soundFX="true"`), **`checkSoundPref('intro.wav')`** (7.77 s), metadata init | wms:19 |
| 0 ms | Dial covered by grey unlit trefoil shutter `m_shutter_static.png` (which also paints a dead grey meter at right). `mainPlaybackAnim2` (`m_play_anim.gif`, zIndex 42, above the shutter) animates the meter needle | wms:30-31, 93 |
| 800 ms | mainView timer → `introStart()` (js:14-32): `shutterSub.backgroundImage="m_shutter_open.gif"`, `shutterStatic.visible=false`, `mainBackGroup1.visible=true`, `shutterStatus=true`, tooltip "Close Shutter", `introStatus=1`, **`view.timerInterval=0`**, `mainPlaybackAnim2.visible=false` | |
| 0.8–6.74 s | `m_shutter_open.gif` (226×165, **67 frames**, mostly 70 ms with 150 ms "flicker" holds at frames 5,10,15,32 and a **1 s hold at frame 44**, no loop, total 5.94 s): grey trefoil → centre lamp flickers on and brightens → trefoil glows yellow/orange (hold) → the plate splits vertically and slides apart → reveals the dial with the S.T.A.L.K.E.R. display; LED arcs and lower green LEDs light up; the meter at the right twitches throughout → **last frame fully transparent** revealing the live UI | |
| ~7.8 s | intro.wav ends | |

### 4.2 Shutter close/open animations
- `m_shutter_close.gif`: 23 frames, 22×40 ms then a 1 s fully-transparent final frame (≈0.88 s visible): display dims, glass darkens, the yellow trefoil halves slide in from left/right and lock.
- `m_shutter_open_2.gif`: 23 frames, same timing, reverse (halves part, dial lights up, LED arcs come on) → transparent.
- GIFs have no loop block (play once); must be restarted every time they are assigned.

### 4.3 Needle animation
`m_play_anim.gif`: 35×94, **27 frames × 100 ms, loop forever** (NETSCAPE loop=0), opaque with magenta background (subview `transparencyColor="#ff00ff"`): the needle swings irregularly across the mSv/hr scale like a live Geiger reading. `m_play_idle.png` = needle at rest.

### 4.4 Mini spectrum "bars" (in dial, §7) — continuous while playing.

### 4.5 Hover effects
Static PNG swaps everywhere. The volume and seek LED arcs have **hover filmstrips** (`volume_hov.png`, `seek_hov.png` — brighter LEDs while the mouse is over the slider). Rip/Abort text buttons nudge 1 px while pressed.

### 4.6 SRS fades 300 ms (§3.5); vis overlay fades (§3.4).

---

## 5. Sounds

All via `checkSoundPref(file)` (js:348-352) → `theme.playSound(file)` only if pref `soundFX=="true"` (default set to "true" by `loadSoundPref()` in `onLoadMain`).

| File | Format | Duration | When |
|---|---|---|---|
| `intro.wav` | 44.1 kHz stereo 16-bit | **7.77 s** | main view load (js:216). (Also two commented calls in `introStart`, js:17/28.) |
| `button.wav` | 44.1 kHz mono | **1.49 s** | transport: prev/play/pause/stop/next `onClick` (wms:41,42,45,48,49); Open Media File (wms:69); EQ `eq_set` group `onClick` (wms:124); EQ preset prev/next (wms:133-134); EQ SRS group `onClick` (wms:152); playlist `pl_set` group `onClick` (wms:191) **and** shuffle/repeat elements again (wms:192-193 → potentially plays twice); vis prev/next group (wms:291); video zoom (wms:378) |
| `window.wav` | 44.1 kHz mono | **1.39 s** | dial ring: Info/web (wms:67), EQ (68), Playlist (71), Vis (72); video window "Video Settings" button (wms:379) |
| `shutter2.wav` | 44.1 kHz stereo | **1.00 s** | shutter close and open (js:45, 82) — not on the intro open |
| `shutter_open.wav` | – | – | commented (js:57), file absent |

**Mute setting**: EQ window `eq_set` middle pill (#0033ff, "-\|-" icon, `id="btnSoundFx"`, sticky) → `toggleSkinFx()` (js:1352-1358) flips pref `soundFX` "true"/"false". Tooltips: up "Turn Off Skin Sounds", down "Turn On Skin Sounds". Initial down state via `down="jscript:if('false'==theme.loadPreference('soundFX')) btnSoundFx.down=true;"` (wms:126). Player mute does not affect skin sounds.

Note: buttongroup-level `onClick` (eq_set, eq_srs, pl_set, vis_set groups) — treat as "fires on any element click in the group".

---

## 6. Controls map

### mainView
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| Window group (`mainBackGroup2`) | 59,53 · 63×71 | `m_min_{no,hov,do}.png`, map `m_min_map.png` | #0000ff (lower-left "–") **Minimize** → pref `minimizeView`; #0033ff (centre ⧉) **Return To Full Mode**; #0066ff (upper-right ×) **Close** → pref `exitView` |
| Prev/Play group | 50,187 · 72×68 | `m_prev_{no,hov,do,dis}.png`, map `m_prev_map` | #0000ff (upper) `prevelement` + `button.wav`; #0033ff (lower-right) `playelement` + `button.wav` (onClick overrides default: `player.controls.previous()/play()`) |
| Pause group | 75,210 · 45×44, zIndex 8 | `m_pause_*`, map #0000ff | `pauseelement` + sound; `visible="wmpenabled:player.controls.pause"` (covers Play while playing) |
| Stop/Next group | 111,227 · 82×40 | `m_next_{no,hov,do,dis}.png`, map `m_next_map` | #0000ff (left) `stopelement`; #0033ff (right) `nextelement`; + `button.wav` |
| `volume` customSlider | 77,82 · 56×144 | `volume.png` 1792×144 = **32 frames** (LED arc lit from bottom green → top red), hover `volume_hov.png`, `positionImage volume_map.png` (black bottom = 0 → white top = 100) | ↔ `player.settings.volume`; tooltip = value; unmute; `onKeyDown=onVolKeyPress(event)` |
| Dial ring group `m_set` | 90,92 · 127×116, zIndex 5 | `m_set_{no,hov,do}.png`, map `m_set_map.png` | #0000ff (top-left, speaker icon) `mute` sticky "Mute"/"Sound", `down=wmpprop:player.settings.mute`; #0033ff (top-right "i") `btnInfo` → `window.wav` + `player.launchURL('http://www.stalker-videogame.com')`, tooltip "S.T.A.L.K.E.R.: Shadow of Chernobyl"; #0066ff (left upper) `btnEq` → `remoteCallEq` (tooltip "Show/Hide Equalizer" via `updateToolTip`); #0099ff (left lower, folder) **Open Media File** → `openMediaFile('file')`; #00ffff (right upper) `btnPl` → `remoteCallPl`; #00ffcc (right lower) `btnVis` → `remoteCallVis` |
| `seek` customSlider | 174,82 · 56×144 | `seek.png` 1792×144 = **32 frames** (mirror arc), hover `seek_hov.png`, `seek_map.png` (black bottom → white top) | `max=duration`; mouse-up seeks; `onPositionChange=updateSeekToolTip()` — also writes the formatted position into `time.value` (scrub preview, js:518); `onKeyDown=onSeekKeyPress(event)` |
| `metadata` | 112,159 · 80×30 | Tahoma 8 #C7DAA2, centred, scrolling 40 ms/1 px | §7 |
| `time` | 125,193 · 57 | Tahoma 10 #C7DAA2 | `wmpprop:player.controls.currentPositionString` |
| `visEffectBars` (effects) + `visCover` | 126,176 · 54×12 | `vis_cover.png` (horizontal scan-line grid, disabled button) | mini spectrum (§7) |
| `btnShutter` | 286,70 · 14×13 | `m_shutter_{no,hov,do}.png` | `toggleShutter()`; tooltip "Close Shutter"/"Open Shutter" |
| Glare / needle / shutter | see §3/§4 | | |

`locSub` strings (wms:97-113): Show/Hide Playlist/Equalizer/Visualizations, "Show/Hide Stalker Information" (unused), `timeRemaining/timeElapsed` (unused), `locShowBars/locHideBars` "Show/Hide Bars Visualization" (unused — no bars toggle exists), `locOpenShutter` "Open Shutter", `locCloseShutter` "Close Shutter", `locOpenShutter2` "Close Outer Shutter" (unused).

### eqView (all children of the `eq_back.png` subview)
| Control | Pos | Images | Action |
|---|---|---|---|
| `eq_set` group | 12,8 · 71×23 | `eq_set_*`, map `eq_set_map` | #0000ff (⤨) sticky **Crossfading** → `eq.crossFade=!eq.crossFade; eq.crossFadeWindow=7000`; #0033ff ("-\|-") `btnSoundFx` **Skin Sounds** toggle; #0066ff (III) **Reset Equalizer** (+ balance 0). Group onClick → `button.wav` |
| Close | 294,8 · 25×23 | `f_close_*` | `onViewClose('eqViewer')` |
| `eq_nav` group | 33,50 · 163×14 | `eq_nav_*`, map | #0000ff left **Previous Equalizer Preset**; #0033ff right **Next** (+ `button.wav`) |
| `eqPresetText` | 70,50 · 90 | Tahoma 8 bold #C7DAA2 | `wmpprop:eq.currentPresetTitle` |
| `eq1..eq10` customSliders | x = 42+15(n−1), y 76 · 10×88 | `eq_slider.png` 160×88 = **16 frames** of 10 px (stack of LED bars green→red), `eq_slider_map.png` (white top = +14, black bottom = −14) | ↔ `eq.gainLevelN`; tooltips 31hz…16khz; `onKeyDown=eqKey(event,n)` (Up/Right +1, Down/Left −1) |
| `balance` customslider | 226,72 · 77×10 | `balance_slider.png` 77×130 = **13 frames stacked vertically** (single lit LED marker), `positionImage srs_slider_map.png` (black left = −100 → white right = +100) | ↔ `player.settings.balance`; `sliderKey(event,'player.settings.balance','10')` |
| `eq_srs` group | 245,119 · 38×55 | `eq_srs_{no,hov,do,dis}`, map | #0000ff (top) `btnSrs` sticky **SRS WOW on/off** → `setSrsEffect()`; #0033ff (bottom) **Next Speaker Size** → `toggleSpeaker()` (enabled = `eq.enhancedAudio`). Group onClick → `button.wav` |
| `speakerText` | 218,142 | `speaker_0/1/2.png` 90×8: "HEADPHONES" / "NORMAL SPEAKERS" / "LARGE SPEAKERS" (`setSpeaker`, js:1346-1350) | tooltip `wmpprop:eq.currentSpeakerName` |
| `truBass` customslider | 78,189 · 77×10 | `srs_slider.png` 77×140 = **14 frames stacked vertically**, map `srs_slider_map.png` | 0-100 → `eq.truBassLevel`; `sliderKey(...,'9')` |
| `wowEffect` customslider | 227,189 | same | → `eq.wowLevel` |
| Labels (disabled buttons) | `srs_text.png` 218,106 "SRS WOW EFFECT"; `trubass_text.png` 27,190; `wow_text.png` 164,190 | | |
| Glare | 15,38 `eq_glare.png` zIndex 20, passThrough | | |

### plView
Same structure and code as WoW (§6 of WoW.md) with these values: `pl_set` group (12,8; `pl_set_*`, **map `eq_set_map.png`**) = #0000ff Shuffle, #0033ff Repeat, #0066ff Rip Audio CD; close (w−39,8, `f_close_*`); `plFrame` 16,42 (w−165 × h−103); search editbox (w−136,44 · 96×14, **black bg, #C7DAA2 text**) + `btnPlSearch` (`pl_search_*`); listboxes at (w−137,83) 121 wide, black bg, #C7DAA2; `plLibText` (w−133,66); **visible** `plNameText` ("N Items in <list>", 20, h−49) and `plCountText` (total size, w−79, h−49); bottom plate `f_mid.png`; grip `pl_resize.png` (w−28,h−29). Columns `#, Title, Artist, Album, Bitrate, Length`. Colours `formatPlColors()` (js:771-805): fg #C7DAA2, bg #2e2e2e, playing #FFD224 on #65530E, selected #A0A0A0 on #2E2E2E (focus lost on #232323), disabled #666666. CD bar bg #332A07, text #C7DAA2, hover #ffffff, disabled #41432E.

### visView
`vis_set` (12,8; map `vis_set_map`) #0000ff Previous / #0033ff Next Visualization (+ `button.wav`); close; `visFrame` 13,38 (w−26 × h−69); overlay/rating/effects identical to WoW; grip `f_resize.png` (w−29,h−29).

### videoView
| Control | Action |
|---|---|
| `vid_set` group (12,8; `vid_set_{no,hov,do}.png`, **map `vis_set_map.png`**) | #0000ff (⊕) `btnZoom` → `button.wav` + `onVideoZoom()`; #0033ff (TV icon) `btnRemote` → `window.wav` + pref `remoteCallVidRemote` (tooltip "Show/Hide Video Settings") |
| Close | `onViewClose('vidViewer')` — stops playback |
| `videoWin` in `videoFrame` 13,38 (w−26 × h−69) | video |
| `vidBack` | empty bg (no idle logo in STALKER) |
| `btnVidResize` (w−29,h−29) | `view.size('bottomright'); onVidSetSize()` — note `onVidSetSize` runs on mouse-down, i.e. it saves the size *before* the drag (stale) and sets `vidSnapper=false`, `mediacenter.videoZoom=50` |

### vidRemoteView (Video Settings)
| Control | Pos | Action |
|---|---|---|
| Close | w−39,8 | `onViewClose('vidRemoteViewer')` |
| Brightness label button `vid_bright_{no,hov}.png` | 53,48 | reset brightness to 0 ("Reset Brightness") |
| `brightness` customslider | 45,61 · 76×8 | `vid_slider.png` 76×112 = **14 frames stacked**, map `vid_slider_map.png`; −127..127 ↔ `vidset.brightness`; `enabled="wmpprop:videoFrame.visible"` (cross-view binding — fails in practice; treat as enabled); `onKeyDown=onSliderKeyPress(...)` (**function undefined**) |
| Contrast | 182,48 / 173,61 | idem |
| Saturation | 53,91 / 45,104 | idem |
| Hue | 182,91 / 173,104 | idem |
| Glare `vid_remote_glare.png` | 11,35 | overlay |

### infoView
Only frame pieces (`i_top_left.png` = frame without the button bezel), `f_mid`, close button. `onKeyPress="viewHotKeys();"` — **`viewHotKeys` is not defined in stalker.js** (copy-paste from HL2) → key presses there would throw.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:406-474): identical logic to WoW — "Waiting..." until open; then `"<status> - <author> - <title> / <playlist>"` scrolling if wider than 80 px; on playlist change `"<author> - <title> / <playlist>"`.
- **Time**: elapsed `currentPositionString`; while dragging seek, `updateSeekToolTip()` overwrites `time.value` with "mm:ss" (or "hh:mm:ss") of the drag position; tooltip "pos / duration".
- **Mini spectrum in the dial** (wms:81-85):
  ```xml
  <effects id="visEffectBars" left="126" top="176" width="54" height="12" windowed="false" allowAll="false" effectCanGoFullScreen="false">
    <bars displayMode="0" levelWidth="2" levelFallbackSpeed="6" showPeaks="true" peakHangTime="10" horizontalSpacing="2"
          transparent="true" fadeMode="2" levelScale="0.4" levelColor="#C8DAA3" peakColor="#C8DAA3" backgroundcolor="#161203"/>
  </effects>
  <button id="visCover" left="126" top="176" image="vis_cover.png" enabled="false"/>
  ```
  → ~13-14 bars, 2 px wide, 2 px gap, pale green #C8DAA3 with peak caps (hang 10, fallback speed 6, scale 0.4), on dark olive #161203 (transparent bg), overlaid by `vis_cover.png` scan-line grid to make LED segments. Hidden with the shutter. No toggle (the `locShowBars/HideBars` strings are leftovers). Must be **simulated** in the port.
- **Playlist / library**: as WoW (listbox of "Now Playing", CD drives, all playlists; search Author/Title/Album/AlbumArtist/Genre; CD rip mode). Differences: `fillListBox()` (js:848-904) removes the picture auto-playlists "All Pictures", "Pictures rated 4 or 5 stars", "Pictures taken in the last month" (with fragile index math); now-playing refresh via player `PlayStateChange=onPlStateChange()` (js:929-941) instead of WoW's name-compare/timer; `openMediaFile` no longer tracks `nList`.
- **Equalizer**: 10 bands ±14 dB (31…16 kHz) as LED customSliders with keyboard support; presets prev/next + name; reset (+ balance); crossfade (7000 ms); SRS WOW: enable, speaker size (Headphones/Normal/Large), TruBass, WOW level; balance.
- **Visualization window**: `<effects>` bound to `mediacenter.effectType/effectPreset`; name band; artist/title overlay; 5-star rating (same as WoW, `rateSong` 10/40/60/80/99). `visible="wmppprop:visFrame.visible"` typo → visible.
- **Video**: auto window; zoom cycle 100→150→200→75 % (`onVideoZoom`, js:1699-1714); `SnapToVideo` sets `view = video×zoom + (26,69)`; idle → frame hidden, view 402×286 (js:1787-1797). Tooltip "Change Video Size - Current: X% - Next: Y%" or "Click To Set Video Size" after a manual resize.
- **Video settings**: separate window, 4 sliders −127..127 + click-to-reset labels.
- **Dead code**: `toggleVidDrawer/checkVidDrawer` (js:1801-1822) reference `vidDrawer`, `btnVidDrawer`, `vid_drawer_do1.png`, `vid_drawer_do.png` — none exist (drawer replaced by `vidRemoteView`); album art; digit clock; `onFastFwd/onRewind/onVolInc/onVolDec`; `fixSeek`; `randomPic()` (commented in `onLoadInfo`, js:1846 — suggests the info view once showed random pictures).

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Power-on sequence with sound** (§4.1): grey trefoil shutter + live needle for 0.8 s, then the shutter lamp flickers, glows, splits open; `intro.wav` (7.8 s). Trigger: open the skin. (wms:20, js:14-32, js:216)
2. **Radiation shutter switch** — tiny knob at (286,70) on the top-right of the casing (tooltip "Close Shutter"). Closes a glowing yellow trefoil over the dial, hiding display/volume/seek/dial buttons while transport keeps working; `shutter2.wav`. Click again to reopen. (wms:89, js:35-84)
3. **Cut "outer shutter"** — commented two-stage shutter code (js:47-71) and the orphan string "Close Outer Shutter" (wms:112); assets `m_shutter_close_1.gif`/`_2.gif` were not shipped. Not triggerable.
4. **Live Geiger needle** — the mSv/hr meter needle jitters while playing (`m_play_anim.gif`), rests when paused/stopped (js:257-280). Also animates during the first 0.8 s of the intro on top of the shutter.
5. **Mini LED spectrum** in the dial under the title (§7).
6. **Winamp-style hotkeys** — `onHotKeyPress()` (js:666-695) on controlView, mainView, eqView, plView, visView, videoView, vidRemoteView: `z/Z` (122/90) previous, `x/X` (120/88) play, `c/C` (99/67) pause, `v/V` (118/86) stop, `b/B` (98/66) next, `l/L` (108/76) `openMediaFile()` → **no-op** (no `'file'` arg). In infoView the handler is `viewHotKeys()` which doesn't exist.
7. **Keyboard on focused controls**: volume (`onVolKeyPress`, js:560-584) Right/Up +5, Left/Down −5 (unmutes); seek (js:586-610) Left/Down −10 s, Right/Up +10 s; EQ bands (`eqKey`, js:1407-1419) Up/Right +1 dB, Down/Left −1 dB; balance ±10, TruBass/WOW ±9 (`sliderKey`, js:1422-1434, uses `eval(id + "+=" + val)`); resize grips ±20 px (js:697-717); video-settings sliders call undefined `onSliderKeyPress` (error).
8. **Skin-sound mute** hidden in the EQ window ("-|-" pill, "Turn Off Skin Sounds") (§5).
9. **"i" button = web link** to `http://www.stalker-videogame.com` (wms:67) with `window.wav` (the information view itself is not wired).
10. **Unreachable info view** — `infoView` (wms:440-460) is an empty framed window; nothing sets `remoteCallInfo`/`infoViewer`. Only opens if a stale pref says so. Template leftover (WoW/HL2 have content here).
11. **Remembered Video Settings window** — reopens automatically when the next video starts if it was open before (js:1647-1650, 159-167).
12. **Self-managing windows** (video auto-open/close, vis auto-close for video, video close stops playback) — as WoW.
13. **Scrub preview** — dragging the seek arc shows the target time in the dial's clock (js:518).
14. **Hidden branding**: "DGU-R1 / TSF GEIGER UNIT" (TSF = The Skins Factory) on the main casing, every frame's bottom plate (`f_mid.png`) and the EQ; "SERIAL #: DGUXR…" etched at bottom-right of `main_back.png`.
15. **Picture playlists filtered** out of the library listbox (js:876-890).
16. **Unused / missing assets**:
   - Truly unused: **`vid_set_dis.png`** (disabled art for the video button strip; the group has no `disabledImage`, though `btnZoom.enabled=false` is set when idle — wire it in the port).
   - `speaker_1.png`, `speaker_2.png` are used via `"speaker_" + size + ".png"` (js:1349).
   - Referenced but missing: `m_shutter_close_1.gif`, `m_shutter_close_2.gif` (commented), `shutter_open.wav` (commented), `pl_copy_left.png`, `pl_copy_right.png` (CD bar end-caps), `vid_drawer_do1.png`, `vid_drawer_do.png` (dead drawer code), commented `pl_shuff_*`, `pl_rep_*`, `pl_dropdown*`.
17. **Preferences**: `plViewer, eqViewer, visViewer, infoViewer, vidViewer, vidRemoteViewer`; mailboxes `remoteCallPl/Eq/Vis/Info/VidRemote/VidRemoteStart, minimizeView, exitView`; `soundFX`; sizes `plWidth, plHeight, visWidth, visHeight, videoWidth, videoHeight`; `vidSnapper`; playlist `loadList, searchPl, selectAudioCd, loadCopyList`; dead `seekStatus, albumArt*, drawerStatus, nList`.

---

## 9. Runtime requirements

Everything listed in WoW.md §9 (same template), plus:
- `theme.playSound(file)` with 4 wavs (allow overlap/restart; first sound plays on load — browsers block autoplay audio until a user gesture: queue `intro.wav` until the first interaction or until the skin is selected by a click in the carousel).
- `view.timerInterval` set to 0 from script to stop a timer (`introStart`).
- Changing `subview.backgroundImage` to an animated GIF must (re)start it from frame 0.
- `customSlider` with **vertically stacked frames** (`balance_slider.png` 77×130 over a 77×10 map → 13 frames; `srs_slider.png` 77×140 → 14; `vid_slider.png` 76×112 over 76×8 → 14) as well as horizontal strips (`volume.png`/`seek.png` 1792×144 over 56×144 → 32; `eq_slider.png` 160×88 over 10×88 → 16). Frame count = image extent ÷ positionImage extent along the longer axis. `hoverImage` on customSlider (volume/seek).
- `positionImage` semantics: grayscale value = position (black = min, white = max); non-gray pixels (e.g. #0000ff) are not hit-testable.
- `<effects>` with nested **`<bars>`** property element (displayMode, levelWidth, levelFallbackSpeed, showPeaks, peakHangTime, horizontalSpacing, transparent, fadeMode, levelScale, levelColor, peakColor, backgroundcolor) and `allowAll="false"`.
- `buttongroup onClick` (group-level handler) and predefined elements whose `onClick` is overridden.
- `down="jscript:<statement>"` evaluated after element creation.
- Player event attribute `PlayStateChange` (OCX-style name) in addition to `PlayState_onchange`.
- Cross-view `wmpprop:videoFrame.visible` in `vidRemoteView` → must fail gracefully (default enabled).
- Missing global functions (`viewHotKeys`, `onSliderKeyPress`) → swallow ReferenceErrors silently (WMP would show a script error).
- `transparencyColor="#ff00ff"` everywhere; `main_back.png` defines the window shape; `m_play_anim.gif`/`m_play_idle.png` rely on magenta keying (GIF frames are opaque). Pre-key all #FF00FF to alpha.
- Fonts: Tahoma 8/10 (main, EQ, playlist), Verdana 8 (search, playlist status), Arial 8 (listboxes), vis overlay default font 12/14.
- Timers: controlView 100 ms; mainView 800 ms one-shot; no others (plView timer commented out).

---

## 10. Web-port notes

**Risks**
1. **Autoplaying sound** on load (`intro.wav`) and many UI sounds — browser autoplay policy; tie the intro to the user's skin-select click; respect the in-skin `soundFX` toggle and add a global mute.
2. **Shutter z-order & GIF timing** — needs the static-under-GIF interpretation (§3.1) and reliable GIF restart; the 5.94 s open GIF has internal holds (1 s on frame 44) that must be preserved (use the GIF as-is, or pre-extract frames with exact delays).
3. **Multi-window choreography** (controller + 6 floating views, including the auto-appearing Video Settings window). Same approach as WoW: stage with draggable panels; per-skin preference namespace (keys identical to WoW).
4. **Simulated audio-reactive visuals** — dial bars and the vis window must run on a fake spectrum (no samples from YouTube); EQ/SRS/balance are cosmetic; video settings → CSS filters on the YouTube iframe; zoom/snap → resize the panel around the iframe at 16:9.
5. **Video auto-open** for every YouTube item if `ImageSourceWidth>0` is reported (decide "music vs video" mode; see WoW notes). Closing video stops playback.
6. CD rip UI and `theme.openDialog` have no browser equivalent; `launchURL('http://www.stalker-videogame.com')` is dead — use a Wayback snapshot or hide.
7. Many 1-frame-per-value customSliders with custom gray maps → implement once generically (also used by WoW/HL2).

**Library browsing (Artist → Album → Song)**: the playlist window's right-hand listbox (`plListBox1`, 121 px wide, black/pale-green) plus the search box is the natural home — drill down Artists → Albums → songs into `playlist1`, double-click to play (existing `playSelPlaylist` semantics). The `btnCdRip` pill (#0066ff, CD icon) can be repurposed as a "Library" toggle since ripping is impossible. The unreachable `infoView` is an empty themed frame that could also host a custom library panel without breaking the skin's look.

---

## Port notes

Hand-port in `components/skins/stalker/`: `index.tsx` (controlView, window state, sizes, skin sounds), `main-view.tsx` (the Geiger unit, intro and shutter state machines), `side-views.tsx` (playlist, visualization, equalizer, the empty info window), `extras.tsx` (local kit gaps). The template code it shares with World of Warcraft (controlView mailboxes, alphaBlendTo, resize grip and remembered sizes, library listbox + search, vis overlays and ratings) is imported from `components/skins/world-of-warcraft/tsf-template.tsx`.

Album window: the visualization window's olive frame, DGU-R1 nameplate, close and resize grip, its vis_set ◀ ▶ (with `button.wav`) flipping between info and art (`side-views.tsx` `AlbumView`), info page in the playlist's colours, 360×300 (min 355×218) left of the Geiger unit (where the visualization window, closed by default, also opens), open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the dial's title (through a new `remoteCallAlbum` mailbox; its box trimmed from 30 to 16 px tall so it doesn't cover the ring's buttons).

**Ported**
- Main window: casing (window shape), glare, needle meter, window buttons, transport (with disabled art and the pause overlay while playing), dial ring (mute, "i", EQ, open, playlist, vis, with Show/Hide tooltips), volume and seek LED arcs (32-frame strips with their brighter hover strips), title marquee and clock (#C7DAA2 Tahoma), mini spectrum under the title, shutter knob.
- Intro (`onLoadMain` + `introStart()`, statement for statement): until the first click the grey trefoil covers the dial with the needle twitching above it; after the click (plus 150 ms for the browser's audio context to resume) `intro.wav` (7.8 s) starts, and 800 ms later the shutter plays `m_shutter_open.gif` (67 frames, 5.94 s with its flicker holds and the 1 s glow hold) and stops the view timer.
- Shutter (`toggleShutter()`): close = glowing trefoil (`m_shutter_close.gif` over `m_shutter_static_2.png`), dial controls hidden, `shutter2.wav`; open = `m_shutter_open_2.gif`, `shutter2.wav`. Transport, window buttons and the needle keep working while it is closed. GIFs restart on every assignment and the static image sits under them.
- Needle (`onChangeMainPlayerState()`): `m_play_anim.gif` (27 frames, looping) while playing, `m_play_idle.png` when paused or stopped, unchanged while buffering.
- Mini spectrum: the `<bars>` element as a 54x12 canvas (13 bars, 2 px wide on a 4 px pitch, #C8DAA3, peak caps that hang 10 frames, ~30 fps) under the `vis_cover.png` scan-line grid, driven by a synthetic spectrum while playing.
- Seek scrub preview: dragging the seek arc writes the target time into the dial clock (`updateSeekToolTip()` sets `time.value`); release seeks. Tooltip "mm:ss / duration".
- Sounds: `button.wav`, `window.wav`, `shutter2.wav`, `intro.wav` exactly where the .wms calls `checkSoundPref()`, which reads the `soundFX` preference at the moment it plays (default on via `loadSoundPref()`).
- controlView mailboxes (`remoteCallPl/Eq/Vis/Info`, `minimizeView`, `exitView`) polled every 100 ms; open windows persist; playlist and vis sizes persist (playlist capped at 500 px tall on load).
- Equalizer: 10 LED-bar band sliders (16-frame strips, arrow keys ±1 dB), balance (13-frame vertical stack, ±10), presets with name, reset (+ balance), crossfade, SRS WOW (the speaker label, the TruBass/WOW labels and both SRS sliders fade to 100 when off and back to 255 when on, 300 ms), speaker size (`speaker_N.png`), TruBass/WOW (14-frame vertical stacks, ±9), glare, skin-sound switch.
- Playlist: music library (`PlaylistControl`, formatPlColors palette), shuffle/repeat, search box + listbox (black, #C7DAA2), "Media Library" label, "N Items in Now Playing", size field, centred DGU-R1 nameplate, resize grip.
- Visualization: simulated effect, prev/next with the effect-name band, artist/title and rating overlays, star ratings, resize grip.

**Easter eggs and how to trigger them**
1. **Power-on sequence**: load the skin and click anywhere. `intro.wav` plays and the grey trefoil flickers, glows and splits open 0.8 s later.
2. **Radiation shutter**: the tiny knob at the casing's top right ("Close Shutter"). The glowing trefoil closes over the dial; transport and window buttons keep working. Click again to reopen.
3. **Shutter race**: click the knob in the 0.8 s before the intro opens the shutter (the power-on click itself counts if it lands on the knob). `introStart()` then flips `shutterStatus` back, so the next click replays the opening instead of closing.
4. **Live Geiger needle**: play something; the mSv/hr needle jitters, and rests on pause/stop.
5. **Mini LED spectrum** under the title while playing.
6. **Scrub preview**: drag the right-hand (SEEK) arc and watch the dial clock.
7. **Hidden skin-sound switch**: EQ window, the middle "-|-" pill of the top-left group ("Turn Off Skin Sounds"). The group's click sound plays after the toggle, so switching off is silent and switching on clicks.
8. **Double click sound**: Shuffle and Repeat play `button.wav` twice (element and group handlers).
9. **"i" button**: opens the 2007 Internet Archive snapshot of stalker-videogame.com (no 2005 capture exists), with `window.wav`.
10. **Unreachable info window**: set the `wmp:stalker:infoViewer` localStorage key to "true" and reload; an empty framed window appears (the template leftover). Its close button works.
11. **Keyboard**: Z/X/C/V/B transport; **L** does nothing (`openMediaFile()` without its argument). Focused volume arc Right/Up +5, Left/Down −5, any key unmutes; seek ±10 s; EQ bands ±1; balance ±10; TruBass/WOW ±9; resize grips ±20 px.
12. **"CD Drive"**: the playlist's size field always reads "CD Drive": streams have no FileSize, `calcPlSize()` returns "NaN.Na MB", and `updatePlInfo()` maps anything starting with "NaN" to "CD Drive".

**Deviations**
- Left out: the video window, the floating Video Settings window (and so the "remembered Video Settings" behaviour), CD ripping, the file dialog ("Open Media File" opens the playlist/library).
- The dial's title, clock and spectrum are drawn above the ring buttongroup (zIndex 5 in the .wms, whose opaque display art would hide them); the skin's preview shows them on top.
- The shutter's static image is passThrough like its parent, so the transport corners under its bounding box stay clickable.
- The intro starts 150 ms after the first click, so the audio context is running when `intro.wav` plays.
- Listbox/search behave as in the WoW port (albums instead of WMP playlists; a search narrows the listbox). "N Items in Now Playing" always counts the current album.
- `UserEffectiveRating` is 0 (no play counts), so the auto-rated stars never show.

**Kit gaps worked around locally**
- `extras.tsx` `StripSlider`: customSlider with a `hoverImage` strip and with vertically stacked frames (bottom = min), plus element alpha for the SRS fades.
- `extras.tsx` `DialBars`: `<effects>` with a nested `<bars>` definition as a tiny canvas meter.
- Buttongroup-level `onClick` (fired after the element's) via `withGroupClick` in `side-views.tsx`.
- Shared with WoW (`world-of-warcraft/tsf-template.tsx`): `useAlphaBlend`, `useControlView`, `ResizeGrip`, `loadViewSize`/`useSaveViewSize`, `LibraryPanel`, `VisScreen`.

**Not verified**: sound timing by ear (the browser pane was muted), the needle, spectrum and scrub preview during real playback (nothing was played in the shared browser), the phone layout, and the dial z-order against real WMP.

### Kit migration

- From the kit: `useControlView`, `remoteCall`, `loadViewSize` / `useSaveViewSize`, `LibraryPanel`, `VisScreen` (`components/wmp/tsf.tsx`), `useAlphaBlend` (`motion.tsx`), `ResizeGrip` (`window.tsx`), and the dial's "i" link through `openArchived` (`links.ts`, same 2007 snapshot).
- `StripSlider` (`extras.tsx`) is now a preset of the kit `CustomSlider`: `hover` → `hoverImg`; strips over 1.5 frames tall (balance_slider.png, srs_slider.png) get `layout="vertical" order="max-first"` (bottom = min), the others `horizontal` / `min-first`; while enabled, arrow keys are `preventDefault`ed and passed on, while disabled every key is ignored; `opacity` / `fadeMs` unchanged. Back to the Future no longer imports it (it uses the kit directly).
- The vis prev/next group lost its wrapper div: each arrow carries `GroupElement` `onLeave` / `onFocus` / `onBlur` (stalker_pl.wms's per-element handlers); `withGroupClick` (the group's `button.wav`) stays local, as does `DialBars`.
- Verified in the browser (2026-12-01): volume strip frame, hover strip and ±5 arrow keys (prevented); disabled seek ignores keys; EQ bands, stacked balance and SRS strips show the same frames as before (balance dragged 60 → -64, tooltip back to "Balance" on release); SRS on/off fades the TruBass / WOW sliders (300 ms, alpha 100) and enables their keys; vis arrows' hover / leave / focus / blur; the "i" link URL; no console errors.
