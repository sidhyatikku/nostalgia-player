# Batman_Begins — "Batman Begins" WMP skin (TheSkinsFactory, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/batman-begins/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files analysed: `batman.wms` (545 lines), `batman.js` (2250 lines), `preview.js` (14 lines). Assets: 592 images (154 intro frames in `png8/`, 75 shutter frames in `shutter/`, 45+15 radar frames in `runtime/`, 108 hover frames in `hover/`, 8 animated GIFs), 6 hit maps, 2 slider maps, 6 sounds. `docs/skin-history.md` has no entry for this skin (nothing documented online was found), so everything below comes from the code.

Same TheSkinsFactory controller-view + preference-mailbox template as Half-Life 2 (`docs/skin-specs/half-life-2.md`), in its 2005 form: the main window is driven by **one 50 ms view timer** that plays a 154-frame intro, a 75-frame shutter, a radar sweep on the dome and every icon's hover glow, all by assigning numbered PNGs to `backgroundImage`/`image`. The script is a descendant of the Catwoman (2004) skin's and carries a lot of its dead code (§8.15).

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Batman Begins` (wms:10) |
| author | `TheSkinsFactory.com` |
| copyright | `TM and © DC COMICS.  ©2005 Warner Bros Entertainment Inc. ` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Batman Begins" (wms:1-7, js:1-7) |

**Main window: 339 × 374** (`mainView`, wms:20). `main_back.png` 339×374 with real alpha (magenta-keyed, `mainBack transparencyColor="#ff00ff"`); `preview.png` 339×374 shows the closed state (bat emblem on the dome, orange transport lights).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `previewView` (wms:12) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadSkinPreview()` (preview.js) → `theme.currentViewID="controlView"` | WMP | – |
| `controlView` (wms:14-17) | – | invisible | controller: `onLoadSkin()` (js:293-328) saves `vidViewer=false`, `exitView=false`, reopens pl/eq/vis/info (and a non-existent `metaView`) whose `xxxViewer` pref is "true", opens `mainView`; `timerInterval=100` → `checkRemoteViewStatus()` (js:338-404) polls the mailboxes; hidden `<video>`; auto-opens `videoView` for video media (js:407-425) | theme load | `exitView` |
| `mainView` (wms:20-135) | 339×374 | 339×374 | the gadget: a bronze four-armed bat-device around a black glass dome | always | Close (`exitView`) |
| `plView` (wms:200-304) | 358×239, min 468×239, resizable | saved `plWidth/plHeight` else 468×239; height capped at 500 (js:1036 "fix a listbox issue") | playlist + media-library listbox + search + CD rip | dome ☰ icon → `remoteCallPl` | × / toggle |
| `visView` (wms:307-390) | 358×239, min 369×239, resizable | saved `visWidth/visHeight` else 369×239 | visualization with metadata + star-rating overlay | dome ✲ icon → `remoteCallVis` | × / toggle / auto-close for video |
| `eqView` (wms:138-197) | 358×239, min 389 | forced 389×239 (`onLoadEq`, js:1601); no grip | EQ, balance, SRS, skin-sound toggle, crossfade | dome III icon → `remoteCallEq` | × / toggle |
| `videoView` (wms:393-441) | 358×239, min 358×239 | video × zoom + (58,57) | video, zoom, remote button | **auto** for video media | × (**stops playback**) |
| `vidRemoteView` (wms:444-474) | 192×239 | | brightness/contrast/saturation/hue ("video remote") | video window's remote button → `remoteCallVidRemote` | × ; auto-closed when the video window closes (js:387-390) |
| `infoView` (wms:477-543) | 358×239, min 405×434 | forced 405×434 (`onLoadInfo`, js:2147-2151); no grip | "Batman Begins Information": About the Story / Gallery / Trailer / Web Destinations | dome ⓘ icon → `remoteCallInfo` | × / toggle |

Mailbox protocol identical to HL2: buttons save `remoteCallXxx="true"`; the 100 ms controller timer calls `toggleView(view, pref)` (js:895-904) and resets the mailbox; each view's onLoad saves `xxxViewer=true`; `onViewClose(id)` (js:906-916) saves "false" and closes (stops playback for `vidViewer`). Minimize/Close from the main view go through `minimizeView` / `exitView` prefs.

---

## 2. Look

- **Main window**: a brushed-bronze four-armed "bat-gadget" (X-shaped armour plate with four hex bolts) clamped over a black rubber ring with two orange-lit fins at the top. In the centre a **black glass dome** with a dot-matrix LCD look: top row of tiny icons (shutter ◎, ⧉ return-to-full, – minimize, × close), an `88:88:88` digit clock, a dim bat silhouette, ◎ radar icon at left, ◁| mute at right, and a bottom icon row (ⓘ info, III EQ, ☰ playlist, 🗀 open, ✲ vis). Seek and volume are two **arcs of orange dots** hugging the dome's left and right inner edges (31-frame film strips, `seek.png` / `volume.png` 837×95, each frame 27×95).
- Black rubber transport pads around the rim: ◀◀ rewind (upper left), |◀ previous (left), ■ stop and ▶ play/❚❚ pause (bottom), ▶| next (right), ▶▶ fast-forward (upper right). Orange-lit glyphs; animated hover GIFs (10 frames × 100 ms, looping) make them throb.
- Dome text: amber **#FFBA05** (metadata, Arial 8); LCD digits are bitmap strips (`time_1..6.png`, "0123456789" in 15 px cells).
- **Closed state** (`preview.png` / `shutter_f75`): the dome turns into a glossy black lens with the gold **Batman Begins bat emblem** and a tiny "power" button (`m_shutter_on_*`) under it.
- **Secondary windows**: rectangular dark gunmetal frames with bronze corner caps, a black inner pane and "BATMAN BEGINS" spaced capitals engraved in the top bar (`f_top_center.png`). Small black square buttons with amber glyphs at top-left (⇄ shuffle, ↻ repeat, CD rip / ◀ ▶) and an amber × at top-right; bronze resize corner at bottom-right (pl / vis only).
- Text everywhere else in amber **#F59D05** (Arial/Tahoma/Verdana 8); disabled SRS labels **#7E5207**.
- **EQ** (`eq_back.png` 336×188): dark panel with a "100…-100" scale, ten channels whose **orange fill grows from the bottom up to the thumb** (`slide="false"` foreground reveal, a separate `eq_slider_N.png` + `_hov` per band), balance thumb channel, SRS/TruBass/WOW section.
- **Info window** (`c_back.jpg` 350×381): the film poster (Batman silhouette over Gotham, bat logo, "BATMAN BEGINS / JUNE 15") with a gold menu "ABOUT THE STORY / GALLERY / TRAILER / WEB DESTINATIONS", DC and WB bullets at the bottom.

---

## 3. States & modes

### 3.1 Main view layers (z order)

| Layer | Element | Pos / size | z | Notes |
|---|---|---|---|---|
| Background | `mainBack` (wms:29) | full view | 0 | `backgroundImage=""` initially; the timer assigns intro frames → `main_back.png` → shutter frames |
| Radar | `mainRuntime` (wms:30) | 103,108 · 134×125 | 0 (after mainBack) | `visible=false` until the intro ends; frames `runtime/start_f1..15`, `runtime/loop_f1..45`; faded by play state (§3.3) |
| Dome controls | `mainBackGroup1` (wms:32-98) | full view | 5 | metadata, shutter/full/min/close icons, seek, radar toggle, bat-logo button, mute, volume, info/EQ/pl/open/vis icons, clock (z 22) |
| Transport | `mainBackGroup2` (wms:99-109) | full view | 10 | rew, prev, stop, play/pause, next, ffw |
| Open-shutter | `mainBackGroup3` (wms:110-112) | full view | 10 | the "power" button under the bat emblem |

All three groups start `visible=false`.

### 3.2 Main timer state machine (`onViewTimer`, js:22-224)

`mainView timerInterval="500"` (wms:21). Script state (js:10-19): `frameCount=0`, `introStatus=0`, `soundStatus=false`, `playStatus=false`, `frameLoop=0`, `shutterCount=0`, `buttonCount=0`. Prefs used as state: `runtime` (`loop`/`start`/`idle`), `runtimeEnd` (`end`/`idle`), `shutter` (`true`/`false`/`idle`), `button` (hovered button id or `idle`). `onLoadMain()` (js:432-449) resets `runtime=loop`, `runtimeEnd=idle`, `shutter=idle`.

**Intro branch** (`!introStatus`):
1. If `frameCount==154 || player.playState==3 || player.openState==12` → `mainBack = main_back.png`, `mainRuntime.visible=true`, interval 50, `introStatus=true`, groups 1 and 2 visible, `frameCount=154`, return. (**Intro skip**, §8.2.)
2. First tick only: `wings.wav`.
3. `frameCount++`; `mainBack = "png8/intro_f"+frameCount+".png"`; interval 50.
4. Frame 42: `whoosh.wav`; 61: interval 100; 69: interval 100; 79: `whoosh.wav`; 105: `intro2.wav`; 127: `boom.wav`.

**Running branch** (every 50 ms forever):
1. First tick: `onChangeMainPlayerState()`.
2. Radar (§3.3).
3. Shutter (§3.4).
4. Hover glow (§4.3): `buttonCount` cycles 1..9; the button whose id is in the `button` pref gets `image = "hover/<name>_f0"+buttonCount+".png"`.

### 3.3 Radar (`mainRuntime`)

- `runtime=="loop"`: if `runtimeEnd=="end" && frameLoop>=30` → `frameLoop++`, show `loop_f<frameLoop>`; at 45 → `loop_f45`, `frameLoop=0`, `runtime=idle`, `runtimeEnd=idle`, `btnRadar.enabled=true`, return. Else if `frameLoop==30` → 0. Then `frameLoop++`, show `loop_f<frameLoop>`. So the sweep loops frames 1..30 (1.5 s per revolution); a stop request finishes the current revolution and then plays the fade-out tail 31..45.
- `runtime=="start"`: `frameLoop++`, show `start_f<frameLoop>`; at 15 → `frameLoop=0`, `runtime=loop`, `btnRadar.enabled=true`.
- `runtime=="idle"`: frame stays (loop_f45, an empty dome).
- Opacity (`onChangeMainPlayerState`, js:482-517): paused → `alphaBlendTo(0,500)` if the dome is open; playing → `alphaBlendTo(255,500)`; Stop unavailable → `alphaBlendTo(0,500)` if the dome is open. **The sweep is only visible while playing.**
- `toggleRadar()` (js:238-258), button `btnRadar` (113,174, sticky, `button.wav`): disables itself; if `runtime=="idle"` → `runtime=start`, `down=false`, downImage `m_radar_do.png`; else → `runtime=loop`, `runtimeEnd=end`, `down=true`, downImage **`m_radar_on.png`** (lit). Tooltips "Turn Off Radar" (up) / "Turn On Radar" (down). Not persisted: every load starts with the radar on.

### 3.4 Shutter (`closeShutter` / `openShutter`, js:260-274)

| Trigger | Action | Timer work |
|---|---|---|
| `btnShutter` (137,116, "Close Shutter", `button.wav`) | `shutter=true`; hide group 1, group 2, radar | `shutterCount++` → `shutter/shutter_f<n>`; n=10 `boom.wav`; n=30 `intro2.wav`; n=75 → `shutter=idle`, show groups 3 and 2 |
| Open-shutter button (149,198, `m_shutter_on_no.png` / hover GIF / down, "Open Shutter", `button.wav`) | `shutter=false`; hide groups 3 and 2 | `shutterCount--` → `shutter_f<n>`; n=55 `intro2.wav`; n=30 `boom.wav`; n=1 → `main_back.png`, show groups 1, 2, radar, `shutter=idle`, `onChangeMainPlayerState()` |

Close: 75 × 50 ms = 3.75 s (display dims, dome goes black, splits, bat emblem rises, transport lights blink on). Open: 74 frames = 3.7 s reversed. While closed the transport (group 2) works. The radar keeps running underneath while hidden.

### 3.5 Elapsed / remaining clock

Six 15×24 clip boxes each holding a 150×24 digit strip, in a subview at (121,140) z 22: `time5` (0), `time6` (15) hours, colon strip (28, 42 px with two colons), `time1` (34) / `time2` (49) minutes, `time3` (68) / `time4` (83) seconds. `drawSeekDigits(seconds)` (js:593-625) on every `seek.value` change (bound to `controls.currentPosition`): offsets `left = -digit*15`. `time5` is never set (commented out, js:620-623) so it always shows "0"; minutes tens are taken mod 6. Remaining mode (`seekStatus=="true"`): `duration - position`. Returns early when the playlist is empty.

`SetTimeShowState()` (js:628-650): clicking any digit or the colon toggles and persists `seekStatus`; tooltips "Click to show remaining time" / "Click to show elapsed time". The intended "−" indicator `timeDash` is inside a `visible="false"` subview with `image=""` (wms:68-70), so **remaining mode has no visual cue** beyond the numbers.

### 3.6 No colour themes, no mini mode.

---

## 4. Intro/outro & animations

### 4.1 Intro (every main-view load), ≈ 8.3 s
t=0 nothing (mainBack empty) → t=0.5 s first frame + `wings.wav` (4.7 s). Frames 1..154 at 50 ms (frames 61 and 69 hold 100 ms):
- 1-40: the gadget sits closed (bat emblem) and starts tilting back;
- ~45-55: it flips edge-on and over (`whoosh.wav` at 42 ≈ 2.6 s);
- ~56-62: the dome shows a spinning **DC Comics bullet** (orange, then yellow);
- ~65-75: dark dome, then the **Warner Bros. shield** glows and fades;
- ~79: flips edge-on again (`whoosh.wav` at 79 ≈ 4.5 s) and lands showing the bat emblem;
- 105: `intro2.wav` (2.8 s) — the emblem retracts, the dome goes glossy black with an orange scan line;
- 127: `boom.wav` (2.2 s) — the LCD powers on, digits and icons light up;
- 154 → `main_back.png`, controls appear, radar begins (fading out at once unless something plays).

### 4.2 Shutter close/open — §3.4. Radar — §3.3.

### 4.3 Hover glows
- Dome icons (shutter, full, min, close, radar, mute, logo, info, eq, pl, open, vis): `onMouseOver="onButtonHover(id)"` saves the `button` pref; the 50 ms timer cycles `hover/<name>_f01..f09.png` (450 ms pulse, dim → bright → dim, looping) while hovered; `onButtonOut` resets `image` to `m_<name>_no.png`. A sticky button that is down shows its down image, so its glow is invisible.
- Transport + open-shutter: looping GIF hovers (`m_*_hov.gif`, 10 × 100 ms). Their `onMouseOver` sets `button=idle` (stops any icon glow).
- The **bat logo** (`btnLogo`, 116,163, 106×41) has a fully transparent `m_logo_no.png`: the button is invisible until hovered, when the dot-matrix bat pulses gold (`hover/logo_f0N`); pressed shows a solid gold bat.

### 4.4 Vis window overlays (js:1918-1941)
- Effect name strip (`visName`, bottom 20 px, alpha 0): `alphaBlendTo(255,200)` while the mouse moves over / focuses prev/next; `alphaBlendTo(0,500)` on mouse-out/blur.
- Metadata + rating strip (`visMeta`, `visRating`, top 44 px, alpha 255): `alphaBlendTo(255,200)` on mouse move over the visualization or rating; `alphaBlendTo(0,400)` on mouse-out (only when media is open).

### 4.5 Info pages
`showInfo(menu, nav, section)` (js:2159-2203): `menuBack.backgroundImage="c_back.jpg"` always; section 0 → menu buttons back, `infoSub.alphaBlendTo(0,500)`, links hidden; sections 1 story (`navLimit 1`), 2 gallery (9), 3 trailer (1), 4 web (1) → `infoNavNext()` (`infoSub.alphaBlend=50`, page `c_sub_<mode>_<navGo>.jpg`, `navCheck()` → `alphaBlendTo(255,400)`). `endAlphaBlend()` (js:2240-2249): shows `link1` (trailer) / `link2` (web) once fully faded in on page 1, and copies the page into `menuBack` (so the next page cross-fades over it). Nav buttons use `infoNavPrev(navGo--)` / `infoNavNext(navGo++)`.

---

## 5. Sounds

`checkSoundPref(file)` (js:587-591) plays only when pref `soundFX=="true"` (defaulted by `loadSoundPref`, js:578-585).

| File | Duration | When |
|---|---|---|
| `wings.wav` | 4.75 s | first intro tick (bat wings flapping) |
| `whoosh.wav` | 3.14 s | intro frames 42 and 79 (flips) |
| `intro2.wav` | 2.84 s | intro frame 105; shutter close frame 30; shutter open frame 55 |
| `boom.wav` | 2.15 s | intro frame 127; shutter close frame 10; shutter open frame 30 |
| `button.wav` | 0.17 s | shutter, radar, bat logo, open, all transport buttons, open-shutter, every EQ button, pl/vis top buttons (group-level `onClick`, wms:226/323), video zoom |
| `window.wav` | 2.57 s | info / EQ / playlist / vis toggles on the dome, video remote |

No sound for mute, full/min/close, window × buttons, info menu, stars. Toggle: EQ "heartbeat" button `btnSoundFx` (§6) — it plays `button.wav` *before* toggling, so turning sounds off clicks and turning them on is silent.

---

## 6. Controls map

### mainView

| Control | Pos / size | Images | Action / tooltip |
|---|---|---|---|
| `btnShutter` | 137,116 · 17×18 | `m_shutter_no/do`, hover frames | `button.wav`; `closeShutter()`; "Close Shutter" |
| `btnFull` | 154,112 · 16×18 | `m_full_*` | `view.returnToMediaCenter()`; "Return To Full Mode" |
| `btnMin` | 170,112 · 16×18 | `m_min_*` | pref `minimizeView`; "Minimize" |
| `btnClose` | 186,116 · 17×18 | `m_close_*` | pref `exitView`; "Close" |
| `seek` customSlider | 103,128 · 27×95, z 2 | `seek.png` / **hoverImage `seek_hov.png`**, map `seek_map.png` (31 frames) | max = duration; mouse-up seeks; tooltip "m:ss / duration" while dragging (`updateSeekToolTip`, js:736-768), "Seek" otherwise; `onSeekKeyPress` (js:865-889): ←/↓ −10 s, →/↑ +10 s |
| `btnRadar` | 113,174 · 18×18, z 5, sticky | `m_radar_no/do`, down when off `m_radar_on` | §3.3 |
| `btnLogo` | 116,163 · 106×41 | invisible `m_logo_no.png`, `m_logo_do.png`, hover frames | `button.wav`; `launchURL('http://batmanbegins.warnerbros.com')`; "Visit the Batman Begins Website" |
| `btnMute` | 207,172 · 20×20, z 5, sticky | `m_mute_no/do`; muted → downImage `m_mute_on.png` | `mute()` (js:276-290); "Mute"/"Sound" |
| `volume` customSlider | 210,128 · 27×95, z 2 | `volume.png`, hover **and down** `volume_hov.png`, map `volume_map.png` | ↔ volume, unmutes; tooltip = value while dragging, "Volume" after; `onVolKeyPress` (js:839-863) →/↑ +5, ←/↓ −5, unmutes |
| `btnInfo` / `btnEq` / `btnPl` / `btnOpen` / `btnVis` | 129,210 / 146,212 / 162,214 / 178,212 / 194,210 | `m_<x>_no/do` + hover frames | `window.wav` + mailbox (open: `button.wav` + `openMediaFile('file')` = file dialog); tooltips "Show/Hide Batman Begins Information / Equalizer / Playlist / Visualizations", "Open Media File" |
| `metadata` text | 127,200 · 87×30 | Arial 8 #FFBA05, centred, marquee 1 px / 40 ms | §7 |
| Clock | 121,140 | §3.5 | click toggles elapsed/remaining |
| `btnRew` | 30,135 · 40×50 | `m_rew_no/hov.gif/do/dis` | `button.wav`; `onRewind()` −10 s; "Rewind"; enabled while playing/paused |
| prev | 29,175 · 35×61 | `m_prev_*` | `button.wav`; previous |
| stop | 94,259 · 77×45 | `m_stop_*` | `button.wav`; stop |
| play | 170,259 · 76×45 | `m_play_*` | `button.wav`; play |
| pause | 170,259 · 76×45 | `m_pause_*`, visible while pause is available | `button.wav`; pause |
| next | 276,175 · 35×61 | `m_next_*` | `button.wav`; next |
| `btnFfw` | 270,135 · 40×50 | `m_ffw_*` | `button.wav`; `onFastFwd()` +10 s (only when media open); "Fast Forward" |
| open-shutter | 149,198 · 42×23 (group 3) | `m_shutter_on_no/hov.gif/do` | `button.wav`; `openShutter()`; "Open Shutter" |

### plView (468×239 min)
Frame: nine pieces (`f_top_left` 171×115, `f_left_tile`, `f_bot_left` 171×111, `f_bot_tile`, `f_bot_right` 179×111, `f_right_tile`, `f_top_right` 179×115, `f_top_tile`, `f_top_center` centred at y 8), plus playlist trim `pl_left/pl_mid/pl_right` (bottom status bar, y = h−45) and `pl_top_right / pl_right_tile / pl_bot_right` (library column, x = w−200).

| Control | Action |
|---|---|
| Button strip (42,0 · 65×20; `pl_set_*`, map) | #0000ff shuffle (sticky, "Turn Shuffle On/Off"); #0033ff repeat ("Turn Repeat On/Off"); #0066ff **CD rip mode** (`loadCopyPlaylist`, "Rip Audio CD"/"Show Playlist"): swaps in `playlist2` with checkboxes and "Rip Music / Abort Copy", lists CD drives, widens the window to ≥ 620 |
| × (w−65,0) | `onViewClose('plViewer')` |
| `playlist1` (`plFrame` 28,27 · w−205 × h−72) | columns #, Title, Artist, Album, Bitrate, Length; colours fg #F59D05 on #07070A, playing #000 on #F59D05, selected #A0A0A0 on #2E2E2E |
| Search (w−169,31): `plSearchEdit` (Verdana 8, #F59D05 on #121218, placeholder "Search...") + `pl_search_*` button (disabled while empty) | `onMlSearch` (js:1456-1481): every library item whose author, title, album, album artist or genre contains the text → new playlist in `playlist1`; Enter also searches |
| "Media Library" label (w−155,58, Tahoma 8 bold) | |
| `plListBox1` (w−173,78 · 146 wide) | "Now Playing", CD drives, every playlist (minus three picture playlists); click shows it in `playlist1` (`getSelPlaylist`), double-click plays it (`playSelPlaylist`) |
| Status bar | `plNameText` (31, h−42) "N Items in <list>"; `plCountText` (w−238, h−42) total file size "x.yy MB/GB" (`calcPlSize`) or "CD Drive" |
| Grip (w−45,h−27, `f_resize.png`) | resize; arrow keys ±20 px (`onViewResize`) |

### visView (369×239 min)
Strip (42,0, `vis_set_*`, map): ◀ "Previous Visualization", ▶ "Next Visualization" (also show the effect-name strip on hover/focus). × (w−65,0). `visFrame` (29,28 · w−58 × h−57, black) holds `visEffects` (z 30), `visMeta` (0,0 · w−100 × 44, tiled `vis_star_back.png`, `visAlbum` = track title size 14 at top, `visArtist` = author size 12 at y 21), `visRating` (right 100×44: five 18 px stars at 20 px pitch: `vis_star_off` blank with hover `vis_star_on`; rated `vis_star_on` hover `vis_star_hov`; auto-rated `vis_star_auto`; `vis_star_big` when the playlist is empty; caption "Rate Song"/"Rated"/"Rating"/"Auto Rated" size 12 right-aligned at y 21), `visName` (bottom 20 px, tiled `vis_star_back2.png`, "Effect - Preset" size 12). Grip as plView.

### eqView (389×239), children of `eq_back.png` at 27,26
| Control | Pos (rel.) | Action |
|---|---|---|
| ◀ / ▶ presets | 7,4 / 157,4 (17×18) | `eq.previousPreset()` / `nextPreset()`; preset title at 47,7 (80 wide, Arial 8 bold #F59D05, centred) |
| `eq1..eq10` | x = 21+14(n−1), y 23 · 13×139 | thumb `eq_thumb.png` 13×13; **foreground `eq_slider_N.png` revealed from the bottom to the thumb** (`slide=false`), `eq_slider_N_hov.png` on hover; borderSize 2; −14..14; tooltips 31hz … 16khz |
| `balance` | 196,25 · 127×13 | thumb `bal_thumb.png` / hover `bal_thumb_hov.png` 35×13, borderSize 8, −100..100; tooltip = value while dragging, "Balance" on release |
| Reset | 198,56 | `eq.reset(); balance=0` |
| `btnSoundFx` | 249,56 | skin sounds on/off (sticky; "Turn Off Skin Sounds"/"Turn On Skin Sounds"); down when `soundFX=="false"` |
| Crossfade | 300,56 | toggle `eq.crossFade`, window 7000 ms |
| `btnSrs` | 199,98 | `setSrsEffect()` (js:1650-1698): toggles SRS; on → TruBass/WOW sliders visible, labels #F59D05; off → sliders **hidden**, labels #7E5207 |
| Speaker | 199,126 | `toggleSpeaker()` cycles 0→1→2; disabled art `eq_speaker_dis.png` when SRS is off; name text at 232,130 |
| `truBass` / `wowEffect` | 53,168 / 223,168 · 105×13 | thumb `srs_thumb.png`, revealed fill `srs_slider.png` / hover; 0..100; labels "TruBass" (0,167 · 55 centred) and "WOW" (185,167 · 40 centred) |
| Labels | | "Balance" (228,9 · 66 centred), "SRS WOW Effects" (232,102) |

### infoView (405×434)
| Control | Action |
|---|---|
| Menu (`menuBack` 28,27; buttongroup at 73,274 · 204×79, `c_menu_{no,hov,do}.jpg`) | #0000ff **About the Story** → `showInfo('true','false',1)`; #0033ff **Gallery** (9 stills, nav shown); #0066ff **Trailer**; #0099ff **Web Destinations** |
| `infoNavSub` (menuBack+24, +339) / `infoNavSub2` (menuBack+300, +339) | ◀ / ▶ (`c_nav_*` 29×26 with disabled art) |
| `infoMenuBack` (menuBack+144, +344) | "MENU" (`c_menu_return_*` 65×21) → back to menu |
| `link1` (menuBack+80,+160 · 189×106; `c_link_1_{no,hov}`, map) | trailer: 500K / 300K / 100K / 56K → `openMediaFile('http://raincloud.warnerbros.com/wbmovies/batmanbegins/trailer_final/trailer_final_<rate>.asx')` (plays in WMP, auto-opening the video window) |
| `link2` (menuBack+80,+136 · 192×106) | `http://batmanbegins.warnerbros.com`, `http://www.dccomics.com/`, `http://warnerbros.com/`, `http://go.microsoft.com/fwlink/?LinkId=20219` ("Enjoy Music & Video with Windows Media Player") |

### videoView / vidRemoteView
Zoom (`vid_set` #0000ff: 75/100/150/200 % with snap-to-video, "Change Video Size - Current: X% - Next: Y%"), remote toggle (#0033ff), resize grip saving `videoWidth/Height`; `vid_back.jpg` idle card fading in over 600 ms when stopped; remote window: four sliders −127..127 with click/Enter-to-reset labels (hover #8B5F16).

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:654-722): media open → `"<status> - <author> - <title> / <playlist name>"`, marquee when wider than 87 px; not open but playlist non-empty → `"<author> - <title> / <playlist name>"` without scrolling; otherwise empty.
- **Clock** with elapsed/remaining (§3.5); seek tooltip "m:ss / duration".
- **Transport**: play/pause share a spot; rewind/fast-forward are ±10 s jumps.
- **Playlist / library**: two playlist controls (normal / CD rip), library listbox of playlists, media-library search, item count + total size.
- **EQ**: 10 bands ±14, presets, reset (+balance), balance, crossfade 7 s, SRS WOW, speaker size, TruBass, WOW.
- **Visualization**: `mediacenter.effectType/effectPreset` restored on load / saved on close; star rating of the current track (`UserRating` 10/40/60/80/99 ↔ 1..5 stars; WMP's auto rating `UserEffectiveRating` shown as dots).
- **Video**: auto video window, zoom, video settings window.

---

## 8. Easter eggs & hidden behaviours

1. **The intro is a logo reel.** 154 frames: the gadget flips over twice, showing a spinning **DC Comics bullet** and then a glowing **Warner Bros. shield** on its dome, before landing and powering up, scored with bat wings, two whooshes, a riser and a boom (§4.1; js:22-74). Trigger: load the skin.
2. **Skip the intro by playing music.** Every intro tick checks `player.playState==3 || player.openState==12` (js:27): if playback starts (e.g. the **X** hotkey) or media is opening, the intro jumps straight to the finished player. Loading the skin while music plays skips it entirely.
3. **Radar sweep.** While music plays an amber radar beam sweeps the dome (`runtime/loop_f1..30`, 1.5 s per turn), fading in/out over 500 ms on play/pause/stop (js:83-123, 482-517).
4. **Radar switch** — the tiny ◎ at the dome's left (113,174), "Turn Off Radar": the beam finishes its turn and fades out (frames 31..45); the switch stays lit (`m_radar_on.png`) and is locked until done. "Turn On Radar" plays a 15-frame ramp-up first. Not saved: every load starts with the radar on (js:238-258, 445).
5. **Shutter.** The ◎ at the dome's top-left (137,116) "Close Shutter": the LCD dies, the dome goes black, splits and the gold bat emblem rises (75 frames, boom + riser). A small power button appears under the emblem: "Open Shutter" reverses it. The transport keeps working while closed (js:126-169, 260-274).
6. **Invisible bat button.** The dim bat silhouette on the dome is a transparent button (116,163): hover makes it pulse gold, click opens the (dead) **batmanbegins.warnerbros.com** site (wms:48).
7. **Clickable clock.** Click the LCD digits (or colons) to switch to time remaining; saved in `seekStatus`. There is no "−" sign: its `timeDash` button sits in a hidden subview with no image (wms:68-70, js:628-650).
8. **Hover glow engine.** Dome icons glow with a 9-frame pulse driven by the 50 ms main timer through the `button` preference mailbox (js:171-236); transport pads throb with looping GIFs.
9. **Hotkeys** (`onHotKeyPress`, js:945-974, on every view except info): **Z** previous, **X** play, **C** pause, **V** stop, **B** next. **L is dead**: it calls `openMediaFile()` without the `'file'` argument, so nothing opens. The info window's `onKeyPress="viewHotKeys();"` names a function that doesn't exist, so no hotkeys work while it has focus (wms:478).
10. **Keyboard on focused controls**: seek ←/↓ −10 s, →/↑ +10 s; volume →/↑ +5, ←/↓ −5 (unmutes); pl/vis grips ±20 px per arrow (tooltip just says "Resize").
11. **Track rating from the visualization.** Move the mouse over the visualization: the title/artist strip and five stars fade in; click a star to rate the playing track ("Rated"); they fade out 400 ms after the mouse leaves (js:1817-1941). The effect name only appears while hovering the ◀ ▶ buttons.
12. **Info window**: synopsis page, a 9-still gallery (Bruce in the prison camp, Bruce and Ducard on the glacier, Lucius Fox and Alfred, sword training, Rachel Dawes, a grapnel in the ice, a dark warehouse, Gordon, Batman), a **Trailer** page with four bandwidth choices (500K/300K cable, 100K DSL, 56K modem) streaming `.asx` trailers from `raincloud.warnerbros.com`, and Web Destinations (Batman Begins, DC Comics, Warner Bros., Windows Media Player 10). The link hotspots appear only after the page has fully faded in.
13. **Hidden skin-sound toggle**: the EQ's pulse-line button (249,56).
14. **Media-library search** box and a **CD-rip mode** hidden behind the third playlist button (rip view, "Rip Music" / "Abort Copy" text buttons that press down by 1 px, window widens to 620).
15. **Template leftovers / dead code** (inherited from the Catwoman 2004 skin): `metaView`/`metaViewer`/`remoteCallMeta` (no such view), `onVolInc/onVolDec` (`btnVolUp/Down` missing), `updateSeekToolTip2` (`seek2`), `fixSeek` (`screenTrackTime`), album art (`plAlbumArt`), `toggleVidDrawer`/`checkVidDrawer` (`vidDrawer`), `setSpeaker`/`setPresetText` (`speaker_N.png`, `eq_N.png` images that only Catwoman ships), `eqKey`/`sliderKey` (unused).
16. **Unreferenced images**: `m_info_on.png`, `m_eq_on.png`, `m_pl_on.png`, `m_open_on.png`, `m_vis_on.png` — lit versions of the dome icons, evidently meant to show which windows are open (only `m_mute_on` / `m_radar_on` were wired up). The archive also ships four `Thumbs.db` files (Windows thumbnail caches in `png8/`, `hover/`, `runtime/`, `shutter/`).
17. **Quirks**: `visMeta`/`visRating` bind `visible` to a non-existent `mainModeVis`, and `visEffects` to `wmppprop:` (typo) — both presumably ignored; `visEffects` has z 30, above the overlays (z 26/28) that are meant to float over it; `navCheck` tests `infoMode==infoMode` (always true); the intro's `else if` chain lists 79 before 69; `onFastFwd` checks `openState` but `onRewind` doesn't; the radar toggle's tooltips read inverted relative to the lit "on" image; `toggleSkinFx` plays the click before toggling; the radar wind-down branch `return`s early (js:99), so the shutter animation and the hover glows freeze for the 15 ticks (0.75 s) the radar takes to fade.

---

## 9. Runtime requirements

- Same object model as HL2 §9 plus: `player.openState` (12/13), `controls.isAvailable("Stop")`, `currentMedia.getItemInfo("UserRating"/"UserEffectiveRating")`, `setItemInfo("UserRating")`, `mediaCollection.getAll()/getByAttribute/getMediaAtom`, `playlistCollection`, `cdromCollection`, `newPlaylist`, `playlist.copy()/abortCopy()`, listbox (`appendItem`, `deleteItem`, `getItem`, `selectedItem`), editbox events.
- `view.timerInterval` reprogrammed every tick (500 → 50/100 → 50); setting the same value must not stall the timer.
- `subview.backgroundImage` assigned from sub-folders (`png8/…`, `shutter/…`, `runtime/…`), `button.image` assigned from `hover/…`; `eval()` for image resets and tooltips.
- `customSlider` `hoverImage` / `downImage` film strips.
- `slider` `foregroundImage` + `foregroundHoverImage` with `slide="false"` (reveal), `thumbHoverImage`.
- `alphaBlendTo` with `onEndAlphaBlend` (info pages), `alphaBlend` reads.
- String → bool coercion (`showInfo('true','false',…)`, `eval("autoRate1.visible='true'")`).
- Fonts: Arial 8 (dome, EQ), Tahoma 8 (playlist labels), Verdana 8 (search, status), default font 12/14 (vis overlays).
- Timers: controlView 100 ms; mainView 500 → 50 ms.

---

## 10. Web-port notes

1. **Heavy frames**: 154 intro + 75 shutter + 60 radar + 108 hover frames. Ship as lossy WebP (`png8|shutter|runtime`), preload progressively, and let the intro wait for frames rather than flash empty ones.
2. **Audio**: the intro sounds start 0.5 s after load → gate the intro on the first user gesture.
3. **One 50 ms timer** drives radar, shutter and hover glows at once; port the timer body literally, with the prefs-as-state in a ref.
4. `launchURL` targets (`batmanbegins.warnerbros.com`, dccomics.com, warnerbros.com, fwlink 20219) are dead → Internet Archive; the `.asx` trailers can't play here → archive links.
5. The library listbox, search and CD rip need re-thinking for a YouTube-backed library; CD rip is out of scope.
6. Video window and video remote: out of scope (audio only).
7. Ratings need local storage (the player has no `UserRating`).

---

## Port notes

Ported in `components/skins/batman-begins/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `info-view.tsx`, `extras.tsx`), 2026-12-01.

Album window: the shared gunmetal frame (engraved title, ×, grip) with the visualization window's ◀ ▶ pair, which flips between the info page and the zoomed cover (`side-views.tsx` `AlbumView`), 369×300 (min 369×239) left of the dome (where the closed-by-default info window also opens), opened by clicking the dome's scrolling metadata. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**What's ported**
- **Main window**: `onViewTimer` ported statement for statement into one `useViewTimer` (500 ms, then 50/100 ms), with the script's prefs-as-state (`runtime`, `runtimeEnd`, `shutter`, `button`) kept in a ref: the 154-frame intro with its five sounds, the radar sweep (loop, wind-down tail, ramp-up), the 75-frame shutter in both directions, and the 9-frame hover glow on all twelve dome icons. Clock digits from the bitmap strips (elapsed/remaining, persisted as `seekStatus`), metadata marquee, seek/volume arcs with their hover film strips, mute with the lit `m_mute_on` state, transport pads with looping GIF hovers and disabled art, rewind/fast-forward ±10 s, Z/X/C/V/B hotkeys, arrow keys on the focused seek/volume arcs.
- **Playlist**: nine-piece frame, shuffle/repeat, the kit `PlaylistControl` in the playlist pane (amber on #07070A, playing row black on amber), the Media Library listbox ("Now Playing" + every album; double-click plays it and reselects "Now Playing", like `playSelPlaylist`), the "Search..." box (focus/blur placeholder, button enabled only with text, Enter searches artist/title/album), "N Items in …" status, resizable with saved `plWidth/plHeight` (height capped at 500 like `onLoadPl`).
- **Visualization**: `Visualizer` with prev/next (effect name strip fades in 200 ms on hover/click, out 500 ms on leave), title/artist + five-star rating strip that fades in on mouse move and out 400 ms after the mouse leaves, ratings stored per track in the skin's prefs (`rating:<videoId>`, WMP values 10/40/60/80/99), "Rate Song"/"Rated"/"Rating" captions, saved `visWidth/visHeight`.
- **EQ**: ten bands with the per-band revealed orange fills and hover fills, presets, balance (value tooltip while dragging), reset (+balance), skin-sound toggle, crossfade, SRS (TruBass/WOW sliders hidden and labels dimmed while off), speaker size with disabled art.
- **Info**: menu, story, 9-page gallery with ◀ ▶ and disabled ends, trailer and web pages, 400 ms fade-in / 500 ms fade-out, hotspots appearing only after the fade, each finished page becoming the background of the next cross-fade.
- Window toggles play `window.wav`; every button that clicked in the original plays `button.wav`; all sounds honour the EQ's skin-sound switch (`soundFX`).

**Easter eggs implemented (how to trigger)**
1. Logo-reel intro (DC bullet, WB shield, bat emblem, power-up) with wings/whoosh/riser/boom — click to power on.
2. Intro skip — start playback (**X**) during the intro, or switch to the skin while music plays.
3. Radar sweep while playing; the tiny ◎ left of the bat toggles it (finishes the turn, fades, button locked and lit until done; ramps up again on the next click).
4. Shutter — the ◎ at the dome's top-left closes it into the bat emblem; the power button under the emblem reopens it.
5. Invisible bat button on the dome — hover to make it pulse, click for the Batman Begins site (Internet Archive, 2005).
6. Click the LCD digits to toggle remaining time (no "−" sign, as in the original).
7. Hover glows on every dome icon (9-frame pulse driven by the main timer).
8. Track rating from the visualization window.
9. Skin-sound switch in the EQ (the pulse-line button; it clicks when turning sounds off, silent when turning them on).
10. Media-library search in the playlist window.
11. Quirks kept: **L** does nothing; the radar wind-down's early return freezes the shutter and hover glows for 0.75 s; frames 61 and 69 hold 100 ms.

**Deviations**
- Before the first click the window shows intro frame 1 (the gadget at rest) instead of 500 ms of nothing.
- Frames load progressively (`useProgressiveImages`: intro, then glows, radar, shutter). The intro starts once its first 50 frames are in, and any frame still downloading is held rather than skipped. The shutter does the same.
- The window's hit shape is `main_back.png`'s outline for every state (the intro's flipping frames have other silhouettes).
- PlayState_onchange is polled by the 50 ms timer rather than run as an event (≤ 50 ms later).
- Vis overlays drawn over the visualization (WMP's z-order puts `visEffects` z 30 above them); effect-name text placed at the left (it had no width).
- "BATMAN BEGINS" title engraving centred in the frame's top bar (`horizontalAlignment="center"` with no `left`).
- Library listbox lists albums, not WMP playlists, and the playlist pane keeps its own album drop-down, because `PlaylistControl` can't be driven from outside (single click only selects; double-click plays). Search results appear in the listbox. `plCountText` (total size in MB) is left empty, since streamed tracks have no file size.
- Trailer links (`.asx` streams) open their Internet Archive captures instead of playing in the player; web links go to 2005 Archive snapshots (the WMP fwlink to `microsoft.com/windows/windowsmedia/`).
- Left out: video window, video remote window, CD-rip mode (its playlist button is inert), file-open dialog (Open shows the library), `UserEffectiveRating` auto-rating dots.
- Assets: `skins.config.mjs` now marks `main_back.png` as a shape and ships `png8/`, `shutter/` and `runtime/` as lossy WebP (7.6 MB total instead of 11 MB).

**Not verified**
- Sound timing against the original (no reference video found); audio wasn't audible in the test browser.
- The compact (phone) layout.
- Whether `horizontalAlignment="center"` really centred the frame title in WMP, and whether the original vis overlays were visible at all.
- Long-running behaviour of the radar while the shutter is closed.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged except as noted.
- `useProgressiveImages` → kit `useProgressiveImages` (`components/wmp/frames`, same signature and global cache).
- `FillSlider` → kit `WmpSlider` with `FILL_SLIDER` in `side-views.tsx` (`snap="none" fillSnap="max" keys="none" dragEmptyRange tiled={false} slide={false}`); `fill` / `fillHover` → `foreground` / `foregroundHover`, sized by the foreground.
- `HoverCustomSlider` → kit `CustomSlider` (`hoverImg`, `downImg`). Unavoidable difference: the old wrapper showed `downImg` on any press, the kit only during a drag (needs `max !== min`); seek is disabled without a duration and volume always has a range, so it never shows here. Hover strips no longer show on a slider disabled under a resting pointer.
- The info window's and the bat logo's Internet Archive links go through kit `openArchived(2005, url)`.
- `extras.tsx` is gone. Secura and Pioneer AVIC-N3 used to import `HoverCustomSlider` from it; both now import the kit `CustomSlider` directly, so no re-export was needed.
- Kept local: `clockDigits` (it also fills the hours strip, unlike `seekDigits`), `DomeButton`, the info window's `Layer`-transition fades.
- Checked in the browser: intro with progressive frames, volume hover strip, drag and arrow keys, EQ band and SRS slider positions / fills against the old formulas, a TruBass drag with its hover fill; no console errors.
