# Xbox: Live Remix (Xbox_Live_Skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/xbox-live/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `text/Xbox_Live_Skin/xlive.wms` (390 lines), `text/Xbox_Live_Skin/xlive.js` (754 lines). Bitmaps and 4 sounds in `skins/Xbox_Live_Skin/`. Line numbers refer to the text copies.

---

## 1. Identity

| Field | Value |
|---|---|
| title | "Xbox: Live Remix" |
| author | "TheSkinsFactory.com" (comments: The Skins Factory, theskinsfactory.com, info@theskinsfactory.com) |
| copyright | "© 2003, Microsoft Corporation. All Rights Reserved." |
| theme id / version | none given |
| scriptFile | `xlive.js` (every view) |

### Views

| id | Default size (min) | Purpose | Opens | Closes |
|---|---|---|---|---|
| `mediaSwitcherView` (wms 9-11) | `preview.png` 397x267 background | Skin-chooser preview only. `onload=checkMediaOnLoad()` (js 7-13) sets size 0x0, clears the background and does `theme.currentViewID="mainView"` | First view on load | Immediately replaced |
| `mainView` (wms 13-83) | **364 x 221** | Compact player shell | via `currentViewID` | close button → `view.close()`; `onClose=mainShutDown()` (saves `visViewer=false`, `vidViewer=false`) |
| `plView` (wms 86-132) | 423x343 (min 440x300), resizable | Playlist | `plButton` → `toggleView('plView','plViewer')`, or restored at startup if `plViewer=="true"` (js 386-388) | Close → `closeView('plViewer')`; `toggleView` |
| `visView` (wms 135-178) | 423x343 (min 315x247), resizable | Visualization window | 2nd click of the vis button (`toggleVis` case 2) | 3rd click (`toggleVis` case 3) or close button |
| `eqView` (wms 181-246) | 423x343, forced to min **429x197** on load (js 442-446) | Equalizer + SRS + balance + crossfade + skin-sound toggle | `eqButton` or restored at startup | Close / toggle |
| `remoteView` (wms 249-289) | 423x343, forced to min **245x187** (js 664-668) | Video settings ("vid remote") | Opened automatically together with videoView when video starts (js 133-135) | Close button; its 1 s timer `checkParentVid()` closes it when pref `vidViewer=="false"` (js 687-691); also closes itself if media playing is audio (js 670-685) |
| `videoView` (wms 292-339) | 423x343 (min 395x310), resizable; snaps to video size +128 | Video window | `checkPlayerState()` when playing media has `ImageSourceWidth>0` and pref `vidViewer=="false"` (js 133-142) | Close → `closeView('vidViewer')` (also stops playback if video); auto-closes when audio plays (js 625-628) |
| `infoView` (wms 342-388) | 423x343, forced to min **415x409** (js 695-699) | "Xbox Live" info/content panel | Click the XBOX LIVE logo badge (`infoButton`) or restored at startup | Close / toggle |

Main window: **364 x 221** px.

---

## 2. Look

- `main_back.png` (364x221, magenta transparent): the same organic "Xbox jewel" shell shape as the Official Xbox skin, but silver/chrome and black with **amber/orange glow** accents (an orange swoosh behind). Left: a glossy black badge with the green **X** + "XBOX" and orange glowing "LIVE" letters (`m_logo_*.gif` 84x62 at 23,92). Top: min / restore / close in a small black pill. Bottom: chrome transport blade (`m_set_*.gif` 217x36: play, stop, prev, next, eject). Small orange LED (shutter button) left of the dome; EQ/vis/playlist icons under the dome.
- The dome screen: `main_screen_back.png` (177x76) — a dark visor lit by an orange/white sunburst with light streaks; `main_screen_cover.png` (207x153) is the glass bezel overlay; `playback_anim.gif` (168x69, 89 frames, loop) is a fiery orange/white particle "warp" loop used as an ambient visualizer. Screen text is yellow `#FFE633` (time bold "arial narrow" 7pt, scrolling metadata 7pt arial).
- `preview.png` shows the skin with a glowing orange dome.
- Secondary windows share a 9-slice frame: black inner panel with a thin amber neon edge, chunky silver/black outer bezel with magenta-keyed notches (`f_top_left.png` 207x145, `f_top_right.png` 203x145, tiled edges). Default 423x343.
- EQ panel `eq_back.png` (378x148): brushed-metal grey panel with ten dark-red LED channel strips, an "L ... R" balance strip, SRS/speaker pills and two red bar sliders. Video settings `vid_settings_back.png` (193x138) grey. Info view `c_back.jpg` (341x332): orange Xbox Live page with "XBOX LIVE" logo, feature text, dog-tag graphic and three links.

---

## 3. States & modes

### 3.1 Shutter — js 65-79
`shutterButton` (wms 32) at 108,148, 17x16, sticky, **disabled until the intro finishes** (`enabled="false"`, enabled at ~15.2 s, js 29).
- Close (`shutterStatus` false→true): `mainShutter.backgroundImage="shutter_close.gif"` (167x115 at 141,54, z19); `shutterStatic.visible=true` (child, z18, `shutter_static.png` — orange glossy dome, `transparencyColor="#ff0000"`); `volume.visible = seek.visible = playbackAnim.visible = false`.
- Open: `mainShutter.backgroundImage="shutter_open.gif"`; static hidden; volume, seek, playback anim visible.
- Each click: `checkSoundPref('shutter.wav')` first.
- `shutter_close.gif` 25 frames (`[1×9,20,1×15]` cs = 440 ms authored): sunburst screen dims, light trails fade, an orange orb grows from a dot into the full dome. `shutter_open.gif` is the reverse (440 ms). Both end on a **100 % transparent** frame → the static dome (closed) or the screen (open) shows afterwards. Keep the static dome below the GIF until the GIF ends.
- Tooltips: "Close Shutter" / "Open Shutter" (up/down tooltip).

### 3.2 Visualization button cycle — js 43-63
`visButton` (wms 42) `onClick="checkSoundPref('button.wav');toggleVis(visStatus++)"` (global incremented before the switch reads it). Disabled until audio plays (`enabled="false"`; enabled in `checkPlayerState`).
| visStatus | Effect |
|---|---|
| 1 (default) | `playbackAnim.visible=true; playbackAnim.alphaBlendTo(255,500)` — ambient fire loop fades in over 500 ms |
| 2 | `playbackAnim.alphaBlendTo(0,500)` and open `visView` (separate window) |
| 3 → set to 0 | close `visView`; next click → 1 |
If the vis window was closed by its own close button (`visViewer=="false"`) while `visStatus==3`, the cycle resets to 1 (js 46-48).

### 3.3 Playback-anim auto behaviour — `checkPlayerState()` js 127-178
On every PlayState/OpenState change:
- Playing (3) + video media + `vidViewer=="false"` → open `videoView` and `remoteView`, fade the anim out (500 ms), close vis window if open.
- Playing + video already shown → fade anim out, disable vis button.
- Playing audio, after intro (`!introAnim`), shutter open: visStatus 1 → fade anim in (500 ms) + enable vis button; 2 → fade out; 0 → `toggleVis()` (no-op case) ; otherwise enable vis button.
- If Stop unavailable (nothing loaded): fade anim out if fully visible (`alphaBlend==255`), disable vis button.
- Then `updateMetadata()`.

### 3.4 Info view navigation — js 701-755
- Start: menu page `c_back.jpg` with 3 link buttons and a "Next" arrow (`infoMenuBack`).
- Next → `showInfo('false','true',1)`: hides the Next arrow (string `'false'` must coerce to boolean false), shows the prev/next nav (`infoNavSub`), `infoMode=1, navGo=1, navLimit=2` → `infoNavNext()` sets `infoSub.backgroundImage="c_sub_1_1.jpg"` (Windows Media 9 Series page) and shows `link1`.
- navNext (`infoNavNext(navGo++)`) → `c_sub_1_2.jpg` (WindowsMedia.com page), `link2` visible, next disabled.
- navPrev (`infoNavPrev(navGo--)`) back to 1_1; again → `navGo=0` → tries `c_sub_1_0.jpg` (does not exist) then `navCheck` → `showInfo('true','false',0)` → clears `infoSub` and returns to the menu.

### 3.5 EQ window sub-states
SRS WOW on/off (`eq.enhancedAudio`) enables/disables the speaker button and TruBass/WOW sliders (`enabled="wmpprop:eq.enhancedAudio"`). Crossfade sticky. Skin-sounds sticky.

### 3.6 Video size modes — js 527-606
`vidSnapper` pref: `"true"` = snap window to video × `mediacenter.videoZoom` + 128 px chrome; `"false"` (after the user drags the resize grip) = restore `videoWidth/videoHeight`. Zoom button cycles 75 → 100 → 150 → 200 → 75 % (after a manual resize the next click starts from 50 → 100).

---

## 4. Intro / outro & animations

### 4.1 Startup
1. `mainView onLoad=mainStartUp()` (js 98-103): `loadSoundPrefValue()` (pref `soundFX` defaults to `"true"`), `volume.value = player.settings.volume`, `loadMainPrefs()` (re-open pl/info/eq windows if their prefs are "true"), `checkPlayerState()`.
2. The screen shows `mainIntro` = `intro_anim_static.png` (167x115 at 141,54, z19; red `#ff0000` keyed) — a glossy orange dome. `playbackAnim` exists but `visible=false, alphaBlend=0`.
3. **t = 2.0 s** (view `timerInterval="2000"`, `onTimer="introSequence()"`, js 18-27): `mainIntro.backgroundImage="intro_anim.gif"`; `checkSoundPref('intro.wav')`; `view.timerInterval = 13200`; `introAnim=false; playAnim=true`; if an audio file is open, `vidViewer` pref is reset to "false".
   - `intro_anim.gif` 167x115, **145 frames**, delay run-lengths (cs): `0×88, 80, 1×13, 50, 4×27, 150, 1×4, 10, 1×8, 400`. Authored total 8.23 s (0-delay frames counted as 0); ~19.3 s if 0/1 cs frames are clamped to 100 ms. Plays once.
   - Storyboard: (a) 88 frames — the orange dome swirls with smoky clouds; (b) the dome slides into a shrinking orange orb that disappears to a point (iris); (c) a warm light flare blooms; (d) the green X + "XBOX" appears and the letters **"LIVE"** streak in out of the light with lens rays; (e) hold, fade out; (f) glowing orange rectangular light trails sweep in and resolve into the sunburst "screen" (= `main_screen_back.png`); (g) final frame 100 % transparent → reveals the live screen.
4. **t = 15.2 s** (2 + 13.2): `shutterButton.enabled=true`, `playbackAnim.visible=true` (still alpha 0 unless an earlier state change faded it), `view.timerInterval=0`. The block at js 33-39 is dead code (`playAnim` was just set false).
5. The ambient anim then appears on the next play-state change while audio plays (fade in 500 ms).

### 4.2 Other animations
- `playback_anim.gif` 168x69, 89 frames × 70 ms = 6.23 s, loops forever; fades via `alphaBlendTo(255|0, 500)`.
- `xLiveLogo` (`f_live_logo.png` 250x112) in the video window: `alphaBlend=0` while video plays; `alphaBlendTo(255,800)` when nothing is playable (js 649-656).
- Vis window name overlay: `displayVisText()` shows "EffectTitle: PresetTitle" and hides it after 6 s via the view timer (`visView.timerInterval = 6000` → `hideVisText()` sets interval 0). The view's own `timerInterval="6000"` also hides it 6 s after opening.
- Volume/balance tooltips show live numeric values while dragging, reset on mouse-up.

### 4.3 Button state GIFs (all play once on state entry)
Most buttons are 3-file sets: `*_no.gif` 7 frames × 40 ms (glow fading out; plays on load and on mouse-out), `*_hov.gif` 7 × 40 ms (glow fading in), `*_do.gif` 2 × 40 ms. min/full/close are 6-frame sets with swapped naming (image=`*_hov.gif`, hover=`*_no.gif`). Logo badge `m_logo_*.gif` 4 × 10 ms (LIVE glow). Transport `m_set_*.gif` and pause 3 × 30 ms. `m_shutter_do.gif` 4 frames `[7,5,5,5]` cs, **loops forever** (blinking LED while shutter closed); shutter hover/no/do-hover are PNGs.

---

## 5. Sounds

All sounds go through `checkSoundPref(file)` (js 90-94): played with `theme.playSound(file)` only if pref `soundFX=="true"` (defaults to "true" on first run, js 83-88).

| File | Duration / format | When it plays |
|---|---|---|
| `intro.wav` | **13.88 s**, PCM u8 stereo, **5000 Hz** (lo-fi) | Once, at t = 2 s with the intro GIF (js 21) |
| `live.wav` | 0.22 s, 16-bit mono 48 kHz | Clicking the XBOX LIVE logo badge (`infoButton`, wms 45) |
| `shutter.wav` | 2.06 s, 16-bit mono 44.1 kHz | Each shutter open/close click (wms 32) |
| `button.wav` | 0.28 s, 16-bit mono 44.1 kHz | Minimize; EQ/vis/playlist buttons; pause; play/stop/prev/next/open (buttongroup); playlist shuffle & repeat (after the toggle); add/delete; vis prev/next; EQ reset/prev/next/speaker; skin-sound toggle (before the toggle → clicking "off" makes a click, clicking "on" is silent); video zoom |

No sound on: restore, close, SRS, crossfade, window close buttons, info nav/links, sliders, resize.

**Mute setting**: `fxButton` in the EQ window (wms 226, at 22,172): sticky; `down` initialised by `jscript:if('true'==theme.loadPreference('soundFX')) fxButton.down=true;` (down = sounds ON); tooltips "Turn Skin Sounds On" / "Turn Skin Sounds Off"; `toggleSkinFx()` flips the pref (js 453-459).

---

## 6. Controls map

### mainView (absolute coords; all inside `mainBackButtonsSub` z15)
| Control | Pos / size | Images | Action | Tooltip |
|---|---|---|---|---|
| Minimize | 184,13 · 18x16 | m_min_hov.gif / hover m_min_no.gif / m_min_do.gif | button.wav; `view.minimize()` | Minimize |
| Restore | 205,9 · 20x18 | m_full_* (swapped) | `view.returnToMediaCenter()` | Return To Full Mode |
| Close | 227,12 · 17x19 | m_close_* (swapped) | `view.close()` | Close |
| `shutterButton` | 108,148 · 17x16, sticky, starts disabled | m_shutter_no.png / hov.png / down m_shutter_do.gif (blinking) / hoverDown m_shutter_do_hov.png | shutter.wav; `toggleShutter()` | Close Shutter / Open Shutter |
| `seek` customSlider | 160,71 · 132x14 | `seek.png` 132x462 = **33 frames vertical**; `seek_map.png` gray gradient 0..253 | max = duration; position pushed by `currentPosition_onchange`; `onmouseup` seeks | Seek |
| `volume` customSlider | 138,124 · 169x26 | `vol.png` 169x1092 = **42 frames vertical**; `vol_map.png` 0..253 | `player.settings.volume`; on change: tooltip = numeric volume, unmute; mouse-up → tooltip "Volume"; `onKeyDown=volKey(event)`: Right/Up +5, Left/Down −5, unmute | Volume |
| `eqButton` | 190,148 · 17x15 | m_eq_* | button.wav; `toggleView('eqView','eqViewer')`; hover → tooltip "Show/Hide Equalizer" | dynamic |
| `visButton` | 219,148 · 18x19 (disabled until audio plays) | m_vis_* | button.wav; `toggleVis(visStatus++)`; hover tooltip "Show/Hide Visualizations" | dynamic |
| `plButton` | 248,148 · 19x17 | m_pl_* | button.wav; toggle `plView`; tooltip Show/Hide Playlist | dynamic |
| `infoButton` (XBOX LIVE badge) | 23,92 · 84x62 | m_logo_no/hov/do.gif | live.wav; toggle `infoView`. `onMouseOver="updateToolTip('eqViewer','eqButton','Info')"` — **bug**: updates the EQ button's tooltip to "Show/Hide XBOX LIVE Information"; the badge itself has no tooltip | — |
| `pausebutton` | 56,169 · 52x34 (z3) | m_pause_* | button.wav; `player.controls.pause()`; visible = `wmpenabled:player.controls.pause` | — |
| Transport `buttongroup` (map `m_set_map.png` 217x36) | 54,168 | m_set_no/hov/do.gif | play `#0000ff` x1-53 · stop `#0033ff` x52-90 · prev `#0066ff` x89-127 · next `#0099ff` x128-165 · open `#00ccff` x163-216 ("Open Media File" → `openFile()` = dialog, set URL, play). Each also plays button.wav | |
| `time` | 204,54 · 62 wide | 7pt bold "arial narrow" `#FFE633`, centred | `currentPositionString` | |
| `metadata` | 177,62 · 100x30 | 7pt arial `#FFE633`, scrolling (delay 80, amount 2), passThrough | set by `updateMetadata()` | |
| `locSub` texts | hidden | string table via `toolTip` (Show/Hide Playlist, Equalizer, Visualizations, XBOX LIVE Information) | used by `updateToolTip` via `eval` | |

### plView
Shuffle (22,5) / repeat (44,5) `pl_*.gif` sticky, `down="jscript:player.settings.getMode(...)"`, click → `setMode(...,down)` + button.wav, synced by `<player modeChange="updateShuffRep()">`; close (view.width−44,5) → `closeView('plViewer')`; playlist `playlist1` at 64,64 (w−128 x h−128) columns `name=Title;artist=Artist;album=Album;FileType=Type;duration=Length;`, fg `#aeaeae`, playing `#ffffff` on `#D27538`, disabled `#556382`, bg black, `dropDownImage=pl_dropdown.png`, `dropDownBackgroundImage=pl_dropdown_back.png`, `leftStatus="Selected: %SelectedDuration%"`, `rightStatus="Total Time: %duration%"`, editable, sortable; column modes: 0 "Stretches", 1-4 "AutosizeHeader"; add (22,h−24) → `addToPlaylist()` (`openDialog` → `mediaCollection.add` → `playlist1.playlist.appendItem`), delete (44,h−24) → `playlist1.deleteSelected()`; resize grip (w−26,h−25) `view.size('bottomright')` or **arrow keys ±20 px** (`viewResizer`), tooltip "Resize - Use Mouse or Arrow Keys". Size saved as `plWidth/plHeight`.

### visView
Prev (22,5) / next (44,5) → button.wav, `visEffects.previous()/next()`, `displayVisText()`; close → `closeView('visViewer')`; resize grip (+ arrows); `visEffects` in `visMask` at 64,64 (w−128 x h−128), black, `clippingColor="#ffffff"`, type/preset bound two-way to `mediacenter.effectType/effectPreset`; `visEffectsText` 8pt bold verdana white, bottom-centred overlay. Size saved `visWidth/visHeight`.

### eqView (coordinates absolute; panel `eq_back.png` at 25,24)
| Control | Pos | Action / binding | Tooltip |
|---|---|---|---|
| Reset | 22,5 | button.wav; `eq.reset()`; `player.settings.balance=0` | Reset Equalizer |
| Close | w−44,5 | `closeView('eqViewer')` | Close |
| `eq1..eq10` sliders | x 47,65,83,101,119,137,155,173,191,209; y 36; 9x95 vertical, thumb `eq_thumb.png`, fg `eq_slider.png`, borderSize 7 | `eq.gainLevelN` −14..14 | 31hz … 16khz |
| Prev / next preset | 39,142 / 207,142 | button.wav; `eq.previousPreset()/nextPreset()` | Previous / Next Equalizer Preset |
| `eqPresetText` | 92,145 · 80 wide, 8pt bold tahoma black | `eq.currentPresetTitle` | |
| SRS WOW | 247,76 · 31x19 sticky, down = `eq.enhancedAudio` | toggle `eq.enhancedAudio` | Turn On / Off SRS WOW Effects |
| Speaker | 247,97 (enabled = enhancedAudio) | button.wav; `toggleSpeaker()` cycles `eq.speakerSize` 0→1→2→0 | Next Speaker Size |
| `SrsSpeaker` text | 275,99 | `eq.currentSpeakerName` | |
| `balance` slider | 270,48 · 94x8, `vid_thumb.png`/`vid_slider.png` | `player.settings.balance` −100..100; tooltip = value while dragging | Balance |
| `truBass` slider | 270,129 · 94x8 (enabled = enhancedAudio) | `onPositionChange` → `eq.truBassLevel` 0..100 | TruBass |
| `wowEffect` slider | 270,150 | `eq.wowLevel` 0..100 | WOW Effect |
| `fxButton` | 22,172 sticky | skin sounds on/off (see §5) | Turn Skin Sounds On / Off |
| `xFade` | 386,172 sticky, down = `eq.crossFade` | `eq.crossFade = !eq.crossFade; eq.crossFadeWindow=7000` | Turn On / Off Crossfading |
| Labels | Balance (303,35), "SRS WOW Effects" + grey shadow (282,80)/(283,81), TruBass (300,117), WOW Effect (293,139) | tahoma 7pt | |
`equalizerSettings` also binds `enableSplineTension` / `splineTension`.

### remoteView (video settings, panel at 25,24)
Sliders (38, y 46/68/90/112) 94x8: contrast, brightness, hue, saturation (−127..127, `vidset.*`) with labels at x 137; **"RESET" is a text element acting as a button** (110,142): `onClick="vidset.reset()"`, `onkeyup` Enter (13) also resets, `hoverForegroundColor="#666666"`, `tabStop="true"`, tooltip "Reset Video Settings". No close button of its own; closes via timer when the video window closes.

### videoView
`vidZoom` (22,5) → button.wav; `videoZoom()`; tooltip built from hidden loc texts: "Change Video Size - Current: 100% - Next: 150%", or "Click To Set Video Size" after manual resize. Close → `closeView('vidViewer')` (stops video). Resize grip → `view.size('bottomright'); saveVidSize()` (also arrow keys). `vidOutline` black at 64,64 with centred `f_live_logo.png`; `videoWin` in `videoFrame` (stretch, maintainAspectRatio, `fullScreen="true"` attribute). Disabled zoom/resize when nothing is playable; window shrinks back to min size.

### infoView (panel `menuBack` c_back.jpg 341x332 at 37,38)
| Control | Abs pos | Action | Tooltip |
|---|---|---|---|
| Link group (map `c_web_map.png` 173x62, three 20 px rows) | 43,288 | `#0000ff` → http://www.xbox.com/live/ · `#0033ff` → http://www.xbox.com/live/xboxlive-retailers.htm · `#0066ff` → http://www.xbox.com/LIVE/xboxlive-games.htm | Xbox Live Information / Get Xbox Live / Xbox Live Games |
| `infoMenuBack` Next arrow | 344,347 · 31x23 | `showInfo('false','true',1)` | Next |
| `infoNavSub` prev/next (map `c_nav_map.png` 59x25: prev `#0000ff` x0-29, next `#0066ff` x30-58; has disabled image) | 315,345 | `infoNavPrev(navGo--)` / `infoNavNext(navGo++)` | Previous / Next |
| `link1` | 56,278 · 271x17 | http://go.microsoft.com/fwlink/?linkid=10561 | Visit The WindowsMedia 9 Series Homepage |
| `link2` | 56,278 | http://www.windowsmedia.com | Visit WindowsMedia.com |
Close (w−44,5) → `closeView('infoViewer')`.

---

## 7. Media features

- **Metadata** (js 182-206): when `openState==13`: `"<status> - <author> - <name>"`, scrolling if wider than 100 px.
- **Time**: elapsed `currentPositionString`.
- **Playlist**: full window with add/delete, shuffle/repeat, Type column, status bar totals, custom dropdown art.
- **Equalizer**: 10 bands (31, 63, 125, 250, 500 Hz, 1, 2, 4, 8, 16 kHz), ±14, presets prev/next with title, reset (also zeroes balance), **SRS WOW** (enhancedAudio, speaker size cycle with `currentSpeakerName`, TruBass 0-100, WOW 0-100), **balance** −100..100, **crossfade** with 7000 ms window, spline tension binding.
- **Visualization**: ambient `playback_anim.gif` in the main dome + separate `visView` window with `effects` element (prev/next, name overlay 6 s, mediacenter type/preset persistence).
- **Video**: auto-opening video window + video-settings window; snap to native size × zoom (75/100/150/200 %); persisted manual size; stop-on-close.
- No CD features, no ratings, no library browser.

---

## 8. Easter eggs & hidden behaviours

| # | Hidden behaviour | How to trigger | Code |
|---|---|---|---|
| 1 | **Winamp-style hotkeys** in every view (`onKeyPress="viewHotKeys();"`): **Z** previous, **X** play, **C** pause, **V** stop, **B** next, **L** open file (both cases: 122/90, 120/88, 99/67, 118/86, 98/66, 108/76) | Focus any skin window and type the letter | wms 14, 87, 136, 182, 250, 293, 343; js 219-246 |
| 2 | **13-second "XBOX LIVE" intro** with soundtrack; shutter is locked until it finishes | Load the skin (sound only if skin sounds on) | js 18-41 |
| 3 | **Shutter**: orange LED left of the dome plays the close/open animation, hides seek/volume/ambient anim, blinking LED while closed | Click 108,148 (after ~15 s) | wms 32, js 67-79 |
| 4 | **Ambient "fire" visualizer** in the dome; the vis button cycles anim → vis window → off | Play audio; click vis button | js 45-63, 127-178 |
| 5 | **XBOX LIVE badge is a button**: plays `live.wav` and opens the Xbox Live info window (menu + 2-page Windows Media slideshow + links) | Click the badge | wms 45, 342-388, js 695-755 |
| 6 | **Hidden skin-sound toggle** inside the EQ window | EQ window, bottom-left button | wms 226, js 453-459 |
| 7 | **Arrow-key window resizing** (±20 px) on every resize grip | Tab/click the grip, press arrows | wms 129, 163, 319; js 248-263 |
| 8 | **Live numeric tooltips** for volume and balance while dragging | Drag | js 273-276, 448-451 |
| 9 | **Volume arrow keys** ±5 (also unmutes) | Focus volume | js 294-315 |
| 10 | **Text "RESET" acts as a button**, also responds to Enter | Video-settings window | wms 285 |
| 11 | **Video zoom cycle** with self-describing tooltip; manual resize switches to "Click To Set Video Size" mode | Video window | js 542-598 |
| 12 | **Tooltip bug**: hovering the XBOX LIVE badge rewrites the *EQ button's* tooltip to "Show/Hide XBOX LIVE Information" | Hover badge, then hover EQ button | wms 45 |
| 13 | **Preview-view trick**: first view exists only to give the Skin Chooser `preview.png`, then switches to `mainView` | Load | wms 9-11, js 7-13 |
| 14 | Info view "page 0" requests nonexistent `c_sub_1_0.jpg` before returning to the menu | Press Prev on the first info page | js 728-737 |
| 15 | Dead code: `seekKey()` (Up = −10 s, Down = +10 s, ≥900 s → 1000 s) is never bound; commented `checkPlayerState` block (js 105-125); unreachable branch in `introSequence` (js 33-39); `saveVidPrefs()` empty | — | js 317-336 |

**Unreferenced assets** (not named anywhere in .wms/.js): `pl_check_do.png`, `pl_check_no.png` (12x12 checkbox art — playlist checkboxes were planned but `checkboxesVisible` is never used), `m_shutter_do.png` (static version superseded by `m_shutter_do.gif`). `c_sub_1_1.jpg` / `c_sub_1_2.jpg` are referenced only via string concatenation (`"c_sub_" + infoMode + "_" + navGo + ".jpg"`). No missing files.

No secret URLs beyond the info-view links; no click-count or key-sequence triggers.

---

## 9. Runtime requirements

- **Views**: `theme.currentViewID` switching; `theme.openView/closeView`; views with `onLoad/onClose/onKeyPress/onTimer/timerInterval` (runtime-writable, `0` stops; can be set via `view.timerInterval` or by view id `visView.timerInterval`); `view.width/height/minWidth/minHeight` read/write; `view.size('bottomright')`; `view.minimize/close/returnToMediaCenter`; `view.backgroundImage`.
- **Player**: `playState`, `OpenState/openState`, `status`, `URL`, `fullScreen`, `controls.{play,pause,stop,next,previous,currentPosition,currentPositionString,isAvailable}`, `currentMedia.{duration,name,ImageSourceWidth,imageSourceHeight,getItemInfo}` (also lowercase `currentmedia.getiteminfo`), `settings.{volume,mute,balance,getMode,setMode}`, `mediaCollection.add`, `launchURL`; events `PlayState_onchange`, `OpenState_onchange`, `status_onChange`, `modeChange`, `currentPosition_onchange`.
- **theme**: `playSound`, `loadPreference/loadpreference` ("--" default), `savePreference/savepreference`, `openDialog('FILE_OPEN','FILES_ALLMEDIA')`.
- **mediacenter**: `effectType`, `effectPreset`, `videoZoom`.
- **eq**: `gainLevel1..10`, `currentPresetTitle`, `nextPreset/previousPreset/reset`, `enhancedAudio`, `speakerSize`, `currentSpeakerName`, `truBassLevel`, `wowLevel`, `crossFade`, `crossFadeWindow`, `enableSplineTension`, `splineTension`.
- **vidset**: brightness/contrast/hue/saturation, `reset()`.
- **effects**: `currentEffectType`, `currentPreset`, `currentEffectTitle`, `currentPresetTitle`, `next/previous`, `clippingColor`, `windowed=false`, events `currentEffectType_onchange`, `currentPreset_onchange`.
- **playlist**: `setColumnResizeMode`, `deleteSelected()`, `.playlist.appendItem`, status templates `%duration%`, `%SelectedDuration%`, `dropDownImage`, `dropDownBackgroundImage`, colours.
- **Element API**: `visible`, `enabled`, `alphaBlend`, `alphaBlendTo(a,ms)`, `backgroundImage`, `down`, `upToolTip/downToolTip/toolTip`, `value`, `scrolling`, `textWidth`, `width`; `text` with `onClick`, `hoverForegroundColor`, `onkeyup`.
- **Quirks**: `eval()` of element-id strings (`eval(button + ".upToolTip = locHide" + tip + ".toolTip")`); hidden `<text>` elements used as a string table via `toolTip`; string `'true'/'false'` assigned to boolean `visible` (must coerce: `"false"` → false); numeric strings assigned to `view.width`; case-insensitive member names (`event.keycode`, `theme.loadpreference`, `player.currentmedia`); case-insensitive attribute names (`resizAble`, `titlebar`, `downToolTIp`, `foregroundcolor`); `jscript:` attribute expressions including statements (`down="jscript:if(...) fxButton.down=true;"`); `wmpprop:` two-way bindings; `wmpenabled:`; global `event` with `keycode/keyCode`; globals created without `var` (`navGo`, `infoMode`, `navLimit`, `nextZoom`, `authorppl`).
- **Rendering**: `transparencyColor` `#ff00ff` and **`#ff0000`** (intro/shutter static layers); `passThrough`; 9-slice `backgroundTiled` with alignment stretch; `buttongroup` mapping hit-test; `customSlider` with vertical filmstrips; `slider` with `thumbImage` + `foregroundImage`; `alphaBlend` (0-255) and timed fades; animated GIFs (play-once + loop, restart on swap, transparent final frame).
- **Preferences**: `soundFX`, `vidViewer`, `visViewer`, `plViewer`, `infoViewer`, `eqViewer`, `remoteViewer`, `plWidth/plHeight`, `visWidth/visHeight`, `videoWidth/videoHeight`, `vidSnapper`.

---

## 10. Web port notes

**Top risks**
1. **Intro timing**: the 145-frame `intro_anim.gif` has 88 zero-delay frames; browser `<img>` playback clamps them to 100 ms (~19 s) while the authored timeline is ~8 s and the timer/sound are 13.2 s/13.9 s. Use a custom GIF frame player with a configurable floor for 0/1-cs frames and sync it to `intro.wav`. `intro.wav` is 5 kHz 8-bit PCM — transcode (or test `decodeAudioData`). Autoplay policy: the intro sound needs a user gesture (e.g. the carousel "select skin" click).
2. **Seven floating windows**: video + video-settings auto-open together, pl/eq/info restore from prefs, sizes persist, resize via `view.size` and arrow keys. Implement an in-page window manager (draggable, resizable, z-ordered) and keep `theme.openView/closeView` semantics.
3. **Audio features that cannot act on YouTube audio**: EQ gains, SRS WOW/TruBass/speaker size, balance, crossfade (7 s), visualizations. Keep the UI state and fake visual feedback (simulated vis; crossfade could be emulated with two YouTube players and volume ramps if desired).
- Also: the `effects` element needs a simulated visualizer; `fullScreen` on the video element should map to the Fullscreen API on the iframe container only by user action; `mediaCollection.add`/`openDialog` need a search/URL picker; all xbox.com/windowsmedia.com/fwlink links are dead (link resolver/Wayback); `ImageSourceWidth` for "is video" must come from your media model (YouTube items are always video — decide per item whether to treat it as audio, otherwise the video window will always open).
- Child static layer under a GIF parent (`shutterStatic` z18 inside `mainShutter` z19): render the static image beneath the animating GIF so the close animation stays visible.

**Library browsing**: best in the **playlist window** (resizable black list, orange highlight, custom dropdown art `pl_dropdown.png` — use the dropdown for Artist ▸ Album selection and the list for songs; Type column can show "Album"/"Song"). Alternatively the **info window** layout (menu with three big link rows + prev/next nav) is a natural "dashboard" for an Artist → Album → Song drill-down in Xbox Live style, but keep its original pages reachable.

---

## Port notes

Hand-port in `components/skins/xbox-live/`: `index.tsx` (windows, sounds, prefs), `main-view.tsx`, `side-views.tsx` (playlist, visualization, equalizer), `info-view.tsx`, `frame.tsx` (shared frame, close button, resize grip), `extras.tsx` (local kit gaps). The vertical film-strip seek and volume use `StripSlider` from `components/skins/halo-2/extras.tsx`.

Album window: the vis window's silver-and-black frame (`frame.tsx` `Frame`, `CloseButton`, `ResizeGrip`) with its ◀ ▶ gifs (`side-views.tsx` `AlbumView`, button.wav on press), 420×330 (min 315×247) left of the main window (where the vis and info windows, closed by default, also open), opened by default and by clicking the scrolling metadata; ◀ ▶ and the cover flip between info and art.

**No X-key easter egg.** The Official Xbox skin's `resetCode()` / `pressButton()` (`xbox.com/downloads/wmskinee`) isn't in this "full recode": no `pressButton`, no `wmskinee`, and no mouse-over handler on the logo besides the tooltip bug. X is only Winamp's play hotkey here.

**Ported**
- Main window: chrome shell, sunburst screen under it, fire `playback_anim.gif` (fades 500 ms), glass bezel, window buttons (swapped normal/hover images, minimize clicks), shutter LED (locked until the intro ends, blinking `m_shutter_do.gif` while shut), seek and volume (vertical strips; numeric tooltip while dragging; volume arrows ±5, any key unmutes), EQ/vis/playlist buttons, XBOX LIVE badge, transport and pause, time and scrolling title in `#FFE633`.
- Intro, gated on `powered` (it has a soundtrack): the static orange dome; at 2 s `intro_anim.gif` with `intro.wav`; at 15.2 s the shutter unlocks and the fire animation may show. The GIF plays at WMP's measured frame timing (1/64 s ticks, at least ~47 ms) from its authored centisecond delays, so it lasts ~13.5 s against the 13.9 s soundtrack and 13.2 s timer, instead of the importer's 19.3 s. The shutter GIFs use the same timing (~1.3 s).
- `checkPlayerState()` (audio path) and `toggleVis()` ported literally: anim → vis window → off → anim, with the reset to 1 when the vis window was closed by its own button. The fire only fades in on a play-state change after the intro has begun.
- Side windows on the shared frame (tiles stretch from the 423x343 design size): playlist (library, open by default, size remembered), visualization (name overlay for 6 s, size remembered), equalizer (forced 429x197: bands with the lit foreground revealed up to the thumb, presets, SRS, speaker, balance, TruBass/WOW, crossfade, skin-sound toggle), info (forced 415x409: XBOX LIVE page with 3 links, Next → two Windows Media pages, Prev from page 1 back to the menu via the missing `c_sub_1_0.jpg`). Window state persists (`plViewer`, `eqViewer`, `infoViewer`); the vis window always starts closed (`mainShutDown()` resets it).
- Sounds as in §5, through the `soundFX` preference.

**Easter eggs and how to trigger them**
1. **Winamp hotkeys** anywhere: Z previous, X play, C pause, V stop, B next, L the library.
2. **XBOX LIVE intro** (13.5 s with soundtrack); the shutter LED stays locked until 15.2 s.
3. **Shutter**: the orange LED left of the dome closes it over the screen (seek, volume and fire hidden) and blinks while shut.
4. **Fire visualizer / vis cycle**: play music, then click the vis button: fire → vis window → off → fire.
5. **XBOX LIVE badge**: `live.wav` and the info window.
6. **Hidden skin-sound toggle**: EQ window, bottom left (down = sounds on, the opposite of Halo 2's).
7. **Arrow-key resizing** (±20 px) on the playlist and vis grips; live numeric tooltips on volume and balance.
8. **Tooltip bug**: hovering the badge rewrites the EQ button's tooltip to "Show/Hide XBOX LIVE Information" (hovering the EQ button puts it back, as in WMP).

**Deviations**
- No video window or video-settings remote (video only), so the RESET text button and zoom cycle aren't reachable.
- Playlist Add / Delete only click: the list is the music library, so there's no file dialog or deletion.
- "Open Media File" and L open the library instead of a file dialog.
- The vis name overlay is centred in its bar (`horizontalAlignment="center"` on a width-less text).
- Desk clamping can overlap the side windows with the shell on narrow screens.

**Not verified**: sound against the intro by ear (the pane was hidden), and the phone (compact) layout.

### Kit migration

The seek and volume strips are the kit `CustomSlider` (no longer via `halo-2/extras`). The GIF timing tables moved to `main-view.tsx` and use `gif-timing` `wmpGifCs` / `runs` (delays exactly `cs.map(wmpFrameMs)`, as before). Each EQ / balance / TruBass / WOW slider is one kit `Slider` with `foreground`, `slide={false} fillSnap="start" fillFollows="value"` instead of a `SliderReveal` under a `Slider`; the sliders whose reveal was hidden while disabled pass `foregroundWhenDisabled={false}`. `extras.tsx` is gone (Secura and Transformers, which imported its `wmpFrameMs`, now use the kit's). Kept local: `frame.tsx` (frame, close button and its resize grip, whose arrow keys don't preventDefault, unlike the kit `ResizeGrip`).
