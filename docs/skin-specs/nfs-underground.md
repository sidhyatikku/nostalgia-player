# nfs-underground — "Need For Speed Underground" WMP skin (TheSkinsFactory for EA, 2003)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/nfs-underground/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files analysed: `nfs.wms` (680 lines), `nfs.js` (1867 lines). No separate preview.js (the preview handler lives in nfs.js). The archive's zip header was damaged and recovered by the importer; the recovered `nfs.wms` is complete (it ends with `</view>` / `</theme>`, wms:677-679) and `nfs.js` ends cleanly with `endAlphaBlend()` (js:1858-1867). Assets: 229 files in `public/skins/nfs-underground/` (5 sounds).

Same TSF template as Half-Life 2 (controller view + preference mailbox, Winamp hotkeys, "Marketing i-Mode" info window) plus TSF's **HTCP colour engine** ("Hyper-Transient Color Phasing", the feature TSF advertised for XSN Sports): seven full colour schemes for every window, cross-faded with alpha blends and kept in sync between windows through a shared preference.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Need For Speed Underground` (wms:8) |
| author | `TheSkinsFactory.com` |
| copyright | `©2003 Electronic Arts Inc. All Rights Reserved.` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Need For Speed Underground WMP 9 Skin" (wms:1-6, js:1-6); js:869-872 "All scripts are Copyright © 2003. The Skins Factory, Inc." |

**Main window: 300 × 298** (`mainView`, wms:17); every `main_back_N.png` is 300×298 RGBA. `preview.png` is 400×400 (the main window on white with a "THE SKINS FACTORY" banner).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mediaSwitcherView` (wms:10) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadPreview()` (js:9-16) → `theme.currentViewID="controlView"` | WMP | – |
| `controlView` (wms:12-15) | – | invisible | controller. `onLoadSkin()` (js:18-46): `exitView=false`, **`htcpID='7'` (resets the colour every load)**, opens `mainView`, reopens pl/eq/vis/info whose `xxxViewer` pref is "true". `timerInterval=100` → `checkViewStatus()` (js:48-81) polls the mailboxes `remoteCallPl/Eq/Vis/Info`, `minimizeView`, `exitView`. `checkControlPlayerState()` (js:88-103) auto-opens `videoView` for video media | theme load | `exitView` |
| `mainView` (wms:17-122) | 300×298 | 300×298 | the gauge cluster player; `timerInterval=1500`, `onTimer=toggleShutter()` (intro + shutter sequencer) | always | Close (`exitView`); `mainShutDown()` → `saveMainPrefs()` also sets `exitView=true` (js:513-520) |
| `plView` (wms:125-216) | 350×193, min **350×293**, resizable | saved `plWidth/plHeight` else min | playlist | ☰ button → `remoteCallPl` | its × / toggle |
| `visView` (wms:219-308) | 350×193, min **341×230**, resizable | saved `visWidth/visHeight` else min | visualizations | ✲ button → `remoteCallVis` | its × / toggle |
| `eqView` (wms:311-428) | 350×193, min **353×271** | forced to min on every load (js:580-586); no grip | EQ + SRS + skin-sound toggle | ⫼ button → `remoteCallEq` | its × / toggle |
| `videoView` (wms:432-563) | 350×193, min 341×230 | snaps to video×zoom + (68,139); **379×290** idle | video + slide-out video-settings drawer | **auto** on video playback | × (**stops playback**) / auto-close for audio |
| `infoView` (wms:567-677) | 350×193, min **413×354** | forced to min (js:1768-1776); no grip | "Need For Speed Information" (i-Mode) | **i** button → `remoteCallInfo` | its × / toggle |

Mailbox protocol as in HL2: buttons write prefs, the 100 ms controller timer calls `toggleView(name,id)` (js:438-447) and clears the mailbox; each view's onLoad saves `xxxViewer=true`; `closeView(id)` (js:449-459) saves "false" and closes (and stops playback for `vidViewer`). `mainStartUp` saves `vidViewer=false` (js:128).

**Secondary-window geometry** (all five share it, wms:130-137 etc.): 8 frame pieces per colour — `f_top_left_N` (177×61) at 0,0; `f_left_s_N` (177×3, tiled) from y 61, height H−190; `f_bot_left_N` (177×57) at 0,H−129; `f_bot_s_N` (9×60, tiled) at 177,H−132, width W−341; bottom-right piece (164×57) at W−164,H−129 (`f_bot_right_N` for pl/vis/video, `info_bot_right_N` for eq/info: it has no resize-grip notch); `f_right_s_N` (164×3, tiled) at W−164,61, height H−190; top-right piece (164×61) at W−164,0 (`pl_top_right_N` = 3 button sockets for pl/vis, `eq_top_right_N` = 2 sockets for eq/video, `f_top_right_N` = 1 socket for info); `f_top_s_N` (9×61, tiled) at 177,0, width W−341. Content box (`plOutline` etc.) at 34,37, (W−68)×(H−139), black. **The painted frame ends at H−72**: every secondary view carries a transparent 72 px strip at its bottom (room for the video drawer, copied to every view).

---

## 2. Look

- **Main window**: a round **tachometer cluster**. Carbon-fibre bezel with chrome bolts, two bulging side wings, a chrome tow-hook top-right, a row of round black buttons down the left (–, ⧉, ×, folder, ✲, ☰, ⫼) and right (⏭, ⏹, ▶/⏸, ⏮), and three small ones at the bottom right (◐ colour, **i**, ◉ shutter). The centre is a glass dial: an upper **VOL** gauge (0-25-50-75-100, green → yellow → red), a lower **SEEK** gauge (0-2-4-6-8), the chrome **"NEED FOR SPEED UNDERGROUND"** logo across the middle, and a small LCD reading `-00:00` in blue segment digits. The gauge needles are the volume and seek sliders.
- **Seven colour schemes** (`main_back_1..7.png`, all 300×298): 1 plain grey bezel / blue dial; 2 blue wings with lime accents / blue dial; 3 lime wings with yellow flames / green-yellow dial; 4 purple / purple dial; 5 hot pink / magenta dial; 6 red with yellow flames / orange-red dial; 7 orange-yellow / amber dial. Secondary frames come in the same 7 colours (`*_1..7.png`; scheme 1 is gunmetal with a blue inner outline).
- `shutter_light.png` (258×231 at 21,32): a **desaturated grey copy of the dial**, laid over the colour art = "lights off".
- `vol_seek_mat.png` (85×93 at 108,102): the hub with "VOL"/"SEEK" labels and the LCD ghost digits `-888:88`.
- Text: metadata Arial 8 bold, colour per scheme (§3.2). EQ labels Verdana 6-7 bold, #d1d1d1 / #f8f8f8.
- **Info window** (`c_back.png` 366×226 at 14,34 + `c_back.jpg` 338×219 at 37,35): blue tech-grid art with the orange Nissan Skyline from the box art whose rear bumper pokes out past the frame on the left; menu "ABOUT THE GAME / STORY / SCREENSHOTS / WEB DESTINATIONS" in chrome italic caps.

---

## 3. States & modes

### 3.1 Intro + shutter (mainView, one state machine)
Layers: `mainBack1..7` (z1-7), `shutterLight` (z8, **alpha 255 initially**), controls (z10), `introAnim` (z30, 53,52, bg `intro_static.png` = the closed logo disc, passThrough), `shutterSub` (z40, 54,52, bg `shutter_f012.png` = fully transparent, passThrough).

Globals (js:771-774): `introTimer=false`, `alphaIntroTimer=false`, `frameCount=12`; `shutterStatus`, `shutterLightStatus`, `alphaIntroFade` are implicit globals created on first use. `toggleShutter()` (js:776-841) is called by the 1500 ms view timer and by the shutter button:

| Step | Condition | Actions | Next timer |
|---|---|---|---|
| Intro 1 | `!introTimer` | `introAnim.bg="intro_anim.gif"`; **`intro4.wav`**; introTimer=true; shutterStatus=true; shutterLightStatus=true | 5000 |
| Intro 2 | `!alphaIntroTimer` | `shutterLight.alphaBlendTo(0,500)` (colour fades in); alphaIntroFade=false; alphaIntroTimer=true | 1000 |
| Intro 3 | `!alphaIntroFade` | `introAnim.alphaBlendTo(0,500)` (intro disc fades away); alphaIntroFade=true | 0 (stop) |
| Open frame | `!shutterStatus` | frameCount++; `shutterSub.bg="shutter_f0"+frameCount+".png"`; `shutterButton.down=false`; `mainBackFrame2.visible=true`; button disabled; if `!shutterLightStatus` → `shutterLight.alphaBlendTo(0,500)`, flag=true; at frameCount 12: stop, button enabled, shutterStatus=true | 50 |
| Close frame | `shutterStatus` | frameCount--; same bg; `shutterButton.down=true`; button disabled; if `shutterLightStatus` → `shutterLight.alphaBlendTo(255,500)`, flag=false; at frameCount 1: `mainBackFrame2.visible=false` (needles, logo, title, LCD hidden), stop, button enabled, shutterStatus=false | 50 |

`shutter_f01` = closed two-piece disc with the logo; f02-f011 = the halves slide apart diagonally along the split line (the logo glows green as it goes); `f012` = empty. Close = 11 frames × 50 ms (0.55 s) with the grey "lights off" fading in over 500 ms; open = the reverse.

`mainBackFrame2` (wms:48-89) holds the metadata, volume needle, logo, seek needle, mat and LCD; `mainBackFrame` and `mainBackFrame3` (the buttons) are always visible.

### 3.2 HTCP colour engine
Prefs: `htcpID` (current scheme 1-7, **reset to 7 by every skin load**, js:21), `htcpTimer` (fade ms, default **700**, js:921-928), `htcpTimerStatus` ("armed" flag, default "false", js:912-919).

Main view (js:956-1098), vars `mainStatus=1`, `htcpStatus=0`:
- `htcpStartup()` (js:960-1017, from `loadMainPrefs`): sets the opaque layer for the current `htcpID` (N → `mainBack(N+1)`, 7 → none = `mainBack1`), sets `mainStatus=N`, `htcpStatus=N−1`, metadata colour; then calls `htcpMain()`; then **saves `htcpTimerStatus='true'`**.
- `htcpMain()` (js:1019-1087): only if `htcpTimerStatus=="true"`: advance one step when `mainStatus−1 == htcpStatus` — `mainBack(mainStatus+1).alphaBlendTo(255, htcpTimer)`, `mainStatus++`, `htcpID=mainStatus−1`, metadata colour; from 7 (`mainStatus==7 && htcpStatus==6`): `mainBack7.alphaBlendTo(0, htcpTimer)`, `mainStatus=1`, `htcpID='7'`, `mainBack2..6.alphaBlend=0` at once.
- `htcpCheck()` (js:1089-1098) = `onEndAlphaBlend` of every `mainBack2..7`: `htcpStatus++`, wrapping 7 → 0.
- `colorPlayer()` (js:862-867, the ◐ button): `htcpTimerStatus='true'; htcpMain(); htcpTimerStatus='false'`.

| htcpID | top layer | metadata colour | playlist playing bg (startup / on change) | playing text |
|---|---|---|---|---|
| 1 | mainBack2 (blue/lime) | #00AEEF | #00539C | (unchanged) |
| 2 | mainBack3 (green) | #C4DF9B | #27BA12 | (unchanged) |
| 3 | mainBack4 (purple) | #A864A8 | **#784378 / #A864A8** (the two functions disagree) | (unchanged) |
| 4 | mainBack5 (pink) | #F26D7D | #EF87D6 | (unchanged) |
| 5 | mainBack6 (red) | #F69679 | #BF350D | #ffffff |
| 6 | mainBack7 (orange) | #FFF568 | #F2E000 | **#333333** |
| 7 | mainBack1 (plain) | #00AEEF | #00539C | #ffffff |

Secondary windows follow on their own **500 ms view timers** (`htcpPl`, `htcpVis`, `htcpEq`, `htcpInfo`, `htcpVid`; js:1142-1764): on load `htcpStartupX()` snaps the frame to the current `htcpID` with instant `alphaBlend` writes (`blendFrameFast`, js:874-880, an `eval` loop over pieces 1..8 of colour N), then each tick compares `htcpID` with the window's own status and starts the same `htcpTimer` cross-fade on all 8 pieces (`blendFrameSlow`, js:882-888). So the frames change colour **up to 500 ms after the main window**, each window on its own phase. The playlist also recolours its playing row; the video window recolours its disabled resize grip (`vidResize1..7`).

### 3.3 Time display mode
`seekStatus` (js:203): true = elapsed, false = remaining with a "−" sign (`timeDash`). Clicking any LCD digit, the colon or the minus calls `SetTimeShowState()` (js:230-249). Persisted in pref `seekStatus` on main close (js:513-516); `loadMainPrefs` loads it **inverted** and then toggles (js:500-509), so **with no saved pref the LCD starts in countdown (remaining) mode**.

### 3.4 Video drawer (videoView, not ported)
`vidDrawer` (wms:519) z0 under the frame, `vid_drawer.png` 174×168; `toggleVidDrawer()` (js:753-763) `moveTo(0, H−73, 500)` / `moveTo(0, H−160, 500)`; persisted `drawerStatus` inverted on load and replayed with animation (js:616-628). Brightness/Contrast/Hue/Saturation rows: label click or Enter resets the value to 0.

No mini mode. Minimise / Return To Full Mode / Close are three separate buttons top-left.

---

## 4. Intro/outro & animations

### 4.1 Power-up intro (every main-view load)
1. t=0: the whole dial is grey (`shutter_light` over the colour art); the closed logo disc `intro_static.png` (194×194) covers the screen; the needles, title and LCD are live underneath it (§8.6).
2. t=1.5 s: `intro_anim.gif` (194×194, **59 frames × 100 ms = 5.9 s**, plays once) + `intro4.wav` (6.7 s): the logo flickers like neon, the disc splits along its diagonal and slides apart, revealing the **blue** dial with the logo (the last frame is opaque and always blue, whatever the colour scheme).
3. t=6.5 s: `shutter_light` fades out over 500 ms (the colour scheme lights up).
4. t=7.5 s: `introAnim` fades out over 500 ms, revealing the live display in the current colour (with the last GIF frame held 0.1 s).

### 4.2 Shutter (§3.1): 11 × 50 ms frame swaps; grey overlay fade 500 ms.
### 4.3 HTCP cross-fades: 700 ms per step (`htcpTimer`), followers start within 500 ms.
### 4.4 Info view page fades
`infoNavNext/Prev` (js:1827-1841): `infoSub.alphaBlend=50`, bg `c_sub_<mode>_<navGo>.jpg`, `navCheck()` → `alphaBlendTo(255,`**`400`**`)`. `endAlphaBlend()` (js:1858-1866) copies the page into `menuBack` (so the next page cross-fades over the previous one) and shows `link1` on the web page. "Return To Menu" fades the page out over 500 ms over the menu (js:1789-1795).

No hover animations (all hover images are static PNGs). No outro.

---

## 5. Sounds

`checkSoundPref(file)` (js:114-118) plays only if pref `soundFX=="true"` (defaulted by `loadSoundPrefValue`, js:107-112).

| File | Duration | When |
|---|---|---|
| `intro4.wav` | 6.7 s | intro step 1 (t=1.5 s, js:781) |
| `shutter.wav` | 1.6 s | shutter button (wms:100), every click including clicks during the intro |
| `button.wav` | 0.33 s | minimise, open, vis/pl/eq/info toggles, transport, colour, shuffle/repeat, vis prev/next, EQ reset/prev/next preset, the whole `eq_set` group (group-level `onClick`, wms:407), video zoom/drawer. **Not** on Close, Return To Full Mode or the windows' × buttons |
| `eagames.wav` | 2.9 s | clicking the **Underground logo** in the dial (wms:56) — the "EA GAMES" sting |
| `imode.wav` | **18 s** music clip | every time the info window opens (`loadInfoPrefs`, js:1775), including when it is restored at skin load |

Skin-sound toggle: the heartbeat button in the EQ (`fxButton`, wms:411) → `toggleSkinFx()` (js:601-609); its `down` is initialised from the pref. `intro3.wav` is referenced by dead code (§8.12) and is not in the archive.

---

## 6. Controls map

### mainView
| Control | Pos / size | Images | Action |
|---|---|---|---|
| Minimise | 44,37 · 19×19 | `m_min_*` | button.wav; pref `minimizeView` → controller `view.minimize()`; "Minimize" |
| Return | 55,11 · 30×30 | `m_full_*` | `view.returnToMediaCenter()`; "Return To Full Mode" |
| Close | 87,10 · 19×19 | `m_close_*` | pref `exitView`; "Close" |
| Open | 64,52 · 29×29 (z5) | `m_open_*` | button.wav; `openFile('file')` → `theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')`, play; "Open Media File" |
| `visButton` | 37,86 | `m_vis_*` | button.wav; `remoteCallVis`; tooltip set on mouse-over by `updateToolTip` (js:314-324): "Show/Hide Visualizations" |
| `plButton` | 27,126 | `m_pl_*` | `remoteCallPl`; "Show/Hide Playlist" |
| `eqButton` | 32,168 | `m_eq_*` | `remoteCallEq`; "Show/Hide Equalizer" |
| Next / Stop / Play / Pause / Prev | 240,100 / 244,142 / 234,182 / 234,182 / 208,217 (29×29) | `m_next/stop/play/pause/prev_*` | predefined buttons (default enabled bindings + tooltips) with `button.wav`; pause `visible="wmpenabled:player.controls.pause"` over play |
| Colour | 194,269 · 19×19 | `m_color_*` | button.wav; `colorPlayer()`; "Change Skin Color" |
| `infoButton` | 215,257 · 30×30 | `m_info_*` | button.wav; `remoteCallInfo`; tooltip via `updateToolTip('inViewer',…)` (bug §8.10) |
| `shutterButton` | 237,242 · 19×19 | `m_shutter_*`, **sticky** | shutter.wav; `toggleShutter()`; up "Close Shutter", down "Open Shutter" |
| `metadata` | 62,117 · 177×30 | Arial 8 bold, scheme colour, centred, scroll 80 ms/2 px, passThrough | §7 |
| `volume` customSlider | 81,65 · 138×52 | `volume.png` **138×1508 = 29 frames stacked vertically** (needle sweeping the upper gauge), map `volume_map.png` (whole box, left→right) | ↔ volume, unmute; tooltip = value while dragging, "Volume" on mouse-up; `volKey` arrows ±5 |
| Logo | 58,134 · 182×31 (z13) | `m_logo_no.png`, hover `m_logo_hov.png` (chrome-white), down = `m_logo_no.png` | **eagames.wav** + `player.launchURL('http://www.needforspeed.com/')`; "Visit The Need For Speed Website" |
| `seek` customSlider | 71,164 · 156×68 (z10) | `seek.png` **156×2244 = 33 frames stacked vertically** (needle sweeping the lower gauge), map `seek_map.png` (arc) | max = duration; mouse-up seeks; tooltip "m:ss / duration" while dragging (`updateSeekToolTip`, js:326-356), "Seek" on mouse-up; `seekKey` Left/Down −10 s, Right/Up +10 s |
| Mat | 108,102 · 85×93 (z11) | `vol_seek_mat.png` | disabled, passThrough |
| LCD | subview 120,168 (z30) | `time_dash.png` at 0, `time_1..4.png` (90×14 digit strips "0123456789", windowed to 9×14) at 19 / 28 / 41 / 50, `time_sign.png` (colon) at 33 | `drawSeekDigits()` (js:205-228) on every seek value change: `timeN.left = −digit×9`; all six buttons call `SetTimeShowState()`; digit tooltips "Click to show remaining time" / "Click to show elapsed time" |

### plView
Shuffle (W−110,6) / Repeat (W−89,6): `pl_shuffle_*`, `pl_repeat_*`, sticky, "Turn Shuffle On/Off", "Turn Repeat On/Off", button.wav, `down` synced by `modeChange=updateShuffRep()` (js:365-380). Close (W−68,6) `m_close_*` → `closeView('plViewer')`. `playlist1` in `plFrame` (34,37, (W−68)×(H−139)): bg #000000, fg **#9fa2b0**, playing #ffffff on #a01a1a (overridden by HTCP), disabled #556382; columns `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;FileType=Type;duration=Length;` (resize modes AutosizeData, Stretches, AutosizeHeader×4, js:529-536); `dropDownVisible`, `allowItemEditing`, `allowColumnSorting`; `dropDownImage="pl_dropdown.png"` / `dropDownBackgroundImage="pl_dropdown_back.png"` **missing from the archive**; `leftStatus="Selected: %SelectedDuration%"`, `rightStatus="Total Time: %duration%"`. Resize grip (W−36,H−96, `f_resize.png` 23×24): `view.size('bottomright')`, "Resize - Use Mouse or Arrow Keys", arrows ±20 px (`viewResizer`, js:295-312).

### visView
Prev (W−110,6) `vis_prev_*` "Previous Visualization", Next (W−89,6) `vis_next_*`, Close (W−68,6). `visEffects` (windowless) in `visMask` (34,37, (W−68)×(H−139)), bound to `mediacenter.effectType/effectPreset`, `clippingColor="#ffffff"` (meaningless on an effects element). No caption text. Grip as plView.

### eqView (children of `eq_back.png` 287×136 at 33,35)
| Control | Pos (rel.) | Action |
|---|---|---|
| Reset | view W−89,6 | `eq_reset_*`; button.wav; `eq.reset(); balance=0; balance.toolTip='Balance'`; "Reset Equalizer" |
| Close | view W−68,6 | `closeView('eqViewer')` |
| `eq1..eq10` | left 14,27,39,52,64,77,90,102,115,128 · top 19 · 16×72 | thumb `eq_thumb.png` 16×15, **`thumbDownImage eq_thumb_do.png`**, borderSize 6, −14..14, no track image; tooltips 31hz…16khz |
| Prev / Next preset | 7,107 / 134,107 (23×18) | `eq_prev_*` / `eq_next_*`; button.wav |
| `eqPresetText` | 40,110 · w79 | Verdana 7 bold #f8f8f8 centred: preset title |
| `balance` | 200,11 · 70×17 | thumb `eq_thumb2.png` 15×17 (down `eq_thumb2_do.png`), border 6, −100..100; tooltip = value while dragging, "Balance" on mouse-up |
| `truBass` / `wowEffect` | 200,30 / 200,47 · 70×17 | same thumbs, 0..100, enabled = `eq.enhancedAudio` |
| Labels | "Balance" 152,15; "TruBass" 152,35; "WOW" 156,50 | Verdana 6 bold #d1d1d1 (`justification="right"` without width = no effect). A commented-out "SRS WOW Effects" label (wms:420) |
| `eq_set` group | 154,67 · 124×58 (`eq_set_no/hov/do.png`, map `eq_set_map.png`) | #0000ff speaker icon "Next Speaker Size" → `toggleSpeaker()` (js:593-599), enabled = enhancedAudio; #0033ff ⦿ SRS sticky "Turn On/Off SRS WOW Effects"; #0066ff ⤨ crossfade sticky "Turn On/Off Crossfading" (+ window 7000); #0099ff heartbeat **skin sounds** sticky "Turn Off/On Skin Sounds". Group `onClick` plays button.wav |
| `SrsSpeaker` | 190,70 · w90 | Verdana 7 bold #f8f8f8 centred: speaker name |

### infoView
Close (W−68,6). `menuBackButtons` (menuBack 37,35 + 134,68; `c_menu_{no,hov,do}.jpg` 204×144, map 4 colours): #0000ff **About The Game** → `showInfo('true','false',1)` (1 page); #0033ff **Story** → (…,true,2) 4 pages; #0066ff **Screenshots** → (…,true,3) 9 pages; #0099ff **Web Destinations** → (…,false,4) 1 page. `infoMenuBack` (47,226 · 62×28, `c_menu_return_*` "MENU") "Return To Menu". `navPrev` (323,226) / `navNext` (348,226) 23×28 with `*_dis` art; `onClick="infoNavPrev(navGo--)"` (post-decrement before the body runs). `link1` (127,118 · 163×49; `c_link_no/hov.jpg`, down = `c_link_no.jpg`; map): #0000ff "Visit The Need For Speed Website" → `http://www.needforspeed.com/`; #0066ff "Windows XP Extras" → `http://www.microsoft.com/windowsxp/games/downloads/xpextras.asp`.

Pages (338×219): `c_sub_1_1` "Build and Race the Fastest Urban Exotic" (game blurb); `c_sub_2_1..4` "Going Underground" (story: crack the street racing scene, the women who know who's fast, Eddie "the cocky (and seemingly unbeatable) wheelman", drag / drift / sprint / circuit, customising); `c_sub_3_1..9` in-game screenshots of tuned cars (350Z, RSX, Focus, Tiburon, Lancer…) and race HUD; `c_sub_4_1` "Web Destinations".

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:163-201): on `status` change with media open: `"<status> - <author> - <name>"` (parts dropped when empty); on `currentPlaylist` change: if the playlist is not empty and media not open: `"<author> - <name>"`; if media is open the name is **appended again** ("…TitleTitle", same bug as HL2). `scrolling = textWidth > width`.
- **Time**: LCD elapsed/remaining (§3.3); seek tooltip "m:ss / duration".
- **Playlist** with native drop-down, status bar, shuffle/repeat. No library listbox, no search.
- **EQ**: 10 bands ±14 dB, presets prev/next + title, reset (+balance), balance, SRS WOW, speaker size, TruBass, WOW, crossfade 7 s.
- **Visualization**: `mediacenter.effectType/effectPreset` restored on open (js:546-555), saved on close (js:557-561). No caption.
- **Video** (video media only): auto-open, zoom cycle 75→100→150→200 % with `SnapToVideo` (view = video×zoom + (68,139)), "Change Video Size - Current: X% - Next: Y%" / "Click To Set Video Size", idle 379×290 with `vid_back.jpg`, drawer with brightness/contrast/hue/saturation.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Ignition intro** (§4.1): grey dial, neon-flicker logo disc that splits open (5.9 s GIF) to the `intro4.wav` sound, then the colour scheme "lights up" and the disc fades. Trigger: load the skin. (wms:34, 104; js:776-802)
2. **Shutter button fast-forwards the intro.** The shutter button (◉, 237,242) is enabled from the start and each click runs the next intro step: before t=1.5 s it starts the intro at once; during the GIF it lights the colours up immediately; next click fades the intro disc away even mid-animation. Each click also plays `shutter.wav`, and the sticky button's down state flips (so it reads "Open Shutter" while open until the next real close resyncs it). (wms:100; js:776-802)
3. **Shutter with "lights off"**: after the intro, ◉ closes the split logo disc over the dial (11 frames, 50 ms) while the whole dial fades to grey; the needles, title and LCD disappear when it is shut. Clicking again slides it open and the colour comes back. (js:803-840)
4. **HTCP colour phasing — the ◐ button** (194,269, "Change Skin Color"): seven colour schemes, each click cross-fades the main window to the next one over 700 ms, recolours the scrolling title, and **every open secondary window follows within half a second** (its own 500 ms poll), including the playlist's now-playing highlight. Order: plain → blue → green → purple → pink → red → orange → plain. (js:862-867, 1019-1098, 1142-1764)
5. **HTCP quirks**: (a) **clicks during a fade are ignored** — the next step is armed only by the previous fade's `onEndAlphaBlend` (`htcpCheck`); (b) the colour **always restarts at the plain scheme** on skin load (js:21) — the pref only syncs windows within a session; (c) **the first click of a session can appear dead**: on the first-ever load, and on any load after a session in which ◐ was clicked, `htcpTimerStatus` is "false" when `htcpStartup` runs, so the wrap step 7→1 (an invisible fade of the already-transparent `mainBack7`) is left for the first click; otherwise `htcpStartup` performs it silently at load. (js:912-919, 1015-1016, 864-866)
6. **The logo is a button** — the chrome "UNDERGROUND" logo in the dial plays **`eagames.wav`** ("EA GAMES" sting) and opens needforspeed.com; it turns chrome-white on hover. Because the intro disc is passThrough and the display is already live beneath it, **clicking the logo on the intro disc also fires it**. (wms:56, 104)
7. **LCD toggles elapsed/remaining** — click any digit, the colon or the minus sign; the choice is remembered, and the default is a **countdown** with a minus sign. (wms:64-87; js:203-249, 500-516)
8. **Info "i-Mode" window plays an 18-second music clip** (`imode.wav`) every time it opens. (js:1775)
9. **Info window content**: About The Game, a 4-page story, 9 screenshots, and a Web Destinations page with two hotspots that appear **only after the page fade completes**: needforspeed.com and Microsoft's "Windows XP Extras" games download page. The menu cross-fades pages (400 ms) and fades back to the menu (500 ms). (wms:637-675; js:1782-1866)
10. **Tooltip bug**: the **i** button asks `updateToolTip('inViewer',…)` instead of `infoViewer`, so it always says "Show Need For Speed Information", even when the window is open. (wms:99)
11. **Winamp hotkeys** on every view: `Z` previous, `X` play, `C` pause, `V` stop, `B` next, **`L` open file** (key codes 122/90, 120/88, 99/67, 118/86, 98/66, 108/76; js:264-293). Focused volume needle: arrows ±5 (and unmute); focused seek needle: Left/Down −10 s, Right/Up +10 s; focused resize grip: arrows ±20 px.
12. **Dead code from older TSF skins**: `htcpTimerPause()`/`htcpMsgToggle()` drive elements that do not exist here (`htcpValue`, `htcpPause`, `htcpAdjust`, `htcp1/2`, `msgButton`) and call an undefined `htcpSliderUpdate()` — remnants of an automatic, speed-adjustable colour cycle; `colorTimer('intro')` plays a missing **`intro3.wav`** (an earlier intro); `sampleAlpha()`/`winAlpha` (call commented out); commented `link2`/`link3` hotspots for the Screenshots page; commented auto-open-video and vis-masking code. (js:846-860, 890-954, 1100-1140, 1861-1863, 139-149, 563-577)
13. **Self-managing windows**: video window opens itself for video, closes itself for audio; closing it stops playback.
14. **Invisible bottom strip**: every secondary window is 72 px taller than its art (a transparent band copied from the video drawer layout).
15. **Assets**: no truly unreferenced images — `shutter_f01..f011` and `c_sub_*` are built by string concatenation (js:806/825, 1829/1837); `shutter_f010..f012` are named that way because the script does `"shutter_f0" + frameCount`. Missing: `pl_dropdown.png`, `pl_dropdown_back.png`, `intro3.wav`. There is no `c_link_do.jpg` (the links use their normal image as down image).
16. **Preferences**: `plViewer, eqViewer, visViewer, infoViewer, vidViewer`; mailboxes `remoteCallPl/Eq/Vis/Info, minimizeView, exitView`; `soundFX`; `seekStatus`; `htcpID, htcpTimer, htcpTimerStatus` (+ dead `htcpMsg`, `winAlpha`); `plWidth/plHeight, visWidth/visHeight, videoWidth/videoHeight, vidSnapper, drawerStatus`.

---

## 9. Runtime requirements

- Object model as HL2 (§9 there): player/controls/settings/currentMedia/currentPlaylist, theme.openView/closeView/loadPreference/savePreference/openDialog/playSound, view.timerInterval/minimize/close/returnToMediaCenter/size, mediacenter.effectType/effectPreset/videoZoom, eq.*, vidset.*.
- `view.timerInterval` as a re-programmable sequencer (1500 → 5000 → 1000 → 0; 50 during shutter moves).
- `alphaBlend` / `alphaBlendTo` with `onEndAlphaBlend` firing **even for zero-distance fades** (the HTCP wrap step relies on it).
- **Vertical customSlider film strips** (seek 33 frames, volume 29 frames stacked top to bottom). **Stored max-first**: the top frames show the needles at 100 / 8 while both position maps run black (min) on the left to white (max) on the right. Every other vertical strip in the collection (XSN Sports, Catwoman, Darkfussioon, NASCAR) is min-first, so in real WMP these needles may well have run backwards (volume 70 drawn near "30"); unverified.
- Buttons clipped by small subviews (LCD digits: 90 px strips shown through 9 px windows, moved with `left`).
- `eval` over element ids (`blendFrameFast/Slow`, `updateToolTip`).
- Buttongroup with a group-level `onClick` plus element handlers.
- `slider` `thumbDownImage`; `enabled="wmpprop:eq.enhancedAudio"`.
- String-to-bool coercion (`infoMenuBack.visible = 'true'`).
- Fonts: Arial 8 bold, Verdana 6-7 bold.
- Timers: controlView 100 ms; mainView 1500 ms sequencer; pl/vis/eq/info/video 500 ms (HTCP followers).

---

## 10. Web-port notes

1. Intro sound at t=1.5 s needs a prior user gesture: gate the sequencer on `powered`.
2. The vertical needle strips need a customSlider variant that stacks frames vertically.
3. HTCP needs alpha fades with a guaranteed end callback (CSS `transitionend` does not fire for no-op fades), a session-scoped `htcpID` shared by all windows, and the persisted `htcpTimerStatus`.
4. `launchURL` targets are dead: needforspeed.com (2003) and the XP Extras page → Internet Archive snapshots.
5. `openDialog('FILE_OPEN')` (Open button, `L`) → the library (playlist window).
6. Video window, drawer and zoom only matter for video files; leave out for audio.
7. The playlist drop-down art is missing anyway: a themed select in #9fa2b0 on black fits.

---

## Port notes

Ported 2026-12-01 to `components/skins/nfs-underground/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `info-view.tsx`, `htcp.ts`, `extras.tsx`).

Album window: the visualization window's HTCP frame (following the colour scheme like the others), its ◀ ▶ sockets flipping between the info page and the zoomed cover, × and resize grip, with the main window's metadata colour as the highlight (`side-views.tsx` `AlbumView`), 350×300 (min 341×221, as the playlist) left of the dial (where the closed-by-default info window also opens), opened by clicking the dial's scrolling metadata (empty until media is open, but its 177×30 box still takes the click). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**What was ported**
- Main window (300×298) with all buttons, hover/pressed art, both needle sliders, the scrolling title in the scheme colour, the LCD, and the full `toggleShutter()` state machine (intro → lights → intro fade; 50 ms shutter frames; grey "lights off" fade), statement for statement. The 1500 ms intro timer waits for `powered`.
- HTCP colour phasing: `htcpStartup` / `htcpMain` / `htcpCheck` / `colorPlayer` ported literally in the main view; the five followers are one shared machine (`htcp.ts` `htcpFollow`, a literal port of `htcpPl`…`htcpVid`) run on each window's 500 ms timer. `htcpID` lives in memory for the session and resets to 7 when the skin unmounts (the original reset it on every load); `htcpTimerStatus` is persisted, so the "first click of a session may look dead" quirk is reproduced; `onEndAlphaBlend` fires on a timer so the zero-distance wrap fade still arms the next step.
- Playlist (library), visualization, EQ (10 bands, presets, balance, TruBass/WOW, SRS, speaker, crossfade, skin-sound switch with `thumbDownImage` thumbs) and the info window (4 sections, 400 ms page cross-fades, 500 ms fade back to the menu, links only after the Web Destinations fade). All five frames recolour with the main window; the playlist's now-playing row follows the scheme (#333333 text on yellow).
- Sounds: intro4, shutter, button (where the original plays it, read from the `soundFX` pref at call time like `checkSoundPref`), eagames on the logo, imode (18 s) when the info window opens (after `powered`).
- Window persistence (`plViewer`… prefs), pl/vis sizes (`plWidth/plHeight`, `visWidth/visHeight`), the LCD mode (`seekStatus`), compact layout (one side window under the main window).

**Easter eggs implemented and how to trigger them**
1. Ignition intro: load the skin and click anywhere (power on).
2. Intro fast-forward: click the ◉ shutter button (bottom right) during the intro; each click jumps one stage.
3. Shutter / lights off: ◉ after the intro; again to reopen.
4. HTCP: the ◐ button (bottom right, "Change Skin Color"), seven schemes; open the playlist/EQ/vis/info windows to watch them follow half a second later. Rapid clicks during a fade are ignored.
5. Logo button: click the chrome "UNDERGROUND" logo in the dial (also works through the intro disc): EA GAMES sting + needforspeed.com (Wayback).
6. LCD: click the digits to switch countdown ↔ elapsed (no hand cursor, like the original).
7. i-Mode window: the **i** button; plays imode.wav; its tooltip always says "Show…" (ported bug).
8. Hidden skin-sound switch: EQ heartbeat button (turning sounds back on confirms with a click).
9. Hotkeys Z/X/C/V/B and L (L opens the library); arrow keys on the focused needles (volume ±5, seek ±10 s) and resize grips (±20 px).

**Deviations**
- Video window, its drawer, zoom and the disabled-grip colour layers are not ported (audio only). "Open" and `L` open the playlist/library instead of a file dialog.
- The transparent 72 px strip at the bottom of every secondary view is dropped: windows are sized to their art (`STRIP` in `side-views.tsx`); frame geometry still uses the original view height. Saved sizes keep the original view-height semantics.
- `seekStatus` is saved on every toggle rather than on main-window close (same persisted outcome).
- The duplicate-title metadata bug and the `currentPlaylist_onChange` path are not reproduced; the title shows `status - artist - title` once media is open.
- `eq.crossFadeWindow = 7000` has no kit equivalent (crossfade is a stored flag only).
- Links go to Internet Archive snapshots (`web.archive.org/web/2004/...`) of needforspeed.com and the XP Extras page.
- Playlist font Tahoma 8 and a dim border colour are choices (the native WMP playlist and its missing drop-down art have no exact counterpart).

**Kit gaps worked around locally (`extras.tsx`)**
- `StripSlider`: vertical customSlider film strips, with `reversed` for NFS:U's max-first needle strips. Deviation: the port draws the needles where the gauges say (the art's intent); real WMP probably read the strips min-first, which would have drawn them mirrored (see §9).
- `PressSlider`: `thumbDownImage` shown only while held.
- `alpha` / `fadeStyle` / `useLater`: `alphaBlendTo` with a timer-based `onEndAlphaBlend` that also fires for no-op fades.

**Verified** in the browser (desktop and phone width): intro, intro fast-forward, shutter close, colour cycling with the playlist frame following, LCD toggle, EQ and info windows (section, page cross-fade, menu return, web page links), compact layout; tsc and eslint clean. **Not verified**: sound timing by ear (audio not audible in the test pane), the first-click-dead HTCP quirk across a fresh profile, the hover art of every button, resize-grip keyboard resizing. Dev-only caveat: a Fast Refresh of `htcp.ts` resets the in-memory colour while windows keep theirs (not a production issue).

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `StripSlider` → kit `CustomSlider`; `reversed` → `order="max-first"` (the needle strips run max first).
- `PressSlider` → kit `Slider` with `thumbDown` (no `thumbHover`).
- `alpha` / `Alpha` / `fadeStyle` → kit `blend` / `Blend` / `fadeStyle`, also in `htcp.ts`. Units changed: `Blend.a` is 0..255; the info window's `endAlphaBlend` now tests `.a / 255 === 1` / `=== 0`.
- `useLater` → kit `useLater` (`components/wmp/timers`). `extras.tsx` is gone (nothing else imported it).
- Checked in the browser: intro and lights, volume needle frames (max first) and a drag, seek frame at 0, two HTCP colour steps (each advanced by its `useLater` end callback), EQ slider thumbDown during a drag and the plain thumb after, the info window's Web Destinations fade-in with the link appearing at its end; no console errors.
