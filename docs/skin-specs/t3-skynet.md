# T3 — "T3: Skynet Media Player" WMP skin (TheSkinsFactory, 2003)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/t3-skynet/source/` (`t3.wms`, 495 lines; `t3.js`, 948 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 151 images (16 animated GIFs), 12 hit maps, 4 slider maps, 5 WAVs (`public/skins/t3-skynet/`, manifest `components/skins/t3-skynet/assets.gen.ts`).

Early (spring 2003, file dates 2003-04-04 … 04-30) TSF movie-promo template, a sibling of Half-Life 2: the controller-less variant (no `controlView` mailbox, views are opened directly with `theme.openView` from button handlers), a **sticky "shutter" toggle** over a round screen, a **real mini mode**, a 9-slice frame shared by the playlist / vis / video / info windows, and a "content mode" info window promoting the film *Terminator 3: Rise of the Machines* (released 2 July 2003).

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `T3: Skynet Media Player` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `TM and (c) 2003 C2 and its related entities. All rights reserved. Private use only. Sale, duplication, or other transfer of this material is strictly prohibited.` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / T3" (wms:1-7, js:1-7) |

**Main window: 317 × 330** (`mainView`, `main_back.png` 317×330, magenta-keyed). Preview `preview.png` 316×328 (the closed state).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `versionView` (wms:11-12) | bg `preview.png` | 0×0 | chooser thumbnail + version gate: `checkPlayerVersion()` (js:9-31) zeroes itself, then `currentViewID = "upgradeView"` for WMP 7/8, else `"mainView"` | WMP | – |
| `upgradeView` (wms:15-47) | 279×245, min 414×237 | 414×237 | "This skin is designed to work with Windows Media Player 9 Series, you are currently using version: Windows Media Player N", link "Download Windows Media Player 9 Series" → `go.microsoft.com/fwlink/?LinkID=16350`, "Close the skin to return to Full Mode"; frame close = Return To Full Mode | WMP 7/8 only | × |
| `mainView` (wms:49-148) | 317×330 | 317×330 | main player (Skynet/T-X head with a round screen); `timerInterval=1000`, `onTimer=introTimer()` | always / "Return To Main Skin Mode" | Close, mini switch |
| `miniView` (wms:150-199) | 400×81 | 400×81 | mini mode bar | mini switch (`toggleModes('miniView')`) | Close, return button |
| `eqView` (wms:202-247) | 414×237, fixed | 414×237 | EQ + SRS + balance + skin-sound toggle | EQ button (main / mini) | its × / toggle |
| `plView` (wms:250-293) | 279×245, min 414×237, resizable | saved `plWidth/plHeight` else **414×237** | playlist | ☰ button | × / toggle |
| `visView` (wms:296-339) | 279×245, min 279×210, resizable | saved `visWidth/visHeight` else **279×210** | visualizations; `timerInterval=6000`, `onTimer=hideVisText()` | ✲ button | × / toggle / auto-close on video |
| `videoView` (wms:342-414) | 279×363, min 279×300 | video×zoom + (47,184); idle 437×363 | video + slide-out video-settings drawer | **auto** when video plays | × (**stops playback**) / auto-close for audio |
| `infoView` (wms:417-493) | 279×245, min 461×302 | forced **461×302** (`loadInfoPrefs`, js:859-865) | "T3 Information" content mode | the "i" button | × / toggle |

No controller view: `toggleView(name, prefId)` (js:489-496) closes the view if its pref is "true" (saving "false"), else opens it; every view's `onLoad` saves its `xxxViewer` pref "true"; `closeView(id)` (js:498-506) saves "false" and closes (and stops playback for `vidViewer`). `loadMainPrefs()` (js:535-552) reopens pl/eq/vis/info on main load.

---

## 2. Look

- **Main window**: the head of a gunmetal/chrome endoskeleton with blue LED lighting: a large round **screen** in the middle, a ribbed **seek arc** on the lower left (labelled "SEEK + / −"), a ribbed **volume arc** on the right ("VOLUME + / −", blue LED bars), a round **Skynet logo** badge top-left (61,57), a small eye-like **shutter button** top-right (228,105), a blue **arrow switch** at the bottom right (211,260), blue lights on the top-right horn and the bottom.
- **Screen (open)**: a blue LCD-style UI on black: "T3" title, a **digit clock** (`time.png` glyphs) under it, the window buttons arc (⧉ – ×) on the upper left, the mute speaker on the right, a row of four round transport buttons (■ ▶/⏸ ⏮ ⏭), scrolling title under them, a T-800 "mouth" grille animation (`m_idle.gif` / `m_playback.gif`), and bottom arcs with "i / folder" and "III / ☰ / ✲" buttons.
- **Screen (closed)**: a chrome camera-iris shutter (`shutter_static.png`, 157×154, shaped) with a diagonal slit.
- Text colour **#469fe5** (Tahoma 8 bold). Playlist text #b7c0db, playing row white on #469fe5.
- **Secondary windows**: a chrome-pipe 9-slice frame with "T3" stamped in the top-centre piece, black interior, round blue icon buttons top right (⇅ ⟲ shuffle/repeat, ◀ ▶ vis, ⊕ zoom, ⊗ close) and a quarter-disc resize grip.
- **EQ** (`eq_back.png` 414×237): brushed-steel panel with ten **LED bar-graph** sliders (invisible thumbs, lit ticks from the bottom up to the value), ◀/▶ preset buttons, III/waveform/⤨ buttons, a ticked balance scale with a "|||" thumb, two round SRS/speaker buttons, TruBass and WOW LED bars.
- **Info window**: 414×237 content inside the frame (461×302): "TERMINATOR 3 / RISE OF THE MACHINES" key art over a T-X endoskull, menu ABOUT THE STORY / SCENES FROM THE FILM / TRAILER / WEB DESTINATIONS, C-2 / Intermedia / WB logos.
- **Mini mode** (`mini_back.png` 400×81): chrome bar with ■ ⏸ ⏮ ⏭ | ■(open) ✲ III ☰ | "T3" | ← × and a volume knob (left) / seek knob (right), title and time in the middle.

---

## 3. States & modes

### 3.1 The shutter (mainView)

| Layer | Element | Pos / size | z | Images |
|---|---|---|---|---|
| Shutter | `shutterSub` (wms:132) | 82,104 · 157×154, **passThrough** | 33 | `shutter_static.png` (closed, initial), `shutter_open.gif`, `shutter_close.gif` |
| Static under-layer | `shutterStatic` child (wms:133) | same, `visible=false` | | `shutter_static.png` |
| Light chase | `lightAnims` (wms:135) | 50,1 · 254×328, passThrough | 33 | `intro_anim.gif` (once) |
| Display + controls | `mainButtons` (wms:60-111) | full view | 20 | always visible (no "controls hidden" state) |
| Clock digits | subview (wms:113-130) | 115,146 | 30 | `time.png` glyphs |
| Switch | `shutterButton` (wms:107) | 228,105 · 23×23, **sticky** | (in mainButtons) | `m_shutter_no/hov/do.png`; "Close Shutter" / down "Open Shutter" |

`toggleShutter()` (js:59-79), one global `shutterStatus=false`:

| From | Actions |
|---|---|
| open (`shutterStatus=false`) | `shutterSub.bg = shutter_close.gif`; every main control's `tabStop=false`; `shutterButton.down=true`; `shutterStatic.visible=true`; **`close.wav`**; status=true |
| closed (`true`) | `shutterSub.bg = shutter_open.gif`; tabStops back on; `down=false`; `shutterStatic.visible=false`; **`open.wav`**; status=false |

The display is never hidden: closing only covers it, and the shutter is `passThrough`, so **every control under the closed shutter still works** (see §8).

Z-order intent: `shutter_close.gif` ends on the closed iris and `shutter_open.gif` ends on a fully transparent frame. `shutterStatic` (made visible on close) is the parent's child, so literal WMP drawing would put it *over* the close animation and hide it; the designer meant it **under** the GIF (same rule as Half-Life 2).

### 3.2 Mini mode
`toggleModes(id)` (js:48-51): `theme.currentViewID = id; theme.closeView('videoView')`. Main → mini via the arrow switch (wms:98); mini → main via the ← element (wms:175). Side windows stay open. Switching back to main **reloads mainView**, so the whole intro (§4.1) replays and the shutter state resets to open.

### 3.3 Clock mode
`g_fShowTimeElapsed` (js:276) toggled by clicking any clock digit (`SetTimeShowState`, js:304-320): elapsed ↔ **remaining** (`duration − position`), shown with a "−" glyph in front.

### 3.4 Playback "mouth"
`mainPlaybackAnim` (wms:109; 126,213, z22): `m_idle.gif` (33 × 70 ms loop) when Stop is unavailable, `m_playback.gif` (33 × 70 ms loop) while playing (`checkPlayerState`, js:102-129). Paused keeps `m_playback.gif`.

### 3.5 Info window navigation — §4.4. No colour modes.

---

## 4. Intro / animations

### 4.1 Power-up (every mainView load)
1. t=0: shutter closed (`shutter_static.png`); `lightAnims` starts `intro_anim.gif` (254×328, 19 frames, **frame 0 held 3000 ms**, then 18 × 70 ms; plays once): frame 0 paints the seek arc, volume arc, top-right horn light and bottom light **dark**; from 3.0 s the LEDs flicker on in a chase; the last frame is transparent, uncovering the lit lights painted in `main_back.png` (≈4.26 s total).
2. t=1.0 s: `introTimer()` (js:53-57): `shutterSub.bg = shutter_open.gif`, **`open.wav`** (5.64 s), `timerInterval = 0`.
   `shutter_open.gif` (157×154, **80 frames × 100 ms = 8 s**, once): the iris blades rotate and open, a blue Skynet logo appears in the dark screen, fades to a single dot, then a CRT-style line expands into the full blue UI; last frame transparent → live display.

### 4.2 Shutter close (`shutter_close.gif`, 80 × 100 ms = 8 s, once)
The reverse: the UI collapses to a horizontal line and a dot (CRT power-off), the Skynet logo glows, the iris closes; the last frame is the closed iris. **`close.wav`** (5.64 s).

### 4.3 Hover glows
All main-window hover images are **looping** 14-frame GIFs (100 ms, 1.4 s cycle, `loop=0`): `m_top_hov`, `m_stop/play/pause/prev/next_hov`, `m_bot1_hov`, `m_bot2_hov`, `m_mute_hov`, `seek_inc/dec_hov`, `vol_inc/dec_hov` — a pulsing blue glow while hovered. Static PNG hovers elsewhere (`m_logo_hov`, `m_shutter_hov`, `m_switch_hov`, mini, EQ, frame buttons).

### 4.4 Info window pages (no fades; instant swaps)
`showInfo(menu, nav, infoGo)` (js:876-915) + `infoNavNext/Prev` (js:919-927) + `navCheck` (js:929-948):

| Section | Menu entry (tooltip) | Pages | Extras |
|---|---|---|---|
| 1 | ABOUT THE STORY ("About The Story") | `c_sub_1_1..6` (synopsis, production notes, "released domestically on July 2, 2003 by Warner Bros. Pictures") | nav ◀ ▶ |
| 2 | SCENES FROM THE FILM ("Scenes From The Film") | `c_sub_2_1..7` (film stills: T-850 damaged face, John & Kate, T-X in the corridor, T-850 on the bike, John Connor, T-1 robot, T-X with glowing eyes) | nav |
| 3 | TRAILER ("Trailer") | `c_sub_3_1` | `infoTrailer1` hotspots (§6), no nav |
| 4 | WEB DESTINATIONS ("Web Destinations") | `c_sub_4_1`, `c_sub_4_2` | page 1 `infoLink`, page 2 `infoLink2` (**fan art**), nav |
| 0 | "MENU" button (`infoMenuBack`, "Return To Menu") | back to `c_back.jpg` menu | hides overlays |

`navCheck`: page 1 → prev disabled / next enabled; page = limit → next disabled / prev enabled (`infoMode==infoMode` is a tautology); else both enabled. Buttons call `infoNavPrev(navGo--)` / `infoNavNext(navGo++)` (the post-increment runs before the body, so the new page shows).

### 4.5 Vis caption — shown with "Effect: Preset" on prev/next (`displayVisText`, js:681-685), hidden by the 6 s view timer (`hideVisText`, js:687-690). Both write `visView.timerInterval` (a view id, not a script object; see HL2 §8.12).

### 4.6 Video drawer — `toggleVidDrawer` (js:835-845) `moveTo(0, view.height-120 | -240, 500)` (video only; not ported).

---

## 5. Sounds

`checkSoundPref(file)` (js:42-46) plays only when pref `soundFX == "true"` (defaulted to "true" by `loadSoundPrefValue`, js:35-40, on every main load).

| File | Length | When |
|---|---|---|
| `open.wav` | 5.64 s | shutter opens: intro at 1.0 s (js:55) and "Open Shutter" (js:76) |
| `close.wav` | 5.64 s | "Close Shutter" (js:68) |
| `buton.wav` | **11 ms** click | transport (stop/play/pause/prev/next, main and mini), mute, seek ±, volume ±, Minimize (main only), EQ prev/next preset, EQ settings & SRS groups (group `onClick`), playlist shuffle/repeat group, vis prev/next group, video zoom/drawer |
| `window.wav` | 0.39 s | info, open file, EQ/playlist/vis toggles (main: `mainSet3` group onClick; mini: per element) |
| `skynet.wav` | 0.16 s | **Skynet logo** click (wms:66) |

Not sounded: Return To Full Mode, Close, mini switch / return, shutter button (it has its own open/close sounds), clock, sliders.

**Skin-sound toggle**: EQ settings group element #0033ff (wms:208; 247,45 + waveform icon): sticky, **down = sounds on** (`down` set at load if `soundFX=="true"`), tooltips "Turn On Skin Sounds" / "Turn Off Skin Sounds" → `toggleSkinFx()` (js:574-580).

---

## 6. Controls map

### mainView (`mainButtons`, z20, unless noted)
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `metadata` text | 118,196 · 85×30 | Tahoma 8 bold #469fe5, centred, scrolling 80 ms / 2 px, passThrough | §7 |
| `time` text | 96,320 · 100 | Arial Narrow 9 bold black, **`visible=false`** forever | dead |
| `mainLogoLink` (Skynet badge) | 61,57 · 46×46 | `m_logo_no/hov/do.png` | `skynet.wav` + `launchURL('http://www.terminator3.com')`, "Visit The Terminator 3 Website" |
| `seek` customSlider | 51,165 · 73×113 | `seek.png` 1898×113 = **26 frames**, `seek_map.png` | max = duration; `value_onchange = DrawTimeNormalView(value)` (clock follows the drag); mouse-up seeks; tooltip "Seek" → "m:ss / duration" while dragging; `seekKey` |
| `seekIncButton` / `seekDecButton` | 87,172 / 102,218 · 11×11 | `seek_inc_*`, `seek_dec_*` | `buton.wav`; `seekInc()` / `seekDec()` (js:260-274): ±10 s, clamps to 0 and **jumps to 1000 s once past 900 s** |
| `mainSet1` | 89,118 · 44×50 | `m_top_no.png`, `m_top_hov.gif`, `m_top_do.png`, map `m_top_map.png` | #0000ff "Return To Full Mode"; #0033ff **"Minmize"** (sic) + `buton.wav`; #0066ff "Close" |
| `stopButton` | 100,167 · 28×26 | `m_stop_*` | `buton.wav`; stop |
| `playButton` / `pauseButton` | 129,163 · 34×34 | `m_play_*` / `m_pause_*`; pause `visible=wmpenabled:pause` | `buton.wav`; play / pause |
| `prevButton` / `nextButton` | 164,166 / 193,166 · 28×27 | `m_prev_*` / `m_next_*` | `buton.wav`; previous / next |
| `mainSet2` | 113,219 · 37×31 | `m_bot1_*`, map | #0000ff "i" `infoButton` → `window.wav` + toggle infoView ("Show/Hide T3 Information"); #0033ff folder → `window.wav` + `openFile()` "Open Media File" |
| `mainSet3` | 175,205 · 49×44 | `m_bot2_*`, map; group `onClick` = `window.wav` | #0000ff III → eqView; #0033ff ☰ → plView; #0066ff ✲ → visView (Show/Hide tooltips via `updateToolTip`) |
| mini switch | 211,260 · 21×21 | `m_switch_*` | `toggleModes('miniView')` "Switch To Mini Mode" |
| `mute` | 194,141 · 20×20 | `m_mute_no`, hover `m_mute_hov.gif`, down `m_mute_do`, **hoverDown `m_mute_do_hov.png`** | sticky; `buton.wav`; toggle mute; "Mute"/"Sound" |
| `volIncButton` / `volDecButton` | 217,146 / 221,194 · 11×11 | `vol_inc_*`, `vol_dec_*` | `buton.wav`; ±5 (clamped 0/100), unmute |
| `volume` customSlider | 224,128 · 47×128 | `vol.png` 1222×128 = **26 frames**, `vol_map.png` | volume; tooltip shows the number while changing, "Volume" on mouse-up; unmutes; `volKey` |
| `shutterButton` | 228,105 · 23×23 | §3.1 | `toggleShutter()` |
| `mainPlaybackAnim` | 126,213 · 67×35, z22 | §3.4 | – |
| Clock (z30) | 115,146: sign 0, digits 14 / 28 / 47 / 61, each 14×15 | `time.png` 168×15: glyphs 0-9, blank (140), "−" (154) | click any → `SetTimeShowState()`; digits positioned by `DrawTimeNormalView` (js:278-302) |

### miniView (400×81)
| Control | Pos | Action |
|---|---|---|
| `metadata2` | 78,44 · 200 | as main (`updateMetadata2`, js:200-238) |
| `time2` | 283,44 · 60, right | `currentPositionString`, Tahoma 8 bold #469fe5 |
| stop (art `mini_prev_*`, a ■) | 27,11 | `buton.wav`; stop |
| pause | 52,7, z3 | `mini_pause_*`; visible while pausable |
| `mini_set` group | 52,7 · 324×31 | #0000ff ▶ play, #0033ff ⏮, #0066ff ⏭ (`buton.wav`); #0099ff open file, #00ccff vis, #00ffff EQ, #00ffcc playlist (`window.wav`); #00ff99 "Return To Main Skin Mode"; #00ff66 "Close" |
| `volume2` knob | 25,43 · 27×27 | `vol_mini.png` 21 frames, `vol_map_mini.png` |
| mute | 54,41 | `mini_mute_*`, sticky |
| `seek2` knob | 348,43 · 27×27 | `seek_mini.png` 21 frames, `seek_map_mini.png`; mouse-up seeks |

### eqView (children of `eq_back.png`)
| Control | Pos | Action |
|---|---|---|
| × | 362,11 | `closeView('eqViewer')` |
| settings group (`eq_settings_*`, 131×29; group `onClick` = `buton.wav`) | 247,45 | #0000ff III "Reset Equalizer" (`eq.reset(); balance=0`); #0033ff waveform = skin sounds (§5); #0066ff ⤨ crossfade (sticky, window 7000) |
| SRS group (`eq_srs_*` + `eq_srs_dis.png`, 38×62; `buton.wav`) | 235,128 | #0000ff SRS WOW toggle (sticky); #0033ff "Next Speaker Size" (`toggleSpeaker`, js:582-587), enabled = enhancedAudio |
| `eq1..eq10` | x 45+17n, y 48 · 14×116 | thumb `eq_thumb.png` (**fully transparent**), `foregroundImage eq_slider.png` revealed from the bottom to the value (`slide=false`), borderSize 4, −14..14, tooltips 31hz…16khz |
| ◀ / ▶ | 28,164 / 190,164 | `buton.wav`; previous / next preset |
| `eqPresetText` | 73,171 · 108 | preset title, centred |
| `balance` | 257,93 · 108×14 | thumb `eq_thumb_3.png` ("|||"), no fill, −100..100; tooltip shows the value while changing |
| `truBass` / `wowEffect` | 86,196 / 279,196 · 106×14 | invisible thumbs, fills `eq_slider_2` / `eq_slider_3`, 0..100, enabled = enhancedAudio |
| Labels (Tahoma 8 bold #469fe5) | 287,78 "Balance"; 275,136 "SRS WOW Effects"; 275,169 speaker name; 206,197 "WOW Effect"; 36,197 "TruBass" | right-justified ones have no width, so they sit at their `left` |

### plView / visView / infoView frame (9-slice, W×H)
`f_top_left` (0,0), `f_left_s` (0,53, tiled, H−106 tall), `f_bot_left` (0,H−53), `f_bot_s` tiled from the bottom-centre's left for W/2, `f_bot_right` (W−130,H−53), `f_right_s` (W−55,53), `f_top_right` (W−55,0), `f_top_s` (49×102) tiled from the top-centre's left for W/2+10, `f_top_center` (113×53, centred), `f_bot_center` (186×53, centred), plus z3 fillers `f_top_s_2` (79,0; 4+W−279 wide) and `f_bot_s_2` (30,H−53; 17+W−279). Interior `#000` at 24,43 · W−47×H−66. Close × at W−51,11; resize grip `f_resize.png` at W−23,H−24 ("Resize - Use Mouse or Arrow Keys", `viewResizer` ±20 px).

| View | Top-right group (W−108,11; map `pl_set_map.png`; group `buton.wav`) | Content |
|---|---|---|
| plView | `pl_set_*`: #0000ff shuffle, #0033ff repeat (sticky, synced by `modeChange`) | `playlist1`: bg #000, fg #b7c0db, playing #fff on #469fe5, disabled #556382, columns #/Title/Artist/Album/Type/Length, `dropDownVisible` with `pl_dropdown.png` / `pl_dropdown_back.png`, status "Selected: …" / "Total Time: …" |
| visView | `vis_set_*`: #0000ff "Previous Visualization", #0033ff "Next Visualization" | `visEffects` + caption (Verdana 8 bold white, bottom 20 px) |
| infoView | – | `menuBack` (24,43; `c_back.jpg` 414×237) with `c_menu_*` group (0,58 · 250×128) and the WB shield (289,190) → `http://www.wbmovies.com` "Warner Bros. Online: Movies"; `infoSub` page layer; `infoTrailer1` (+45,+54; `c_trailer_1_*`): #00ccff WMP 9 logo → `go.microsoft.com/fwlink/?LinkID=16349`, #0000ff 500K / #0033ff 300K / #0066ff 100K / #0099ff 56K → `raincloud.warnerbros.com/wbmovies/terminator3/skin/trailer_{500,300,100,56}.asx`; `infoLink` (+23,+54; `c_link_*`): Terminator 3 Website (`www.terminator3.com`), Terminator 3 Forum (`/forum`), "Do Amazing Things With Windows XP" (`go.microsoft.com/fwlink/?LinkID=16348`); `infoLink2` (+45,+111; `c_link2_*`): **"Terminator 3 Fan Art: 1-4"** (`terminator3.com/email_receiver/?cid=1352&ct=4`, `1356&ct=4`, `1394&ct=5`, `1371&ct=5`, all `&atf=false`); `infoMenuBack` "MENU" (+18,+211); `infoNavSub` (+334,+211; `c_nav_*` + `c_nav_dis.png`) |

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:160-198): on `status` change with media open: `"<status> - <author> - <name>"`; on playlist change (not open): `"<author> - <name>"`; scrolls when wider than the box. Same duplicate-title bug as HL2 if the playlist changes while open.
- **Time**: the 4-digit glyph clock (mm:ss, minutes wrap past 99), elapsed or remaining; the mini mode uses a plain text `currentPositionString`. `DrawTimeNormalView` returns early while the playlist is empty, so the clock reads 00:00 until something loads.
- **Seek/volume**: arcs (custom sliders), tiny ± buttons, arrow keys on focused arcs (`volKey` js:443-464: Right/Up +5, Left/Down −5, always unmutes; `seekKey` js:466-485: Left/Down −10 s, Right/Up +10 s with the same 900→1000 s jump).
- **Playlist**: native playlist with drop-down, shuffle/repeat. `addToPlaylist` / `delFromPlaylist` (js:626-636) exist but nothing calls them.
- **EQ**: 10 bands, presets, reset (+balance), crossfade, SRS WOW, speaker size, TruBass, WOW, balance.
- **Vis**: effects bound to `mediacenter.effectType/effectPreset`.
- **Video**: auto-opens for video (`checkPlayerState`, js:107-120; `vidCheck` pref), zoom 75/100/150/200 % (`videoZoom`, js:744-759), drawer with brightness/contrast/hue/saturation (click a label or Enter resets it). Closing it stops playback.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Two-part power-up on every main load** (§4.1): the LED arcs sit dark for 3 s and then flicker on (`intro_anim.gif`), while the chrome iris opens at 1 s into a Skynet logo and a CRT power-on of the blue UI (`shutter_open.gif` + `open.wav`). Trigger: load the skin, or return from mini mode.
2. **Shutter button** (the small eye at 228,105, wms:107): sticky toggle. "Close Shutter" plays the CRT power-off → Skynet logo → iris close with `close.wav`; "Open Shutter" replays the power-up. Nothing else changes: the display keeps running under the iris.
3. **Blind controls under the closed shutter**: the shutter is `passThrough` (wms:132) and `toggleShutter` only clears `tabStop`, so play/stop/prev/next, mute, the clock, seek ±, info/open and EQ/PL/vis buttons under the iris all still work when clicked "through" it (their hover glows are hidden behind the iris). Keyboard focus skips them.
4. **Shutter race at start-up**: `introTimer` (1 s) and the button share `shutterSub`. Clicking the (enabled) button within the first second plays the close animation and marks the shutter closed (static iris on); the timer then plays the 8 s opening anyway (with `open.wav` over `close.wav`), and when it ends on its transparent frame the static iris left on by the close shows again: the screen "opens" only to end closed, button down ("Open Shutter"). Clicking during the 8 s opening restarts from the close animation's first frame (a full UI frame), a visible jump.
5. **Skynet logo badge** (61,57): plays `skynet.wav` (0.16 s) and opens www.terminator3.com.
6. **Clickable clock**: clicking any digit switches between elapsed and **remaining** time; remaining shows a "−" glyph in the blank slot at 115,146 (wms:113-130, js:304-320). The digits are positioned image strips (`time1..4.left = −digit × 14`), so the clock **follows the seek arc while you drag it** (`value_onchange`, wms:70) — a scrub preview. Minutes ≥ 100 show the 11th/12th glyphs (blank, "−") or nothing.
7. **Seek ± quirk**: `seekInc` / `seekKey` jump to exactly **1000 s (16:40) once past 900 s**, so on long tracks "Seek Forward" can never pass 16:40 (js:260-266, 476-482).
8. **Mini mode** (arrow switch at 211,260): a 400×81 bar with knob sliders; "Return To Main Skin Mode" reloads the main view and replays the intro.
9. **Info window** ("i" button): 6 story pages, 7 film stills, a trailer page and two web pages. Hidden extras:
   - **Fan art**: Web Destinations has a **second page** behind the ▶ arrow, "TERMINATOR 3 FAN CREATED ART" with four globe links to terminator3.com's `email_receiver` pages (wms:473-480, js:941-947).
   - **Trailer bitrates**: 500K / 300K / 100K / 56K `.asx` streams on raincloud.warnerbros.com, plus the Windows Media Player 9 Series logo link (wms:455-463).
   - **WB shield** on the menu page (289,190) → www.wbmovies.com (wms:447).
10. **Winamp hotkeys** in every view (`viewHotKeys`, js:333-360; `event.keycode`): 122/90 `z`/`Z` previous, 120/88 `x`/`X` play, 99/67 `c`/`C` pause, 118/86 `v`/`V` stop, 98/66 `b`/`B` next, 108/76 **`l`/`L` open file**.
11. **Keyboard on focused controls**: volume arc ±5, seek arc ±10 s (§7); resize grips: arrows ±20 px (37 left = narrower, 38 up = shorter, 39 right = wider, 40 down = taller); video drawer labels reset on Enter (keyCode 13).
12. **Hidden skin-sound toggle**: the waveform button in the EQ (down = on).
13. **Live tooltips**: volume shows the numeric value while it changes and "Volume" again on release; seek shows "m:ss / total" while dragged and "Seek" on release; balance shows its value; Show/Hide tooltips are recomputed on hover.
14. **Upgrade screen** for WMP 7/8 (wms:15-47): a framed "This skin is designed to work with Windows Media Player 9 Series…" message reporting the running version, with a download link. Unreachable on WMP 9+.
15. **Dead code / leftovers**:
    - `time` text (wms:63) is `visible=false` and never shown; `addToPlaylist` / `delFromPlaylist` / `updateEqToolTip` / `saveMainPrefs` are never called or empty; `checkPlayerStateMini`'s Stop branch is empty.
    - **Unreferenced images**: `numbers.bmp` (byte-identical source of `time.png`), `pl_set_no/hov/do.gif` (an earlier 66×29 rectangular shuffle/repeat strip in the EQ-button style, replaced by the round `pl_set_*.png`). `c_sub_*` pages are built at run time (`"c_sub_" + infoMode + "_" + navGo + ".jpg"`).
    - Tooltip typo **"Minmize"** (wms:76). Mini stop button uses `mini_prev_*` art (a ■).
    - `menuBack.visible = !menu` with `menu` a *string* is always false (`!'false'` is false); harmless because case 0 sets it true again.
16. **Video auto-handling**: video media opens the video window and closes the vis window; closing the video window stops playback; `vidCheck` keeps the video window coming back while playing.

---

## 9. Runtime requirements

- No controller view; views open/close each other directly (`theme.openView/closeView`, prefs `plViewer/eqViewer/visViewer/infoViewer/vidViewer/vidCheck`, `soundFX`, `plWidth/plHeight`, `visWidth/visHeight`, `videoWidth/videoHeight`, `vidSnapper`, `drawerStatus`).
- `theme.currentViewID` for version gating and mini mode (reloads the target view, rerunning `onLoad`).
- `view.timerInterval` set to 0 from `ontimer`; `subview.backgroundImage` set to one-shot GIFs (restart on each assignment).
- Buttons in clipped 14×15 subviews with negative `left` (glyph strips), `tabStop`, `disabledImage`.
- `slider` with an invisible thumb and `foregroundImage` + `slide="false"` (reveal from min to the thumb).
- `customSlider` with knob-shaped (angular) position maps (mini) and arc maps (main).
- `buttongroup` with a group-level `onClick` (sound) plus element handlers.
- `player.versionInfo`, `player.launchURL`, `theme.openDialog`, `theme.playSound`, `eq.*`, `mediacenter.*`, `vidset.*`.
- Fonts: Tahoma 8 bold, Verdana 7/8, Arial Narrow 9 (dead text).
- Every image magenta-keyed (`transparencyColor="#ff00ff"`).

---

## 10. Web-port notes

1. **Intro timing**: gate both `intro_anim.gif` and the 1 s shutter timer on the first click (`powered`); until then show frame 0 of the light chase (dark LEDs) and the closed iris, like the preview.
2. **Shutter z-order**: static iris under the GIFs.
3. **EQ bar sliders need a "reveal" slider** (foreground clipped from the min end to the thumb, thumb invisible); the kit's `Slider` tiles the track over its whole length.
4. Clock digits: render each 14×15 cell as a background-position into `time.png`; out-of-range digits draw nothing.
5. Dead links: terminator3.com, wbmovies.com, the raincloud trailer streams and the fwlinks → Internet Archive snapshots.
6. `openDialog` (folder button, mini open, `L`) → the library (playlist window).
7. Video window, upgrade view and version gate: leave out (audio-only, always "WMP 9").

---

## Port notes

Ported 2026-12-01 to `components/skins/t3-skynet/` (`index.tsx`, `main-view.tsx`, `mini-view.tsx`, `side-views.tsx`, `info-view.tsx`, `frame.tsx`, `extras.tsx`).

Album window: the chrome-pipe frame (`frame.tsx`: ×, resize grip) with the visualization window's ◀ ▶ set flipping between the info page and the zoomed cover (`side-views.tsx` `AlbumView`), 340×300 (min 279×245, the frame's authored size) left of the main window (where the closed-by-default vis window also opens), opened by clicking the main window's scrolling metadata. Full mode only: the mini player's text doesn't toggle it, and the window stays put across mode switches like the other side windows. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- Main window (317×330) with every control, hover GIF, pressed and sticky state; mini mode (400×81) with the knob sliders; playlist (library), visualization, EQ and info windows on the shared 12-slice frame (pl and vis resizable with mouse or arrow keys on the grip). Open windows persist (`plViewer`, `eqViewer`, `visViewer`, `infoViewer`; the playlist starts open because it is the library).
- Intro, gated on the first click: closed iris + dark LEDs until then; on power-up the light chase starts and `introTimer` opens the iris 1 s later with `open.wav`. Returning from mini mode remounts the main view and replays it.
- `toggleShutter` statement for statement (`shutterStatus` ref, sticky button, static iris under the GIFs, `open.wav` / `close.wav`). The shutter layer is click-through, so the controls under the closed iris still work.
- The glyph clock (`DrawTimeNormalView` arithmetic, out-of-range digits draw nothing), its elapsed/remaining toggle on click, and the clock following the seek arc while dragging.
- Seek ± / volume ± buttons and arrow keys with the original clamps, including the 900 s → 1000 s jump.
- Sounds: `buton.wav`, `window.wav`, `skynet.wav`, `open.wav`, `close.wav` exactly where §5 lists them, honouring the EQ's skin-sound button (pref `soundFX`, default on, down = on).
- Info window: `showInfo` / `navCheck` state machine (instant page swaps), trailer page, Web Destinations page 2 (fan art), WB shield. All 2003 URLs go to `https://web.archive.org/web/2003/<url>`.
- Hotkeys Z X C V B and L (L opens the library) on every view.
- EQ: ten LED-bar bands, presets, reset (+ balance), crossfade, SRS WOW, speaker size, TruBass / WOW, balance with its numeric tooltip.

**Easter eggs implemented (how to trigger)**
1. Power-up: click anywhere on the page; or Switch To Mini Mode (arrow, bottom right) then the ← in the mini bar.
2. Shutter: the small round "eye" at the top right of the screen. Close it, then click where the play button was: playback still starts.
3. Start-up race: click the eye within one second of powering on: the iris plays its opening and ends closed, button down.
4. Skynet badge (top left): `skynet.wav` + the archived terminator3.com.
5. Clock: click the digits for remaining time ("−").
6. Seek Forward (the tiny "+" by the seek arc) past 15:00 jumps to 16:40.
7. Info ("i" under the transport) → Web Destinations → ▶ for the fan-art page; Trailer for the bitrate links; WB shield on the menu.
8. Hidden skin-sound switch: the waveform button in the EQ.

**Deviations**
- Video window, WMP 7/8 upgrade view and version gate left out; the file-open dialog maps to the library.
- `tabStop` changes while the shutter is closed aren't reproduced (the kit buttons are always focusable).
- The playlist's themed drop-down art (`pl_dropdown*.png`) isn't used; the kit's select is coloured instead. Saved window sizes (`plWidth`…) aren't persisted.
- Window placement is mine (WMP used its own defaults); the mini bar opens at the main window's top, centred on it.
- The vis caption shows "Effect: Preset" for 6 s after a change (HL2 convention) rather than until the next tick of a free-running 6 s timer.

**Kit gaps worked around locally**: `extras.tsx` `FillSlider` (slider `foregroundImage` revealed from min to the thumb, for the invisible-thumb LED bars).

**Not verified**: compact (phone) layout; sound playback by ear; exact hit shapes of the knob sliders in mini mode; the archived URLs' content (terminator3.com, raincloud trailers, fwlinks).

### Kit migration

`extras.tsx` is gone: `FillSlider` is the kit `WmpSlider` with `snap="none" thumbSize="base" keys="none" dragEmptyRange slide={false} fillFollows="value"` (`LED_SLIDER` in `side-views.tsx`); deliberately not the kit `Slider`, whose disabled dimming would dim the lit ticks (the old one dimmed only the invisible thumbs). The clock uses `components/wmp/digits` `seekDigits` / `DigitCell` (same arithmetic; out-of-range digits still slide the strip out of the window), and the archived 2003 links use `links` `openArchived`. Kept local: the frame and its resize grip (its arrow keys don't preventDefault, unlike the kit `ResizeGrip`).
