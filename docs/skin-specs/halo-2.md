# Halo 2 Combat Media Player (Halo_2) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/halo-2/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `text/Halo_2/halo2.wms` (476 lines), `text/Halo_2/halo2.js` (1295 lines). Bitmaps and 7 sounds in `skins/Halo_2/` (204 files). Line numbers refer to the text copies.

---

## 1. Identity

| Field | Value |
|---|---|
| title | "Halo 2 Combat Media Player" |
| author | "TheSkinsFactory.com" (header comment: The Skins Factory, theskinsfactory.com, info@theskinsfactory.com, "Halo 2") |
| copyright | "© 2004, Microsoft Corporation. All Rights Reserved." |
| theme id / version | none; script checks for **WMP 10+** |
| scriptFile | `halo2.js` (every view) |
| preview tagline (preview.png) | "HALO 2 — COMBAT MEDIA PLAYER — Windows Media Player 10 Evolved. — Created by The Skins Factory" |

### Views (in file order)

| id | Size (min) | Purpose | Opens | Closes |
|---|---|---|---|---|
| `previewView` (wms 11) | bg `preview.png` 280x348 | Skin-chooser preview. `onload=onLoadSkinPreview()` → size 0x0, clear bg, `checkPlayerVersion()` (js 61-106) | First view | Replaced via `theme.currentViewID` |
| `upgradeView` (wms 14-43) | 406x209 (min 406x209), resizable | "This skin is designed to work with Windows Media Player 10 and Windows XP, you are currently using version: Windows Media Player N" + download link | `checkPlayerVersion()` when `parseInt(player.versionInfo)` is 7, 8 or 9 | Its close button → `view.returnToMediaCenter()` |
| `controlView` (wms 46-49) | **no size, no images (invisible)** | Hidden controller: restores child windows, opens the video window, and polls preferences every **100 ms** to open/close/minimize views on behalf of mainView ("remote calls") | `checkPlayerVersion()` for version 10 or anything else (default). `onLoad=onLoadSkin()`, `onClose=onCloseSkin()`, `onKeyPress` hotkeys | Closes itself (= exits the skin) when pref `exitView=="true"` |
| `mainView` (wms 52-156) | **327 x 294** | Main player: Master Chief helmet-ring | Opened by `onLoadSkin()` (js 140). `onLoad=onLoadMain()`, `onClose=onCloseMain()`, `timerInterval=1000 onTimer=introStart()`, `onKeyPress` | Close button sets `exitView=true` → controlView closes the skin |
| `plView` (wms 159-195) | 406x209 (min 406x**265**) resizable | Playlist | Main `btnPl` → pref `remoteCallPl=true` → controlView `toggleView('plView','plViewer')`; restored at startup | Close → `onViewClose('plViewer')`; size saved `plWidth/plHeight` |
| `visView` (wms 198-277) | 406x209 (min 406x209) resizable | Visualization + now-playing overlay + **5-star rating** | `btnVis` → `remoteCallVis`; restored at startup | Close; auto-closes when video plays (js 818-821) |
| `eqView` (wms 280-341) | 406x209 (forced to min on load) | EQ, balance, SRS WOW, crossfade, skin-sound toggle | `btnEq` → `remoteCallEq`; restored at startup | Close |
| `videoView` (wms 344-388) | 406x209 (min 406x207) resizable; snaps to video + (43, 81) | Video | controlView `onChangeControlPlayerState()` when playing/paused media has `ImageSourceWidth>0` and `vidViewer=="false"` (js 210-228) | Close → stops playback; auto-closes for audio |
| `vidRemoteView` (wms 391-414) | 139x224, not resizable | Video settings remote (brightness/contrast/hue/saturation) | Video window's remote button → `remoteCallVidRemote`; re-opened with the video window if it was open last time (`remoteCallVidRemoteStart`, js 991-994) | Close button; controlView closes it when the video window is closed (js 191-194) |
| `infoView` (wms 418-473) | 406x209 → forced to min **406x243** | "Halo 2" info: About the Game (2 pages), Screenshots (9), Web Links | `btnInfo` → `remoteCallInfo`; restored at startup | Close |

Main window: **327 x 294** px.

---

## 2. Look

- `main_back.png` (327x294, magenta keyed): a circular **Master Chief / UNSC armour ring** — olive-green worn metal with bolts, a protruding hinge/vent at the right and a dark grey rubberised "trigger" block at bottom-right (transport). Inside the ring a round **amber visor display**: "VOL" and "SEEK" labels on curved arcs left/right, tiny min/restore/close glyphs at top, "HALO 2" logo in chrome-blue lettering in the middle, and two rows of amber icon buttons below (mute, info, open folder / vis ✱, playlist ≡, EQ bars).
- Volume and seek are **curved amber LED-segment arcs** (`volume.png` 18 frames, `seek.png` 17 frames, plus brighter `_hov` strips) on either side of the visor. Time display is a 4-digit amber segment readout from digit filmstrips (`time_1..4.png`, 19 px digits) with optional minus sign.
- Before the intro opens, the visor is covered by `m_shutter_static.png` (187x168): a **bronze armoured shutter plate** with an embossed Halo "2" emblem.
- Secondary windows share an olive-green armour frame (`f_top_left.png` 190x88 etc.) around a dark amber/brown glass panel; bottom-centre Halo "2" emblem badge (`f_bot_mid.png`). EQ panel (`eq_back.png` 374x167): amber LED-grid band columns, preset arrows, balance strip, "SRS" and speaker pills, two small sliders, with a glass glare overlay (`eq_glare.png`). Video remote (`remote_back.png` 139x224): handheld armoured remote with BRIGHTNESS/CONTRAST/HUE/SATURATION amber sliders and a "2" emblem. Info panels: `c_back.jpg` 364x203 — HALO 2 title, three amber hex buttons (ABOUT THE GAME / SCREEN-SHOTS / WEB LINKS), a targeting reticle and Master Chief art. Idle video window shows `vid_back.jpg` (Master Chief + HALO 2 logo).
- Text colour throughout: amber `#fec017`; overlays use dark brown `#2f1f09` at alpha 200.

---

## 3. States & modes

### 3.1 Shutter (visor cover) — js 9-55
- `shutterSub` (69,55, 187x168, z20, passThrough) shows `m_shutter_static.png` at load; child `shutterStatic` (z19, same image, hidden).
- `mainBackGroup2` (no zIndex → below the shutter) holds the visor UI: metadata, VOL/SEEK labels, volume, logo button, mute/info/open/vis/pl/eq group, seek, time digits. `mainBackGroup1` (z30: shutter button, min/restore/close) and `mainBackGroup3` (z30: transport) are always above.
- **Open** (`toggleShutter` when `shutterStatus` false, or the intro): `shutterSub.backgroundImage="m_shutter_open.gif"`; `shutterStatic.visible=false`; `mainBackGroup2.visible=true`; tooltip ← `locCloseShutter` "Close Shutter"; sound `shutter_close.wav` (sic — names are swapped).
- **Close**: `shutterSub.backgroundImage="m_shutter_close.gif"`; `shutterStatic.visible=true` (must stay *under* the GIF until it ends); `mainBackGroup2.visible=false`; tooltip ← "Open Shutter"; sound `shutter_open.wav`.
- Both GIFs (187x168, 34 frames, authored **1.0 s** each: open `[7×4, 20, 1×7, 2×5, 10, 1×9, 10, 1×6]` cs; close is the reverse; ≈3.0 s if 1 cs frames are clamped to 100 ms) end on a **100 % transparent frame**, revealing the live visor (open) or the static plate (close).
- Shutter button: `btnShutter` (238,17) 27x27 on the ring's top-right.

### 3.2 Time display mode — js 310-356
Click any time digit → `SetTimeShowState()` toggles `seekStatus`: elapsed (dash hidden, tooltip "Click to show remaining time") ↔ remaining (`timeDash` "−" shown, digits = duration − position, tooltip "Click to show elapsed time"). Persisted in pref `seekStatus` (inverted on load, then toggled once, js 245-256; saved on close).

### 3.3 Visualization window overlays — js 952-982
- `visMeta` (artist / title, top-left) and `visRating` (stars, top-right) are alpha 200 overlays; moving the mouse over the vis or the rating area → `showVisElements()` (alphaBlendTo 200, 200 ms); mouse out → `hideVisElements()` (alphaBlendTo 0, 400 ms) **only when media is open**.
- `visName` (bottom bar, effect – preset name): `setVisEffectsText()` fades it in (200 ms) and sets `view.timerInterval=6000` → `hideVisEffectsText()` fades out (500 ms) and stops the timer. Triggered on load, effect change, hovering or clicking prev/next.

### 3.4 Info view navigation — js 1193-1293
Menu (3 big buttons) → section:
| Section | infoMode | pages (`c_sub_<mode>_<n>.jpg`, 364x203) | Nav |
|---|---|---|---|
| About The Game | 1 | 2 (story text pages) | prev ‹ (62,188) · "Return To Menu" (109,188) · next › (241,188) |
| Screenshots | 2 | 9 game screenshots | buttons shifted right: prev (97,188) · return (144,188) · next (276,188) |
| Web Links | 3 | 1 (+ clickable `link1` buttongroup appears after the fade completes) | return only |
| (hidden) "bleh" | 4 | none exist | unreachable (`showInfo(...,4)` never called) |
Page change: `infoSub.alphaBlend=50` → set image → `alphaBlendTo(255,400)` (cross-fade over the previous page); `onEndAlphaBlend=endAlphaBlend()` copies the image to `menuBack` so the next fade starts from it, and shows `link1` on the links page. Prev disabled on page 1, next disabled on the last page. Return → menu buttons back, `infoSub` fades to 0 (500 ms), `link1` hidden.

### 3.5 EQ SRS state — js 681-755
SRS off: speaker image, "TRUBASS", "WOW EFFECT", "SRS" labels dimmed to alpha 70 (instant on load, 300 ms on toggle) and the TruBass/WOW sliders hidden; SRS on: labels fade to 255 (300 ms) and sliders shown.

### 3.6 Video size modes — js 1034-1099
`vidSnapper` "true" → window = video × `mediacenter.videoZoom` + (43, 81); manual resize → `vidSnapper=false`, size saved (`videoWidth/videoHeight`), zoom tooltip "Click To Set Video Size". Zoom cycles 75 → 100 → 150 → 200 → 75 % (from user-sized: 50 → 100). Idle: `vidBack` fades in (600 ms), window resets to 406x208.

### 3.7 Child window restoration
`onLoadSkin()` (js 113-142) restores pl/eq/vis/info views from prefs, then opens mainView. Video remote re-opens with the video window if it was open last time.

---

## 4. Intro / outro & animations

### 4.1 Startup timeline
1. `previewView` → `checkPlayerVersion()`: WMP 7/8/9 → `upgradeView`; else → `controlView`.
2. `controlView.onLoadSkin()`: prefs `vidViewer=false`, `exitView=false`, `infoStart=false`; restore pl/eq/vis/info windows; `theme.openView('mainView')`. Its 100 ms timer starts polling (first tick runs `onChangeControlPlayerState()` once).
3. `mainView.onLoadMain()` (js 234-258): `volume.value = player.settings.volume`; `loadSoundPref()` (pref `soundFX` defaults to "true"); `exitView=false`; metadata; time-display mode restored. Visor is covered by the bronze shutter plate.
4. **t = 1 s** (`timerInterval=1000`, `introStart()`):
   - If `soundFX=="true"` (first tick): play **`shutter_intro.wav` (17.3 s)**, set `timerInterval=8000`.
   - **t = 9 s**: shutter opens (`m_shutter_open.gif`, visor UI shown), tooltip "Close Shutter", pref `infoStart=true`, timer stopped. (The intro sound keeps playing until ≈ t = 18.3 s.)
   - If skin sounds are off: the shutter opens at **t = 1 s**, silently.
   - The intro open does **not** play `shutter_close.wav`.
5. From now on, opening the info window plays `imode.wav` (29.7 s).

### 4.2 Animations
- Shutter GIFs (see §3.1).
- **VOL / SEEK label glow**: `lblVol` (107,76, `vol_text_hov.gif` 35x29) and `lblSeek` (188,76, `seek_text_hov.gif` 36x38) start at alpha 0; hovering the volume / seek arc → `alphaBlendTo(255,200)`; leaving → `alphaBlendTo(0,200)`. The GIFs are 10 frames × 40 ms, **looping forever** — a flickering amber glow on the word.
- Volume / seek arcs swap to brighter `volume_hov.png` / `seek_hov.png` filmstrips on hover (customSlider `hoverImage`).
- Vis overlays fade (200/400/500 ms), info page cross-fades (400 ms, 500 ms back to menu), SRS label dim/brighten (300 ms), idle video art fade-in (600 ms).
- All buttons are static PNG state swaps (no GIF transitions).

---

## 5. Sounds

Played via `checkSoundPref(file)` (js 303-307) → `theme.playSound(file)` only if pref `soundFX=="true"` (default "true"). All files are 8-bit unsigned PCM, stereo, 44.1 kHz.

| File | Duration | When |
|---|---|---|
| `shutter_intro.wav` | **17.34 s** | Startup, 1 s after mainView loads, if skin sounds are on (js 13-17) |
| `shutter_open.wav` | 1.51 s | When the user **closes** the shutter (js 43) — names swapped |
| `shutter_close.wav` | 1.51 s | When the user **opens** the shutter (js 53) |
| `logo.wav` | 3.28 s | Clicking the HALO 2 logo in the visor (also launches http://www.halo2.com) (wms 80) |
| `window.wav` | 1.01 s | Main buttons that toggle windows: vis, playlist, EQ (wms 86-88). Not the info button. |
| `imode.wav` | **29.69 s** (music) | When the info window loads **after** the intro finished (`infoStart=="true"`, js 1184-1187) — i.e. any user-opened info window; not when restored at startup |
| `button.wav` | 0.48 s | Open file (main); transport play/prev/stop/next/pause; playlist shuffle/repeat; vis prev/next; EQ reset/crossfade/sound-toggle/prev/next/SRS/speaker; video zoom & remote buttons |

No sound for mute, info button click itself, min/restore/close, sliders, nav buttons, link clicks, window close buttons.
**Mute setting**: `btnSoundFx` in the EQ window (top bar, `view.width−77`, 3; `eq_fx_*`), sticky; `down` initialised by `jscript:if('false'==theme.loadPreference('soundFX')) btnSoundFx.down=true;` (down = sounds OFF); tooltips "Turn Off Skin Sounds" (up) / "Turn On Skin Sounds" (down); `toggleSkinFx()` flips the pref. Its own `button.wav` plays before the toggle (so turning sounds off clicks, turning them on is silent).

---

## 6. Controls map

### mainView (absolute coordinates)
| Control | Pos / size | Images | Action | Tooltip |
|---|---|---|---|---|
| `btnShutter` | 238,17 · 27x27 | m_shutter_no/hov/do.png | `toggleShutter()` | "Close Shutter" (static attr) → dynamic Open/Close |
| Minimize | 140,72 · 15x17 | m_min_* | `theme.savePreference('minimizeView','true')` → controlView calls `view.minimize()` within 100 ms | Minimize |
| Restore | 155,72 · 16x17 | m_full_* | `view.returnToMediaCenter()` | Return To Full Mode |
| Close | 171,72 · 15x17 | m_close_* | `theme.savePreference('exitView','true')` → controlView `view.close()` (exits skin) | Close |
| `metadata` | 103,115 · 118x30 | 8pt bold Tahoma `#fec017`, centred, scrolling (80/2), passThrough | `updateMetadata()` | |
| `lblVol` / `lblSeek` | 107,76 / 188,76 | glow GIFs, disabled buttons, alpha 0 | fade on hover of the sliders | |
| `volume` customSlider | 83,66 · 47x108 | `volume.png` 846x108 = **18 frames**, hover `volume_hov.png`, map `volume_map.png` (gray 0..255; pure-blue `#0000ff` pixels = outside the arc) | `player.settings.volume`; change → tooltip = numeric volume, unmute; mouse-up → `toolTip='Volume'`; arrows: Right/Up +5, Left/Down −5 (+unmute) | Volume |
| HALO 2 logo button | 107,129 · 113x23 (z10) | m_logo_no/hov.png | `logo.wav` + `player.launchURL('http://www.halo2.com')` | Halo 2 |
| Settings `buttongroup` (map `m_set_map.png` 118x53) | 94,160 | m_set_no/hov/do.png | `#0000ff` (1-50, 0-22) **mute** sticky, down = `wmpprop:player.settings.mute` · `#0033ff` (51-75, 0-16) **info** → pref `remoteCallInfo` · `#0066ff` (76-117, 0-16) **open file** (button.wav, `openMediaFile('file')`) · `#0099ff` (lower-left ✱) **vis** (window.wav, `remoteCallVis`) · `#00ccff` (≡) **playlist** (window.wav, `remoteCallPl`) · `#00ffff` (bars) **EQ** (window.wav, `remoteCallEq`) | Mute/Sound; Show/Hide Halo 2 Information; Open Media File; Show/Hide Visualizations; Show/Hide Playlist; Show/Hide Equalizer |
| `seek` customSlider | 198,66 · 47x102 | `seek.png` 799x102 = **17 frames**, hover `seek_hov.png`, map `seek_map.png` | max = duration; value from `currentPosition_onchange`; `value_onchange=drawSeekDigits(value)` (digits follow the slider, incl. while dragging); `onPositionChange=updateSeekToolTip()` ("m:ss / duration", hours if needed); mouse-up seeks and resets tooltip; arrows ±10 s (Left/Down back, Right/Up forward, capped at duration; only when media open) | Seek |
| Time digits | group at 121,97: `timeDash` 121 (9x13), `time1` 128, `time2` 144, `timeSign` ":" 159, `time3` 165, `time4` 180 (each a 190x13 0-9 filmstrip in a 19x13 clip, shifted by `left = -digit*19`) | time_1..4.png, time_dash.png, time_sign.png | click → `SetTimeShowState()` | Click to show remaining / elapsed time |
| Transport `buttongroup` (map `m_trans_map.png` 99x98) | 205,172 | m_trans_no/hov/do.png | `#0000ff` big centre **play** · `#0033ff` lower-left **prev** · `#0066ff` lower-middle **stop** · `#0099ff` upper-right **next**; each plays button.wav | |
| Pause `buttongroup` (map `m_pause_map.png` 68x66) | 215,182 | m_pause_* | pause (button.wav); visible = `wmpenabled:player.controls.pause` (overlays play) | |
| `locSub` hidden texts | — | string table via `toolTip`: Show/Hide Playlist, Equalizer, Visualizations, Halo 2 Information; time tooltips; Open/Close Shutter | | |

### plView
Shuffle (23,3) / repeat (53,3) 24x22 sticky (`pl_shuff_*`, `pl_repeat_*`; `down="jscript:player.settings.getMode(...)"`; button.wav; synced by `<player modeChange=onShuffRepeatModeChange()>`); close (w−47,3) → `onViewClose('plViewer')`; playlist `playlist1` in `plFrame` (22,34, w−43 x h−81): columns `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;duration=Length;`, `leftStatus="Selected: %SelectedDuration%"`, `rightStatus="Total Time: %duration%"`, `backgroundImage="gradient"` (not a file); colours set in `onLoadPl` (js 641-669): bg `#2e2e2e`, text `#fec017`, playing `#000000` on `#fec017`, disabled `#666666`, status text `#fec017` on `#000000`, selected `#2e2e2e` on `#a0a0a0`, unfocused selection `#a0a0a0` on `#2e2e2e`; column modes 0 AutosizeData, 1 Stretches, 2-4 AutosizeHeader; resize grip (w−32,h−37) 32x32 → `view.size('bottomright')` or **arrows ±20 px**.

### visView
Prev (23,3) / next (53,3) → button.wav, `visEffects.previous()/next()`, `setVisEffectsText()` (also on hover); close; resize grip + arrows. `visFrame` (20,30, w−40 x h−49) black with: `visEffects` (`effectCanGoFullScreen=false`, type two-way with mediacenter); `visMeta` (`visArtist` 12pt, `visAlbum` 14pt bold — actually the track **name**); `visRating` 100x49: an invisible full-size hover button, 5 × `autoRate` (vis_star_auto.png, z30), 5 × `blankRate` (vis_star_off → hover vis_star_on, z31, click `rateSong('10'|'40'|'60'|'80'|'99')`, tooltips "1 Star"…"5 Stars"), 5 × `rate` (vis_star_on → hover vis_star_hov, z33), `visRateText` ("Rating" / "Rate Song" / "Rated" / "Auto Rated"), `emptyRate` (vis_star_big.png, shown when the playlist is empty, with "There are no items in playlist"); `visName` bottom bar.

### eqView (absolute; panel `eq_back.png` at 16,25, glare overlay `eq_glare.png` z22 passThrough)
| Control | Pos | Action / binding | Tooltip |
|---|---|---|---|
| Reset | 23,3 | button.wav; `eq.reset(); player.settings.balance=0; setPresetText()` | Reset Equalizer |
| Crossfade | 53,3 sticky, down = `eq.crossFade` | button.wav; `eq.crossFade = !eq.crossFade; eq.crossFadeWindow=7000` | Turn On/Off Crossfading |
| Skin sounds `btnSoundFx` | w−77,3 | see §5 | Turn Off/On Skin Sounds |
| Close | w−47,3 | `onViewClose('eqViewer')` | Close |
| Prev / next preset | 36,46 / 198,46 (16x16) | button.wav; `eq.previousPreset()/nextPreset(); setPresetText()` | Previous/Next Equalizer Preset |
| `presetText` | 82,44 | image `eq_<eq.currentPreset>.png` (80x9 amber pixel-font names): 0 Default, 1 Rock, 2 Rap, 3 Grunge, 4 Metal, 5 Dance, 6 Techno, 7 Country, 8 Jazz, 9 Acoustic, 10 Folk, 11 New Age, 12 Classical, 13 Blues, 14 Oldies, 15 Reggae, 16 Opera, 17 Swing, 18 Speech, 19 Music 56K, 20 Music 28K, 21 Custom; tooltip `wmpprop:eq.currentPresetTitle` | |
| `eq1..eq10` customSliders | abs x 37,54,72,90,108,126,144,162,180,198; y 67; `eq_slider.png` 224x78 = **14 frames**, hover `eq_slider_hov.png`, map `eq_slider_map.png` 16x78 | `eq.gainLevelN` −14..14, then `setPresetText()`; arrows ±1 via `eval("eq.gainLevel"+n+"++")` | 31hz … 16khz |
| `balance` customslider | 287,58 · 78x9 (`balance_slider.png` 78x117 = 13 frames) | `player.settings.balance` −100..100, tooltip = value; arrows ±10 | Balance |
| SRS button | 235,84 · 150x24 sticky, down = `eq.enhancedAudio` | button.wav; `setSrsEffect()` | Turn On/Off SRS WOW Effects |
| Speaker button | 235,113 · 150x24 (enabled = enhancedAudio) | button.wav; `toggleSpeaker()` cycles `eq.speakerSize` 0→1→2→0 and sets `speakerText.image="speaker_N.png"` | Next Speaker Size |
| `speakerText` | 295,119 | speaker_0 "HEADPHONES", speaker_1 "NORMAL SPEAKERS", speaker_2 "LARGE SPEAKERS"; tooltip `eq.currentSpeakerName` | |
| `truBass` / `wowEffect` customsliders | 103,157 / 291,157 · 79x9 (`srs_slider.png` 79x126 = 14 frames) | `onPositionChange` → `eq.truBassLevel` / `eq.wowLevel` 0..100; arrows ±6; hidden when SRS off | TruBass / WOW Effect |
| Labels | `trubass_text.png` 39,156; `wow_text.png` 204,156; `srs_text.png` 295,91; `balance_text.png` 295,44 | disabled image buttons | |

### videoView
`btnZoom` (23,3) → button.wav, `onVideoZoom()`, tooltip "Change Video Size - Current: N% - Next: M%" / "Click To Set Video Size"; `btnRemote` (53,3) → button.wav, pref `remoteCallVidRemote` (controlView toggles the remote), hover tooltip "Show/Hide Video Settings"; close (w−47,3) → `onViewClose('vidViewer')` (always stops playback); `vidBack` (17,27, `vid_back.jpg`, z30) idle art; `videoWin` in `videoFrame` (22,34, w−43 x h−81); resize grip (w−32,h−37) → `view.size` + `onVidSetSize()`, arrows.

### vidRemoteView (139x224)
Close (92,2) → `onViewClose('vidRemoteViewer')`; reset labels as buttons at (28, 36/75/111/147), 84x11 (`vid_bright/contrast/hue/sat_no/_hov.png`) → set that `vidset.*` to 0 ("Reset Brightness" …); customsliders (32, 51/90/126/162) using `balance_slider.png` / map, −127..127, arrows ±20; `enabled="wmpprop:videoFrame.visible"` refers to an element in **another view** (unresolvable — treat as enabled).

### infoView (406x243)
| Control | Pos | Action | Tooltip |
|---|---|---|---|
| Menu `buttongroup` `menuBackButtons` (c_menu_no/hov/do.jpg 177x149, map rows) | 21,74 | `#0000ff` rows 0-50 → `showInfo('true','true',1)`; `#0033ff` 52-96 → `showInfo('true','true',2)`; `#0066ff` 97-148 → `showInfo('true','false',3)` | About The Game / Screenshots / Web Links |
| `link1` buttongroup (c_link_1_no/hov.jpg 193x100) | 104,74 (links page only) | `#0000ff` → http://www.halo2.com · `#0033ff` → http://go.microsoft.com/fwlink/?LinkId=20219 · `#0066ff` → http://www.xbox.com · `#0099ff` → http://www.bungie.net | Halo 2 / Enjoy Music & Video with Windows Media Player / Xbox.com / Bungie Studios |
| `navPrev` / `navNext` | 62,188 / 241,188 (screenshots: 97 / 276); 28x30 with disabled images | `infoNavPrev(navGo--)` / `infoNavNext(navGo++)` | Previous / Next |
| Return to menu | 109,188 (screenshots: 144) · 117x30 | `showInfo('false','false',0)` | Return To Menu |
| Close | w−47,3 | `onViewClose('infoViewer')` | Close |

### upgradeView
Close (w−47,3) → `returnToMediaCenter()`; texts in amber; `mpVersion` "Windows Media Player N"; clickable text "Download Windows Media 10 for Windows XP" → http://go.microsoft.com/fwlink/?LinkID=16350 (tooltip wrongly says "Download Windows Media 9 Series at WindowsMedia.com"; hover underline); "Close the skin to return to Full Mode".

---

## 7. Media features

- **Metadata** (js 358-396): on status change (media open): `"<status> - <author> - <name>"`; on playlist change: `"<author> - <name>"` (only if not yet open). Scrolls if wider than 118 px.
- **Time**: custom digit display, elapsed or remaining (persisted), driven by the seek slider value; seek tooltip with `DurationString`.
- **Playlist**: full window with track numbers, status totals, custom colours.
- **Equalizer**: 10 bands ±14 with graphical preset names (22 images), keyboard nudging, reset (+balance), balance, **SRS WOW** (speaker size images, TruBass, WOW), **crossfade** (7 s), spline tension binding, skin-sound toggle.
- **Visualization**: dedicated window with `effects`, prev/next, effect-name toast, now-playing overlay, **user rating** (`setItemInfo("UserRating", 10/40/60/80/99)`) and **auto-rating** display (`UserEffectiveRating × 0.05` rounded → 1-5 stars).
- **Video**: auto-opening window, idle art, zoom cycle, snap-to-video, persisted size, stop-on-close, detachable video-settings remote.
- No CD/burn/library features.

---

## 8. Easter eggs & hidden behaviours

| # | Hidden behaviour | How to trigger | Code |
|---|---|---|---|
| 1 | **Winamp-style hotkeys** in every view incl. the invisible controlView: **Z** previous, **X** play, **C** pause, **V** stop, **B** next, **L** "open file" — but `L` calls `openMediaFile()` with no argument, so it **does nothing** (bug) | Focus any skin window, type the letter | js 584-613; wms 46, 53, 160, 199, 281, 345, 392, 419 |
| 2 | **Cinematic shutter intro**: 17-second "shutter_intro" soundtrack with the visor plate opening at 9 s; instant open if skin sounds are off | Load the skin | js 9-29 |
| 3 | **Manual visor shutter** (bronze Halo "2" plate) with its own (swapped) sounds | Click the round button at the ring's top-right (238,17) | js 33-55 |
| 4 | **HALO 2 logo in the visor is a button**: plays `logo.wav` (3.3 s) and opens halo2.com | Click the logo | wms 80 |
| 5 | **Info mode music**: `imode.wav` (29.7 s) plays whenever the Halo 2 info window is opened after startup | Click the "i" icon | js 1182-1191 |
| 6 | **Click the clock** to switch elapsed/remaining time (minus sign appears), remembered across sessions | Click the digits | js 337-356 |
| 7 | **Glowing VOL / SEEK labels** flicker in when hovering the arcs | Hover volume or seek | wms 73-78, 91-93 |
| 8 | **Star rating** of the current song + "Auto Rated" stars | Hover the top-right of the vis window and click stars | wms 228-253, js 863-950 |
| 9 | **Keyboard everywhere**: seek ±10 s, volume ±5, EQ bands ±1, balance ±10, TruBass/WOW ±6, video sliders ±20, windows resize ±20 px | Focus a control, use arrows | js 479-529, 615-635, 757-785 |
| 10 | **Video remote** pops out as a separate handheld window and reappears next time the video opens | Video window → remote button | wms 361, 391-414, js 988-994 |
| 11 | **Hidden "upgrade" screen** for WMP 7/8/9 showing your player version | Run on WMP < 10 (port: fake `player.versionInfo`) | wms 14-43, js 74-106 |
| 12 | **Preference-based remote control**: main window buttons don't open windows directly — they set prefs polled every 100 ms by the invisible controlView (min/close too) | Architecture | js 151-207 |
| 13 | **Hidden 4th info section** `infoMode 4` ("bleh") with commented `link2/link3` — unreachable, no images | none | js 1239-1244, 1287-1288 |
| 14 | **Removed video drawer**: `toggleVidDrawer()` / `checkVidDrawer()` refer to nonexistent `vidDrawer`, `btnVidDrawer`, images `vid_drawer_do.png` / `vid_drawer_do1.png` (missing); calls commented out | dead code | js 995-1011, 1144-1165 |
| 15 | `toggleEqXfade()` "reserved"; `// DEBUG::DEBUG` early return in video state handler; `btnLogo` commented lines | dead code | js 712-715, 1120 |
| 16 | Controls under the closed shutter are passThrough-reachable before the intro opens (the plate is `passThrough="true"` and `mainBackGroup2` starts visible) — clicking where the volume/seek/buttons are works blind for the first 1-9 s | Click the plate during the intro | wms 70, 137 |

**Unreferenced / odd assets**
- **Unused**: `m_top_no.png`, `m_top_hov.png`, `m_top_do.png` (44x15 combined minimize/restore/close strip — superseded by the separate m_min/m_full/m_close buttons); `pl_back.png` (161x140 dark texture).
- Referenced only in a comment: `pl_dropdown.png`, `pl_dropdown_arrow.png` (wms 188).
- Referenced only through string building: `c_sub_1_1..1_2`, `c_sub_2_1..2_9`, `c_sub_3_1` (`"c_sub_" + infoMode + "_" + navGo + ".jpg"`), `eq_0..eq_21.png` (`'eq_' + eq.currentPreset`), `speaker_0..2.png`.
- Missing: `vid_drawer_do.png`, `vid_drawer_do1.png` (dead code only).

---

## 9. Runtime requirements

- **View management**: `theme.currentViewID` (preview → upgrade/control), `theme.openView/closeView`, a primary view that can be **invisible and sizeless** (controlView), `view.minimize()` / `view.close()` on the primary view minimizing/closing the whole skin, `view.returnToMediaCenter()`, `view.size('bottomright')`, writable `view.width/height`, `minWidth/minHeight`, `view.timerInterval` (writable; 0 stops), `view.backgroundImage`.
- **player**: `versionInfo` (string like "10.0.0.xxxx"; `parseInt` ≥ 10 → normal path), `playState`, `openState`, `status`, `URL`, `fullScreen`, `controls.{play,pause,stop,next,previous,currentPosition,currentPositionString,isAvailable("Stop")}`, `currentMedia.{duration,DurationString,name,ImageSourceWidth,imageSourceWidth,imageSourceHeight,getItemInfo("author"|"UserRating"|"UserEffectiveRating"),setItemInfo("UserRating",v)}`, `currentPlaylist.count`, `settings.{volume,mute,balance,getMode,setMode}`, `launchURL`; events `PlayState_onchange`, `OpenState_onchange`, `status_onChange`, `currentPlaylist_onChange`, `modeChange`, controls `currentPosition_onchange`.
- **theme**: `playSound` (long sounds, likely single-channel), `loadPreference` ("--"), `savePreference` (shared across all views — used as IPC), `openDialog`.
- **mediacenter**: `effectType`, `effectPreset`, `videoZoom`.
- **eq**: `gainLevel1..10`, `currentPreset` (0-21 index, 21 = Custom), `currentPresetTitle`, `previousPreset/nextPreset/reset`, `enhancedAudio`, `speakerSize`, `currentSpeakerName`, `truBassLevel`, `wowLevel`, `crossFade`, `crossFadeWindow`, `enableSplineTension`, `splineTension`.
- **vidset**: brightness/contrast/hue/saturation.
- **effects**: `currentEffectType`, `currentPreset`, `currentEffectTitle`, `currentPresetTitle`, `next/previous`, `effectCanGoFullScreen`, `onMouseMove/onMouseOut`.
- **playlist element**: runtime-writable colours (`backgroundColor`, `foregroundcolor`, `itemPlayingColor`, `itemPlayingBackgroundColor`, `disabledItemColor`, `statusTextColor`, `statusColor`, `itemSelectedBackgroundColor`, `itemSelectedColor`, `itemSelectedBackgroundFocusLostColor`, `itemSelectedFocusLostColor`), `setColumnResizeMode`, `WM/TrackNumber` column, status templates.
- **Element API**: `visible`, `enabled`, `alphaBlend`, `alphaBlendTo(a, ms)` (incl. 0 ms), `onEndAlphaBlend`, `image` (writable on buttons), `backgroundImage`, `left` (time digits), `upToolTip`, `toolTip`, `down`, `value`, `scrolling`, `textWidth`; `customSlider` with `hoverImage`, `onPositionChange`, `value_onchange`, `onMouseOver/Out`, `onKeyDown`.
- **JScript quirks**: `eval()` building element/property names (`eval("speakerText.image='speaker_" + n + ".png'")`, `eval("autoRate" + x + ".visible='true'")`, `eval(id + "+=" + val)`, `eval("eq.gainLevel" + level + "++")`); string `'true'/'false'` to boolean props (coerce!); inline handlers run with the element in scope (`toolTip='Volume'`, `value`, `down`); `jscript:` used as a label inside a handler (`checkSoundPref('logo.wav');jscript:player.launchURL(...)` — valid JS label); globals without `var` (`navGo`, `infoMode`, `navLimit`, `nextZoom`, `seconds`, `frame`, `vol`, `x`); case-insensitive members (`event.keycode`/`keyCode`, `theme.loadpreference`, `player.currentmedia`); case-insensitive attributes (`resizAble`, `onCLose`, `downToolTIp`, `titlebar`); `0==introStatus` with a boolean.
- **Rendering**: magenta keying, `passThrough`, 9-slice frames with alignment (`center` = centred in parent, e.g. `f_bot_mid.png`), `backgroundTiled`, `buttongroup` mapping (overlapping curved regions — exact per-pixel colour), `customSlider` filmstrips (vertical and horizontal) with gray maps where pure blue `#0000ff` marks non-track pixels, `alphaBlend` on subviews with `backgroundColor`, animated GIFs (play once, restart on swap, transparent last frame; looping label glows).
- **Preferences**: `soundFX`, `vidViewer`, `exitView`, `minimizeView`, `infoStart`, `plViewer`, `eqViewer`, `visViewer`, `infoViewer`, `vidRemoteViewer`, `remoteCallPl/Eq/Vis/Info/VidRemote/VidRemoteStart`, `seekStatus`, `plWidth/plHeight`, `visWidth/visHeight`, `videoWidth/videoHeight`, `vidSnapper`.

---

## 10. Web port notes

**Top risks**
1. **Hidden controlView + preference IPC + version gate**: the skin only works if the runtime supports `theme.currentViewID`, an invisible primary view with a 100 ms timer, shared prefs across views, and min/close routed through prefs. Emulate `player.versionInfo = "10.0.0.xxxx"`. In a browser "minimize" can collapse the skin to a dock/tab; "close" should return to the skin carousel.
2. **Long sounds and autoplay**: a 17 s intro and a 30 s info-mode track. Browsers block audio until a user gesture — start the skin from a click (carousel select) so the intro can play; decide whether `theme.playSound` is single-channel (recommended: a new skin sound stops the previous one, as Win32 `PlaySound` does) and duck/never stop the YouTube music. Sounds are 8-bit PCM WAV (fine for browsers; transcoding to OGG/MP3 cuts size).
3. **Features with no YouTube equivalent**: ratings (`UserRating`/`UserEffectiveRating`) → store per track in your DB and compute an "auto" rating from play counts; `eq.currentPreset` index → preset-name images (keep WMP's 21-preset order + Custom = 21); SRS speaker sizes (images say 0 Headphones, 1 Normal, 2 Large); EQ/balance/crossfade/visualization have no audio graph → UI-only plus simulated visuals; video `imageSourceWidth/Height` for snapping (assume 16:9).
- Also: 6 floating windows plus the remote → in-page window manager; dead links (halo2.com, bungie.net, fwlinks) → link resolver/Wayback; shutter GIFs have 1-cs frames (custom GIF player for the authored 1.0 s timing); child `shutterStatic` must render under the parent's GIF during the close animation; `openDialog` → search/picker; `L` hotkey is broken in the original (keep or fix deliberately).

**Library browsing**: two natural homes. (a) The **playlist window** — already has a Track # column, Title/Artist/Album, a dropdown slot (`dropDownVisible`) and status totals; use the dropdown or a breadcrumb for Artist ▸ Album and the list for songs. (b) The **info window's menu system** (three big hex buttons, cross-fading pages, prev/next and "Return To Menu") maps cleanly to a Halo-styled Artist → Album → Song drill-down; add it as a 4th menu entry (the code even has an unused `infoMode 4` slot) without removing About/Screenshots/Web Links.

---

## Port notes

Hand-port in `components/skins/halo-2/`: `index.tsx` (window state, sounds, prefs), `main-view.tsx`, `side-views.tsx` (playlist, visualization, equalizer), `info-view.tsx`, `frame.tsx` (shared armour frame, close button, resize grip), `extras.tsx` (local kit gaps).

Album window: the shared armour frame (`frame.tsx`: slices, × and resize grip) with the visualization window's ◀ ▶ buttons in the shuffle / repeat slots, which flip between the info page and the zoomed cover (`side-views.tsx` `AlbumView`), 406×300 (min 406×265; 406 is the frame's design width) left of the visor, level with it (where the closed-by-default vis and info windows also open), opened by clicking the visor's scrolling metadata. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- Main window: armour ring, visor UI (metadata marquee, volume and seek arcs with hover strips, logo, six-button settings group, clock), transport + pause overlay, shutter button, minimize / Return To Full Mode / close (→ `windowManager`).
- Intro: `introStart()` and `toggleShutter()` ported statement for statement, gated on `powered`. The bronze plate shows until the first click, then 1 s later `shutter_intro.wav` starts and the plate opens at 9 s (no sound and 1 s with skin sounds off). The plate is passThrough and the visor UI is visible under it from the start, so the controls work blind during the intro (§8 #16). If you click the shutter button during the intro, `shutterStatus` desyncs as in the original and the next click replays the opening.
- The clock's subview has zIndex 30, absolute for a subview, so the digits draw over the plate during the intro. That follows the engine semantics but wasn't checked against real WMP.
- Side windows: playlist (the music library, open by default, size remembered), visualization (effect-name toast for 6 s, now-playing and rating overlays that fade on mouse-out with media open, size remembered), equalizer (10 bands, preset-name images `eq_N.png`, balance, SRS WOW with 300 ms label dimming, speaker sizes, TruBass/WOW, crossfade, skin-sound toggle), info (About The Game 2 pages, Screenshots 9, Web Links 4 Wayback links, 400 ms cross-fades, nav enable rules). Window open state persists (`plViewer`/`eqViewer`/`visViewer`/`infoViewer`).
- Sounds as in §5, all through the `soundFX` preference.
- Compact layout: one side window at a time under the main window.

**Easter eggs and how to trigger them**
1. **Shortened intro** (TheSkinsFactory's note): open the EQ and click the "wavelength" icon (top bar, left of close) to turn skin sounds off. The next time the skin loads, the plate opens after 1 s with no soundtrack instead of after 9 s. The button's own click plays before the toggle, so turning sounds off clicks and turning them on is silent.
2. **Cinematic intro**: 17 s `shutter_intro.wav`, plate opens at 9 s.
3. **Manual shutter**: round button at the ring's top-right, with the original's swapped sounds.
4. **HALO 2 logo**: plays `logo.wav` and opens halo2.com's 2004 Wayback snapshot.
5. **Info-mode music**: `imode.wav` (30 s) when the info window is opened after the intro. Windows restored at startup stay silent.
6. **Clock**: click to switch elapsed/remaining (minus sign), remembered. On a first run (no preference) it starts on *remaining* time, because `onLoadMain()` inverts the default and toggles once.
7. **VOL / SEEK labels**: hover an arc and its looping flicker GIF fades in (200 ms); the arc also swaps to its bright strip.
8. **Star ratings**: hover the vis window's top right and click 1-5 stars ("Rated"), stored per song.
9. **Keyboard**: Z/X/C/V/B transport anywhere; arrows on focused sliders (volume ±5 and any key unmutes, seek ±10 s, EQ ±1, balance ±10, TruBass/WOW ±6) and on resize grips (±20 px). **L** does nothing, as in the original (`openMediaFile()` without its argument).

**Deviations**
- Main-window buttons act directly instead of through the invisible controlView's 100 ms preference polling.
- No upgradeView (WMP version gate), video window or video-settings remote (video only), file-open dialog ("Open Media File" opens the library).
- `UserEffectiveRating` (auto rating) has no play history to come from, so it equals the user rating. Unrated songs show "Rate Song" and no auto stars.
- Sounds overlap (kit `useSkinSounds`). If WMP's `theme.playSound` was single-channel like Win32 `PlaySound`, clicking a button would have cut off the intro or `imode.wav`; that wasn't verified, so it isn't emulated.
- The vis effect name is centred in its bar. The `<text>` has `horizontalAlignment="center"` but no width; at its literal left it would sit half under the frame.
- The vis frame art is passThrough, so a transparent drag ring over its border keeps the window draggable.

**Not verified**: sound timing by ear (the browser pane was muted/hidden), the clock-over-plate z-order against real WMP, and touch on a phone.
