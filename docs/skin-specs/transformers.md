# Transformers — "Transformers Skin:Protect" WMP skin (Sean King, reooo.com, 2007)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/transformers/source/` (`skreooo.wms`, 483 lines; `skreooo.js`, 1404 lines; plus `mt.htm`). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 155 images (2 animated GIFs), 1 hit map (misfiled, see §8.20), 4 slider maps, 3 WAVs (`public/skins/transformers/`, manifest `components/skins/transformers/assets.gen.ts`). The archive also holds `mt.htm` and a 189-byte `mt.rar` (not extracted).

A fan-made skin for Michael Bay's *Transformers* (July 2007) from **Reooo Professional UI Interface Design Studio** (China; tooltips are in Simplified Chinese). It is built on a **TheSkinsFactory 2005 template**: an invisible `controlView` mailbox, a main window with a "shutter", nine-slice side windows, a menu-style info window. Large parts of the template were cut from the `.wms` (commented out) while the script still calls them, so many handlers throw half-way; WMP swallows the errors, and those half-runs define the behaviour (§8). File dates 2007-06-17 … 07-02; the art was cut into ImageReady slices (`btn_01..33.png`) and then flattened into `background.png`.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Transformers Skin:Protect` (wms:4) |
| author | `Sean King(reooo.com)` |
| copyright | `Reooo Professional UI Interface Design Studio 2007 all rights reserved.` |

**Main window: 312 × 431** (`mainView`, `background.png` magenta-keyed): Bumblebee's head. Preview `preview.png` 312×431 (the closed mask).

### Views

| id | Size | Purpose | Opened by |
|---|---|---|---|
| `previewView` (wms:6) | 0×0 | chooser thumbnail; `onLoadSkinPreview()` → `controlView` | WMP |
| `controlView` (wms:8-11) | 0×0, invisible | the TSF mailbox: `onLoadSkin()` (js:28-57) resets `vidViewer`/`exitView`, reopens pl/eq/vis/info from their prefs, opens `mainView`; `checkViewStatus()` every 100 ms (js:61-102) | always |
| `mainView` (wms:13-164) | 312×431 | the head | always |
| `eqView` (wms:168-246) | 456×288 (min = size, forced by `loadEQPrefs`) | equalizer / SRS / balance / skin sounds | "control panel" button |
| `visView` (wms:249-335) | declared 278×181, min 340×181; saved `visWidth/visHeight` else 340×181; resizable | visualizations | vis button |
| `plView` (wms:339-378) | declared 278×181, min 380×220; saved `plWidth/plHeight` else 380×220; resizable | playlist | playlist button |
| `videoView` (wms:382-439) | 278×296 | video (auto-opens for video) | – |
| `infoView` (wms:443-479) | 456×288, fixed | "About the skin" / "The movie info" | "Menu" button |

Mailboxes (`theme.savePreference(name, 'true')`, polled by the controller): `remoteCallPl/Eq/Vis/Info` (toggle the view: close it if its `xxViewer` pref is "true", else open), `minimizeView` (minimise, then clear), `exitView` (close the skin). Each side view saves its `xxViewer="true"` in `onLoad`; its × saves "false" and closes (`closeView`, js:613-623).

---

## 2. Look

- **Main**: Bumblebee's head in yellow/orange armour with a black faceplate. Opened, the face shows a dark console: top row of three small keys (– ⧉ ×) under an orange ⊙ bar (shutter key) and an "i" bar (menu), ✲ and folder keys on the left cheek, ☰ and ||| keys on the right, a "SEEK" bar, a blue time readout, scrolling blue title, a speaker icon (mute) and volume bar, and a round black D-pad: ⏮ / ⏭ on top, ▶/⏸ in the centre, + / − below and an **Autobot emblem** at the bottom (reooo.com).
- **Closed**: `shutter_static.png` (209×226): the black battle mask with blue light strips.
- Text: Arial 8 / 12 bold `#4876FF` (blue).
- **EQ / Info**: `menutitle.png` header (456×86, "TRANSFORMERS — THE WMP SKIN by REOOO" in chrome with an Autobot emblem and a round × at the top right), black body. EQ body `eq_back.png` (430×190): blue LED-ladder bands, "BALANCE L…R", "SBS WOW EFFECT" (sic), small black JPEG keys. Info body `c_back.jpg` (456×202): Bumblebee with a cannon, a glowing blue frame, "PROTECT KNIGHT".
- **Vis / playlist**: a thin dark nine-slice frame (`f_*.png`) with the `f_title.png` logo centred on top, a round × (`f_close_*`) and a blue-corner resize grip. The vis area has a 1-px `#0254e8` blue border. Playlist: black, `#c3c3c3` text, playing row white on `#0095FF`.

---

## 3. States & modes

### 3.1 The shutter (mainView)

| Element | Pos | z | Notes |
|---|---|---|---|
| `shutterAnim` (wms:144) | 51,61 · 209×226 | 30 | **passThrough**; starts as `shutter_static.png` (closed) |
| `shutterStatic` child (wms:145) | same | 29 | `visible=false`; under the GIF |
| `playBackAnim` (wms:147) | 51,61 | 29 | `m_playback_anim.gif`, **missing from the archive**; alpha 0, faded to 255 while playing / 0 when paused or stopped (`checkPlayerState`, js:242-277): invisible either way |
| `mainBackFrame` (wms:31-109) | whole view | 10 | every control except the shutter key |
| `shutterButton` in `mainBackSet2` (wms:113) | 94,47 · 123×14 | 10 | `btn_03.png` (orange ⊙ bar), hover/down; tooltip **"关闭动画"** ("Close animation") |

`timerEvent()` (js:129-142; `mainView timerInterval=150`): first tick: `shutterAnim = shutter_open.gif`, interval 50, `introStatus = true`, **`shutter_open.wav`**. Every later tick (50 ms, forever) runs `checkOnState()`, which throws on `plOn` (commented out of the wms): a dead loop.

`toggleShutter()` (js:177-197), `shutterStatus` starts false:

| From | Actions |
|---|---|
| open | `shutter_close.gif`; `shutterStatic` on; tooltip "打开动画" ("Open animation"); **`mainBackFrame` hidden** (all controls gone); **`shutter_close.wav`** |
| closed | `shutter_open.gif`; static off; tooltip "关闭动画"; `mainBackFrame` shown at once; **`shutter_open.wav`** |

### 3.2 Info window pages (`showInfo`, js:1086-1121)
Menu (`menuBack`, `c_back.jpg`): **ABOUT THE SKIN** (71,34) → page 1 (`link1`, `c_back_1.png`); **THE MOVIE INFO** (71,83) → page 2 (`link2`, `c_back_2.png`); a "reooo Professional UI Design Studio" banner (4,157) → reooo.com. Each page has a "MENU" key (358,13, tooltip "返回" "Back"). No gallery: `infoSub` has no picture, so its fades show nothing.

### 3.3 SRS on/off (eqView, `setSrsOn` / `setSrsOff`, js:817-858)
On: TRUBASS / WOW EFFECT labels and the speaker name white, speaker key `next-speaker-size-*.jpg`, the TruBass and WOW sliders **visible**. Off: labels `#777777`, speaker key `sbs-no-disable.png` (all three states), sliders **hidden**. Both then throw on `btnSrs.down` (commented out).

---

## 4. Intro / animations

- **Power-up** (every main-view load): closed mask; at 150 ms `shutter_open.gif` + `shutter_open.wav` (7.45 s). The GIF (209×226, 87 frames, plays once) was authored with **0 cs** frames: frame 0 (the closed mask) 70 cs, frame 15 40 cs, every other frame 0 cs. WMP shows a 0 cs frame for ~47 ms (3 × 1/64 s), so the sequence takes **≈5.1 s**: blue light strips flicker, an orange ring of lights glows behind the mask, the mask splits and slides away to reveal a spinning **Autobot emblem** inside orange LED rings with a blue energy beam, then the emblem fades and the last frame is transparent, uncovering the console. (Browsers and the importer use 100 ms for 0 cs: 9.6 s.)
- **Shutter close**: `shutter_close.gif` (11 frames, 0 cs ×9, 70 cs, 0 cs: ≈1.17 s in WMP) starts on a picture of the console, the mask slides shut, last frame transparent over the static mask; `shutter_close.wav` (2.4 s).
- **Reopen**: the full 5-s emblem sequence again.
- **Vis caption** (`onChangeVis`, js:1373-1378; `hideVisText`, js:900-904): after ◀/▶ the caption "Effect - Preset" fades in (500 ms), and the view timer (6000 ms) fades it out (500 ms) and stops. The timer also runs once 6 s after the window opens (fading the still-empty caption).
- **Info page fades**: `infoSub.alphaBlend = 50` then `alphaBlendTo(255, 400)` / back to 0 in 500 ms, on an empty picture (invisible).

---

## 5. Sounds

`checkSoundPref(file)` (js:379-383) plays only if pref `soundFX == "true"` (set to "true" when missing by `loadSoundPrefValue`, js:372-377).

| File | Length | When |
|---|---|---|
| `shutter_open.wav` | 7.45 s | intro (js:136), shutter reopen (js:195) |
| `shutter_close.wav` | 2.4 s | shutter close (js:186) |
| `click.wav` | 0.46 s | minimize, return to full mode, menu, vis, open, playlist, EQ, mute, prev, next, play, pause, reooo emblem; EQ: ×, prev/next preset, reset, skin sounds, crossfade, SRS, speaker; vis: ×, ◀ ▶; playlist ×; info: ×, both menu entries, the reooo banner, MENU, the reooo.com / mail / movie buttons |

Silent: the main **Close** (×), **volume + / −**, the shutter key (it has its own sounds), sliders.

**Skin-sound toggle**: EQ key at 302,13 (`turn-off-skinsounds-*.jpg`), sticky, down when `soundFX == "false"`, tooltips "Turn Off Skin Sounds" / "Turn On Skin Sounds" (`toggleSkinFx`, js:785-791).

---

## 6. Controls map

### mainView (`mainBackFrame` unless noted; tooltips translated in brackets)
| Control | Pos | Art | Action |
|---|---|---|---|
| shutter (`mainBackSet2`) | 94,47 | `btn_03`, hov, do | `toggleShutter()` |
| minimize | 94,61 | `btn_05` | click + `minimizeView` mailbox; "最小化" [Minimize] |
| return to full mode | 136,61 | `btn_06` | click + `view.returnToMediaCenter()`; "返回至完整模式" |
| close | 174,61 | `btn_07` | `exitView` mailbox (no click sound); "关闭" [Close] |
| menu ("i" bar) | 94,84 | `btn_09` | click + `remoteCallInfo`; "菜单" [Menu] |
| vis (✲) | 52,94 | `btn_11` | click + `remoteCallVis`; tooltip on hover "打开视频窗口" / "关闭视频窗口" [Open/Close **video** window] |
| open file (folder) | 52,117 | `btn_15` | click + `openFile()`; "打开文件" |
| playlist (☰) | 217,94 | `btn_12` | click + `remoteCallPl`; "打开播放列表" / "关闭播放列表" |
| EQ (\|\|\|) | 217,117 | `btn_16` | click + `remoteCallEq`; "打开控制板" / "关闭控制板" [Open/Close control panel] |
| `seek` customSlider | 120,112 · 96×5 | `seek.png` (96×146: **29 frames stacked vertically**, a blue tick moving right), `seek_map.png` | max = duration; follows `currentPosition`; **seeks on mouse-up**; tooltip "进度" [Progress] |
| `time` | 130,125 · 60 | Arial 12 bold #4876FF, centred | `currentPositionString` |
| `metadata` | 105,148 · 101×20 | Arial 8 #4876FF, centred, scrolling 80 ms / 2 px | §7 |
| mute (`btnTop`) | 94,168 · 23×12 | `btn_sound.png`; down art set by script (`btn_nosound.png`) | sticky, down = mute; `mutePlayer()`; "静音" / "声音" [Mute / Sound] |
| `SoundNum` customSlider | 117,173 · 96×5 | **the seek bar's art** (`seek.png` / `seek_map.png`) | volume, **applied on mouse-up only**; tooltip "音量" [Volume] |
| ⏮ | 94,205 · 42×15 | `btn_23` | visible while previous is available; "上一首" |
| ⏭ | 174,204 · 42×15 | `btn_21` | visible while next is available; "下一首" |
| ⏸ (`pausebutton`) / ▶ | 136,205 · 38×35 | **both `btn_24`** | pause visible while pausable (default tooltip "Pause"), play visible while playable (no tooltip) |
| volume + | 94,225 · 42×30 | `btn_27` | `volChange(1)`: +5 (cap 100); "增加音量" |
| volume − | 175,225 · 42×30 | `btn_29` | `volChange(0)`: −5 (floor 0) **and unmute**; "减少音量" |
| Autobot emblem | 136,240 · 38×45 | `btn_30` | click + reooo.com; "reooo.com" |

### eqView (body `eq_back.png` at 13,86; header `menutitle.png`; × `n_close_*` at 423,18 "关闭")
| Control | Pos (in body) | Action |
|---|---|---|
| `eq1..eq10` customSliders | 21+17n, 11 · 11×120 | `eq_slider.png` (24 frames side by side), −14..14 = `gainLevelN`; tooltips 31hz…16khz; keys ↑→ +1, ↓← −1 (`eqKey`) |
| preset | ◀ `pr-*.jpg` 14,138; name 55,138 (96, Verdana 8 white, centred); ▶ `next-*.jpg` 152,138 | previous / next preset |
| reset | 258,13 | `eq.reset(); balance = 0` |
| skin sounds | 302,13 | §5 |
| crossfade | 345,13 | sticky = `eq.crossFade`; toggles it and sets **`crossFadeWindow = 7000`** (7-s crossfade) |
| `balance` | 285,71 · 76×11 | `eq_balance.png` (15 frames stacked), −100..100; tooltip = value while changing, "Balance" after mouse-up; keys ±10 |
| SRS | 224,139 | `sbs-*.jpg`, sticky but **not bound**; `setSrsEffect()` toggles `enhancedAudio`; "Turn On/Off SRS WOW Effects" |
| speaker | 330,139 | enabled = SRS; `toggleSpeaker()` cycles 0→1→2→0; name at 329,115 (Verdana 8) |
| TruBass / WOW | 72,174 / 305,174 · 95×11 | `eq_hslider.png` (19 frames stacked), 0..100; enabled and **visible** only with SRS; keys ±9; labels "TRUBASS" 13,172, "WOW EFFECT" 223,172 |

### visView / plView frame (W×H)
`f_top_left` 0,0; `f_left` tiled 0,64 (H−76); `f_bottom_left` 0,H−12; `f_bottom` tiled 12,H−12; `f_bottom_right` W−12,H−12; `f_right` tiled W−12,64; `f_top_right` W−12,0; `f_title_bk` tiled 12,0 (W−24); `f_title.png` centred (W/2−127); × `f_close_*` W−34,6 ("关闭"); grip `f_resize.png` W−16,H−16 ("Resize - Use Mouse or Arrow Keys", `view.size('bottomright')`, arrows ±20).
- visView: vis area 12,64 · (W−24)×(H−92) with a `#0254e8` border, `effects` inside at 1,1; caption (Verdana 8 bold white) at the area's bottom-left; bottom bar 12,H−28: ◀ `pr-*.jpg` "上一个", ▶ `next-*.jpg` at +40 "下一个".
- plView: playlist 12,64 · (W−24)×(H−76): bg #000, fg #c3c3c3, playing #fff on #0095FF, columns #/Title/Artist/Album/Type/Length, drop-down; the shuffle/repeat group at 12,0 uses `pl_set_*.png`, **missing from the archive**.

### infoView
× (423,18); menu entries `about_*.jpg` (71,34) and `mi_*.jpg` (71,83), both tooltip "关于" [About]; banner `menu_reooo-*.jpg` (4,157) → reooo.com. Page 1 (`c_back_1.png`, text baked in: "This skin is designed by Reooo Professional UI Design Studio…", "See more:", "Design for you:"): MENU (358,13); "reooo.com" text link (93,135, Verdana 9 bold #69f000, white on hover) → reooo.com; "service@reooo.com" text (124,159, same colours, **no click handler**); the reooo logo button `skininfo-*.jpg` (264,129) → `mailto:service@reooo.com`. Page 2 (`c_back_2.png`: "http://www.transformersmovie.com/" printed, not a link, over a still of Sam and Mikaela): MENU, banner `movieinfo-*.jpg` (4,152) → reooo.com.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:281-319): on `status` change with media open: `"<status> - <author> - <name>"`; on playlist change while not open: `"<author> - <name>"`.
- **Time**: `currentPositionString`. (A four-digit glyph clock with an elapsed/remaining toggle, `drawSeekDigits` / `SetTimeShowState`, was commented out of the wms; the script still calls it.)
- Seek, volume (bar + ±5 keys), mute, transport, open file, playlist with drop-down, EQ / presets / balance / SRS / crossfade, visualizations (`mediacenter.effectType/Preset`).
- **Video**: auto-opens for video (`checkControlPlayerState`, first controller tick); a slide-out drawer with brightness/contrast/saturation/hue; most of its art is missing (`vid_back.jpg`, `vid_drawer.png`, `f_close_btn.jpg`, `balance_thumb_*.png`).

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Autobot reveal** (js:129-142): every load, Bumblebee's battle mask lights up, splits and slides away to show a spinning Autobot emblem in orange LED rings with a blue energy beam, then fades to the console; `shutter_open.wav` plays over it.
2. **Shutter key** (the orange ⊙ bar at the top of the face, "关闭动画"): closes the mask (`shutter_close.wav`) and **removes every control** (`mainBackFrame.visible=false`); pressing it again replays the full emblem reveal.
3. **Blind controls**: the shutter is `passThrough` and the controls are shown at once on reopen, so during the reveal (and before the first timer tick) every control under the mask can be clicked without being seen.
4. **Start-up race**: the shutter key works before the intro tick. Pressed first, it plays the close and hides the controls; the intro then plays the full reveal anyway and ends on the static mask (left on by the close), with no controls, key tooltip "打开动画". A second press opens it properly.
5. **Autobot emblem key** (bottom of the D-pad): opens reooo.com.
6. **The "i" bar is a menu**: it opens the info window: "About the skin" (reooo.com link, a hover-only e-mail address, and a logo that starts an e-mail to service@reooo.com) and "The movie info" (transformersmovie.com printed on a still).
7. **Volume quirks**: the volume bar reuses the seek bar's art; it only applies on mouse release; its tooltip is stuck at "音量" because `updateVolToolTip('音量')` evals `音量.toolTip = vol` (no such element) and throws, which also skips its "unmute" line (js:493-502). It does not follow volume changes made elsewhere, except through its own + / − keys. **− unmutes, + doesn't** (js:550-572).
8. **Same art for play and pause**: both are `btn_24.png`, swapped by availability.
9. **Mute icon**: the speaker gets its "muted" art (`btn_nosound.png`) only after the first click: the line that would set it at load never runs (§8.13).
10. **Crossfade means 7 seconds** (`crossFadeWindow=7000`, wms:199); EQ reset also centres the balance.
11. **SRS key out of sync**: it is sticky but not bound to `eq.enhancedAudio`, so with SRS already on at load it shows "off", and the first press turns SRS off while showing "on". TruBass / WOW sliders disappear (not just grey out) while SRS is off.
12. **Vis caption**: ◀ / ▶ fade in "Effect - Preset" for 6 s; the window's "video window" tooltips on the main ✲ key are a translation slip for "visualization".
13. **Template leftovers that throw** (harmless, but they shape what runs): `onLoadMain` (js:199-215) dies in `SetTimeShowState` on the missing clock digits, so the title stays blank and the play animation untouched until the first status change, and the mute art is never initialised; `checkOnState` throws every 50 ms forever; `getVisMeta` / `getVisRating` / `showVisElements` / `hideVisElements` touch the commented-out rating and title overlays; `setSrsOn/Off` throw on `btnSrs`; `toggleSpeaker` throws on `speakerText` (after changing the size); the info view's `onHotKeyPress` / `onInfoResize` don't exist; `endAlphaBlend` turns on page 1 behind page 2 (an opaque page covers it) and clears the menu background (restored on return).
14. **"Show Alienware Information"**: the localisation block still carries TSF's Alienware strings (wms:156-157).
15. **Hotkeys** (`viewHotKeys`, js:399-428) in the main, EQ, vis, playlist and video windows: `z/Z` previous, `x/X` play, `c/C` pause, `v/V` stop, `b/B` next, `l/L` open file. None in the info window.
16. **Keyboard on focused controls**: EQ bands ±1, balance ±10, TruBass/WOW ±9, grips ±20 px (`viewResizer`); `volKey` / `seekKey` exist but nothing calls them.
17. **Video close minimises**: the video window's × saves `minimizeView`, so closing it minimises the player (wms:397); its art is missing anyway.
18. **Duplicate id**: the mute button has `id="btnTop"` and `id="mute"` (wms:71). The script addresses `btnTop`.
19. **`mt.htm`**: a 6-line page whose `onLoad` jumps to `mailto:service@reooo.com`; nothing references it (a leftover helper for the e-mail link). `mt.rar` (189 bytes) not extracted.
20. **Unreferenced images**: `btn_01..33.png` without a hover/down partner (01, 02, 04, 08, 10, 13, 14, 17-20, 22, 25, 26, 28, 31-33) are the **ImageReady slices of the head** (dome, side armour, jaw, the seek/volume panel…), flattened into `background.png`: no second mode. `c_back.png` is a flattened mock-up of the info menu with the buttons baked in and the typo **"THE MOVIE IFNO"** (the live `mi_*.jpg` is fixed). `seek1.png` / `seek_map1.png`: an earlier 86-px seek bar (60 frames). `vioce.png` / `drag_flash.png`: foreground and thumb of the commented-out `<slider>` versions of the volume and seek bars. `f_bot_left/right`, `f_bot_s`, `f_left_s`, `f_right_s`, `f_close_on`: a second frame set from the template. `btn_24.png` *is* used (play/pause); the importer filed it as a hit map because a commented-out buttongroup names it as `mappingImage`. Missing from the archive: `m_playback_anim.gif`, `pl_set_*.png`, `pl_dropdown*.png`, `vid_back.jpg`, `vid_drawer.png`, `f_close_btn.jpg`, `balance_thumb_*.png`, `vid_*_no/hov.png`.

---

## 9. Runtime requirements

- TSF controller: invisible view polling preferences every 100 ms; `theme.openView/closeView`, `view.minimize/close/returnToMediaCenter`.
- `customSlider` with strips stacked vertically (seek, volume, balance, TruBass, WOW) and side by side (EQ bands); a 146-px strip over a 5-px map (29 frames, not an exact multiple).
- GIF backgrounds restarted by reassignment; WMP GIF timing (0 cs ≈ 47 ms).
- `alphaBlendTo` + `onEndAlphaBlend`; `view.timerInterval` changed from handlers, including through the view id (`visView.timerInterval`).
- Handlers that throw part-way (errors swallowed per handler).
- Sticky buttons with `wmpprop` / `jscript` `down`; `wmpenabled:` visibility.

---

## 10. Web-port notes

1. Use the controller mailbox (`useControlView` from `world-of-warcraft/tsf-template.tsx`).
2. Restore WMP's GIF timing for both shutter GIFs (0 cs → 46.875 ms; `wmpFrameMs` from `xbox-live/extras.tsx`).
3. Gate the intro timer on `powered`; show the closed mask until then (the shutter key stays live, §8.4).
4. `btn_24.png` is missing from the manifest: embed it locally.
5. Vertical-strip custom sliders: `StripSlider` from `star-wars/extras.tsx`.
6. reooo.com → Internet Archive (2007); keep the `mailto:`.
7. Playlist: `PlaylistControl` in the frame; the missing shuffle/repeat group stays missing. Leave out the video window.

---

## Port notes

Ported 2026-12-01 to `components/skins/transformers/` (`index.tsx`, `main-view.tsx`, `eq-view.tsx`, `side-views.tsx`, `info-view.tsx`, `extras.tsx`).

Album window: the vis window's frame (`extras.tsx` `Frame`: nine slices, title logo, × "关闭", resize grip) with its #0254e8 border and ◀ ▶ bar (`side-views.tsx` `AlbumView`), 380×320 (min 340×220) left of the main window (where the EQ and info windows, closed by default, also open), opened by default and by clicking the scrolling title; ◀ ▶ and the cover flip between info and art.

**Ported**
- The controller mailbox (`useControlView` from `world-of-warcraft/tsf-template.tsx`): the main window's minimize / close / menu / vis / playlist / EQ keys write `minimizeView`, `exitView`, `remoteCallInfo/Vis/Pl/Eq`, and the 100-ms poll toggles the windows; open windows persist (`plViewer`, `eqViewer`, `visViewer`, `infoViewer`), vis and playlist sizes persist (`visWidth`… / `plWidth`…).
- Main window with every key, its hover/down art and Chinese tooltips (vis/pl/EQ tooltips follow the window state like `updateToolTip`), the seek and volume bars (29-frame vertical strips), the time and scrolling title, the mute art swap, ±5 volume keys with their asymmetric unmute, play/pause sharing `btn_24` and swapped by availability, prev/next shown only with a playlist.
- `timerEvent` / `toggleShutter` statement for statement, the static mask under the GIFs, the controls hidden while closed, both shutter GIFs at WMP's timing (0 cs → 46.9 ms: reveal ≈5.1 s, close ≈1.2 s), sounds `shutter_open.wav` / `shutter_close.wav` / `click.wav` exactly where §5 lists them, gated by `soundFX` (EQ toggle, default on).
- EQ window: ten bands (keys ±1), presets, reset (+ balance), skin sounds, crossfade, balance (value tooltip while dragging, "Balance" after), the unbound sticky SRS key, speaker key with its disabled art, TruBass / WOW (hidden while SRS is off, keys ±9), grey labels while off.
- Vis window: frame, blue border, ◀ ▶ with the fading "Effect - Preset" caption (6 s), resize grip (mouse or arrows ±20).
- Playlist window: `PlaylistControl` (the library) in the frame, resize grip.
- Info window: menu, About / Movie Info pages, reooo.com links (Internet Archive 2007), the hover-only e-mail text, the `mailto:` logo, and the page-1-under-page-2 quirk.
- Hotkeys Z X C V B L (L opens the playlist window).

**Easter eggs implemented (how to trigger)**
1. Autobot reveal: power on (first click); the mask opens to the spinning emblem with `shutter_open.wav`.
2. Shutter key (the orange ⊙ bar above the – ⧉ × keys): closes the mask and removes the controls; again replays the reveal.
3. Blind controls: during the reveal, click where the D-pad will be: it already works.
4. Start-up race: make the very first click of the page the ⊙ bar: the reveal plays and ends closed; press again to open.
5. Autobot emblem at the bottom of the D-pad → reooo.com. The "i" bar → info window (About the skin / The movie info).
6. Volume bar applies on release; its tooltip stays "音量"; "+" leaves mute on, "−" turns it off.
7. EQ: crossfade, SRS key starting "up" whatever SRS was, sliders vanishing with SRS off, skin-sound toggle.
8. Title stays blank on load until the first status change (onLoadMain dies before updateMetadata).

**Deviations**
- The playlist window starts open (it is the music library; the original's `plViewer` defaulted off). `openFile()` (folder key, L) opens it instead of a file dialog.
- `btn_24.png` is embedded in `extras.tsx` as a data URI (the importer filed it as a hit map).
- `crossFadeWindow = 7000` isn't modelled (the kit EQ has no crossfade window). The after-intro 50 ms `checkOnState` loop (it only throws) isn't run. The missing `m_playback_anim.gif`, playlist shuffle/repeat group and video window are left out.
- The vis caption re-arms its 6-s timeout on each press (WMP's `timerInterval = 6000` likewise restarts the countdown).
- Window placement is mine; on narrow desks the EQ / info windows overlap the head.

**Kit gaps worked around locally** (`extras.tsx`): `BTN_24` (embedded image), `SHUTTER_OPEN` / `SHUTTER_CLOSE` (GIF delays rebuilt from the authored centiseconds with `wmpFrameMs` from `xbox-live/extras.tsx`), `TButton` (button by `btn_NN` stem), `Frame` with its resize grip. Reused: `StripSlider` (`star-wars/extras.tsx`) for the vertical strips, `useControlView` / `loadViewSize` / `useSaveViewSize` (`world-of-warcraft/tsf-template.tsx`).

**Asset problems**: `btn_24.png` missing from the manifest (scanner reads commented-out XML; it is listed under `maps` with no regions). Shutter WAVs ship as MP3 (fine). Several images referenced by the skin are absent from the original archive (§8.20).

**Not verified**: sound by ear and its sync against the 5.1-s reveal; the compact layout; the `mailto:` hand-off.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `SHUTTER_OPEN` / `SHUTTER_CLOSE`: the local `withCs` / `runs` and the `xbox-live/extras` `wmpFrameMs` import → kit `wmpGifCs` / `runs` (`gif-timing`; same delays).
- `Frame`: the eight pieces → kit `CornerFrame shaped={false}` (same rectangles: 12×64 top corners, 12×12 bottom corners, 64 px title tile, 12 px edges; checked in the DOM), `Grip` → kit `ResizeGrip` with "Resize - Use Mouse or Arrow Keys". The title logo and × stay in `Frame`.
- Star Wars' `StripSlider` → kit `CustomSlider layout="vertical"` (volume, seek, balance, TruBass, WOW).
- `useControlView` / `loadViewSize` / `useSaveViewSize` → `components/wmp/tsf` instead of `world-of-warcraft/tsf-template`.
- reooo.com links → kit `openArchived(2007, …)` (`openReooo`). The `mailto:` logo keeps its own `window.open` (kit `openLink` would navigate the page instead).
- Kept local: `TButton`, the info window's page-1-under-page-2 timer, the vis caption timer.
- Checked in the browser: volume (29 frames, applied on release) and balance drags with their tooltips, the TruBass / WOW frames, the frame rectangles, grip ±20 px keys, the reooo.com URL; no console errors.
