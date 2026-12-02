# Back to the Future Trilogy — "Back to the Future Trilogy" WMP skin (TheSkinsFactory, 2002)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/back-to-the-future/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `bttf.wms` (305 lines), `bttf.js` (668 lines). Assets: 125 images in `public/skins/back-to-the-future/`, 8 hit maps, 2 position maps, **no sounds**, no `preview.png`. Nothing about this skin is documented in docs/skin-history.md.

A promotional skin for Universal's **Back to the Future Trilogy DVD/VHS release of December 17, 2002** (`dvd_date.jpg`: "ON DVD AND VIDEO DECEMBER 17, 2002"). It uses TSF's 2002 template: **no controlView** (the main view opens and closes the other views itself with `theme.openView/closeView`), a video window with a slide-out settings drawer, and an "i-mode" content window. The main window is the **DeLorean's dashboard / rear end** with the OUTATIME licence plate.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Back to the Future Trilogy` (wms:7) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2002 Universal Studios. All Rights Reserved.` |
| Header comment | "http://www.theskinsfactory.com / info@theskinsfactory.com" (wms:2-5, js:1-4) |

**Main window: 490 × 260** declared (`mainView`); `mainback.png` is 487×144 and the remaining height is room for the equalizer drawer that slides down from under it.

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mainView` (wms:9-86) | 490×260 | 490×260 | console, transport, EQ drawer, intro | always | its × (`view.close()` = whole skin) |
| `plView` (wms:89-129) | 515×308, min 560×260, resizable | saved `PlaylistWidth/PlaylistHeight`, else **560×308** (the declared width is below the minimum) | playlist | ☰ in the console → `toggleView(plName, plID)` | its × (`closeView(plID)`) / toggle |
| `visView` (wms:132-175) | 515×308, min 430×270, resizable | saved `visWidth/visHeight`, else 515×308 | visualization; `timerInterval=6000`, `onTimer=hideVisText()` | ✱ → `toggleView(visName, visID)` | its × / toggle / closed when video plays (js:29-35) |
| `videoView` (wms:178-247) | 515×308 min 515×308 | snaps to video×zoom + (218, 93) | video + slide-out drawer (volume, seek, hue, saturation, brightness, contrast) | main `<video onvideostart>` and `checkPlayerState()` for video media | its × (stops playback for video media) / closes itself for audio |
| `infoView` (wms:250-303) | 515×308, min 532×302, resizable (no grip) | **532×302** (`loadInfoPrefs` sets height 302; width is clamped to the minimum) | "Back To The Future Information": the DVD's synopsis, cast, images and links | ⓘ → `toggleView('infoView','infoViewer')` | its × (`closeView('infoViewer')`) / toggle |

`toggleView(name, id)` (js:298-305): if pref `id`=="true", save "false" and close; else open (each view's onLoad saves its pref "true"). `loadMainPrefs()` (js:221-243) reopens pl / vis / info if their prefs are "true".

---

## 2. Look

- **Main window**: a brushed-chrome, boomerang-shaped console. Top: a curved dark-blue screen with the chrome **BACK TO THE FUTURE** logo, the scrolling title and the time; small orange glyphs at its corners: ⓘ ✱ ☰ ||| on the left (`m_left`), ⧉ − × 🔈 on the right (`m_right`). Below the screen: orange-glowing **curved light bars** — the left one is the seek bar, the right one the volume — and a row of five chrome keys: ■ stop, ⏮, ▶, ⏭, ⏏ open (`m_buttons`), with a ⏸ key over ▶ while playing.
- **EQ drawer**: a grey metal box (`eq_base_top` / `eq_base_bot`) under the console whose bottom edge carries a black grille and the **OUTATIME** California licence plate (a link button). Open, it shows ten yellow capsule sliders, ◀ ▶ preset arrows with the preset name in yellow, a reset button, three "spline tension" buttons, a × and a BALANCE bar.
- **Intro** (`anim.gif`, §4): the DeLorean's rear (tail-light clusters and the OUTATIME plate) whose screen plays a slideshow of trilogy imagery before morphing into the console.
- **Side windows**: chrome frames with a black screen, a grey side drawer on the right holding the × (and the resize grip), and the BACK TO THE FUTURE logo plate centred on the bottom edge (a link); vis has ◀ ▶ beside the logo; the playlist has two round buttons (repeat, shuffle) on the left edge.
- **Info window**: DVD-menu art (Marty and Doc in front of the DeLorean), menu "BACK TO THE FUTURE / PART II / PART III / CAST CREW / MOVIE IMAGES / WEB DESTINATIONS", "© 2002 Universal Studios".
- Colours: title/time white; EQ preset yellow `#fefb01`; playlist `#a3a5b4` on navy `#111733`, playing row `#f9e600` on orange `#df4a00`.

---

## 3. States & modes

### 3.1 Equalizer drawer (js:255-275)
`eqBackTop` (zIndex 3, 18,60) and `eqBackBot` (zIndex 4, 18,72; `onEndMove=eqStep()`) sit under `mainBack` (zIndex 10). `eqBack` (zIndex 5) is a child of `eqBackBot` at (24,−54), hidden initially; the OUTATIME button is another child at (171,47).

| From | Trigger | Actions |
|---|---|---|
| closed (`eqBase=false`) | ||| (sticky, "Show Graphic Equalizer") | `eqBackTop.moveTo(18,118,500)`, `eqBackBot.moveTo(18,172,500)`, `eqBack.visible=true`, button down, `eqBase=true` |
| open | ||| ("Hide Graphic Equalizer") or the EQ's × | `moveTo(18,60,500)` / `(18,72,500)`, button up, `eqBase=false`; when the move ends `eqStep()` hides `eqBack` |

So the panel and the licence plate slide 100 px down in 0.5 s; on close the panel stays drawn until the drawer is back under the console.

**Remembering it is broken**: `loadMainPrefs()` reads pref `eqBase`, stores its inverse and calls `toggleEQ()` (the same inversion trick as the video drawer), but `saveMainPrefs()` (js:245-247) saves the literal `false` instead of the state. Pref "false" → `eqBase=true` → `toggleEQ()` closes. The drawer therefore **always starts closed** (with a zero-distance 500 ms move).

### 3.2 Spline tension (js:277-288; wms:58-62)
Three sticky buttons on the EQ: "Move Independently" (`enableSplineTension=false`, tension 0), "Loose Group" (enabled, tension 2), "Tight Group" (enabled, tension 10). `checkSplineTension()` (on load and after each click) lights the matching one. WMP's default (enabled, tension 3) matches none, so **none is lit until you pick one**. With tension on, dragging one band drags its neighbours.

### 3.3 Info window (js:591-669) — §6.
### 3.4 No colour modes, no shutter, no mini mode.

---

## 4. Intro/outro & animations

- **Intro**: `introAnim` (wms:18) at 61,12, zIndex 20 (over the console), passThrough: `anim.gif`, 363×142, **101 frames, plays once, 9.4 s**, ending on a fully transparent frame that uncovers the real console. Frame delays: 2 s on the first frame, then mostly 70 ms with holds of 100-500 ms, then 46 frames at 20 ms (WMP shows ≥ 47 ms each).
  1. The DeLorean's rear: black screen, tail-light clusters, OUTATIME plate (2 s).
  2. The screen plays a slideshow, each image fading through: the Part I poster (Marty checking his watch, Doc), Doc and Marty, Marty on the Part II hoverboard / DeLorean, the Part III western trio, the clock tower, the DeLorean racing, lightning, Doc and Marty's startled faces.
  3. A white flash, then the chrome BACK TO THE FUTURE logo slams in on the blue screen.
  4. The tail lights dim, the chrome keys rise in, the orange glyphs and light bars glow, the plate drops into place under the console; last frame transparent.
- The buttons under the intro are live from the start (it is passThrough).
- **EQ drawer**: 500 ms linear slide (§3.1).
- No hover animations (all hover art is static PNG). No outro.

---

## 5. Sounds

None. The skin ships no WAV files and never calls `theme.playSound`.

---

## 6. Controls map

### mainView (children of `mainBack` unless noted)
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `metadata` | 160,16 · 131 wide | Arial 7 white, centred, scrolling 50 ms / 2 px | `updateMetadata()` |
| `time` | 300,16 | Arial Narrow 7 bold white | `currentPositionString` |
| Left glyphs | 71,21 · 72×49 | `m_left_no/hov/do`, `m_left_map.png` | #0099ff ⓘ info → `toggleView('infoView','infoViewer')`, tooltip Show/Hide Back To The Future Information; #00ccff ✱ vis, Show/Hide Visualizations; #00ffff ☰ playlist, Show/Hide Playlist; #00ffcc ||| EQ drawer, sticky, Show/Hide Graphic Equalizer |
| `seekMain` | 82,56 · 108×20 | `seek.png` **20 frames stacked vertically** (bottom = empty), `seek_map.png` | max = duration; seeks on mouse-up; tooltip "Seek" |
| Transport keys (2 groups, same art) | 69,75 · 351×56 | `m_buttons_no/hov/do`, `m_buttons_map.png` | group 1: #0000ff stop, #0033ff prev, #0066ff play; group 2: #0099ff next, #00ccff "Open Media File" (`openFile()`) |
| `pausebutton` | 206,81 · 73×31, z 11 | `m_pause_*` | visible while pause is available |
| Right glyphs | 347,21 · 72×49 | `m_right_*`, map | #0000ff Return To Full Mode, #0033ff Minimize, #0066ff Close, #0099ff mute (sticky, Mute/Sound) |
| `volume` | 295,54 · 108×22 | `vol.png` 20 frames stacked (bottom = 0), `vol_map.png` | ↔ volume, unmutes; tooltip = value while dragging; `volKey` |
| OUTATIME plate (child of `eqBackBot`) | 171,47 · 108×34 | `m_outatime_no/hov/do` | `player.launchURL('http://www.bttfmovie.com')`, "Back To The Future" |

### EQ panel (`eqBack`, 400×98)
| Control | Pos | Action |
|---|---|---|
| ◀ / ▶ | 158,3 / 232,3 | previous / next preset |
| `eqPresetText` | 170,3 · 66 | preset title, Arial 8 bold `#fefb01` |
| Reset | 33,28 | `eq.reset(); player.settings.balance=0` |
| Spline tension | 3,63 · 81×30, map | #00ccff independent, #0099ff loose, #0066ff tight (§3.2) |
| `eq1..eq10` | 93+23(n−1), 32 · 11×54 | slider, thumb `eq_thumb.png`, `foregroundImage eq_slider.png` with `slide="false"` (the fill is revealed from the bottom up to the thumb), −14..14; **borderSize 4 on bands 1-2 and 6 on bands 3-10** |
| `balance` | 334,79 · 53×11 | thumb `eq_balance_thumb.png`, −100..100 |
| × | 348,29 | `toggleEQ(); eqButton.down=false` |

### plView (w×h)
Frame (§2): `f_top_left` 0,0; `f_left_s` 0,215 (tiled down); `f_bot_left` 0,h−86; `f_bot_s` 138,h−93; `f_bot_right` w−312,h−173; `f_right_s` w−312,128; `f_top_right` w−282,0; `f_top_s` 203,0; side drawer `leftPlDrawer` at w−288 (158 wide, zIndex 3, under the frame) with × at 131,16 and the grip at 133,h−25 ("Resize - [use mouse or arrow keys]", ±20 px); logo plate `f_logo.png` (223×46) centred at the bottom (top h−57) with the logo button at 8,0 → bttfmovie.com. Repeat (#0000ff) / shuffle (#0033ff) at 4,16 (`pl_shuff_*`). `plFrame` playlist at 44,26 · (w−218)×(h−93): columns Name, Artist, Album, Time, drop-down visible.

### visView
Same frame; ◀ (−25,12) and ▶ (99,12) relative to the logo plate: `visEffects.previous()/next(); displayVisText()`. `visMask` at 44,26 · (w−218)×(h−93); `visEffectsText` (Verdana 8 bold white, bottom 20 px, centred) shows the effect title at load and "Effect: Preset" after a change; the 6 s view timer hides it (`hideVisText` sets the interval to 0, `displayVisText` back to 6000).

### infoView (532×302)
Frame without grip. Content (43,23): `c_back.jpg` 316×216 with `dvd_date.jpg` (21,0, passThrough) and the menu group (2,26; `c_menu_*`, map): #0000ff "Back To The Future" (`showInfo(...,1)`, 2 pages), #0033ff "Part II" (2), #0066ff "Part III" (2), #0099ff **"Cast Crew" → section 5** (5 pages), #00ccff **"Movie Images" → section 4** (7 pages), #00ffff "Web Destinations" (6, 1 page). `infoSub` (43,23 · 316×216) shows `c_sub_<section>_<page>.jpg`; "Return To Menu" (65,217); ◀ ▶ (277,217; `c_nav_*` with disabled art); on the web page `infoWeb` (65,121; `c_links_*`): "Purchase The Back To The Future Trilogy" → `http://www.amazon.com/exec/obidos/ASIN/B00006AL1E/backtothefuture-20`, "Visit The Back To The Future Website" → `http://www.bttfmovie.com`.

### videoView (not ported)
Drawer `leftDrawer` slides out 130 px (`toggleVidDrawer`, 500 ms) with volume, seek, hue/saturation/brightness/contrast sliders and click-to-reset labels; zoom button cycles 100/150/200/75 % ("Video Size - [current: X%] - [next: Y%]").

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:64-88): with media open, "status - author - title" (author from `#author`, else `author`). Called from `checkPlayerState()` on play/open-state changes. The `<player status="updateMetadata();">` attribute (wms:12) is not an event (should be `status_onchange`), so status-only changes don't refresh it.
- **Time**: elapsed only (`currentPositionString`).
- **Playlist**: WMP playlist with drop-down, repeat/shuffle, size remembered.
- **EQ**: 10 bands, presets, reset (+ balance), spline tension, balance. No SRS, no crossfade.
- **Visualization**: shared effect/preset, caption.
- **Info**: DVD promo content (§8).

---

## 8. Easter eggs & hidden behaviours

1. **The DeLorean intro** (wms:18): 9.4 s, plays on every load: the DeLorean's tail with the OUTATIME plate, a trilogy slideshow on its screen, a time-travel white flash and the logo, then the car morphs into the player.
2. **OUTATIME licence plate is a button** (wms:83): the California plate under the console opens bttfmovie.com ("Back To The Future"). It belongs to the EQ drawer, so it **rides down with the drawer** when the equalizer opens.
3. **The equalizer is a drawer** hidden under the console: the ||| glyph (top-left of the screen) slides it out; its × or the glyph slides it back (§3.1). It never remembers being open (saveMainPrefs bug).
4. **Spline-tension buttons**: the three little slider icons at the EQ's left make the bands move independently, in a loose group or in a tight group (drag one band and its neighbours follow). None is lit at first (WMP's default tension 3 matches no button).
5. **Mismatched slider travel**: EQ bands 1-2 have `borderSize="4"`, bands 3-10 `"6"`, so the first two thumbs travel 4 px further than the rest.
6. **Back To The Future Information window** (ⓘ): synopses of all three films (2 pages each), cast and crew (5 pages, "KEY: 1=part I, 2=part II, 3=part III, *=all three"), seven movie stills, and a web page. The "Cast Crew" and "Movie Images" buttons are wired to sections 5 and 4, i.e. in the opposite order to their numbering.
7. **Amazon affiliate link**: "Purchase The Back To The Future Trilogy" goes to Amazon ASIN B00006AL1E with the associate tag `backtothefuture-20`.
8. **"ON DVD AND VIDEO DECEMBER 17, 2002"** banner across the top of the info window.
9. **Logo plates are links**: the BACK TO THE FUTURE plate at the bottom of the playlist, vis, video and info windows opens bttfmovie.com.
10. **Winamp hotkeys** (`viewHotKeys`, js:101-134, on every view): Z previous, X play, C pause, V stop, B next, L open file. Key codes 80 ("P"), 102 ("f") and 70 ("F") have an **empty case** — a hotkey that was planned (probably full screen) and never written.
11. **Reversed volume keys** (`volKey`, js:191-212; volume focused): **Left/Up raise** and **Right/Down lower** the volume by 5, the opposite of every other TSF skin. Any of them unmutes.
12. **Resize grips** advertise "[use mouse or arrow keys]": ±20 px per arrow (`viewResizer`, js:136-151).
13. **Self-managing windows**: the main view's hidden `<video>` opens the video window when video starts, `checkPlayerState()` also closes the vis window then; the video window closes itself for audio and stops video playback when closed.
14. **Template leftovers / bugs**: `navCheck()`'s `infoMode==infoMode` (always true); `closeView(vidID)` saves a pref named "videoView"; `checkVisualsPlayerState()` is an empty switch; `var infoGo` is shadowed by `showInfo`'s parameter; `status=` instead of `status_onchange`.
15. **Unreferenced images**: none; every image is used (the `vid_*` ones only by the video window). The importer found 8 hit maps and 2 position maps, all used.

---

## 9. Runtime requirements

- No controlView: `theme.openView/closeView` from the main view; prefs `plViewer, visViewer, infoViewer, eqBase, PlaylistWidth, PlaylistHeight, visWidth, visHeight, videoWidth, videoHeight, vidSnapper, drawerStatus`.
- View ids used as script objects (`plView.width`, `visView.timerInterval`).
- `moveTo` + `onEndMove`; one-shot animated GIF (101 frames, 20-2000 ms delays) ending transparent.
- customSliders whose strips are **stacked vertically** (frames bottom = min) with grayscale maps.
- `slider` with `foregroundImage` + `slide="false"` (reveal), `thumbImage`, `borderSize`, vertical.
- Two buttongroups sharing one image set at the same spot.
- `eq.enableSplineTension` / `eq.splineTension` with neighbour-coupled bands.

---

## 10. Web-port notes

- Intro has no sound, so it can play as soon as the skin shows.
- `bttfmovie.com` and the Amazon link → Internet Archive snapshots from 2002.
- `openFile()` (⏏ key, L) → show the playlist/library.
- Leave out the video window (music plays as audio).
- The kit's `useEqualizer()` has no spline tension and no multi-band setter; implement locally.
- The second transport group must not repaint the shared base image over the first group's hover/pressed states.

---

## Port notes

Hand-port in `components/skins/back-to-the-future/`: `index.tsx` (window state and sizes, hotkeys), `main-view.tsx` (console, intro, EQ drawer), `side-views.tsx` (the shared chrome frame with its side drawer and logo plate, playlist, visualization), `info-view.tsx` (the DVD content window), `extras.tsx` (spline tension and the revealed-fill EQ band). From the reference ports: `StripSlider` (`stalker/extras.tsx`, bottom = min stacks) for the seek and volume light bars, `ResizeGrip`, `useSaveViewSize`, `loadViewSize` (`world-of-warcraft/tsf-template.tsx`).

Album window: the visualization window's chrome frame (side drawer with × and resize grip, logo plate whose ◀ ▶ flip between info and art; `side-views.tsx` `AlbumView`), 500×310 (370×310 of chrome, min 485×301) left of the console, its bottom level with the console's so it clears the playlist below, open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the metadata text.

**Ported**
- Main window: shaped console, title marquee (Arial 7 white) and elapsed time (Arial Narrow 7 bold), left and right glyph groups (info / vis / playlist / sticky EQ; return / minimize / close / sticky mute) with Show/Hide tooltips, seek and volume light bars (20-frame vertical strips; seek on release), the five transport keys (two buttongroups on one art set), the pause key while playing.
- Intro: `anim.gif` (101 frames, 9.4 s, once) over the console as soon as the skin shows (it has no sound, so it doesn't wait for the first click); its last frame is transparent. The console under it is live throughout, as in WMP (passThrough).
- EQ drawer (`toggleEQ()` / `eqStep()`): both drawer parts slide 500 ms linear; the panel shows at once on open and hides when the close slide ends; always starts closed (the `saveMainPrefs` bug). The OUTATIME plate rides on it.
- EQ panel: preset ◀ ▶ and yellow preset name, reset (+ balance), the three spline-tension buttons (none lit at WMP's default tension 3), ten bands with the fill revealed up to the thumb and the original borderSize mismatch (4 on bands 1-2, 6 on 3-10), balance, × .
- Playlist (560×308 default, saved as `PlaylistWidth/PlaylistHeight`): music library in the skin's navy/grey/orange/yellow, repeat and shuffle, resize grip; logo plate link.
- Visualization (515×308, saved as `visWidth/visHeight`): simulated effect, prev/next beside the logo plate, the caption (effect title at load, "Effect: Preset" after a change, hidden 6 s later).
- Info window (532×302): menu, the three synopses, cast & crew (5 pages), movie images (7), web links, Return To Menu, ◀ ▶ with disabled art; pages swap without fades as in the original.
- Hotkeys Z/X/C/V/B and L (opens the playlist/library).

**Easter eggs and how to trigger them**
1. **DeLorean intro**: load the skin (or switch to it): the car's tail and OUTATIME plate, a trilogy slideshow on the screen, a white flash, the logo, then the console.
2. **OUTATIME plate**: click the licence plate under the console → bttfmovie.com (Internet Archive, 2002).
3. **EQ drawer**: click the ||| glyph at the screen's top-left (or its tooltip "Show Graphic Equalizer"); the equalizer and the plate slide down from under the console. Its × or the glyph slides it back.
4. **Spline tension**: in the open drawer, the three small slider icons at the left: independent, loose group (drag a band and one neighbour each side follows), tight group (up to five each side follow).
5. **Information window**: the ⓘ glyph. Note the menu's "Cast Crew" and "Movie Images" open sections 5 and 4. The DVD date banner is on top.
6. **Amazon affiliate link** with the `backtothefuture-20` tag: Info → Web Destinations → "Purchase The Back To The Future Trilogy" (Internet Archive).
7. **Logo plates**: the BACK TO THE FUTURE plate at the bottom of the playlist, vis and info windows opens bttfmovie.com.
8. **Reversed volume keys**: focus the volume bar (Tab) and press Left/Up to raise, Right/Down to lower.
9. **Mismatched EQ travel**: the first two bands' thumbs go 2 px further at each end than the other eight.
10. Hotkeys Z/X/C/V/B/L; P and F do nothing (empty case in the original).

**Deviations**
- Left out: the video window (zoom, snap-to-video, slide-out settings drawer), its auto-open from the hidden `<video>`, the vis window's auto-close for video, the file dialog (⏏ key and L open the playlist/library).
- Spline-tension coupling is an approximation (WMP never documented its curve), stored in `_global` prefs `eqEnableSplineTension` / `eqSplineTension`.
- Side windows open at fixed offsets around the main window; `place()` keeps them clear of the open EQ drawer.
- The playlist has no "Time" column header naming (it uses the kit's Length) and no status bar.
- The second transport buttongroup doesn't repaint the shared base image (in the kit it would cover the first group's hover/pressed keys).

**Kit gaps worked around locally**
- `extras.tsx`: spline tension (`useSplineTension`, `coupledGains`) and `setEqGains` (writes all ten bands at once through `useEqualizer()`'s `_global` preference keys, since the kit only sets one band per render); `EqBand`, a vertical slider whose `foregroundImage` is revealed from min to the thumb (`slide="false"`).
- Vertical bottom-to-top customSlider strips: `StripSlider` from `stalker/extras.tsx`.

**Verified in the browser**: intro plays and ends on the console, playlist frame, EQ drawer opens with its bands and the plate moves down, info window opens and Movie Images page 1 shows with the menu/nav overlay, no console errors.
**Not verified**: dragging the EQ bands with tension (code-reviewed only), the vis caption timing, resize grips, compact layout, hover art on every button. Thin seams can show between the frame's tiled slices when the stage scales the window.

### Kit migration

- From the kit: `loadViewSize` / `useSaveViewSize` (`components/wmp/tsf.tsx`), `ResizeGrip` (`window.tsx`), `useSplineTension`, `coupledGains` and `writeGains` (`equalizer.ts`; same preference keys, curve and ±14 clamp, and `coupledGains` already returns whole numbers, so `writeGains`' rounding stores the same values as the old `setEqGains`). All three archive links go through `openArchived(2002, …)` (`links.ts`, same URLs).
- Seek and volume light bars: kit `CustomSlider layout="vertical" order="max-first"` (frames bottom = min), replacing the import of S.T.A.L.K.E.R.'s `StripSlider`. Its key rule is kept inline: arrow keys are `preventDefault`ed while the bar is enabled (seek: media open with a duration), and the volume handler runs after.
- `EqBand` (`extras.tsx`) is now a kit `Slider` with `foreground={fill} tiled={false} slide={false} fillSnap="start" fillFollows="value"`: the fill is revealed from `round(border + (1 - frac) × travel)` down, as before; `eq_slider.png` is exactly as tall as the band, so the kit's bottom anchoring draws it where the old top-anchored div did. Its spline-tension `onChange` / `onCommit` stay local.
- Kept local: the frame and drawer, the EQ drawer's `Layer` move (its `onEndMove` is still the CSS transition end), the vis caption timer.
- Verified in the browser (2026-12-01): seek / volume frames (0 → bottom frame, 70 / 75 → frames 6 / 5), volume arrow keys (prevented), disabled seek ignores keys; EQ bands reveal from 27 px at 0 dB; dragging 250 Hz to +7 / -7 wrote `0,1,4,7,4,1,…` / `0,-1,-4,-7,-4,-1,…` (preset Custom) with the neighbours' fills following, a second drag started from the new gains; Reset restored Default; Amazon and bttfmovie.com links; no console errors.
