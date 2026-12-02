# Gorillaz (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/gorillaz/source/` (`gorillaz.wms`, 728 lines; `gorillaz.js`, 228 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `gorillaz.wmz` (75 GIFs, the .wms and one .js). No sounds, no cursors, no hotkeys.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Gorillaz` (wms:1) |
| author | `EMI Parlophone` (wms:2) |
| copyright | `EMI 2001© All rights reserved.` (wms:3) |
| authorVersion | 1.0 |
| currentViewID | `noodle` (wms:5): the head is Noodle, the band's guitarist, in her "88" crash helmet and pink goggles |
| scriptFile | `gorillaz.js;res://wmploc.dll/RT_TEXT/#132;` (wms:15) |
| view events | `onLoad="init()"`, `onClose="savePreferences()"`, `onTimer="timerHandler()"` with `timerInterval="0"` (wms:11-17) |
| player events | `PlayState_onchange="playStateChange()"`, `OpenState_onchange="openStateChange()"` (wms:19-22) |

**One view**, `noodle`, 781×467, `titleBar="false" resizable="false"`, `clippingColor="#33CC66"`, background `background.gif` tiled (wms:7-17). `background.gif` (50×28) is entirely the key colour #33CC66, so the window is only the character: the head, the two ear pods and the shoulders.

Element tree (abs = view coordinates):

| id | parent | rel pos | abs | size | z | notes |
|---|---|---|---|---|---|---|
| `head` | view | 0,0 | 0,0 | 781×410 | 200 | head_bg.gif, transparencyColor #33CC66 (wms:25-31) |
| `glasses` | head | 238,128 | 238,128 | 317×88 | 210 | glasses_anim.gif (wms:33-39) |
| `mouth` | head | 258,222 | 258,222 | 317×88 (image 276×69) | 210 | smirk_anim.gif, `visible="ture"` (sic, wms:41-47) |
| `site_link` | head | 368,6 | 368,6 | 58×45 | 210 | button 88.gif / 88_over.gif (wms:49-58) |
| `left_ear1..11` | head | 21,93 | 21,93 | 229×270 | 100 | one subview per animation frame, only `left_ear1` visible (wms:62-306) |
| `right_ear1..6` | head | 550,110 | 550,110 | 231×231 | 100 | one subview per frame, only `right_ear1` visible (wms:310-638) |
| `controls` | view | 0,351 | 0,351 | 781×116 | 300 | shoulders.gif with the transport (wms:642-726) |

The ears are children of `head` with a lower zIndex (100 < 200), so they draw **behind** the head picture (WMP draws a child subview whose z is below its parent's under the parent's art; the museum notes Gorillaz `head` depends on it). Their hinge ends tuck under Noodle's helmet; frames 5-7 of each ear even have a dark-green (#196633) strip that is only ever seen under the head.

## 2. Look

Jamie Hewlett's Noodle (Gorillaz, 2001) as a head-and-shoulders cut-out: a pale-blue crash helmet with a red "88" badge on top, black fringe, pink-lensed goggles, khaki face, a high white jacket collar with a zip (the shoulders). Her two ear pads are grey **cartoon pods** that swing open:

- **Left ear** (11 frames): a half-moon cover with a ← button swings down and round, unfolding into a grey monitor with a black screen (visualization or playlist), a seek groove, three round buttons (→ close, ↻ repeat, the vis/playlist toggle) and two black LCD slots (title and time).
- **Right ear** (6 frames): a D-shaped cover with a ribbed volume handle on its left swings down, revealing a silver rack unit: a 10-band graphic EQ (green-to-orange LED bars), three yellow lamps (they blink), two LCD slots (preset name and a prev / reset / next strip) and a ← button.
- **Shoulders**: a blue button bar under the collar with five red square buttons (prev, stop, eject, play, next), plus three tiny window buttons on the collar (exit, minimize, "maximize").

Hover state: red buttons turn cyan, grey round buttons get a light-grey glow, the 88 badge turns into a red silhouette of the **four band members** (88_over.gif). Pressed: buttons darken.

Assets (all GIF):

| asset | size | use |
|---|---|---|
| head_bg | 781×410 | head (key #33CC66) |
| glasses_anim | 317×88, 7 frames | goggles, with a light glint sweeping across (§4) |
| smirk_anim | 276×69, 9 frames | mouth, twitches into a smirk (§4) |
| 88 / 88_over | 58×45 | helmet badge / the band silhouette |
| left_ear1..11 | 229×270 | left ear frames: closed → fully open monitor |
| right_ear1..6 | 231×231 | right ear frames: closed → EQ rack |
| shoulders | 781×116 | collar and button bar |
| controls / _over / _down + controls_map | 189×32 | transport strip (5 buttons) |
| pause / _over / _down | 34×32 | pause (covers play) |
| close / min / max (+_over/_down) | 21×22, 20×22, 21×22 | window buttons |
| close_right (+_over/_down) | 32×29 | big "←" round button (open left ear, close right ear) |
| close_left (+_over/_down) | 25×27 | small "→" round button (close left ear, open/close right ear) |
| repeat, vis, playlist (+_over/_down) | 26/27×27 | left-ear round buttons |
| seekbar / seek_butt / seek_butt_over | 175×8 / 26×8 | seek groove / grey pill thumb / orange pill thumb |
| vol_empty / vol_full / vol_over / vol_thumb | 23×99 / 23×2 | volume handle: dark ribs / white ribs / blue ribs / thin thumb |
| eq_empty / eq_full / eq_thumb | 7×86 / 7×4 | EQ LED bar dark / lit green-yellow / thumb |
| eq_controls / _over / _down + eq_controls_map | 43×15 | ◀ ● ▶ strip: previous preset, reset, next preset |
| flasher_lights | 45×13, 3 frames × 500 ms | the EQ's three yellow lamps chasing |
| **unused**: shuffle, shuffle_over, shuffle_down (27×27), reset, reset_over (47×20) | | see §8 |

## 3. States & modes

Script globals (js:1-6): `bLeftOpen=false`, `iLeftEar=1`, `bRightOpen=false`, `iRightEar=1`, `timerEvent=""`, `bVideoVisible=false`.

### 3.1 The ears (one shared timer)

Both ears are frame-by-frame animations driven by the **one view timer**:

- `startTimer(event)` (js:78-81): `noodle.timerInterval = 60; timerEvent = event;`
- `stopTimer()` (js:83-86): `timerInterval = 0; timerEvent = "";`
- `timerHandler()` (js:88-143), per tick:
  - `"left"`: if `iLeftEar == 11` (closing starts) hide `playlist`, `screen`, `video`, `effects`; hide `left_ear<i>`; `i++` while closed / `i--` while open; show `left_ear<i>`; at 11 or 1: `stopTimer()`, `bLeftOpen = !bLeftOpen`, `showLeft()` if now open, `leftEarControls()`.
  - `"right"`: if `iRightEar == 6` hide `leds`; same frame stepping over 1..6; at 6 or 1: `stopTimer()`, `bRightOpen = !bRightOpen`, `rightEarControls()`.

So the left ear opens or closes in **10 ticks × 60 ms = 600 ms** and the right ear in **5 × 60 ms = 300 ms**.

Buttons (each lives in one frame subview, so it vanishes with its frame):

| button | frame | rel pos | image | tooltip | action |
|---|---|---|---|---|---|
| `openleft` | left_ear1 | 175,133 | close_right (←) | "Open" | `startTimer('left')` (wms:70-79) |
| `closeleft` | left_ear11 | 17,176 | close_left (→) | "Close" | `startTimer('left')` (wms:219-228) |
| `openright1` | right_ear1 | 22,116 | close_left (→) | "Open EQ" | `startTimer('right')` (wms:318-328) |
| `openright6` | right_ear6 | 22,116 | close_left (→) | "Close EQ" | `startTimer('right')` (wms:421-431) |
| `closeright` | right_ear6 | 185,98 | close_right (←) | "Close EQ" | `startTimer('right')` (wms:433-443) |

### 3.2 Left-ear screen: playlist or visualization

`screen` (19,18, 174×141, hidden) holds the windowless `effects` and the `video`; the `playlist` sits in the same rectangle (wms:171-217). The `vis` and `pl` buttons share the slot at 68,176 (wms:230-250), both visible at load (pl on top, by document order).

- `showLeft()` (js:177-184), when the ear finishes opening: `bVideoVisible ? showVideo() : showPlaylist()`. The first open shows the **playlist**; afterwards it reopens on whichever pane was last shown.
- `showPlaylist()` (js:186-193): hide screen/video/effects, show playlist and the `vis` button, hide `pl`, `bVideoVisible = false`.
- `showVideo()` (js:195-211), from the vis button: hide playlist, show `pl`, hide `vis`; if the ear is closed, open it (`startTimer('left')`), otherwise show the screen with video if the media has a picture, else the visualization. `bVideoVisible = true`.
- `showVisuals()` (js:213-228), from the video's `onVideoEnd`: same, without opening the ear.
- `openStateChange()` (js:146-153): on MediaOpen with the ear open, `screen.visible = true` (and video/effects). If the playlist is showing, the screen is turned on *under* it (the windowed playlist stays on top), so nothing visibly changes.

### 3.3 No other modes

No mini mode, no colour themes, no other views.

## 4. Intro/outro & animations

### 4.1 Intro (every load), `init()` (js:9-24) + the `"init"` tick (js:90-98)

1. `head.top = 15`, `left_ear1.left = 31`, `right_ear1.left = 540`: the whole head (with its ears) starts 15 px low and each closed ear 10 px tucked in.
2. `head.moveto(0, 0, 250)`: the head rises 15 px in 250 ms (linear).
3. `timerEvent = "init"; noodle.timerInterval = 250`.
4. At the first tick (250 ms): `left_ear1.moveto(21, 93, 400)` and `right_ear1.moveto(550, 110, 400)`: the ear pods pop out 10 px over 400 ms; then `stopTimer()`, `leftEarControls()`, `rightEarControls()`, `playStateChange()`.

No sound, so nothing waits for a click. No outro (`savePreferences()` only).

### 4.2 Idle animations (looping GIFs, authored delays in centiseconds)

| GIF | authored delays | as WMP played it |
|---|---|---|
| glasses_anim | 500, 0×6, loop | goggles still 5 s, then a light **glint sweeps** across the lenses in 6 frames (~47 ms each, ≈ 0.28 s); repeats every ≈ 5.28 s |
| smirk_anim | 500, 0×7, 200, loop | mouth still 5 s, a 7-frame **twitch into a smirk** (≈ 0.33 s), the smirk held 2 s; repeats every ≈ 7.33 s |
| flasher_lights | 50, 50, 50, loop | the EQ's three lamps chase, 0.5 s per step |

The 0 cs frames were shown for WMP's minimum (3 ticks of 1/64 s ≈ 47 ms); browsers (and the importer) stretch them to 100 ms. The two face loops are independent, so goggles and mouth drift in and out of sync.

### 4.3 Ear swings — §3.1 (600 ms left, 300 ms right, 60 ms per frame).

## 5. Sounds

None.

## 6. Controls map

### Head (z above the head art)

| control | abs | size | action | tooltip |
|---|---|---|---|---|
| `site_link` 88 badge | 368,6 | 58×45 | `player.launchURL('http://www.gorillaz.com')`, cursor hand (wms:49-58) | "www.gorillaz.com" |

### Left ear, frame 11 (abs = 21,93 + rel)

| control | rel | abs | size | action | tooltip |
|---|---|---|---|---|---|
| `screen` / `effects` | 19,18 | 40,111 | 174×141 | windowless vis, black; click `effects.next()`; dblclick `visEffects.settings()` (undefined id, §8) | |
| `playlist` | 19,18 | 40,111 | 174×141 | columns Name + Duration, `columnsVisible=false`, drop-down visible, no edit/move buttons; bg #000, text #C0C0C0, playing #5479B8 on #000 (wms:201-217) | |
| `playback_slider` | 18,163 | 39,256 | 175×8 | seek: min 0, max duration, value position, `onDragEnd` writes `currentPosition`; borderSize 14, slide=false, not tiled; bg seekbar, thumb seek_butt / seek_butt_over (wms:266-281) | "Seek" |
| `closeleft` | 17,176 | 38,269 | 25×27 | close ear | "Close" |
| `repeat` | 42,176 | 63,269 | 26×27 | sticky; `down` = loop mode at load; `setMode('loop', down)` (wms:252-264) | "Repeat OFF" / "Repeat ON" |
| `vis` | 68,176 | 89,269 | 27×27 | `showVideo()` | "Visualisation & Video" |
| `pl` | 68,176 | 89,269 | 27×27 | `showPlaylist()` | "Playlist" |
| `media_name` | 101,174 | 122,267 | 81×10 | Verdana 6 pt #CFE7F7, centred; title or status (§7) | |
| `time` | 101,191 | 122,284 | 81×10 | Verdana 6 pt #CFE7F7, centred; `currentPositionString` (wms:296-305) | |

### Left ear, frame 1

| `openleft` | 175,133 | 196,226 | 32×29 | open ear | "Open" |

### Right ear, frame 1 (abs = 550,110 + rel)

| control | rel | abs | size | action | tooltip |
|---|---|---|---|---|---|
| `vol1` | 6,11 | 556,121 | 23×99 | vertical volume 0..100, borderSize 0, slide=false, not tiled; bg vol_empty, fg vol_full, fg hover vol_over, thumb vol_thumb; `value_onchange` sets the volume (wms:330-347) | "Volume" |
| `openright1` | 22,116 | 572,226 | 25×27 | open EQ | "Open EQ" |

### Right ear, frame 6

| control | rel | abs | size | action | tooltip |
|---|---|---|---|---|---|
| `leds` | 176,27 | 726,137 | 45×13 | flasher_lights.gif, hidden until the ear is open (wms:394-400) | |
| `vol6` | 6,11 | 556,121 | 23×99 | same as vol1 | "Volume" |
| `openright6` | 22,116 | 572,226 | 25×27 | close EQ | "Close EQ" |
| `closeright` | 185,98 | 735,208 | 32×29 | close EQ | "Close EQ" |
| `eq_controls` | 175,74 | 725,184 | 43×15 | buttongroup, map colours #FF0000 prev preset, #00CC33 reset, #0000FF next preset (wms:445-470) | "Previous Preset", "Reset", "Next Preset" |
| `eq_setting` | 177,58 | 727,168 | 39×10 | `wmpprop:equal.currentPresetTitle`, Verdana 6 pt #CFE7F7, centred, scrolls when wider than the box (wms:473-484) | |
| `eq1..eq10` | 65 + 11·n, 35 | 615 + 11·n, 145 | 7×86 | vertical, −20..20, `equal.gainLevelN`, bg eq_empty, fg eq_full, thumb eq_thumb, slide=false, not tiled (wms:489-637) | (none) |

### Shoulders (abs = 0,351 + rel)

| control | rel | abs | size | action | tooltip |
|---|---|---|---|---|---|
| `exit` | 334,22 | 334,373 | 21×22 | `view.close()` | "Exit" |
| `min` | 355,22 | 355,373 | 20×22 | `view.minimize()` | "Minimize" |
| `max` | 432,22 | 432,373 | 21×22 | `view.returnToMediaCenter()` | "Maximize" |
| buttongroup | 297,82 | 297,433 | 189×32 | `prevelement` #FF3333, `stopelement` #FFFFFF, eject #FFFF66 (`player.URL = theme.openDialog('FILE_OPEN','FILES_ALL')`), `playelement` #3366CC, `nextelement` #F47D20 (wms:683-715) | "Previous", "Stop", "Open File", "Play", "Next" |
| `pause` | 414,82 | 414,433 | 34×32 | pausebutton, `visible="wmpenabled:player.controls.pause"`: covers play while playing | "Pause" |

## 7. Media features

- **Title / status LCD** (`playStateChange()`, js:155-175): while playing, `media_name` shows `currentMedia.name` and scrolls (`scrolling = true`, even when the title fits); otherwise it shows `player.status` ("Paused", "Stopped", …) without scrolling. The `wmpprop:player.currentmedia.name` binding and `textwidth_onchange="scrolling=(textwidth>width)"` (wms:290-291) also fire on track changes. `scrollingDelay="6"` is under WMP's 30 ms minimum, so the default 85 ms applies; 3 px per step.
- **Time LCD**: `currentPositionString` (empty when stopped).
- **Seek** in the left ear; **volume** on the right ear's handle (closed and open frames each have their own copy).
- **Visualization** in the left-ear screen, initialised from `mediacenter.effectType/effectPreset` and written back on close (js:14-15, 31-32). Click = next preset.
- **Playlist** in the left-ear screen (the only library/playlist UI).
- **EQ**: 10 bands at ±20 dB, preset prev / reset / next and the preset name. No balance, no SRS.
- **Repeat** toggle in the left ear. No shuffle (cut, §8).
- **Video**: playing a video auto-opens the left ear and shows the video (js:155-164, 195-211).
- Open File (eject) opens the system file dialog.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, no click counters, no random behaviour. What there is:

1. **The band in the badge.** Hovering the red "88" on Noodle's helmet swaps it for a red silhouette of the four band members (88_over.gif, wms:49-58); clicking opens www.gorillaz.com. Trigger: hover / click the helmet badge.
2. **Living face.** The goggles glint every ≈ 5.3 s and the mouth twitches into a 2-second smirk every ≈ 7.3 s (§4.2). Independent loops, so the two drift.
3. **Head bob intro.** Noodle rises 15 px in 250 ms at load, then her ear pods pop out 10 px over 400 ms (js:17-23, 90-92).
4. **Blinking EQ lamps.** The three yellow lamps only run while the EQ ear is fully open: hidden as the ear starts closing (js:124-126) and shown by `rightEarControls()` once it has opened (js:60).
5. **Freeze an ear mid-swing.** Both ears share the one view timer and `startTimer()` just overwrites `timerEvent`. Click the other ear's button while an ear is still swinging (within 600 ms of opening/closing the left ear, 300 ms for the right) and the first ear **stops on its in-between frame for good**: its only buttons live in frames 1 and 11 (6), so nothing can restart it until the skin is reloaded. Trigger: click ← on the left ear, then immediately → on the right ear.
6. **Spoil the intro.** Clicking an ear button during the first 250 ms replaces the pending `"init"` tick, so the closed pods never pop out (left_ear1 stays at x 31, right_ear1 at 540, while the other frames are at 21 and 550: the ear visibly jumps 10 px when it swings), and `leftEarControls()` / `rightEarControls()` / `playStateChange()` don't run until an ear finishes.
7. **Repeat that never comes back.** `init()` restores repeat only if `loadPreference('Repeat') == 'True'` (js:10-12), but `savePreferences()` stores the boolean (`'true'`/`'false'`, js:30), so it never matches; if it did, `setMode('loop', down)` would throw (`down` is undefined at global scope) and abort the rest of `init()`, intro included. WMP itself keeps the loop mode anyway.
8. **Write-only preferences.** `LeftOpen`, `RightOpen` and `VideoVisible` are saved on close (js:27-29) but never read: the ears always start closed.
9. **Dead tab-order code.** `leftEarControls()` throws at `ejectclose.tabStop` (js:44: no such element, probably a cut "eject/close" button), so only `repeat.down` and `openleft.tabStop` are ever set. `rightEarControls()` assigns `openright6 = bRightOpen`, `closeright = …`, `eq_controls = …` (js:63-65) instead of their `tabStop`s.
10. **Double-click settings.** `effects` has `onDblClick="visEffects.settings()"` (wms:185), an undefined id: nothing happens, though the double-click's first click still advances the visualization.
11. **`visible="ture"`** on the mouth (wms:45): an invalid boolean is rejected and the default (visible) stays.
12. **Shared button slot.** `vis` and `pl` sit on top of each other (wms:230-250); at load both are visible with `pl` on top, until the first `showPlaylist()`.
13. **Remembered pane.** Reopening the left ear shows whichever pane (playlist or visualization) was showing when it closed (`showLeft()`, js:177-184); the very first open shows the playlist.
14. **Unused images**:
    - `shuffle.gif`, `shuffle_over.gif`, `shuffle_down.gif` (27×27, a "two pages" icon): a **cut shuffle button**. Its normal image is baked into `left_ear11.gif` at 68,176 (pixel-identical), exactly where the vis/playlist toggle now sits, so shuffle was the third round button before the screen got its two panes.
    - `reset.gif` / `reset_over.gif` (47×20): a black "RESET" plate (white / green text), an earlier EQ reset button replaced by the dot in `eq_controls`.
15. **Video auto-open** (js:155-164): a video file swings the left ear open and plays in the screen. Not reachable with audio.

## 9. Runtime requirements

- `player`: `playState`, `openState`, `status`, `currentMedia.name`, `.duration`, `.ImageSourceWidth`, `controls.currentPosition` / `currentPositionString`, `settings.volume`, `settings.getMode/setMode('loop')`, `launchURL`, `URL`.
- `theme.loadPreference/savePreference`, `theme.openDialog`; `view.close/minimize/returnToMediaCenter`; `mediacenter.effectType/effectPreset`.
- `equalizerSettings`: `gainLevel1..10`, `currentPresetTitle`, `previousPreset/nextPreset/reset`.
- Elements: subview `visible`, `left`/`top`, `moveto()`; view `timerInterval` (assigned through the view id `noodle`); `eval("left_ear" + i)` to reach frame subviews by name; text `value`, `scrolling`, `textwidth_onchange`; slider foreground / foregroundHover / `slide=false`.
- Nested-subview z: children below the parent's z draw under the parent's art.
- `res://wmploc.dll/RT_TEXT/#132` for `osMediaOpen`.

## 10. Web port notes

- One fixed 781×467 view; the compact layout needs nothing special.
- Port `timerHandler()` literally, including the shared-timer freeze (§8.5) and the intro race (§8.6).
- The GIF loops need WMP's frame timing (0 cs = ~47 ms), not the importer's 100 ms.
- Treat media as audio: the screen always shows the visualization; the video branches never fire.
- "Open File" becomes the library: open the left ear on its playlist pane.
- www.gorillaz.com (2001) → Internet Archive snapshot.

## Port notes

Hand-ported to `components/skins/gorillaz/` (2026-12-01): `index.tsx` (the window), `main-view.tsx` (the view and gorillaz.js, function for function), `extras.tsx` (local kit gaps, shared with the other skins ported in the same batch).

Album window: `album-view.tsx`, another of the left ear's monitors (left_ear11.gif in slices: the bezel's corners and edges, the side the hinge hides mirrored from the other, the control strip with its readouts stretched and its printed seek thumb painted over) with the ear's buttons: → closes, repeat is repeat, the visualisation / playlist button flips between the art and the info page; a working seek thumb on the strip, the album and artist · year in the readouts, an invisible resize grip; 320×300 (min 240×200), right of the head beside the EQ ear, level with the ears (the monitor ear on the left holds the playlist; under the head on phones, where it grows with the stage's smaller scale); opened by clicking the monitor's title readout (a hot spot over it, as `Marquee` takes no clicks), so only while the left ear is open. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- The whole view: head (with its ears behind the helmet art), goggles and mouth loops, the 88 badge, shoulders with the transport, window buttons (Exit → close, Minimize, "Maximize" → skin chooser) and pause covering play while playing.
- `timerHandler()` literally: one view timer (`timerInterval` 250 for the intro, 60 per ear frame, 0 off) and the `"init"` / `"left"` / `"right"` events; the frame subviews become one layer per ear showing `left_ear<n>` / `right_ear<n>`, with each frame's own buttons.
- Intro: head rises 15 px in 250 ms, then the closed pods slide out 10 px in 400 ms (linear moves).
- Left ear: playlist pane (the library: album drop-down and tracks, #C0C0C0 on black, playing #5479B8) or the visualization (click = next preset), the shared vis/playlist button slot, remembered pane on reopen, seek groove (borderSize 14, orange hover thumb, seeks on release), repeat toggle ("Repeat OFF" / "Repeat ON"), title/status and time LCDs.
- Right ear: volume handle in both the closed and the open frame (ribs light from the bottom, blue while hovered), 10 EQ bars at ±20 (lit from the bottom), preset name (scrolls when too wide), prev / reset / next preset, blinking lamps only while open.
- GIF timing: the goggle glint and mouth twitch use WMP's ~47 ms for their 0 cs frames (`wmpGif`), so they read as quick flicks instead of the importer's 100 ms frames.

**Easter eggs / hidden behaviours implemented**
1. The 88 badge hover shows the band silhouette; click opens www.gorillaz.com via the Internet Archive (2001 snapshot).
2. Living face: goggle glint every ~5.3 s, mouth smirk every ~7.3 s, independent loops.
3. Head-bob intro and pods popping out.
4. EQ lamps blink only while the EQ ear is fully open.
5. Freeze an ear: click the other ear's button while one is still swinging (e.g. left ← then right → straight away); the first ear stays on its in-between frame. Port addition: the eject ("Open File") button restarts a frozen *left* ear, since it now opens the left ear's playlist; a frozen right ear stays stuck until the skin is reloaded.
6. Spoil the intro: click an ear button in the first 250 ms and the closed pods never slide out (they jump 10 px when they swing).
7. Media title scrolls whenever playing, even when it fits; status text ("Paused", "Stopped", "Ready") otherwise.

**Deviations**
- "Open File" opens the left ear on its playlist pane (no file dialog).
- No video: the screen always shows the visualization, and the video auto-open never fires.
- The write-only preferences (LeftOpen / RightOpen / VideoVisible / Repeat) aren't stored, since nothing reads them back; repeat follows the player's own setting.
- The playlist uses Tahoma 7 pt rows (WMP's windowed list used the system font); visualizations are the kit's simulated ones.
- Chooser preview composed from the skin's parts with both pods open (`public/previews/gorillaz.png`).

**Not verified**: the exact feel of the 60 ms frame steps against real WMP; whether WMP restarted the timer countdown when `startTimer()` re-set the same 60 ms interval (the port's timer just keeps running).
