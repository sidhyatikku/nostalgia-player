# The Last Samurai — WMP 9 skin (TheSkinsFactory for Warner Bros., 2003)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/last-samurai/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `samurai_e.wms` (428 lines), `samurai.js` (1108 lines). Archive: `skins-src/last-samurai.wmz`, file dates 29 Oct – 1 Nov 2003 (the film opened 5 Dec 2003). One sound, `intro.wav` (11.8 s). Nothing about this skin was found in `docs/skin-history.md`.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `The Last Samurai` (wms:8) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2003 Warner Bros. Entertainment Inc.` |
| Script copyright | js:7-10 "Copyright © 2003. The Skins Factory, Inc." |
| Template | TheSkinsFactory's 2003 WMP 9 multi-window template: an invisible `controlView` opens/closes floating windows through preference "mailboxes" (the older form of the World of Warcraft / LotR template: no alternating first tick, no library listbox, no vis overlays). |

**Main window: 344 × 422** (`main_back.png`): a red lacquered samurai armour (kabuto helmet with gold horns and a red menpō mask), the "Tom Cruise / The Last Samurai / 武士道" logo on the breastplate, gold side plates with the window buttons and the dials, a gold transport block at the bottom. The main window has **no text display at all**: metadata and time live in a separate "Metadata Window".

### Views

| id | Size | Purpose | Opened by |
|---|---|---|---|
| `mediaSwitcherView` (wms:10) | 0×0 | Preview (`preview.png` 344×420: main + meta + EQ); `onLoadPreview()` switches to `controlView` (js:12-18). | WMP |
| `controlView` (wms:12-15) | invisible | 100 ms `checkViewStatus()` mailbox poller (js:54-92); `checkControlPlayerState()` on load and on play-state changes opens the video window for video media. | — |
| `mainView` (wms:17-85) | 344×422 | The armour. 1500 ms timer `playIntro()`. | `onLoadSkin()` |
| `metaView` (wms:88-103) | 138×150 | Gold lion-dog (komainu) crest on a red shield: metadata marquee + time. | `remoteCallMeta` |
| `plView` (wms:106-153) | declared 369×348, min 387×323, size remembered (`plWidth/plHeight`) | Playlist with WMP's drop-down list selector. | `remoteCallPl` |
| `visView` (wms:156-202) | declared 369×348, min 321×300, size remembered (`visWidth/visHeight`) | Visualization. | `remoteCallVis` |
| `eqView` (wms:205-257) | 282×265 | Gold mask with headphones: EQ, balance, SRS WOW, skin-sounds toggle. | `remoteCallEq` |
| `videoView` (wms:260-349) | min 317×300 | Video with a slide-out settings drawer. | controlView, for video media |
| `infoView` (wms:352-426) | declared 369×348, min 378×394, **forced to 378×394 on load** (js:840-852) | Trailers / Gallery / About The Story / Web Destinations. | `remoteCallInfo` |

The pl/vis/info windows paint only their top `H-77` px: the bottom frame pieces sit at `H-202` and are 125 tall, so the last 77 px of each view are transparent (the video view's drawer uses that space).

### Window protocol

Main-window buttons write `remoteCallPl/Eq/Vis/Info/Meta`, `minimizeView`, `exitView` = "true"; `checkViewStatus()` toggles (`toggleView`, js:439-448), minimizes or closes, and clears the mailbox. Each window's onLoad saves `<x>Viewer = "true"`; its close button saves "false" (`closeView`, js:450-460; closing the video window also stops playback). `onLoadSkin()` reopens windows whose pref is "true" (js:20-52).

---

## 2. Look

- Two **window styles** for the pl/vis/info/video frames (§3.1): style 1, red lacquer with a thin gold trim and rope-tied rivets (`f_*_1.png`); style 2, a heavy gold frame with red lacquer inside (`f_*_2.png`). Each style has its own buttons: style 1 a centred gold pill bar at the top (`pl_set`, `vis_set`, `f_close`, `vid_set`, 133×20, y = 9); style 2 a small two-button block at (58,1) (`pl2_set`, `vis2_set`, `vid_zoom`) and a round close button at (W-81,1) (`f2_close`), plus `f_resize_2.png`.
- Text colour `#d9c25a` (old gold): meta window metadata (Arial 8) and time (Arial 11 bold); playlist foreground. Playlist: black background, playing row white on `#891a14` (lacquer red), disabled `#556382`.
- EQ: a gold mask wearing headphones; curved "SRS WOW EFFECTS" and speaker-size labels ("Headphones", "Normal Speakers", "Large Speakers") on the headband (`eq_srs_text.png`, `speaker_0..2.png`), preset name as an engraved plate (`eq_0..21.png`: Default, Rock, Rap, Grunge, Metal, Dance, Techno, Country, Jazz, Acoustic, Folk, New Age, Classical, Blues, Oldies, Reggae, Opera, Swing, Speech, Music 56K, Music 28K, **Custom**).
- Info: 300×240 pages, red torii-gate header with the logo, black brush-calligraphy lower half, menu in gold small caps, WB shield.

---

## 3. States & modes

### 3.1 Window styles ("Toggle Window Styles" egg)

- Pref `eFrame`: "true" = style 2 (gold), "false" = style 1 (red). `mainStartUp()` → `loadFramePref()` (js:160-175) saves **"true" on first run**, so the gold style is the default even though the .wms declares the red pieces.
- `toggleFrames()` (js:949-957), on the tiny `m_egg` button on the helmet, flips the pref. Nothing else happens in the main window.
- Each framed window polls the pref on its own 500 ms timer (`checkPLColor`, `checkVisColor`, `checkInfoColor`, `checkVidColor`, js:982-1108) and swaps instantly: the 8 pieces (`toggleFrameColor(win, n)` builds `win + x + ".backgroundImage='f_..._n.png'"` by `eval`, js:959-980), the button sets, the resize grip image and (video) the drawer shadow. So open windows change style up to half a second after the click, independently of each other. Windows also apply the current style in their onLoad.
- The EQ and meta windows have one style only.

### 3.2 Other states

- Pause plate over the play button while pause is available (`visible="wmpenabled:player.controls.pause"`).
- Transport elements disabled (`m_set_3_dis.png`) when not available.
- Info window: menu ⇄ one of four sections (§4.2).
- EQ: SRS on/off (speaker button disabled art, WOW/TruBass sliders disabled); skin sounds on/off.
- Video: settings drawer in/out (500 ms `moveTo`, pref `drawerStatus`), zoom 50/75/100/150/200 %.

---

## 4. Intro/outro & animations

### 4.1 Intro (wms:69, js:120-136)

`introAnim` (97,191) 149×102, zIndex 20, passThrough, starts as `intro_static.png` (plain red lacquer, hiding the breastplate logo). The main view's `timerInterval="1500"` runs `playIntro()`:
1. **t = 1.5 s**: background → `intro_anim.gif` (124 frames × 80 ms = 9.92 s, plays once: samurai silhouettes performing a sword kata in the breastplate panel, then the "Tom Cruise / The Last Samurai / 武士道" logo writes itself back in), `checkSoundPref('intro.wav')` plays the 11.8 s intro music if skin sounds are on, `timerInterval = 13000`.
2. The GIF's last frame is **fully transparent**, revealing the logo button underneath at ≈ 11.4 s.
3. **t = 14.5 s**: background → "" and the timer stops.

### 4.2 Info pages (js:854-945)

`infoSub.alphaBlend = 50`, new page, `alphaBlendTo(255, 500)`; when the fade ends the page becomes `menuBack`'s background. Return To Menu: menuBack back to `c_back.jpg`, page fades out over 500 ms.

### 4.3 Video drawer

`vidDrawer.moveTo(0, h-99, 500)` out / `moveTo(0, h-193, 500)` in (js:821-837).

No other animations: hover/down states are static PNGs.

---

## 5. Sounds

| Sound | When | Condition |
|---|---|---|
| `intro.wav` (11.8 s) | 1.5 s after the main window loads, with the intro animation | pref `soundFX` = "true" (`checkSoundPref`, js:154-158). `loadSoundPrefValue()` saves "true" on first run (js:147-152). |

The EQ's top-left button (`fxButton`, "Turn Off Skin Sounds" / "Turn On Skin Sounds") flips `soundFX` (`toggleSkinFx`, js:586-594). It is the only skin sound, so the toggle only matters for the next intro.

---

## 6. Controls map

### mainView (in `mainBackFrame`, zIndex 2)

| Element | Pos / size | Action | Tooltip |
|---|---|---|---|
| `m_egg` button | (163,63) 15×12, `tabStop="false"` | `toggleFrames()` | "Toggle Window Styles" |
| `seek` customSlider | (30,179), map 27×98, 36 frames | seek on mouse up | "mm:ss / duration" while dragging, "Seek" |
| `m_set_1` group | (35,200) 66×104 | #0000ff `remoteCallMeta`; #0033ff Return To Full Mode; #0066ff `remoteCallInfo` | Show/Hide Metadata Window; Return To Full Mode; Show/Hide The Last Samurai Information |
| `m_logo` button | (115,197) 116×96 | `launchURL('http://lastsamurai.warnerbros.com')` | "Visit The Last Samurai Website" |
| `m_set_2` group (z3) | (243,200) 66×104 | #0000ff `exitView`; #0033ff `minimizeView`; #0066ff mute (sticky) | Close; Minimize; Mute / Sound |
| `volume` customSlider | (287,184), map 29×98, 17 frames | volume, unmutes | value while dragging, "Volume" |
| `m_set_3` group A | (115,299) 116×108 | #0000ff **prevelement** | |
| `m_pause` group (z3) | (143,301) 57×52 | #0000ff pauseelement, visible while pause is available | |
| `m_set_3` group B | (115,299) | #0033ff play, #0066ff next, #0099ff `openFile('file')`, #00ccff stop, #00ffff `remoteCallEq`, #00ffcc `remoteCallPl`, #00ff99 `remoteCallVis` | WMP defaults; Open Media File; Show/Hide Equalizer / Playlist / Visualizations |

The same plate is declared twice, once with only Previous and once with everything else (wms:52-66).

### metaView

`metadata` (23,84) 95×30, Arial 8 `#d9c25a`, marquee 80 ms / 2 px, centred. `time` (20,100) 101 wide, Arial 11 bold `#d9c25a`, centred, `currentPositionString` (blank when stopped). No close button: it closes from the main window's meta button.

### plView

Style 1: `pl_set` centred at y 9 (#0000ff shuffle, #0033ff repeat, #0066ff close). Style 2: `pl2_set` (58,1) shuffle/repeat, `f2_close` (W-81,1). `playlist1` in (39,39) W-78 × H-155 with the drop-down visible (its `pl_dropdown*.png` art is missing from the archive), columns #, Title, Artist, Album, Type, Length, status bar "Selected: …" / "Total Time: …". Grip (W-40,H-116) 34×34, drag or arrows ±20.

### visView

Style 1: `vis_set` centred (prev, next, close). Style 2: `vis2_set` (58,1) prev/next, `f2_close`. Effect in (39,39) W-78 × H-155 (WMPEFFECTS default `onclick="next();"`). Grip as playlist.

### eqView

`eq_set1` (24,48) 42×71: #0000ff skin sounds (sticky, down = sounds off), #0033ff crossfade (sticky), #0066ff SRS WOW (sticky). Speaker size (142,7) 16×16 (enabled with SRS, `eq_speaker_dis.png` otherwise). Ten sliders x = 81 + 12·i, y 64, 11×48, thumb 11×6, borderSize 2, own track `eq_slider_N.png`. `eq_nav` (79,114) 122×16: previous/next preset around the preset plate (112,114). Balance (142,134), WOW (142,146), TruBass (142,158): 56×6, thumb `eq_thumb_2` with hover/down art, borderSize 10; WOW/TruBass enabled with SRS. `eq_set2` (227,68) 29×51: reset (also balance 0), close. Labels as disabled buttons: `eq_srs_text` (57,10), `speaker_N` (158,11), `eq_misc_text` group (79,132) with tooltips Balance / WOW Effect / TruBass.

### infoView (378×394)

Style 1 close: `f_close` group centred at y 9; style 2: `f2_close` (W-81,1). `menuBack` (39,39) 300×240 with the menu at (+38,+128) 226×86: #0000ff Trailers → `showInfo('true','false',3)`; #0033ff Gallery → `showInfo('true','true',2)`; #0066ff About The Story → `showInfo('true','true',1)`; #0099ff Web Destinations → `showInfo('true','false',4)`. Prev (+17,+221) and Next (+264,+221) in 47×17 subviews (25×19 buttons, clipped), Return To Menu (+122,+225) 58×16.

Links (hidden until their page has faded in, js:938-945):
- `link1` (+36,+111) 226×17, last Gallery page (10): "Click For More Photos" → `http://lastsamurai.warnerbros.com`.
- `link2` (+58,+31) 181×181, Trailers page: eight hotspots `openFile('http://raincloud.warnerbros.com/wbmovies/lastsamurai/trailer/trailer_{56,100,300,500}.asx')` and `…/teaser/teaser_{56,100,300,500}.asx` ("Click To View 56K Trailer" … "Click To View 500K Teaser"). They load the stream straight into the player.
- `link3` (+14,+94) 270×50, Web Destinations: the film's website; "Learn More About Windows Media Player 9 Series" → `http://go.microsoft.com/fwlink/?LinkId=20219`.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:207-245), on `status_onChange` ('status') and `currentPlaylist_onChange` ('playlist'):
  - 'status': ignored unless media is open; then `"<status> - <author> - <name>"` (each " - " only when the part before it is non-empty).
  - 'playlist': ignored on an empty playlist; when media is **not** open, `"<author> - <name>"`. **When media is open it doesn't reset the text and appends the name to whatever is there** (a bug: a playlist change while playing gives e.g. "Playing - Artist - SongSong").
  - Scrolls only when wider than the box. `metaStartUp()` runs the 'status' form once.
- **Time**: elapsed `currentPositionString` (blank when stopped); no remaining-time mode.
- **Playlist**: WMP's own control with the drop-down (playlists, library views) and status bar; no listbox or search in this skin.
- **Video**: auto-opens, zoom, settings drawer; vis window closes itself for video.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **"Toggle Window Styles" egg** (wms:29, js:949-1108). Trigger: click the small round gold crest on the front of the helmet, between the horns (163,63; 15×12, no tab stop; it only lights up on hover). Every open playlist / visualization / information (and video) window swaps between the gold frame (default) and the red lacquer frame within 0.5 s, each on its own timer, with a different button layout. Remembered (pref `eFrame`). This is what the importer's "unused `*_2` images" are: `f_*_2.png` and `f_resize_2.png` are only named by string concatenation.
2. **Intro**: samurai sword-kata silhouettes in the breastplate panel with 11.8 s of music, 1.5 s after the skin opens (§4.1). The logo is hidden by a blank lacquer plate until then.
3. **Skin-sounds toggle hidden in the EQ** (top-left button of the mask's left ear): turns the intro music off for later loads.
4. **Breastplate logo is a link** to the film's website (wms:40).
5. **Trailer and teaser streams** in the info window (Trailers): eight bit-rate choices that load the stream into the player itself (they would open the video window).
6. **Hidden "Click For More Photos" link** that only appears on the 10th (last) Gallery page, after it has faded in.
7. **Clicking the visualization** advances to the next effect (WMPEFFECTS default `onclick="next();"`).
8. **Hotkeys** on every view (`viewHotKeys`, js:261-290; `event.keycode` = character code): Z/z (90/122) previous, X/x (88/120) play, C/c (67/99) pause, V/v (86/118) stop, B/b (66/98) next, **L/l (76/108) opens the file dialog** (unlike the later template, the 'file' argument is passed here).
9. **Focused-control keys**: volume (`volKey`, js:385-409) Right/Up +5, Left/Down −5 (clamped), unmutes; seek (`seekKey`, js:411-435) Left/Down −10 s, Right/Up +10 s with media open; resize grips (`viewResizer`, js:292-309) ±20 px. `eqKey` / `sliderKey` (js:546-572) exist for keyboard EQ control but nothing calls them.
10. **Duplicated transport plate**: Previous lives in its own copy of `m_set_3` under the main one (wms:52-58).
11. **Metadata append bug** (§7).
12. **Self-managing windows**: video opens itself for video media, the vis window closes itself for video, closing video stops playback.
13. **Dead code**: `displayVisText()` / `hideVisText()` reference a missing `visEffectsSub` and set `visView.timerInterval` (js:658-667); `checkPlayerState()` has the video auto-open commented out (js:177-203); `eqKey`, `sliderKey`.
14. **Unreferenced images**: none in effect. The literal scan flags `c_sub_*` (built as `"c_sub_" + infoMode + "_" + navGo`), `eq_1..21.png` (`"eq_" + eq.currentPreset`), `speaker_1/2.png` (`"speaker_" + size`) and the eight `f_*_2.png` frame pieces (`toggleFrameColor`). Referenced but missing: `pl_dropdown.png`, `pl_dropdown_back.png`.
15. **Preferences**: `plViewer, eqViewer, visViewer, infoViewer, metaViewer, vidViewer`; mailboxes `remoteCallPl/Eq/Vis/Info/Meta, minimizeView, exitView`; `eFrame`, `soundFX`; sizes `plWidth, plHeight, visWidth, visHeight, videoWidth, videoHeight`; video `vidSnapper, drawerStatus`.

---

## 9. Runtime requirements

WMP 9 object model: `player` (playState, openState 13, status, URL, currentMedia name/author/duration/imageSourceWidth, controls, settings volume/mute/balance/getMode/setMode, launchURL), `theme` (open/closeView, load/savePreference returning "--", openDialog, playSound), `view` (width/height, minWidth/minHeight, timerInterval, size('bottomright'), minimize, close, returnToMediaCenter), `mediacenter` (effectType/effectPreset/videoZoom), `eq` (gainLevel1..10, currentPreset index, currentPresetTitle, presets, crossFade, enhancedAudio, speakerSize, currentSpeakerName, wowLevel, truBassLevel), `vidset`. Elements: subview (alignment stretch/right/bottom/center, transparencyColor, moveTo + onEndMove, alphaBlendTo + onEndAlphaBlend), button (hover/down/disabled/hoverDown images, sticky), buttongroup with predefined prev/play/pause/next/stop elements and disabledImage, customSlider (36- and 17-frame strips), slider (thumb hover/down images), text (marquee), playlist (drop-down, status templates, colours), effects, video, videosettings, equalizerSettings. JScript quirks: `eval`-built assignments, element ids as globals, string→bool coercion (`showInfo('true','false',3)`), post-increment arguments (`infoNavNext(navGo++)`), case-insensitive members.

---

## 10. Web-port notes

- Reuse the World of Warcraft port's `useControlView`, `useAlphaBlend`, `ResizeGrip`, `loadViewSize`/`useSaveViewSize` (same mailbox protocol; this older controller has no alternating first tick, harmless).
- The intro has sound: show `intro_static` until `powered`, then run the 1.5 s / 13 s timer.
- The trailer streams are dead (`raincloud.warnerbros.com`); their `.asx` files are archived (2006) but only point at dead `mms://` streams. Send them to their Wayback snapshots.
- Leave out the video window and its drawer.
- The main window shows no track info, so the meta window is the only time/metadata display.

---

## Port notes

Hand-port in `components/skins/last-samurai/`: `index.tsx` (controlView, window state, sizes, compact layout), `main-view.tsx` (the armour and the intro), `frame.tsx` (the two window styles: the `eFrame` follower and the 8-piece frame), `side-views.tsx` (metadata, playlist, visualization, equalizer) and `info-view.tsx`. The mailbox controller, `useAlphaBlend`, `ResizeGrip` and remembered sizes are imported from `components/skins/world-of-warcraft/tsf-template.tsx`.

Album window: the visualization window's frame in the current `eFrame` style (red lacquer with the ◀ ▶ × pill set, or gold with ◀ ▶ and the round close), its ◀ ▶ flipping between info and art (`side-views.tsx` `AlbumView`), 380×380 (303 px of chrome, min 345×340) left of the armour, above the metadata crest, open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the track text in the metadata window (the main window has no display; new `remoteCallAlbum` mailbox).

**Ported**
- Main window: armour, seek and volume dials (36 and 17 frames, value tooltips while dragging), meta / Return To Full Mode / info plate, close / minimize / sticky mute plate, breastplate logo link, the transport plate with disabled art (previous, play, next, open, stop, EQ, playlist, vis) and the pause plate while playing, Z/X/C/V/B and L hotkeys, the helmet egg.
- Intro: `playIntro()` statement for statement. The blank lacquer plate hides the logo until the first click (`powered`); 1.5 s later the 124-frame kata animation and `intro.wav` start; 13 s after that the layer is removed.
- controlView: every button writes its mailbox (`remoteCallPl/Eq/Vis/Info/Meta`, `minimizeView`, `exitView`) and the 100 ms timer acts on it. Open windows and the playlist/vis sizes persist.
- Window styles: `toggleFrames()` flips `eFrame`; the playlist, vis and info windows each poll it every 500 ms and swap their frame pieces, button layout (centred pill bar ⇄ corner block + round close) and resize grip. Gold is the default, as on the original's first run.
- Metadata window: `updateMetadata` driven by status and playlist changes, including the append bug; elapsed time, blank when stopped.
- Playlist: the music library in the gold-on-black palette (playing row white on lacquer red), shuffle / repeat / close in both styles, resize grip.
- Visualization: simulated effect, prev / next / close in both styles, click-to-advance, resize grip.
- Equalizer: preset plates `eq_0..21` (Custom = 21) following the current preset, speaker labels, ten bands, preset prev/next, balance / WOW / TruBass with the hover thumb, SRS, crossfade, speaker size (disabled art without SRS), reset (also balance), close, and the skin-sounds toggle.
- Information window (378×394): menu → Trailers / Gallery (10) / About The Story (5) / Web Destinations, 500 ms fades from alpha 50, finished pages becoming the background, links appearing only after the fade, every page change hiding them, clipped nav buttons.

**Easter eggs and how to trigger them**
1. **Toggle Window Styles**: click the small round gold crest on the front of the helmet, between the horns. Within half a second every open playlist / visualization / information window swaps between the gold frame and the red lacquer frame, each on its own timer, with a different button layout. Remembered.
2. **Intro**: after the first click, a samurai sword kata plays in the breastplate with 11.8 s of music, then the logo writes itself back in.
3. **Skin sounds** off/on: the top button of the EQ mask's left ear-piece. It only affects the intro music.
4. **Breastplate logo** opens the film's archived website.
5. **Trailers** page: eight trailer/teaser bit-rates (their archived `.asx` files).
6. **"Click For More Photos"**: page through the Gallery to page 10; the link appears once the page has faded in.
7. **Click the visualization** to go to the next effect.
8. **L** opens the library; Z/X/C/V/B transport; arrows on the focused dials (Right/Up up) and resize grips (±20 px).

**Deviations**
- Left out: the video window and its settings drawer (style 2 also had its own drawer button and shadow), and the file dialog ("Open Media File" and L open the playlist/library).
- The metadata window starts open (the original only reopened it if it was open last time) because the main window has no display; the playlist starts open as the library.
- The two copies of the transport plate are drawn as one group, so Previous shows its hover glow (in WMP the second copy is drawn over the first).
- The playlist uses `PlaylistControl`'s album drop-down in place of WMP's playlist drop-down (whose art was missing anyway) and has no "Selected / Total Time" status bar.
- The trailer hotspots and the WMP 9 link open Internet Archive snapshots. The trailers' snapshots are `.asx` playlists from 2006 pointing at dead `mms://` streams, so the browser downloads a small file instead of playing anything; the WMP 9 `fwlink` was never archived.
- The `eq_misc_text` labels have no tooltips; `eq_thumb_2_do.png` is unused (`Slider` has no pressed thumb, so the hover thumb shows while dragging).
- The egg button is reachable with Tab (`tabStop="false"` in the original).

**Kit gaps worked around locally**: none new. `Slider` lacks a pressed-thumb image (`thumbDownImage`); `ImageButton` has no `tabStop` option.

**Verified** in the shared browser (2026-12-01): no console errors; the blank plate before the first click, then the intro animation; the egg switches the open playlist from gold to red within 1.5 s; EQ, vis and info open through the mailboxes; Trailers, Gallery page 10 and Web Destinations show their links after the fade, and Next is disabled on page 10.

**Not verified**: the intro music, hover/down art on every button, dial dragging, playback-driven states (including the metadata append bug), resizing in style 1 at minimum sizes, and the compact phone layout.

### Kit migration

- From the kit: `useControlView`, `remoteCall`, `loadViewSize` / `useSaveViewSize` (`components/wmp/tsf.tsx`), `useAlphaBlend` (`motion.tsx`), `ResizeGrip` (`window.tsx`), and every archive link (`openSite`, the info window's site, trailer `.asx` and WMP 9 links) through `openArchived` (`links.ts`, same years and URLs). Nothing is imported from `world-of-warcraft/` any more.
- Kept local: `frame.tsx` (the two window styles), `MetaView`, `GoldClose`, the info window's `Clip`.
- Behaviour unchanged, including the two deviations listed above: the kit now has `thumbDown` on `Slider` and `tabStop` on `ImageButton`, so `eq_thumb_2_do.png` and the helmet egg's `tabStop="false"` could now be honoured, but that would change behaviour and was left for a separate fix.
- Verified in the browser (2026-12-01): info window fades and links (Trailers, Web Destinations) and the breastplate link open the same archive URLs, no console errors.
