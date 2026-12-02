# Alienware Teleport — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/alienware-teleport/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `alienware_dl.wms` (428 lines), `alienware.js` (1191 lines). Line numbers refer to the UTF-8 copies in `skins-src/alienware-teleport/source/`. The header calls it **"Alienware || download version"** (wms:6, js:6).
Assets: 291 files, 11 MB total. 8.75 MB of that is GIF (shutter open 4.07 MB, shutter close 3.52 MB, coolant 0.58 MB, plus 180 tiny digit GIFs). WAV is 1.87 MB.

---

## 1. Identity

| Field | Value |
|---|---|
| theme title | `Alienware Teleport` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2004. Alienware Corporation. All Rights Reserved.` |
| year | 2004 |

### Views

| id | size | purpose | open / close |
|---|---|---|---|
| `previewView` (wms:11) | `preview.png` 332×322: the closed white disc | Skin-chooser thumbnail. `onLoadSkinPreview()` (js:69-76) sets size 0 and switches to `controlView`. | — |
| `controlView` (wms:13-16) | no size, invisible | Hidden controller with a hidden `<video>`. On load it reopens the remembered views and then `mainView` (js:82-109). A 100 ms timer `checkRemoteViewStatus()` (js:118-159) acts on prefs `remoteCallPl/Eq/Vis/Info`, `minimizeView` and `exitView`. | Closing it (via `exitView`) closes the skin. |
| `mainView` (wms:19-127) | **368×426** view; the art (`main_back.png`) is **339×329**, and the rest is transparent margin | The round "teleporter" player: shutter, display, transport. | `timerInterval="1000"` → `introStart()` opens the shutter after 1 s. |
| `plView` (wms:131-177) | 389×247, min 389×247, resizable | Playlist. Shuffle/repeat buttons. The WMP playlist dropdown is visible. | Main ≡ button → `remoteCallPl`. Close: `onViewClose('plViewer')`. Size persists in `plWidth/plHeight`. |
| `visView` (wms:180-222) | 389×247, min 300×247, resizable | Visualization with prev/next and an effect-name caption that hides after 6 s. | Main ✱ button → `remoteCallVis`. It auto-closes when video plays (js:871-889). Size persists in `visWidth/visHeight`. |
| `eqView` (wms:226-300) | 389×247, forced to min 389×247 on load | 10-band EQ, balance, SRS WOW/TruBass, speaker size, skin-sound and crossfade toggles. | Main ||| button → `remoteCallEq`. Close: `onViewClose('eqViewer')`. |
| `videoView` (wms:303-376) | 389×357, min 389×357; idle 297×316; snaps to video + (60,175) | Video with a slide-down video-settings drawer. | **Auto-opens** when video plays (controlView, js:162-180). Closes itself on audio media. **Close button stops playback** (js:535-540). |
| `infoView` (wms:379-425) | 389×247 declared, minHeight 366, so it opens at **389×366** (js:1095-1100) | **"Alienware Information"**: an About-Alienware slideshow and a link to alienware.com. | Main-face ALIENWARE logo (`btnInfo`) → `remoteCallInfo`. Close: `onViewClose('infoViewer')`. |

Main window: **368×426**, `backgroundColor="none"`, transparent key `#ff00ff`.

---

## 2. Look

- **Main view**: a glossy **white, three-spoke circular "teleporter" disc**. It has a thick white outer ring split by three black/chrome joints with small glowing blue light bars. Three translucent glass **"coolant chamber" arcs** run around the ring. A chrome inner ring surrounds a black glass display.
  - Open (`main_back.png`): the display shows a large blue segmented LCD **"00:00"**, "VOL" above it with a speaker/mute icon inside a curved volume arc, a short "SEEK" bar, and a big blue **ALIENWARE** wordmark.
  - The inner ring carries **light-grey glyph buttons**:
    - upper-left quadrant: ✱ vis, ||| EQ, ≡ playlist, folder open
    - upper-right quadrant: ◎ shutter, ⧉ full mode, − minimize, × close
    - bottom arc: |◀ prev, ■ stop, ▶ play, ▶| next
- **Closed** (`m_anim_shutter_static.png` / `preview.png`): a white dome cover with a **black alien head**. Only the upper-right button quadrant shows through a cut-out.
- **Sub-windows**: white, rounded, glossy bezels (175 px corner pieces) around a black content area, with thin blue edge lights. The top-left holds a small 2-button cluster of light-grey square buttons (e.g. shuffle/repeat or ◀ ▶), followed by an end-cap; the top-right has a ×.
- **EQ**: `eq_back.png` 341×198 is a white panel with 10 recessed slider slots, BALANCE L/R with tick marks, and two lower slider wells.
- **Info view**: `c_back.jpg` 329×297 is a photo of Alienware desktops and laptops under the "ALIENWARE / HIGH-PERFORMANCE SYSTEMS" logo. Menu items are spaced uppercase white text with a dot: "ABOUT ALIENWARE •" and "WEB DESTINATION •".
- **Video idle**: `vid_back.jpg` is a black plate with a white ALIENWARE wordmark.

---

## 3. States & modes

### 3.1 Shutter (main view): two-state toggle, driven by GIFs

`toggleShutter()` (js:21-41), with global `shutterStatus=false`:

| transition | what happens |
|---|---|
| **open** (`shutterStatus` false → true) | `shutterSub.backgroundImage = "m_anim_shutter_open.gif"`, `shutterStatic.visible=false`, **`mainBackGroup1.visible=true` immediately**, plays `intro.wav`, `btnShutter.upToolTip = "Close Shutter"`. |
| **close** (true → false) | `shutterSub.backgroundImage = "m_anim_shutter_close.gif"`, `shutterStatic.visible=true`, `mainBackGroup1.visible=false`, plays `outro.wav`, tooltip = "Open Shutter". |

Elements involved:
- `shutterSub` (wms:82): at (29,17), 282×282, zIndex 30, `passThrough="true"`, initial background `m_anim_shutter_static.png` (closed cover).
- `shutterStatic` (wms:83): a child of `shutterSub` with the same static image, zIndex 29, initially hidden.
- `mainBackGroup2` (wms:67, zIndex 6) is **always visible**. It holds the upper-right buttons (shutter / full / min / close) that show through the cover's cut-out, plus the hidden coolant trigger.
- `mainBackGroup1` (zIndex 6) holds everything else. It is shown only when open.

Startup: `introStart()` (js:10-16) runs on the first 1000 ms tick. It calls `toggleShutter()` (open), sets pref `coolAnim="true"` and sets `view.timerInterval=0`. **The shutter always opens 1 s after load**, whatever the play state.

Because `shutterSub` is `passThrough`, the newly visible controls under the animating GIF are **clickable during the 13 s opening animation**.

Both GIFs end on a **fully transparent frame** (verified: the average alpha of the final frame is 0), so after opening, the real controls underneath show through.

**Ambiguity to verify.** On close, `shutterStatic` (a *child* of `shutterSub`, so it paints above `shutterSub`'s own background) is made visible at the same moment the close GIF starts. In a strict WMP paint order the static cover would hide the 11.5 s close animation, and the user would see an instant close while `outro.wav` plays. The designer clearly authored an 11.5 s close animation timed to a 10 s outro. **Recommended port behavior:** play `m_anim_shutter_close.gif` fully and show `shutterStatic` when it ends. The GIF's last frame is transparent, so the static cover must appear at the end.

### 3.2 Coolant chamber animation

- `mainAnimCoolantChamber` (wms:87): at (39,28), 261×250, `m_anim_coolant.gif`, `alphaBlend="0"`, zIndex 5. It is drawn over `main_back` and under the buttons.
- `onChangeMainPlayerState()` (js:218-253):
  - **playing** and non-video and `coolAnim=="true"` → `animTriggerGroup.visible=true`, `mainAnimCoolantChamber.alphaBlendTo(255,500)`.
  - playing video → fade out and hide the trigger.
  - **paused** → `alphaBlendTo(0,500)`.
  - **stopped** (`!isAvailable("Stop")`) → fade out and reset `coolAnim="true"`.
- The user can toggle it with the hidden trigger (§8).

### 3.3 Time colon

`timeColon` (wms:108, `time_colon.gif`, blinking) runs `alphaBlendTo(255,500)` when playing and `alphaBlendTo(0,500)` when paused or stopped (js:224, 228, 248).

### 3.4 Video drawer (videoView)

- `vidDrawer` (wms:337) uses `vid_drawer.png` 186×114 at `top=view.height-114`, zIndex 1, centered.
- `toggleVidDrawer(speed)` (js:1064-1078):
  - **open**: `moveTo(0, view.height-114, speed)`, `vidDrawerFrame.visible=true`, `btnVidDrawer.down=true`, `downImage="vid_drawer_do1.png"`.
  - **close**: `moveTo(0, view.height-228, speed)` (slides up behind the video, zIndex 1), `downImage="vid_drawer_do.png"`.
- `onEndMove` → `checkVidDrawer()` hides the frame when closed.
- The button uses 500 ms. On load it uses 0 ms with the saved `drawerStatus`, loaded inverted then toggled (js:915-930).
- Keep it horizontally centered (`moveTo` x=0 is meant as "no horizontal move").

### 3.5 Info view navigation

- Initial: `menuBack` (`c_back.jpg`) with the `menuBackButtons` group (About / Web).
- **About** → `showInfo('true','true',1)` (js:1113-1143):
  - shows `infoMenuBack` ("RETURN TO MENU") and both nav subviews; hides the menu buttons
  - `infoMode=1`, `navGo=1`, `navLimit=2`, then `infoNavNext()`
  - `infoNavNext()` sets `infoSub.alphaBlend=50`, `infoSub.backgroundImage="c_sub_1_1.jpg"` and calls `navCheck()`, which ends in `infoSub.alphaBlendTo(255,400)`. This is a fade-in from 50.
- **Next** (`navGo++`) → `c_sub_1_2.jpg`.
- **Previous** (`navGo--`) → `c_sub_1_1.jpg`.
- `onEndAlphaBlend="endAlphaBlend()"` (js:1180-1189) copies the page into `menuBack.backgroundImage` and swaps which nav button is shown:
  - On page 2 it hides `infoNavSub2` (the Next button), revealing `infoNavSub`'s **Previous** button at the same spot.
  - On page 1 it shows Next again.
  - So one slot toggles between **NEXT •** and **PREVIOUS •**.
- **Return to menu** → `showInfo('false','false',0)`: fades `infoSub` to 0 in 500 ms, re-shows the menu buttons, and resets the background to `c_back.jpg`.

---

## 4. Intro/outro & animations

### 4.1 Startup sequence (timeline)

| t | event |
|---|---|
| 0 | `controlView` opens remembered pl/eq/vis/info views, then `mainView`. Main shows the closed white cover (`m_anim_shutter_static.png`) plus the always-on upper-right buttons. `onLoadMain` sets the volume, the soundFX default, metadata, and the time mode. |
| 1.0 s | `introStart()` → open: background `m_anim_shutter_open.gif` (plays once), `intro.wav` (9.36 s), controls enabled underneath, `coolAnim="true"`, timer stops. |
| 1.0–14.4 s | **Open GIF** (119 frames, 282×282). Frame delays: f1 100 ms; f2–5 40 ms; **f6 1000 ms hold**; f7–10 40 ms; **f11 1200 ms hold**; **f12–f119 have delay 0** (browsers clamp this to 100 ms, so ≈10.8 s). Total ≈13.4 s. Content, roughly by frame: closed dome with alien head; a brief glint; the cover **lifts, tilts and spins like a teleporting saucer** (f20–f50); the disc lands as a white plate with the ALIENWARE logo (f55–f70); the plate flips into a black glass disc (f75–f95); the display powers up with blue arcs, "88:88" segment test → "00:00", alien head glow → ALIENWARE (f100–f118); f119 is fully transparent. |
| on play | Coolant chamber fades in (500 ms); colon fades in and blinks. |

### 4.2 Close (outro)

`m_anim_shutter_close.gif`, 103 frames:
- f1–91 have delay 0 (≈100 ms each): the display powers down, the disc flips, the ALIENWARE plate appears, and the cover spins down and closes.
- f92 holds 700 ms; f93–96 run at 40 ms; f97 holds 1200 ms; f98–101 run at 40 ms; f102 is 100 ms; f103 is transparent.
- Total ≈11.5 s, with `outro.wav` (10.1 s).
- Re-opening replays the open GIF with `intro.wav`.

### 4.3 Looping and one-shot GIFs

| file | frames × delay | loop | use |
|---|---|---|---|
| `m_anim_coolant.gif` 261×250 | 61 × 70 ms (4.27 s) | forever | Blue liquid flowing through the three glass coolant arcs |
| `time_colon.gif` 11×23 | 10 × 80 ms (0.8 s) | forever | Blinking colon |
| `time{1-4}_{d}.gif`, `time{1-4}_{d}_r.gif` | 5 × 50 ms (250 ms) | **once** | **Animated LCD segment morph** into digit *d*. The normal set morphs from d−1 → d (counting up); the `_r` set morphs from d+1 → d (counting down, used in remaining-time mode). |
| `m_logo_no.gif` 124×46 | 6 × 40 ms | once | The glowing alien head **cross-fades into the "ALIENWARE" wordmark** (normal state) |
| `m_logo_hov.gif` | 6 × 40 ms | once | The reverse: the wordmark morphs into a glowing alien head on hover |
| `m_set1_hov.gif`, `m_set2_hov.gif` 76×90; `m_set3_hov.gif` 115×53; `m_pause_hov.gif`; `m_mute_hov.gif`; `m_mute_do_hov.gif` | 10 × 40 ms | forever | Hover glow pulse. The blue inner-ring arc lights up behind the hovered quadrant. |
| `volume_text_hov.gif` 23×10 / `seek_text_hov.gif` 26×10 | 10 × 40 ms | forever | Pulsing "VOL" / "SEEK" labels |

Digit GIF counts: `time1_0..time1_30` (+`_r`), `time2_0..9`, `time3_0..9`, `time4_0..9` (+`_r`). **`time1_10` through `time1_30` are byte-identical copies of `time1_0`** (and the `_r` copies of `time1_0_r`). They are overflow placeholders so 100–309-minute media shows "0" in the tens-of-minutes digit instead of a missing image.

### 4.4 Fades

- `volumeText` ("VOL" pulse at 159,119) fades 0↔255 over 500 ms on hover of the volume arc (wms:39-40).
- `seekText` ("SEEK" pulse at 113,154) does the same on hover of the seek bar (wms:46-47).
- EQ labels fade to alpha 100 when SRS is off (300 ms, or 0 ms on load).
- Info pages fade from 50 to 255 over 400 ms; returning to the menu fades to 0 over 500 ms.
- Video idle plate fades in over 600 ms.

---

## 5. Sounds

All go through `checkSoundPref()` (js:267-271) and play only when pref `soundFX=="true"`, which defaults to `"true"` (`loadSoundPref`, js:260-265).

| file | duration | when |
|---|---|---|
| `intro.wav` | 9.36 s | Shutter opens: auto at 1 s after load, and every manual open (js:38) |
| `outro.wav` | 10.10 s | Shutter closes (js:29) |
| `window.wav` | 1.21 s | Main vis / EQ / playlist buttons (wms:31-33) and the logo/info button (wms:49) |
| `button.wav` | 0.49 s | Open file, mute, prev / stop / pause / play / next, playlist shuffle / repeat, vis prev/next (group onClick), EQ reset group, sound-FX, crossfade, prev/next preset, SRS, speaker, video zoom, video drawer |

Silent controls: the shutter button (it plays intro/outro instead), full mode, minimize, close, all view close buttons, sliders, the info menu and nav, the coolant trigger, and time clicks.

**Mute setting:** EQ window → `btnSoundFx` (wms:249) → `toggleSkinFx()` (js:788-803). It flips `soundFX` and swaps its images to `eq_fx_on_*` when sounds are **off**. Tooltips come from `eqFxOn` / `eqFxOff`: "Turn On Skin Sounds" / "Turn Off Skin Sounds".

---

## 6. Controls map

### mainView

| element (wms) | pos / size | action | tooltip |
|---|---|---|---|
| buttongroup `m_set2` (30-35) | (61,66) 76×90, map `m_set2_map.png` | `#0000ff` `btnVis` (✱): `window.wav` + `remoteCallVis`. `#0033ff` `btnEq` (|||): `remoteCallEq`. `#0066ff` `btnPl` (≡): `remoteCallPl`. `#0099ff` (folder): `button.wav` + `openMediaFile('file')`. | dynamic "Show/Hide Visualizations/Equalizer/Playlist" via `updateToolTip` (js:383-393); "Open Media File" |
| customSlider `volume` (37-39) | (134,86) 72×38. `volume.png` 2232×38 holds **31 frames** (a blue arc fills); `volume_map.png` is a roughly vertical gradient (up = louder) with a hole for mute. | Sets volume and unmutes. Tooltip = value. Arrow keys ±5. Hover fades in "VOL". | "Volume" |
| `mute` (42) | (161,93) 18×18, sticky, `down=wmpprop:player.settings.mute` | `button.wav` + toggles mute | "Mute" / "Sound" |
| customSlider `seek` (44-46) | (140,154) 86×10. `seek.png` 86×600 holds **60 frames** (blue thumb slides left→right); `seek_map.png` is a horizontal gradient. | `onMouseUp` → `currentPosition = seek.value`. Arrow keys ±10 s. Tooltip "MM:SS / duration". Value is driven by `<controls currentPosition_onchange="seek.value=…">` (wms:23). Hover fades in "SEEK". | "Seek" |
| `btnInfo` logo (49) | (108,176) 124×46, `m_logo_no.gif` / `m_logo_hov.gif` | `window.wav` + `remoteCallInfo` → toggles infoView | dynamic "Show/Hide Alienware Information" |
| buttongroup `m_set3` (51-54) | (112,213) 115×53, map `m_set3_map.png` | `#0000ff` prev, `#0033ff` stop | default |
| buttongroup pause (55-57) | (170,221) 29×45, zIndex 3, `visible=wmpenabled:player.controls.pause` | `#0066ff` pause (over the ▶ glyph) | default |
| buttongroup `m_set3` (58-61) | the same image again at (112,213) | `#0066ff` play, `#0099ff` next. The group is split in two so the pause overlay can sit between them. | default |
| text `metadata` (63-64) | (101,167) w138 h30 | Scrolling now-playing text, centered, `#1da0fe`, `fontFace="tahomaArial,verdana"` (sic) 8 pt, 80 ms / 2 px | — |
| buttongroup `m_set1` (69-74), **always visible** | (202,66) 76×90 | `#0000ff` `btnShutter` (◎): `toggleShutter()`. `#0033ff` (⧉): `view.returnToMediaCenter()`. `#0066ff` (−): `minimizeView`. `#0099ff` (×): `exitView`. | shutter tooltip set dynamically ("Open Shutter" / "Close Shutter"); "Return To Full Mode", "Minimize", "Close" |
| buttongroup `animTriggerGroup` (76-78) | (45,33) **mapping image only, no visible art**: `m_coolant_map.png` 250×233, only the **top coolant arc** is `#0000ff` | `toggleCoolantChamberAnim()` | "Click to turn on coolant chamber animation" / "Click to turn off coolant chamber animation" (sticky, `down=true` by default) |
| time digits `time1..4` (95-106) | subview (114,131): time1 at x0 w25, time2 at x25 w26, `timeColon` at x51, time3 at x61 w26, time4 at x87 w25; all h23 | Click → `SetTimeShowState()` toggles elapsed/remaining | `timeElapsed` / `timeRemaining` |
| `timeDash` (92) | hidden | — | — |

### plView

- `btnShuffle` / `btnRepeat` (151-152) toggle modes and swap between the `pl_shuff_*` and `pl_shuff_on_*` image sets. Tooltips: "Turn Shuffle On/Off", "Turn Repeat On/Off".
- Close (156).
- `playlist1` (161-164).
- Resize grip (168), with arrow keys ±20 px.

### visView

- Buttongroup (200-203): `vis_set_*`, map `pl_shuff_map.png`. `#0000ff` → `visEffects.previous()`, `#0033ff` → `next()`, then `onChangeVis()`.
- Close (206).
- Resize grip (219).

### eqView

- Reset group (244-246): `eq_set_*`, map `eq_set_map.png`, only `#0000ff` mapped → `eq.reset(); balance=0`.
- `btnSoundFx` (249), `btnXfade` (250), close (253).
- Prev / next preset (257-258).
- `eq1..eq10` (262-271): thumbs `eq_thumb_no/hov/do`, `slide="true"`, ±14.
- `balance` (273), `btnSrs` (275), speaker (276), `truBass` (278), `wowEffect` (279).
- `txtEqPreset` (281).
- Labels: balance_text, srs_text, speakerText (`speaker_{n}.png`: 0 HEADPHONES / 1 NORMAL SPEAKERS / 2 LARGE SPEAKERS), TruBass and WOW labels.

### videoView

- `btnZoom` (323).
- Close (327): **stops playback**.
- Drawer toggle `btnVidDrawer` (362).
- 4 reset labels and 4 sliders −127…127 (342-356).
- Resize grip (366): saves size, `vidSnapper=false`.

### infoView

- Menu group (401-404), map `c_menu_map.png`: `#0000ff` "ABOUT ALIENWARE" → `showInfo('true','true',1)`. `#0033ff` "WEB DESTINATION" → `player.launchURL('http://www.alienware.com')`, tooltip "Web Destination - www.alienware.com".
- `navPrev` (413): `infoNavPrev(navGo--)`. `navNext` (419): `infoNavNext(navGo++)`. Both have disabled images.
- Return (423).
- Close (396).

---

## 7. Media features

- **Playlist** (`playlist1`, wms:161-164):
  - Columns: `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;FileType=Type;duration=Length;`
  - `dropDownVisible="true"`. `dropDownImage="pl_dropdown.png"` and `dropDownBackgroundImage="pl_dropdown_back.png"` are **missing files**, so WMP falls back to its default.
  - Status bar: `leftStatus="Selected: %SelectedDuration%"`, `rightStatus="Total Time: %duration%"`.
  - Colors (js:633-637): background `#000000`, text `#ffffff`, playing item `#ffffff` on `#1da0fe`, disabled `#666666`.
  - Resize modes are set at js:643-648.
  - There is no library listbox or search in this skin.
- **EQ**: 10 bands 31 Hz–16 kHz ±14, preset prev/next plus title, balance ±100, SRS WOW on/off (the WOW and TruBass sliders are **hidden** entirely when SRS is off), speaker size cycle, crossfade with `crossFadeWindow=7000`.
- **Visualization**:
  - `visEffects` (wms:210-211) is bound to `mediacenter.effectType` / `effectPreset`, which are restored on load and saved on close (js:854-869). No hard-coded presets.
  - Caption `visEffectsText`: "Effect: Preset" (js:893). It shows on prev/next and auto-hides after 6 s through the view timer (`timerInterval="6000"` → `hideVisText`, js:897-900). The view's own initial 6000 ms timer also hides the initial caption 6 s after opening.
  - The script refers to the view by id: `visView.timerInterval = 6000` (js:894).
- **Video**:
  - `videoWin` (wms:332-334): `maintainAspectRatio`, `stretchToFit`, `shrinkToFit`.
  - Zoom cycles 75 → 100 → 150 → 200 % (js:960-975). Snapping sets view = source × zoom + (60,175) (js:998-1008).
  - Idle: `vidBack` plate fades in and the view goes to **297×316** (below its own min of 389×357, so the min clamps it).
  - The video settings drawer has brightness / contrast / saturation / hue.
- **Metadata** (`updateMetadata`, js:333-371):
  - On `status_onChange` while open: `"<status> - <author> - <name>"`.
  - On `currentPlaylist_onChange`: `"<author> - "` and then the name.
  - It scrolls when `textWidth > width`.
- **Time** (`drawSeekDigits`, js:275-308):
  - It computes the 4 digits and **swaps each button's image** to `time{N}_{digit}{"_r"|""}.gif`. Each change plays a 250 ms segment-morph animation.
  - `time1` (tens of minutes) can be 0–30, which is why images exist up to 30.
  - Elapsed is the default. On first run `seekStatus=true` is toggled to false by `SetTimeShowState()` in `onLoadMain`.
  - Remaining mode = duration − position, using the `_r` (count-down morph) images.
  - The state persists as pref `seekStatus` (saved in `onCloseMain`, loaded inverted then toggled).
  - Initial images are the static strips `time1.png` … `time4.png` (250–260×23; the "0" frame shows in the 25-px clip).

---

## 8. Easter eggs & hidden behaviors

1. **Hidden coolant-chamber switch** (wms:76-78; js:43-58).
   ```xml
   <buttongroup id="animTriggerGroup" left="45" top="33" mappingImage="m_coolant_map.png" visible="false" >
     <buttonelement mappingColor="#0000ff" id="animTrigger" tabStop="false" onClick="toggleCoolantChamberAnim()"
       upToolTip="Click to turn on coolant chamber animation" downToolTip="Click to turn off coolant chamber animation" sticky="true" down="true" />
   ```
   - The buttongroup has **no image**. The only hit area is the **top glass coolant arc** of the outer ring: map pixels about x 60–190, y 0–25 inside the group, so absolute ≈ (105–235, 33–58).
   - It exists only **while audio (not video) is playing**: `animTriggerGroup.visible=true` in js:231.
   - Trigger: while music plays, hover the top glass tube until the tooltip appears, then click. The flowing-liquid animation fades out over 500 ms; click again to fade it back in.
   - The state lives in pref `coolAnim`. It is reset to "true" on every skin load (js:13) and whenever playback stops (js:249).

2. **"About Alienware" mini-site inside the player** (infoView).
   - Trigger: click the **ALIENWARE logo** on the main display. It morphs into a glowing alien head on hover.
   - A separate window opens with a product photo menu: "ABOUT ALIENWARE" opens a 2-page company blurb (`c_sub_1_1.jpg`, `c_sub_1_2.jpg`, loaded by string concatenation `"c_sub_" + infoMode + "_" + navGo + ".jpg"`, js:1149/1157). "WEB DESTINATION" launches `http://www.alienware.com`.
   - The page-2 text ends: "…please visit www.alienware.com or call 1-800-ALIENWARE (254-3692)."
   - The one-slot Next/Previous button swap is described in §3.5.
   - Dead branch: `showInfo(…,2)` → `infoMode=2` ("web", `navLimit=1`) would load `c_sub_2_1.jpg`, which does not exist, and nothing calls it (js:1134-1139). It hints at a cut multi-page "web destinations" section.

3. **Logo morph on hover.** `m_logo_hov.gif` (one-shot) turns the "ALIENWARE" wordmark into the glowing alien head; on mouse-out `m_logo_no.gif` morphs it back.

4. **Hover-only VOL/SEEK labels**: pulsing "VOL" and "SEEK" labels fade in only while hovering the volume arc or the seek bar.

5. **Animated LCD digits.**
   - Each digit morphs segment-by-segment when it changes, in one direction for elapsed and the opposite direction (`_r` set) for remaining.
   - Trigger: click the time to switch modes and watch the digits "count" the other way.
   - Overflow copies `time1_10..30.gif` keep media up to 309 minutes from breaking the display.

6. **Shutter works at any time.** Click ◎ (upper-right quadrant) to close the dome with the 11.5 s "teleport down" animation and `outro.wav`. Click again to re-run the full teleport-in with `intro.wav`.

7. **Winamp hotkeys in every view** (`onHotKeyPress`, js:571-600):

   | key | action |
   |---|---|
   | z / Z (122 / 90) | previous |
   | x / X (120 / 88) | play |
   | c / C (99 / 67) | pause |
   | v / V (118 / 86) | stop |
   | b / B (98 / 66) | next |
   | l / L (108 / 76) | `openMediaFile()`: **broken**, no `'file'` argument, does nothing |

8. **Keyboard**: on the focused volume arc, arrows ±5; on the seek bar, arrows ±10 s; on resize grips, arrows ±20 px.

9. **Video behaviors**: the video window auto-opens for video media; visView auto-closes on video; the video window closes on audio; **closing the video window stops playback**; zoom-to-fit cycles 75/100/150/200 %.

10. **Unused assets and leftovers.**
    - `f_left_border.png` 6×23: an unused bezel piece.
    - `pl_shuff_do_hov.png` 56×23: a combined shuffle+repeat "down-hover" strip from an earlier buttongroup version.
    - `speaker_1/2.png` are used through `eval` (js:728, 812).
    - Missing referenced files: `pl_dropdown.png`, `pl_dropdown_back.png`.
    - `eq_set_map.png` has 3 colour regions (`#0000ff`, `#0033ff`, `#0066ff`), but only `#0000ff` is wired. The FX and crossfade parts became separate buttons placed on top (left 28 / 56).
    - `onEndGasChamberAlpha()` is an empty handler (js:60-63). The coolant was called "gas chamber" during development.
    - The "download version" label suggests this is a trimmed build of a larger Alienware skin. The main view is 368×426 although the art is 339×329.
    - There is no Thumbs.db.

---

## 9. Runtime requirements

Everything in the Invader spec's general list applies: theme/view/player APIs, buttongroup mapping, customSlider filmstrips, wmpprop/wmpenabled/jscript bindings, element-scoped inline handlers, case-insensitive members, the `"--"` preference default, per-view script instances, and the global `event`. Skin-specific needs:

- **Animated GIF backgrounds and images with restart semantics.** Assigning `backgroundImage` / `image` to a one-shot GIF must restart it from frame 1: shutter open/close, logo morphs, digit morphs. The last frame must persist, and here the last frame is transparent. Delay-0 frames should be treated as 100 ms. Only restart a digit GIF when the digit actually changes, because `drawSeekDigits` reassigns all four images on every position update.
- `<controls currentPosition_onchange="…">` (wms:23) must fire periodically during playback (≈1–4 Hz). It drives `seek.value`, which fires `value_onchange` → `drawSeekDigits`.
- Element-level `onEndAlphaBlend` (infoSub, coolant), `onEndMove` (drawer).
- `alphaBlend` read/write. `infoSub.alphaBlend==255` is checked inside `onEndAlphaBlend`.
- **Visibility given as strings**: `showInfo('true','true',1)` assigns the strings `'true'`/`'false'` to `.visible`. Coerce them, because the string `'false'` must mean hidden.
- A view referenced by its own id from script: `visView.timerInterval` (js:894).
- A buttongroup with only a `mappingImage` and no `image` (an invisible hotspot).
- Subview clipping and **child-above-parent-background** paint order (the shutterStatic issue above).
- `view.minWidth` / `minHeight` clamping when the script sets a smaller size (video idle 297×316).
- The `playlist` element's `leftStatus` / `rightStatus` with `%SelectedDuration%` / `%duration%` tokens, and `dropDownVisible`.
- Player events: `PlayState_onchange`, `OpenState_onchange`, `status_onChange`, `currentPlaylist_onChange`, `modeChange`.
- **Preferences**: `soundFX`, `coolAnim`, `seekStatus`, `exitView`, `minimizeView`, `vidViewer`, `plViewer`, `eqViewer`, `visViewer`, `infoViewer`, `remoteCallPl`/`Eq`/`Vis`/`Info`, `plWidth`/`plHeight`, `visWidth`/`visHeight`, `videoWidth`/`videoHeight`, `vidSnapper`, `drawerStatus`.
- **Fonts**: `"tahomaArial,verdana"`; resolve it as a fallback list, Tahoma → Arial → Verdana. Verdana 8 bold for captions and EQ.
- Not used: `clippingColor`, `clippingImage`.

---

## 10. Web port notes

**Risks**
1. **GIF timing and control.** The whole intro/outro is two 3.5–4 MB GIFs with zero-delay frames, and browsers cannot restart, pause or sync a GIF reliably. Convert each to a sprite sheet or a WebM/AVIF with alpha, keep the frame delays as data, and play it on a JS clock. That also fixes the static-cover-on-close ambiguity. Same for the 180 digit morph GIFs: turn them into one sprite atlas, keyed (position, digit, direction), with 5 frames × 50 ms.
2. **Intro.** The shutter always opens 1 s after load, so it works in a carousel. `intro.wav` needs a user gesture, which the carousel click provides. Allow skipping the 13 s animation on rapid skin switching without breaking state; controls are clickable during it anyway.
3. **Floating views.** The main view plus up to five separate windows (pl/vis/eq/video/info) need to become draggable panels. infoView is a nice self-contained "About" panel and is easy to keep.
4. **"Video" detection.** As with Invader, if YouTube items report `ImageSourceWidth>0`, the video window auto-opens, the vis window auto-closes, the coolant animation never runs (it is audio-only), and closing the video window stops the music. Report 0 unless the user asks for the video pane.
5. **DSP.** EQ, SRS, balance and crossfade are cosmetic only (iframe limits).
6. **launchURL** to `www.alienware.com` is still live (Dell). Open in a new tab. The info pages advertise a 2004 phone number; keep them as period content.
7. **Size**: 11 MB raw; about 2 MB after converting GIFs to WebM/WebP and WAVs to Opus.

**Where Artist → Album → Song browsing fits**
This skin has **no library pane**: plView is a bare playlist with WMP's dropdown. Best options:
- **(a)** Implement the playlist **dropDown** (`dropDownVisible="true"`) as a library selector at the top of plView (Artist ▸ Album), with songs in the playlist grid. This fits the skin's own declared dropdown.
- **(b)** Reuse **infoView's menu UI**: its black panel with spaced uppercase menu items and NEXT/PREVIOUS/RETURN TO MENU navigation suits a drill-down (ARTISTS • → ALBUMS • → SONGS •).

Option (a) is the lower-friction choice.

---

## Port notes

Hand-port in `components/skins/alienware-teleport/` (December 2026): `index.tsx` (windows, prefs, sounds, late loading), `main-view.tsx` (shutter, coolant, controls, morphing LCD), `side-views.tsx` (shared bezel, playlist, visualization, equalizer), `info-view.tsx` (About Alienware).

Album window: the visualization window's white bezel, close button and ◀ ▶ pair, which flip between the info page and the zoomed cover (`side-views.tsx` `AlbumView`), 389×300 (min 300×247) left of the disc (where the closed-by-default EQ also opens), opened by clicking the disc's scrolling metadata. That text's click area is cut to its line (13 px of WMP's 30, which lay over the logo button), so it takes only the logo image's top 4 rows. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

### What was ported

- **mainView**: `introStart()` / `toggleShutter()` statement for statement, both button quadrants, the split transport groups with the pause overlay, the volume arc (31 frames) with the mute button in its hole, the vertical 60-frame seek strip, the morphing logo / info button, scrolling metadata, the coolant chamber with `onChangeMainPlayerState()` (colon and coolant fades, the hidden switch), and `drawSeekDigits()` with the segment-morph digit GIFs.
- **plView**: bezel, shuffle / repeat buttons that swap to their `_on` image sets (`toggleShuffle` / `toggleRepeat`), and `PlaylistControl` in `plFrame` with the `onLoadPl()` colours (white on black, playing item on #1da0fe). Its album drop-down stands in for the declared `dropDownVisible` playlist drop-down.
- **visView**: prev/next group, the visualizer, and the caption: the effect title for the first 6 s, then "Effect: Preset" for 6 s after each change (`onChangeVis` / `hideVisText`).
- **eqView** (fixed 389×247, no grip, as `onLoadEq` forces): reset group (also balance 0), skin sounds and crossfade buttons that swap to their `_on` sets, ten bands with hover thumbs, balance, SRS (swaps to `eq_srs_on_*`, `eq_srs_do_hov` hover-down), speaker cycle with `speaker_N.png`, TruBass / WOW sliders hidden entirely while SRS is off, labels fading to alpha 100 over 300 ms.
- **infoView** (389×366): the photo menu, the two-page About slideshow with 50→255 / 400 ms fades, the one-slot NEXT/PREVIOUS swap on `onEndAlphaBlend`, RETURN TO MENU (fade out 500 ms), and Web Destination.
- **Hotkeys** Z/X/C/V/B; sounds through `checkSoundPref` (`window.wav`, `button.wav`, `intro.wav`, `outro.wav`).

### Shutter

- Opens 1 s after load (after the first click when skin sounds are on, so `intro.wav` isn't blocked; immediately with sounds off), whatever is playing: `m_anim_shutter_open.gif`, 119 frames / 13.4 s, with the controls live underneath (the shutter subview is passThrough).
- Closing plays `m_anim_shutter_close.gif` (103 frames / 11.5 s) with `outro.wav`. Every frame of both GIFs covers exactly the closed cover's pixels and the last frame is transparent, so the cover is placed *under* the close GIF: the full "teleport out" plays, then the cover is what remains (the spec's recommended behaviour, §3.1).
- Each toggle restarts the GIF, as assigning `backgroundImage` did. Clicking ◎ before the 1 s intro tick opens it early, and the tick then closes it again (original behaviour kept).

### Easter eggs and hidden behaviours implemented

1. **Hidden coolant switch**: once music has played, the top glass tube of the outer ring is an invisible button ("Click to turn off/on coolant chamber animation"). Clicking it fades the flowing coolant out or in over 500 ms. Kept quirks: the switch stays clickable after pause/stop (and through the closed cover); with the coolant off, the next track change hides the switch until playback stops (stop resets `coolAnim` to on); the switch's down state isn't reset by stop, so its tooltip can disagree with the coolant.
2. **About Alienware mini-site**: click the ALIENWARE logo on the display (it morphs into a glowing alien head on hover). ABOUT ALIENWARE → two pages (1996 founding blurb, awards, "1-800-ALIENWARE"); WEB DESTINATION opens `https://web.archive.org/web/2004/http://www.alienware.com/`.
3. **Logo morph**: hover the logo (wordmark → alien head); leave it (head → wordmark).
4. **Hover-only VOL / SEEK labels**: pulsing labels fade in (500 ms) while the pointer is over the volume arc or the seek bar.
5. **Morphing LCD digits**: each changed digit plays its 5-frame segment morph; click the time to switch to remaining time, where the `_r` set morphs the other way. Digits only restart when their image changes, and `time1_10..30` keep 100–309-minute media drawing.
6. **Teleport in / out**: the ◎ button replays the full 11.5 s close with `outro.wav` and the 13.4 s open with `intro.wav`, any time.
7. **Blinking colon** fades in while playing and out on pause/stop.
8. **Broken L hotkey** does nothing, as in the original; **keyboard**: focused volume arc ±5 (and unmute), seek bar ±10 s, resize grips ±20 px.

### Deviations

- **"Open Media File"** opens the playlist/library window instead of a file dialog.
- **Playlist status bar**: the kit's footer ("N items", artist · year) replaces "Selected: %SelectedDuration%" / "Total Time: %duration%".
- **Left out**: the video window and its settings drawer (music plays as audio, so the vis window never auto-closes and nothing stops playback on close), the dead `showInfo(…,2)` web-destinations branch.
- **Window sizes** (`plWidth`, `visWidth`, ...) aren't remembered across sessions: the kit window doesn't persist sizes.
- **Slider thumbs**: the kit shows `thumbHoverImage` while hovering or dragging; `thumbDownImage` isn't used.
- **Late loading**: the close GIF's 1.6 MB sprite and the About pages load right after the skin appears instead of with it. If the shutter is closed before the sprite arrives, the cover shows at once and the animation joins in when loaded.

### Kit gaps worked around locally

- `main-view.tsx`: the seek bar's film strip is **vertical** (`seek.png` 86×600 = 60 frames of 10 px); the kit `CustomSlider` only steps horizontally, so the frame is drawn by a separate div and the kit slider gets a transparent image and does the hit-testing.
- `main-view.tsx`: hover-in/out callbacks for custom sliders (VOL / SEEK labels) come from a wrapper's `onPointerEnter/Leave`; `CustomSlider` has no hover props.
- `main-view.tsx`: `onChangeMainPlayerState()` runs as derived state on play-state changes (adjusting state during render), since the player context has no state-change events.

### Not verified

- Sound playback (intro/outro timing against the GIFs) by ear.
- The coolant switch's hit area against the original's tooltip spot was checked only through the mapping image, not by hovering in a browser.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- Vertical seek strip: kit `CustomSlider layout="vertical"` with `seek.png` (60 frames, the frame follows the drag) replaces the transparent `NO_IMAGE` slider, the separately drawn frame div and its `seekDrag` state.
- VOL / SEEK hover labels: `CustomSlider` `onHover` / `onLeave` replace the wrapper divs; the seek bar's ±10 s keys moved onto its `onKeyDown`.
- `seekDigitImages`: the drawSeekDigits arithmetic → kit `seekDigits` (the morph-GIF naming stays local).
- Web Destination → kit `openArchived(2004, …)` (`links`).
- Kept local: the info window's page fades (Layer transition with `onEndFade`, started two frames after the 50 assignment), the bezel's resize grip (same reasons as Invader's), `OnOffButton`, `onChangeMainPlayerState`.
- Checked in the browser: volume frames and a drag, the VOL / SEEK labels switching on hover, a seek drag during playback (frame 32 of 60 at 132 / 244 s), the ±10 s key, the morphing digits (02:18), the Web Destination URL; no console errors.
