# Half-Life_2 — "Half-Life 2" WMP skin (TheSkinsFactory, 2003/2004)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/half-life-2/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files analysed (UTF-8 copies): `text/Half-Life_2/hl2_se.wms` (381 lines), `text/Half-Life_2/hl2.js` (885 lines; one non-UTF-8 "©" byte in the header comment). No separate preview.js (preview handler lives in hl2.js). Assets: `skins/Half-Life_2/` (145 files; 4 wav). Line refs: `wms:N`, `js:N`.

Older TSF template than WoW/STALKER (2003): same controller-view + preference-mailbox pattern, simpler playlist (no library listbox), **animated GIF hover glows** on every button, and an elaborate **three-part shutter system** with four sound effects.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Half-Life 2` (wms:7) |
| author | `TheSkinsFactory.com` |
| copyright | `(c) 2003 Valve Corporation. All rights Reserved. Half-Life, the Half-Life logo, and the Lambda logo are trademarks and/or registered trademarks of Valve Corporation.` |
| Header comments | "http://www.theskinsfactory.com / info@theskinsfactory.com / Half-Life 2 WMP Skin"; js:8-11 "Copyright © 2003. The Skins Factory, Inc." |

**Main window: 339 × 300** declared (`mainView`); artwork `main_back.png` is 320×300 (RGBA with opaque magenta cut-out); preview `preview.png` 335×299.

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mediaSwitcherView` (wms:9) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadPreview()` (js:13-19) → `theme.currentViewID="controlView"` | WMP | – |
| `controlView` (wms:11-14) | – | invisible | controller: `onLoadSkin()` (js:21-48) reopens views whose `xxxViewer` pref is "true", opens `mainView`, calls `checkControlPlayerState()`; `timerInterval=100`, `onTimer=checkViewStatus()` (js:50-83) polls `remoteCallPl/Eq/Vis/Info`, `minimizeView`, `exitView`; hidden `<video>`; `onKeyPress=viewHotKeys()`; player state → auto-open `videoView` for video media (js:90-109) | theme load | `exitView` |
| `mainView` (wms:16-108) | 339×300 | 339×300 | main player (orange HEV-style ring around a round screen); `timerInterval=1500`, `onTimer=toggleShutter()` (shutter sequencer) | always | Close (`exitView`), `mainShutDown` sets `exitView=true` |
| `plView` (wms:111-147) | 393×226, min 393×226, resizable | saved `plWidth/plHeight` else min | playlist | ☰ button → `remoteCallPl` | pl close / toggle |
| `visView` (wms:151-188) | 393×226, **min 350×226** | 350×226 unless saved `visWidth/visHeight` | visualizations; `timerInterval=6000`, `onTimer=hideVisText()` | ✲ button → `remoteCallVis` | close / toggle / auto-close on video |
| `eqView` (wms:191-258) | 393×226, **min 430×239** | forced 430×239 (`loadEQPrefs`, js:571-576) | EQ + SRS + skin-sound toggle | III button → `remoteCallEq` | close / toggle |
| `videoView` (wms:261-333) | 393×287, min 393×287 | snaps to video×zoom + (64,144); 393×287 idle | video + slide-out video-settings drawer | **auto** on video playback | close (**stops playback**) / auto-close for audio |
| `infoView` (wms:336-377) | 283×388 (resizable attr, no grip) | 283×388 | "Half-Life 2 Information": Artwork / Screenshots / Web Destinations | **the λ logo in the screen** (`infoButton`) → `remoteCallInfo` | its × / toggle via logo |

Protocol identical to WoW/STALKER: buttons write mailbox prefs; the 100 ms controller timer calls `toggleView(viewId, prefId)` (js:481-490) and resets the mailbox; each view's onLoad saves `xxxViewer=true`; `closeView(id)` (js:492-502) saves "false" and closes (and stops playback for `vidViewer`). Note: `mainStartUp` (js:214-221) saves `vidViewer=false`.

---

## 2. Look

- **Main window**: a chunky Combine/HEV-tech ring: thick **orange painted armour** with chipped paint wrapping the left and top, gunmetal pipes, bolts and hydraulic joints around a round dark-grey **screen** that shows a big orange **λ²** Half-Life 2 logo with "VOLUME" printed along its right edge. Top-right: a steel transport cluster normally hidden under an orange armour plate printed with a big white **"2"**. Right side: small ⧉/×/– window buttons on a pipe bracket. Bottom: stacked icon buttons (✲ vis, III EQ, ☰ playlist), a round speaker (mute) at left, folder (open) on the screen's lower edge. Glass highlight overlay `m_transparency.png` (188×188, alpha) over the screen; `m_meta.png` (161×18) is the dark strip behind the scrolling title.
- Text in Half-Life orange **#FF7A22** (Arial bold title, Trebuchet MS bold times).
- **Volume** = orange fill growing along a curved bar on the right side of the screen; **seek** = orange fill along a curved bar on the lower-left of the screen (both filmstrips with magenta keying).
- **Closed state** (as in `preview.png`): the screen is covered by a stone-grey disc with an orange λ (`shutter_out_open_static.png`) and the "2" plate covers the transport cluster.
- **Secondary windows** (pl/vis/eq/video): gunmetal frames with an orange armour piece along the top-left, rivets, pipes; dark inner panes; small bevelled grey icon buttons (◄ ► ×, ⤨ ↻ ×, + ×) at top-right; resize grip bottom-right.
- **EQ** (`eq_back.png` 367×156): brushed-steel panel with ten copper-orange slider channels, three icon buttons (III reset, heartbeat = skin sounds, ⤨ crossfade), a balance channel, two round SRS/speaker buttons, TruBass/WOW channels.
- **Info view** (`c_back.png` 283×388): portrait frame with orange armour top and a small λ/× in the corner; content area 217×302 with Gordon Freeman/"HALF-LIFE²" key art and a menu "ARTWORK / SCREENSHOTS / WEB DESTINATION".

---

## 3. States & modes

### 3.1 The shutter system (mainView)
Three independently animated covers:

| Layer | Element | Pos / size | zIndex | Images |
|---|---|---|---|---|
| Outer λ iris | `outerShutterSub` (wms:86) | 52,50 · 198×197, passThrough | 25 | `shutter_out_open_static.png` (closed λ disc, initial), `shutter_out_open.gif`, `shutter_out_close.gif` |
| Top "2" plate | `topShutterSub` (wms:89) | 206,0 · 133×120, passThrough | 20 | `shutter_f01.png` … `shutter_f09.png` (f01 = closed plate, f09 = fully retracted) |
| Inner "HALF-LIFE²" disc | `centerShutterSub` (wms:90) | 59,56 · 185×185, passThrough | 8 | `shutter_static.png` (initial), `shutter_open.gif`, `shutter_close.gif`, `shutter_pulse.gif`, `""` |
| Inner static (under-layer) | `centerShutterSubStatic` child (wms:91) | same, zIndex 7, `visible=false` | | `shutter_static.png` |
| Display content | `mainBackFrame` (wms:33) | full view, **`visible="false"` initially**, zIndex 5 | | metadata, times, transport, pause, λ logo/info, seek, open, volume |
| Shutter switch | `shutterButton` (wms:31) | 193,46 · 17×18 | 10 | `m_shutter_no.png`, hover `m_shutter_hov.gif`, down `m_shutter_do.png`; `enabled="false"` initially; `onClick="enabled = false;toggleShutter();"` |
| Always available | subview zIndex 10 (wms:70-84) | | | mute, vis/EQ/pl column, min/return/close |

State variables (js:112-118): `frameCount=1`, `shutterStatus=false` (inner open?), `outerStatus=false` (outer open?), `shutterPulse=false`. Driver: `toggleShutter()` (js:120-197) called by the mainView timer (`view.timerInterval` is re-programmed as a sequencer) and by the switch.

**State machine** (S = shutterStatus, O = outerStatus, P = shutterPulse, F = frameCount):

| From | Trigger | Actions | Next timer |
|---|---|---|---|
| Closed (S=0,O=0) | timer (intro) or click "Open Shutter" | `outerShutterSub.bg="shutter_out_open.gif"`; **`s_outer.wav`**; `view.TimerInterval=1500` (capital T, js:128); O=1 | 1500 ms |
| S=0,O=1,F=1 | timer | **`s_trans.wav`**; F=2; `topShutterSub.bg="shutter_f02.png"` | 100 ms |
| S=0,O=1,F=3..8 | timer | F++; `shutter_f0F.png` | 100 ms |
| S=0,O=1,F→9 | timer | `shutter_f09.png`; **`s_inner2.wav`**; timer 0; `centerShutterSub.bg="shutter_open.gif"`; `centerShutterSubStatic.visible=false`; S=1; `shutterButton.enabled=true`; `mainBackFrame.visible=true`; tooltip "Close Shutter" | stop |
| Open (S=1,P=0,O=1,F=9) | click "Close Shutter" | (button disables itself) **`s_trans.wav`** (F==9); F=8; `shutter_f08.png` | 100 ms |
| S=1,O=1,F=7..2 | timer | F--; `shutter_f0F.png` (… f01) | 100 ms |
| S=1,O=1,F=1 | timer | timer 2500; `centerShutterSub.bg="shutter_close.gif"`; `centerShutterSubStatic.visible=true`; P=1; `mainBackFrame.visible=false`; **`s_inner1.wav`**; return | 2500 ms |
| S=1,P=1 | timer | timer 0; `centerShutterSub.bg="shutter_pulse.gif"` (infinite "breathing" glow); O=0; P=0; tooltip "Close Outer Shutter"; button enabled | stop |
| Standby (S=1,P=0,O=0) | click "Close Outer Shutter" | `outerShutterSub.bg="shutter_out_close.gif"`; `centerShutterSub.bg=""`; S=0; timer 0; button enabled; tooltip "Open Shutter"; **`s_outer.wav`** | stop |
| Closed (S=0,O=0) | click "Open Shutter" | → first row (full re-open sequence) | |

So the switch cycles **Open → (Close Shutter) inner closes + plate closes → pulsing standby → (Close Outer Shutter) λ iris closes → (Open Shutter) full power-up**. The button is disabled while a sequence runs (it disables itself on click; re-enabled at the end of each stage).

Z-order intent: `shutter_close.gif` ends on a fully transparent frame and `centerShutterSubStatic` (zIndex 7) is made visible at the same moment; the designer intends the static disc to sit **under** the animating GIF (its zIndex 7 < parent's 8). Literal WMP child-over-parent drawing would hide the close and pulse animations behind the static image — implement the intent (GIF on top).

Timing summary: intro open total ≈ 1.5 s (wait) + 0.8 s (outer iris, starts at 1.5 s) → top plate 3.0–3.7 s → inner disc anim 3.7–5.8 s. Close: plate 0–0.7 s → inner close at 0.8 s (2.03 s anim) → pulse from 3.3 s.

### 3.2 Video settings drawer (videoView)
- `vidDrawer` (wms:286): zIndex 1 (behind frame), `vid_drawer.png` 186×150 (bottom 75 px magenta), top `view.height-150`, `onEndMove=checkVidDrawer()`; content `vidDrawerFrame` with `<videosettings id="vidset">` + 4 rows.
- Toggle `vidDrawerButton` (wms:283; centred, top `view.height-90`, 23×23; `vid_drawer_no.png`, hover `vid_drawer_hov.gif`, down `vid_drawer_do.png`, **hoverDownImage `vid_drawer_do_hov.gif`**; sticky; "Show/Hide Video Settings") → `toggleVidDrawer()` (js:787-797): open `moveTo(0, view.height-75, 500)` + `vidDrawerFrame.visible=true` + `vidDrawerButton.down=true`; close `moveTo(0, view.height-150, 500)`; `checkVidDrawer()` hides the controls when closed.
- Persisted `drawerStatus` (inverted on load, js:653-664) and replayed with the **500 ms animation** on every load (default → closed).
- `moveTo(0,…)` pins `left=0` although the subview is `horizontalAlignment="center"` under a centred toggle — verify; likely intent is centred.

### 3.3 Info view navigation — §4.5.
### 3.4 No colour modes, no mini mode. Minimise / Return To Full Mode / Close in `m_min` group.

---

## 4. Intro/outro & animations

### 4.1 Power-up intro (every main-view load)
1. t=0: closed λ disc over the screen; "2" plate closed; display hidden; switch disabled; `loadSoundPrefValue()` defaults `soundFX="true"`.
2. t=1.5 s: `shutter_out_open.gif` (198×197, **16 frames × 50 ms = 0.8 s**, once): the λ stone disc splits into camera-aperture blades that rotate open, revealing the grey inner disc with "HALF-LIFE²"; last frame transparent. `s_outer.wav` (0.79 s).
3. t=3.0 s: `s_trans.wav` (0.84 s); top plate frames `shutter_f02`…`shutter_f09` swapped every **100 ms** (f01 closed → f09 at 3.7 s): the orange "2" armour plate (with its round cap) rotates/slides back to expose the steel transport cluster.
4. t=3.7 s: `s_inner2.wav` (2.84 s); `shutter_open.gif` (185×185, **29 frames × 70 ms with a 200 ms hold at frame 14 ≈ 2.16 s**, once): the black "HALF-LIFE²" lettering glows orange, then the grey disc slides down out of view revealing the glowing orange λ² logo screen with the folder/trapezoid; last frame transparent → live display (title, times, λ logo button, seek/volume) which was made visible at 3.7 s underneath.

### 4.2 Close / standby / outer close
- Top plate reverse f08…f01 at 100 ms + `s_trans.wav`.
- `shutter_close.gif` (29 frames, 200 ms hold at frame 13, ≈2.16 s, ends transparent): screen dims, the grey disc slides up, "HALF-LIFE²" lettering fades from orange to black. `s_inner1.wav` (1.86 s).
- `shutter_pulse.gif` (185×185, **26 frames: 100 ms, 80 ms…, 400 ms hold at frame 12; 2.42 s cycle; NETSCAPE loop=0 → infinite**): the "HALF-LIFE²" lettering slowly breathes black → orange → black — standby indicator.
- `shutter_out_close.gif` (16 × 50 ms, 0.8 s): aperture blades close into the λ disc; **last frame opaque (stays closed)**. `s_outer.wav`.

### 4.3 Hover glow animations (all one-shot GIFs; restart on every hover)
| Hover GIF | Size | Frames × delay | Element |
|---|---|---|---|
| `m_trans_hov.gif` | 86×87 | 4 × 70 ms | transport cluster (orange glyphs light up) |
| `m_open_hov.gif` | 36×38 | 4 × 70 ms | open file |
| `m_pause_hov.gif` | 57×54 | 4 × 50 ms | pause |
| `m_logo_hov.gif` | 111×95 | 4 × 50 ms | λ logo (info) — orange logo brightens |
| `m_Mute_hov.gif` (referenced as `m_mute_hov.gif`) | 20×20 | 4 × 50 ms | mute |
| `m_win_hov.gif` | 24×58 | 4 × 50 ms | vis/EQ/pl column |
| `m_min_hov.gif` | 54×27 | 4 × 50 ms | min/return/close |
| `m_shutter_hov.gif` | 17×18 | 4 × 50 ms | shutter switch |
| `pl_set_hov.gif`, `vis_set_hov.gif`, `vid_set_hov.gif` | 68×23 | 4 × 50 ms | window button strips |
| `eq_reset_hov.gif`, `eq_fx_hov.gif`, `eq_xfade_hov.gif`, `eq_srs_hov.gif`, `eq_speaker_hov.gif` | 27×19 | 4 × 50 ms | EQ buttons |
| `vid_drawer_hov.gif`, `vid_drawer_do_hov.gif` | 23×23 | 4 × 50 ms | drawer toggle (up / down state) |
In buttongroups the hover GIF is clipped to the hovered mapping-colour region.

### 4.4 Vis text auto-hide — `visEffectsText` hidden by the 6 s view timer (`hideVisText`, js:643-646); shown again with "Effect: Preset" on prev/next (`displayVisText`, js:637-641).

### 4.5 Info view page fades
`showInfo(menu, nav, section)` (js:816-850) like WoW: section 1 Artwork (`navLimit=8`), 2 Screenshots (8), 3 Web Destinations (1, nav hidden), 0 = back to menu (`infoSub.alphaBlendTo(0,500)`, hide `link1`). `infoNavNext/Prev` (js:854-864) set `infoSub.alphaBlend=50`, bg `"c_sub_"+infoMode+"_"+navGo+".jpg"`, `navCheck()` → `infoSub.alphaBlendTo(255,500)` (**500 ms** fade). `endAlphaBlend()` (js:881-885) shows `link1` on section 3 and copies the page into `menuBack`. Buttons use `infoNavPrev(navGo--)` / `infoNavNext(navGo++)` (post-increment of global inside the attribute).
- Pages (217×302 each): **Artwork** `c_sub_1_1..8` = Box art: Gordon, Alyx, G-Man; Concept art: Strider, Female Assassin, Metrocop, Headcrab; page 8 = Valve copyright notice. **Screenshots** `c_sub_2_1..8` = Great Strides, Hydra, Patrol, Ant Lion Guard, Ant Lions Attack, Cellblock, Zombie Alley; page 8 = copyright notice. **Web Destinations** `c_sub_3_1` = "HALF - LIFE 2", "WINDOWS XP".

### 4.6 Drawer slide 500 ms (§3.2). No idle animation besides the standby pulse.

---

## 5. Sounds

`checkSoundPref(file)` (js:208-212) → `theme.playSound(file)` if pref `soundFX=="true"` (defaulted to "true" in `mainStartUp` → `loadSoundPrefValue`, js:201-206).

| File | Format | Duration | When |
|---|---|---|---|
| `s_outer.wav` | 44.1 kHz stereo | **0.79 s** | outer λ iris opens (intro at 1.5 s and every re-open; js:129) and closes ("Close Outer Shutter", js:175) |
| `s_trans.wav` | 44.1 kHz stereo | **0.84 s** | top "2" plate starts opening (F==1, js:133) or closing (F==9, js:191) |
| `s_inner2.wav` | 44.1 kHz stereo | **2.84 s** | inner disc opens (F reaches 9, js:139) |
| `s_inner1.wav` | 44.1 kHz stereo | **1.86 s** | inner disc closes (js:187) |

No button-click sounds. **Mute**: EQ `fxButton` (wms:227; 276,5 within the EQ panel; heartbeat icon `eq_fx_*`; sticky; "Turn Off Skin Sounds"/"Turn On Skin Sounds") → `toggleSkinFx()` (js:583-589); initial down via `down="jscript:if('false'==theme.loadPreference('soundFX')) fxButton.down=true;"`. Since the intro sounds start 1.5 s after load, the first one will hit browser autoplay restrictions unless the skin was activated by a click.

---

## 6. Controls map

### mainView
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `shutterButton` | 193,46 · 17×18 | `m_shutter_no/hov.gif/do` | `enabled=false; toggleShutter()`; tooltips per §3.1 |
| Transport group (`mainBackFrame`) | 229,23 · 86×87 | `m_trans_no.png`, `m_trans_hov.gif`, `m_trans_do.png`, map `m_trans_map.png` | #0000ff (upper-left) `nextelement`; #0033ff (left-lower) `stopelement`; #0066ff (lower-right) `prevelement`; #0099ff (upper-right/centre) `playelement` (default WMP actions/tooltips) |
| Pause group | 258,27 · 57×54, zIndex 6 | `m_pause_*`, map #0000ff | `pauseelement`; `visible="wmpenabled:player.controls.pause"` |
| `infoButton` (λ logo) | 103,101 · 111×95, zIndex 6 | `m_logo_no.png`, `m_logo_hov.gif`, `m_logo_do.png`, map `m_logo_map.png` (#0000ff logo shape) | pref `remoteCallInfo` → toggles infoView; tooltip via `updateToolTip('infoViewer','infoButton','Info')` = "Show/Hide Half-Life 2 Information" |
| `seek` customSlider | 67,127 · 70×102 | `seek.png` 2310×102 = **33 frames**, map `seek_map.png` (black at top-left end = 0 → white at bottom-right end = max), `transparencyColor=#ff00ff` | max = duration; mouse-up seeks; tooltip "mm:ss / duration"; `onKeyDown=seekKey(event)`; synced by `<controls currentPosition_onchange>` |
| Open | 133,195 · 36×38 | `m_open_no/hov.gif/do`, map | `openFile()` (js:297-305): `theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')` → `player.URL`, play; tooltip "Open Media File" |
| `volume` customSlider | 175,96 · 68×125 | `volume.png` 1836×125 = **27 frames**, map `volume_map.png` (black bottom = 0 → white top = 100), keyed | ↔ volume; tooltip = value; unmute; `onKeyDown=volKey(event)` |
| `metadata` | 83,80 · 139×30 | Arial 10 bold #FF7A22, centred, scrolling (80 ms / 2 px), passThrough, on `m_meta.png` strip (71,79) | §7 |
| `time` | 76,95 · 47 | Trebuchet MS 8 bold #FF7A22 | elapsed `currentPositionString` |
| `time2` | 69,112 · 45 | same | total `currentMedia.DurationString` |
| `mute` (always visible) | 40,189 · 20×20 | `m_mute_no.png`, hover `m_mute_hov.gif` (**file is `m_Mute_hov.gif`**), down `m_mute_do.png` | toggle `player.settings.mute`, sticky, `down=wmpprop:player.settings.mute`, "Mute"/"Sound" |
| Window column | 120,239 · 24×58 | `m_win_*`, map `m_win_map.png` | #0000ff top (✲) `visButton` → `remoteCallVis`; #0033ff middle (III) `eqButton` → `remoteCallEq`; #0066ff bottom (☰) `plButton` → `remoteCallPl`; tooltips Show/Hide via `updateToolTip` |
| Min group | 247,120 · 54×27 | `m_min_*`, map | #0000ff "Minimize" (pref), #0033ff "Return To Full Mode", #0066ff "Close" (pref `exitView`) |

`locSub` strings (wms:94-106): Show/Hide Playlist/Equalizer/Visualizations/Half-Life 2 Information; `locShutterClose1` "Close Outer Shutter", `locShutterClose2` "Open Shutter", `locShutterClose3` "Close Shutter".

### plView
| Control | Action |
|---|---|
| Button strip (w−78,5 · 68×23; `pl_set_no.png`, `pl_set_hov.gif`, `pl_set_do.png`, map `pl_set_map.png`) | #0000ff `shuffleButton` sticky "Turn Shuffle On/Off"; #0033ff `repeatButton` "Turn Repeat On/Off" (`down=jscript:getMode`, synced by `modeChange=updateShuffRep()`); #0066ff Close → `closeView('plViewer')` |
| `playlist1` in `plFrame` (= `plOutline` 33,46, w−65 × h−83) | bg #000000, fg #FF7A22, playing #ffffff on #FF7A22, disabled #556382; columns `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;FileType=Type;duration=Length;` (resize modes AutosizeData, Stretches, AutosizeHeader×4); **`dropDownVisible="true"`** with `dropDownImage="pl_dropdown.png"` / `dropDownBackgroundImage="pl_dropdown_back.png"` (**both missing**); `leftStatus="Selected: %SelectedDuration%"`, `rightStatus="Total Time: %duration%"` |
| Resize grip (w−34,h−30, `f_resize.png`) | `view.size('bottomright')`; tooltip "Resize - Use Mouse or Arrow Keys"; `viewResizer(event)` ±20 px |

### visView
Strip (w−78,5; `vis_set_*`, map `pl_set_map`): #0000ff "Previous Visualization" → `visEffects.previous(); displayVisText()`; #0033ff "Next Visualization"; #0066ff Close. `visEffects` in `visMask` (33,46, w−65 × h−83), bound to `mediacenter.effectType/effectPreset`, `clippingColor="#ffffff"` (on an effects element — no visible meaning; ignore). `visEffectsText` (bottom 20 px, Verdana 8 bold white, `value=wmpprop:visEffects.currentEffectTitle`). Grip as plView.

### eqView (children of `eq_back.png` subview at 32,45)
| Control | Pos (rel.) | Action |
|---|---|---|
| Strip (w−78,5; `vis_set_*` art, map `pl_set_map`) | | #0000ff "Previous Equalizer Preset", #0033ff "Next Equalizer Preset", #0066ff Close |
| `eq1..eq10` sliders | x = 23+17(n−1), y 19 · 11×107 | `thumbImage eq_thumb.png` 11×12, **`foregroundImage eq_slider.png`** (copper fill up to thumb), borderSize 6; −14..14 ↔ `eq.gainLevelN`; tooltips 31hz…16khz |
| Reset | 226,5 | `eq_reset_no/hov.gif/do` → `eq.reset(); player.settings.balance=0` |
| `fxButton` | 276,5 | skin sounds toggle (§5) |
| Crossfade | 326,5 | `eq_xfade_*` sticky, `down=wmpprop:eq.crossFade` → toggle + window 7000 |
| `balance` slider | 237,44 · 103×11 | thumb `eq_thumb_2.png`, fill `eq_slider_2.png`, borderSize 10; −100..100 |
| SRS | 218,78 | `eq_srs_*` sticky `down=wmpprop:eq.enhancedAudio` → toggle `eq.enhancedAudio` |
| Speaker | 218,109 | `eq_speaker_*` → `toggleSpeaker()` cycles 0→1→2; enabled = enhancedAudio |
| `truBass` slider | 65,139 · 99×11 | fill `eq_slider_3.png`; → `eq.truBassLevel`; enabled = enhancedAudio |
| `wowEffect` slider | 258,139 · 99×11 | → `eq.wowLevel` |
| Text labels (each drawn twice: light-grey copy offset +1,+1 under a black copy = engraved look) | | `eqPresetText` (preset title), "Balance", "SRS WOW Effects", `wmpprop:eq.currentSpeakerName`, "TruBass", "WOW Effect" — Arial 8 bold |

### videoView
| Control | Action |
|---|---|
| Strip (w−78,5; `vid_set_*`, map `pl_set_map`) | #0033ff (+) `vidZoom` → `videoZoom()`; #0066ff Close → `closeView('vidViewer')` (stops playback). #0000ff slot is blank art, no element |
| `videoWin` in `videoFrame` (33,46, w−65 × h−144), zIndex 25 | `onvideostart`/`onvideoend` → `checkVideoPlayerState()` |
| `vidResize` grip (w−34,h−91) | `view.size('bottomright'); saveVidSize()` (runs on mouse-down → saves pre-drag size, sets `vidSnapper=false`, zoom 50) ; arrow keys ±20 |
| Drawer button + drawer | §3.2. Rows (y 12/28/44/60): label text "Brightness"/"Contrast"/"Saturation"/"Hue" (Arial 7 bold, black over #787878 shadow, hover #cccccc, tabStop) — **click or Enter resets the value to 0** (`onkeyup` keyCode 13); slider (82,y · 99×11, fill `eq_slider_3.png`, thumb `vid_thumb.png`, borderSize 12) −127..127 ↔ `vidset.*` |

### infoView
| Control | Action |
|---|---|
| Top-right strip (w−78,5) uses **`vid_set_no.png` art with only #0066ff mapped** | × = `closeView('infoViewer')`; the "+" glyph is visible but dead (see §8) |
| `menuBackButtons` (menuBack 34,48 + 4,199; `c_menu_{no,hov,do}.jpg` 208×100, map 197×100) | #0000ff **Artwork** → `showInfo('true','true',1)`; #0033ff **Screenshots** (2); #0066ff **Web Destinations** → `showInfo('true','false',3)` |
| `infoMenuBack` (menuBack+3,+283 · 58×16; `c_menu_return_*`) | "Return To Menu" |
| `infoNavSub` (menuBack+166,+284 · 47×17) | `navPrev` (`c_nav_prev_*` 19×17) / `navNext` (left 28) with disabled art at the ends |
| `link1` (menuBack+15,+120 · 188×60; `c_link_{no,hov,do}.jpg`, map `c_link_map.png`) | #0000ff "HALF - LIFE 2" → `player.launchURL('http://www.half-life2.com/wmp')` ("Visit the Half-Life 2 website"); #0033ff "WINDOWS XP" → `http://go.microsoft.com/fwlink/?LinkId=20432` ("Visit the Windows XP website") |

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:253-291): `status_onChange` → if media open: `"<status> - <author> - <title>"` (parts omitted when empty); `currentPlaylist_onChange` → if playlist non-empty and media not open: `"<author> - <title>"`; **bug**: if the playlist changes while media is open, the title is appended again ("… - TitleTitle"). `scrolling = textWidth > width`. `checkPlayerState()` sets `time.value="00:00"` when Stop is unavailable.
- **Time**: elapsed + total duration (two fields); seek tooltip "mm:ss / duration".
- **Playlist**: single `playlist` element with the native WMP playlist **drop-down** (choose playlist/library view), status bar "Selected: …" / "Total Time: …", shuffle/repeat. No search, no library listbox, no CD rip.
- **EQ**: 10 bands ±14 dB, presets prev/next + title, reset (+balance), crossfade 7 s, SRS WOW enable, speaker size (name text), TruBass, WOW level, balance; `<equalizerSettings id="eq">`.
- **Visualization**: effects bound to `mediacenter.effectType/effectPreset` (restored on load js:600-608, saved on close js:610-614); caption "Effect: Preset" shown on change, auto-hides on the 6 s timer. Vis window closes itself when video plays (js:616-635).
- **Video**: auto-opens; zoom cycle (`videoZoom`, js:694-709) 100→150→200→75 % with `SnapToVideo` (`view = video×zoom + (64,144)`); tooltip "Change Video Size - Current: X% - Next: Y%" / "Click To Set Video Size"; idle → frame hidden, view 393×287, no idle logo; drawer with brightness/contrast/saturation/hue.
- No ratings, no album art, no library search.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Three-stage power-up** (outer λ aperture iris → "2" armour plate retracts → HALF-LIFE² disc slides away) with 3 sounds, every time the main window opens (§4.1). Trigger: load skin.
2. **Shutter switch with a hidden third state** — the small round button at (193,46) on the top rim (disabled until the intro finishes). Click 1 "Close Shutter": plate closes and inner disc closes, then after 2.5 s the HALF-LIFE² lettering starts an endless **breathing orange pulse** (standby). Click 2 "Close Outer Shutter": λ iris closes over everything. Click 3 "Open Shutter": full power-up replay. (wms:31, js:120-197)
3. **The λ logo is a button** — clicking the orange λ² logo in the screen opens the "Half-Life 2 Information" window (tooltip only on hover; no other entry point). (wms:53-55)
4. **Info window content**: 7 artwork pages (box art Gordon/Alyx/G-Man, concept art Strider/Female Assassin/Metrocop/Headcrab), 7 screenshots (Great Strides, Hydra, Patrol, Ant Lion Guard, Ant Lions Attack, Cellblock, Zombie Alley), each gallery ending with a Valve copyright page; web page with two hidden hotspots that appear only after the page fade completes: **`http://www.half-life2.com/wmp`** (a WMP-skin promo page on Valve's site) and `http://go.microsoft.com/fwlink/?LinkId=20432` (Windows XP). (wms:347-375, js:816-885)
5. **Winamp hotkeys** — `viewHotKeys()` (js:307-336) on controlView, mainView, plView, visView, eqView, videoView, infoView: `z/Z` previous, `x/X` play, `c/C` pause, `v/V` stop, `b/B` next, **`l/L` opens the file dialog** (`openFile()` works here, unlike WoW/STALKER).
6. **Keyboard on focused controls**: volume (`volKey`, js:427-451) Right/Up +5, Left/Down −5 (unmutes); seek (`seekKey`, js:453-477) **Left/Up −10 s, Right/Down +10 s**; resize grips (`viewResizer`, js:338-355) ±20 px — advertised in the grip tooltip "Resize - Use Mouse or Arrow Keys"; video drawer labels: Tab to a label + **Enter resets** that setting.
7. **Click-to-reset labels** in the video drawer (hover turns them light grey).
8. **Hidden skin-sound toggle** in the EQ (heartbeat button).
9. **Animated hover glows** on every button (4-frame GIFs, §4.3) — the λ logo glows when hovered.
10. **Dead "+" in the info window** — the info window's top-right strip uses `vid_set_no.png` (which contains the video-zoom "+") with only the × mapped (wms:339-343); the "+" is visible over the λ icon painted in `c_back.png` but does nothing. The unused **`info_set_no.png`** (× only) was evidently meant for this strip.
11. **Self-managing windows**: video window auto-opens for video (controller), vis window auto-closes for video, closing video stops playback.
12. **Quirks**: `displayVisText()`/`hideVisText()` write `visView.timerInterval` (js:640, 645) — `visView` is a view id, not a script global, so these lines throw; in practice the caption hides on the next tick of the 6 s view timer. `view.TimerInterval` (capital T, js:128) relies on case-insensitive COM members. `updateMetadata` duplicate-title bug (§7).
13. **Assets**: truly unused: `info_set_no.png`. Used via concatenation: `shutter_f02..f09.png` (`"shutter_f0" + frameCount + ".png"`, js:135/193), `c_sub_*` (js:856/862). Referenced but missing: `pl_dropdown.png`, `pl_dropdown_back.png`. **Case mismatch**: wms:72 `m_mute_hov.gif` vs file `m_Mute_hov.gif` (breaks on case-sensitive web servers).
14. **Preferences**: `plViewer, eqViewer, visViewer, infoViewer, vidViewer`; mailboxes `remoteCallPl/Eq/Vis/Info, minimizeView, exitView`; `soundFX`; `plWidth, plHeight, visWidth, visHeight, videoWidth, videoHeight`; `vidSnapper`; `drawerStatus`.

---

## 9. Runtime requirements

- Same core object model as WoW.md §9 (player/controls/settings/currentMedia/currentPlaylist, theme.openView/closeView/loadPreference("--")/savePreference/openDialog/playSound/currentViewID, view.width/height/minWidth/minHeight/timerInterval/close/minimize/size/returnToMediaCenter, mediacenter.effectType/effectPreset/videoZoom, eq.*, vidset.*), minus library/CD APIs (no `mediaCollection`, `cdromCollection`, `playlistCollection`, listbox, editbox).
- `view.timerInterval` used as a **re-programmable sequencer** (1500 → 100 → 0 → 2500 → 0) on mainView; writes must reset the interval timer immediately; `view.TimerInterval` (case-insensitive).
- Handler scope = element (`onClick="enabled = false;toggleShutter();"`).
- `subview.backgroundImage` set to animated GIFs (restart each time), PNG frames, or `""` (clear).
- `slider` with **`foregroundImage`** (fill from min to thumb), `thumbImage`, `borderSize`, `slide="false"`, vertical/horizontal.
- `customSlider` (horizontal filmstrips with explicit `transparencyColor`), frame counts 33 (seek) and 27 (volume); grayscale `positionImage` (black = min).
- `button` `hoverDownImage`; animated GIF hover images (also inside buttongroups, clipped by mapping colour).
- `playlist` attributes `dropDownVisible`, `dropDownImage`, `dropDownBackgroundImage`, `leftStatus`/`rightStatus` with `%SelectedDuration%`/`%duration%` tokens, colour attributes in XML.
- `video` events `onvideostart`/`onvideoend`; `text` `onkeyup` with `event.keyCode`, `tabStop`, `hoverForegroundColor`.
- `effects` `clippingColor` (ignore).
- String-to-bool coercion: `infoMenuBack.visible = 'false'`.
- Missing images must not break rendering (dropdown art); case-insensitive asset lookup (`m_mute_hov.gif`).
- `transparencyColor="#ff00ff"` on all frame pieces and shutter layers; `main_back.png` magenta defines the window shape; `m_logo_no.png`, `shutter_f0N.png`, `shutter_static.png`, `volume.png`, `seek.png`, `vid_drawer.png` are opaque RGB with magenta regions → pre-key #FF00FF to alpha globally.
- Fonts: Arial (10 bold, 7-8 bold), Trebuchet MS 8 bold, Verdana 8 bold (points).
- Timers: controlView 100 ms; mainView 1500 ms (sequencer); visView 6000 ms.

---

## 10. Web-port notes

**Risks**
1. **Shutter choreography fidelity**: GIF restarts, a timer-driven 9-frame PNG sequence, z-order intent (static under GIF), sound sync, the button-lock during sequences, and the infinite pulse — all must be scheduled precisely; GIF one-shots should probably be pre-decoded to frame sequences to avoid browser GIF caching/restart issues.
2. **Autoplay-blocked sounds** at 1.5/3.0/3.7 s after load — only reliable if the skin was activated by a user gesture (carousel click).
3. **Floating multi-window + controller pattern** with per-skin prefs, resizable 8-piece frames (`jscript:view.width-N` geometry), video snap-to-size, drawer `moveTo` semantics (left=0 vs centred).
4. Visualization simulation (no audio samples) and cosmetic EQ/SRS/balance; video settings → CSS filters on the YouTube iframe; `ImageSourceWidth` policy for YouTube items (auto video window).
5. `launchURL('http://www.half-life2.com/wmp')` and the go.microsoft.com fwlink are dead/redirected → Wayback or disable.
6. Case-sensitive asset URLs (`m_Mute_hov.gif`) and missing dropdown images.
7. `openDialog('FILE_OPEN')` (open button + L hotkey) → map to a YouTube URL prompt / library browser.

**Where Artist → Album → Song browsing fits**: HL2's playlist window has `dropDownVisible="true"` — the native WMP playlist drop-down above the list. Render that drop-down as a themed (black/orange) selector offering "Now Playing / Artists / Albums …", with the list area showing the drill-down results (columns already include Artist and Album; double-click plays). Since the skin ships no dropdown art, a simple orange-on-black select matching `#FF7A22` is faithful. Alternative: the info window's menu/page system (λ logo) is image-driven and better left as the content gallery.

## Port notes

### Kit migration

Checked for the kit migration: this port had no local helpers to replace (its sliders, buttons, playlist, timers and visualizer were already kit components). The frame's inline resize grip stays local (its art is drawn unclipped under a separate hit area and its arrow keys don't preventDefault, unlike the kit `ResizeGrip`).
