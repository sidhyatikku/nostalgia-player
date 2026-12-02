# Alienware Superman — "Alienware Area-51® Superman™ Edition Systems" WMP skin (TheSkinsFactory for Alienware, 2006)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/alienware-superman/source/` (`superman.wms`, 498 lines; `superman.js`, 1904 lines; `preview.js`, 14 lines, identical to Star Wars'). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 169 images (no animations), 7 hit maps, 4 slider maps, 2 WAVs (`public/skins/alienware-superman/`, manifest `components/skins/alienware-superman/assets.gen.ts`).

Made for the **Alienware Area-51 Superman Edition** PCs (2006, the *Superman Returns* year; copyright tag "(s06)"). Same 2005 TSF Alienware template as Star Wars (`star-wars.md`; `superman.js` is `sw.js` with edits), but rearranged: the main window is a **Superman shield** with transport buttons only, and the display (title, clock, volume, seek) and the playlist / EQ / vis buttons live in a separate **metadata bar** window. No shutter, no intro, no timers in the views, only two sounds.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Alienware Area-51® Superman™ Edition Systems` (wms:10) |
| author | `TheSkinsFactory.com` |
| copyright | `SUPERMAN and all related characters and elements are trademarks of and © DC Comics. (s06)` |
| Header comments | "The Skins Factory / … / Superman" (wms:1-7, js:1-7) |

**Main window: 322 × 267** (`main_back.png`, magenta-keyed). Preview `preview.png` 322×267: the main window plus a small Superman shield with "™" in the bottom-right corner that is not in the skin itself.

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `previewView` (wms:12) | bg `preview.png` | 0×0 | chooser thumbnail → `controlView` | WMP | – |
| `controlView` (wms:14-18) | – | invisible | controller (`onLoadSkin`, js:30-66; `checkRemoteViewStatus`, js:75-143): reopens pl / eq / vis / info / **meta** from their prefs, opens `mainView`, polls the mailbox (`remoteCallPl/Eq/Vis/Info/Meta/VidRemote…`, `minimizeView`, `exitView`) every 100 ms, auto-opens video | theme load | `exitView` |
| `mainView` (wms:21-54) | 322×267 | 322×267 | the shield with transport and window buttons; **no timer** | controller | × |
| `metaView` (wms:57-140) | 475×70 | 475×70 | the metadata bar: SUPERMAN™ logo, title, status, clock, mute, volume, seek, pl / EQ / vis / Alienware buttons | the shield's "≡" button (`remoteCallMeta`) | its × / toggle |
| `eqView` (wms:143-197) | 356×193 | 356×193 | EQ / balance / SRS / skin-sound toggle | EQ button (metadata bar) | × / toggle |
| `plView` (wms:201-314) | 222×192, min 555×302 | saved `plWidth/plHeight` else **555×302** | playlist, album art, library list, search, CD rip | playlist button (metadata bar) | × / toggle |
| `visView` (wms:318-411) | 222×192, min 356×192 | saved else **356×192** | visualization + now-playing / rating overlays + glass glare | vis button (metadata bar) | × / toggle / auto-close for video |
| `videoView` (wms:415-461) | 222×192, min 350×249 | video + (40,59); idle 350×249 | video | auto for video | × (stops playback) |
| `vidRemoteView` (wms:464-495) | 222×220 | 222×220 | video settings | video window | × |

Mailbox protocol as Star Wars (`toggleView`, js:645-654; `onViewClose`, js:656-666). `metaViewer` is only "true" after the bar was opened once, so on a first run **only the shield appears**.

---

## 2. Look

- **Main window**: a glossy blue faceted device shaped like Superman's **"S" shield** (red/yellow emblem on the front face), with a red bar on top. Left flank: three glyphs (folder / open, ⏮, ■) that glow light blue on hover; right flank: glyphs (≡ metadata bar, ▶❚❚ play, ❚❚ pause) and three round chrome buttons (×, ⌂ Return To Full Mode, – Minimize). Disabled art (`m_left_dis`, `m_right_dis`) dims unavailable transport glyphs.
- **Metadata bar** (`meta_back.png` 475×70): a blue rounded bar with a chrome "SUPERMAN™" logo hanging off the left, a red LCD panel (clock and title, volume and seek tick bars under them), a red button strip (☰ playlist, EQ bars, ✲ vis, Alienware alien head) and a red × button.
- Text **#FFDF1B** (Superman yellow) on red. Playlist: yellow on **#B51417**, playing row black on yellow, selection white on #993133.
- **EQ** (`eq_back.png` 356×193): blue frame, red LED panel with ten bands, red III / waveform / ⤨ strip; captions are bitmaps (`eq_0..21.png`, `speaker_0..2.png` "HEADPHONES" / "NORMAL SPEAKERS" / "LARGE SPEAKERS", `balance_text`, `srs_text` "WOW EFFECTS", `trubass_text`, `wow_text`).
- **Playlist / vis frames**: blue frames with unequal corners (131 px left, 83 px right, 91 px tall); the playlist has an inner red frame whose top-right panel shows a **Superman shield** (`pl_top_right.png`) where album art appears; the vis window has a multi-piece glass glare.

---

## 3. States & modes

- **No shutter / intro**: `onLoadMain` (js:169-183) only defaults `soundFX` and resets `exitView`. The "Open/Close Shutter" and "Close Outer Shutter" strings survive in `locSub` (wms:135-137) unused.
- **Clock mode**: pref `seekStatus` toggled by clicking a clock digit (`SetTimeShowState`, js:374-396). `setTimeStatus` (which set the tooltips at load) is commented out in both `onLoadMain` and `onLoadMeta`.
- **Status icon** (`onChangeMetaPlayerState`, js:243-266): `status_play.png` while playing, `status_pause.png` while paused, `status_stop.png` whenever Stop is unavailable (initial art: play).
- **SRS dimming** (`setSrsOn` / `setSrsOff`, js:1416-1446): on → `alphaBlendTo(255, 300)`; off → speaker caption to **100**, TruBass / WOW labels to **10** and both SRS sliders to **0** (they vanish); instant on load.
- **Album art** (pref `albumArt`, default "false", js:780-783; `updateAlbumArt` / `toggleAlbumArt`, js:842-881): on → `plAlbumArt` (21,3 in the top-right panel, 115×115, `resizeBackgroundImage`) shows `WMPImage_AlbumArtLarge` under a glass glare (`pl_album_art_glare.png`); off → hidden, uncovering the shield art. Toggling also writes `albumArtOn` / `albumArtOff` = "true" (never read).
- **Vis overlays**: as Star Wars §3.5.
- **Playlist CD mode**: as Star Wars §3.6; entering it widens the window to ≥ 600 px (js:1260-1261).

---

## 4. Animations

None in the main window. Fades only: SRS (300 ms), vis overlays (200 / 400 / 500 ms), video idle art. All hovers are static PNGs (the shield's glyph hovers are whole-flank sheets clipped by the mapping image).

---

## 5. Sounds

`checkSoundPref(file)` (js:333-337); pref `soundFX` (created "true", js:324-331).

| File | Length | When |
|---|---|---|
| `button.wav` | 47 ms | open, prev, stop, pause, play, next (shield); Alienware link; each EQ set element, EQ prev / next, SRS, speaker; each playlist set element; search; vis set group; video zoom |
| `window.wav` | 0.74 s | the shield's metadata-bar button; playlist / EQ / vis buttons on the bar; video remote |

Not sounded: minimize, Return To Full Mode, close, mute, sliders, the clock. **Skin-sound switch**: EQ set element #0033ff (wms:152), **down = sounds off**; note that its own click sound is checked *before* the toggle, so turning sounds off still clicks and turning them on is silent.

---

## 6. Controls map

### mainView
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| left group | 16,96 · 87×124 | `m_left_no/hov/do/dis.png`, `m_left_map.png` | #0000ff "Open Media File"; #0033ff prev (`prevelement`); #0066ff stop (`stopelement`); all `button.wav` |
| pause group | 152,169 · 49×56, z5 | `m_pause_*`, `m_pause_map.png` | pause, visible while pausable |
| right group | 152,96 · 149×129 | `m_right_no/hov/do/dis.png`, `m_right_map.png` | #0000ff play; #0033ff next; #0066ff `btnMeta` → `window.wav` + `remoteCallMeta` ("Show/Hide Metadata"); #0099ff Minimize; #00ccff Return To Full Mode; #00ffff Close |

### metaView (children of `meta_back.png`)
| Control | Pos | Action |
|---|---|---|
| `metadata` | 204,33 · 100×30 | Arial 9 #FFDF1B, centred, scrolling 40 ms / 1 px; same rules as Star Wars ("status - author - title / playlist") |
| `metaStatus` | 97,34 | play / pause / stop icon (disabled button) |
| mute | 97,49 · 14×14 | `m_mute_*` + hoverDown `m_mute_do_hov.png`; sticky |
| `volume` customSlider | 112,51 · 86×10 | `volume.png` 86×150 = **15 frames stacked vertically**; unmutes; value tooltip while changing; `onVolKeyPress` ±5 |
| `seek` customSlider | 205,51 · 98×10 | `seek.png` 98×170 = **17 vertical frames**; clock follows the drag; tooltip "m:ss / total"; `onSeekKeyPress` ±10 s |
| set group | 317,27 · 111×37 (`meta_set_*`, map) | #0000ff playlist, #0033ff EQ, #0066ff vis (`window.wav`, Show/Hide tooltips); #0099ff `button.wav` + `launchURL('http://www.alienware.com/')` "Visit Alienware.com" |
| × | 429,28 · 36×36 | `meta_close_*` → `onViewClose('metaViewer')` |
| clock (z22) | 112,35: `time5` 0, `time6` 9, colon 19 (29×13), `time1` 24, `time2` 33, `time3` 48, `time4` 57; cells 11×13 | `time_1..6.png` 110×13 (glyphs 0-9 at 11 px), `time_colon.png` 30×13 (both colons); click a digit → `SetTimeShowState` |

### eqView (children of `eq_back.png`; glare `eq_glare.png` at 9,40, z20)
| Control | Pos | Action |
|---|---|---|
| set group (`eq_set_*`, 80×25) | 16,5 | #0000ff III Reset (+ balance 0); #0033ff waveform = skin sounds; #0066ff ⤨ crossfade (sticky, 7000) |
| × | 308,4 (34×28) | close |
| ◀ / ▶ | 30,46 / 165,46 | previous / next preset |
| preset caption (z40) | 65,46 | `eq_<currentPreset>.png`; tooltip = preset title |
| "BALANCE" caption (z40) | 236,48 | `balance_text.png` |
| `eq1..eq10` | x 31+15n, y 62 · 10×82 | `eq_slider.png` 130×82 = 13 horizontal frames; ±1 on arrows |
| `balance` slider | 215,62 · 93×10 | thumb `bal_thumb.png` 8×10, borderSize 4, −100..100 |
| SRS / speaker | 191,88 / 191,118 (27×23) | toggle / next speaker size (enabled = SRS, `eq_speaker_dis.png`) |
| `truBass` / `wowEffect` | 77,153 / 241,153 · 88×12 | `srs_slider.png` 88×180 = 15 vertical frames; ±9 |
| captions | 224,123 speaker; 225,93 `srs_text`; 26,153 `trubass_text`; 171,153 `wow_text` | |

### plView (W×H, default 555×302)
| Control | Pos | Action |
|---|---|---|
| outer frame | `f_top_left` 131×91, `f_top_right` 83×91, `f_bot_left` 131×91, `f_bot_right` 83×91, tiles between | |
| inner frame `plLayer` | 19,39 · W−38×H−58, black | `pl_top_left` 169×87, `pl_left_tile`, `pl_bot_left` 169×44, `pl_bot_tile` (21 tall, from 169), `pl_bot_right` 139×21, `pl_right_tile` (from y 114), `pl_top_right` 139×124 (Superman shield; album art at 21,3 + glare at 21,4), `pl_top_tile` (51 tall, from 169), `pl_listbox_top` 119×46 at (plW−120, 122) |
| set group (`pl_set_*`, 109×27) | 15,4 | #0000ff shuffle, #0033ff repeat, #0066ff **album art** ("Show Album Art" / "Hide Album Art"), #0099ff Rip Audio CD; each `button.wav` |
| × | W−48,4 | close |
| `playlist1` | 23,43 · W−168×H−82 | `pl_background.png`; colours §2 |
| search | W−133,167: edit (85×12, Verdana 8 yellow on black, "Search…") + `pl_search_*` (16×16, enabled with text) | as Star Wars |
| "Media Library" | W−133,191 | Tahoma 8 bold |
| `plListBox1` | W−135,207 · 111×H−230 | Arial 8 yellow on #B51417; as Star Wars |
| footer | 26,H−37 "N Items in …"; W−216,H−37 size (right-aligned) | |
| grip | W−25,H−17 (`f_resize.png` 25×17) | arrows ±20 px |

### visView (W×H, default 356×192)
Outer frame as plView; set group `vis_set_*` (57×27, map `vis_set_map.png`) at 15,4; × at W−48,4; grip W−25,H−17; `visFrame` at 23,43 · W−46×H−66 with the Star Wars overlays (yellow text); **glass glare** `glareLayer` (z40, 9,40 · W−29×H−50, passThrough) built from `g_top_left` 219×90, `g_top_tile` (from 219), `g_top_right` 103×90, `g_left_tile`, `g_right_tile`, `g_bot_left` 242×48, `g_bot_tile` (from 242), `g_bot_right` 77×48.

---

## 7. Media features

As Star Wars §7 (title, clock, volume, seek, playlist with library list / search / CD rip, full EQ, vis with ratings, video), plus **album art** in the playlist and the play/pause/stop **status icon** in the metadata bar.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Detachable display**: everything but transport lives in the metadata bar, opened from the shield's "≡" glyph (right flank, top). It is closed on a first run, so a new user sees only the shield; once opened it is remembered.
2. **Alien head → alienware.com**: the fourth button of the metadata bar's strip (wms:83).
3. **Album art in the shield frame**: the playlist strip's third button swaps the Superman shield panel for the current album's cover under a glass glare (pref `albumArt`, off by default).
4. **Six-digit clock with a stuck digit**: `drawSeekDigits` (js:339-371) was reworked for hours (`frame = 11`; minutes tens `% 60`, then hours into `time6`), but the `time5` line is commented out, so the clock reads **0H:MM:SS** with a leading 0 that never changes (and hours wrap at 10).
5. **Invisible remaining-time mode**: clicking a digit flips to remaining time, but the minus sign (`timeDash`) sits in a `visible="false"` subview with `image=""` (wms:94-96), so remaining and elapsed look alike; only the tooltip ("Click to show elapsed time") tells. Tooltips appear only after the first click (`setTimeStatus` is commented out). The colon is a button inside a `passThrough` subview, so it takes no clicks.
6. **SRS off hides the SRS sliders completely** (alpha 0) and fades their labels to alpha 10.
7. **Skin-sound switch** (EQ waveform): clicks on the way off, silent on the way on (sound checked before the toggle).
8. **Vis window**: hover the visualization for the now-playing / star-rating panels (rate 1-5 stars), hover ◀ ▶ for the effect name; as Star Wars §8.8-8.9.
9. **Glare seam**: `resizeVisGlare()` (js:1691-1695) sets the *bottom* tile (named `glareTopTile`) to `width − 322` and the *top* tile (`glareBotTile`) to `width − 319`, the two corner widths swapped, leaving a 3 px gap in the bottom glare and a 3 px overlap at the top. It runs from the view's `onResize` (wms:319); the bottom tile is declared 1 px wide until then.
10. **Hotkeys** on every view (`onHotKeyPress`, js:695-724): `z` previous, `x` play, `c` pause, `v` stop, `b` next, `l` open file (key codes 122/90, 120/88, 99/67, 118/86, 98/66, 108/76). Slider keys as Star Wars.
11. **Leftovers from Star Wars / the template**:
    - "Show/Hide Alienware Information" strings and `infoViewer` / `remoteCallInfo` handling, but no info view; shutter strings, but no shutter.
    - `time` text and `updateSeekToolTip2` / `seek2` (no such element), `onFastFwd` / `onRewind` / `onVolInc` / `onVolDec` / `fixSeek`, the video drawer.
    - Cross-view binding: the clock buttons in `metaView` bind `visible="wmpprop:mainBackGroup1.visible"`, an element of `mainView` (wms:92-120), which can't resolve (always visible).
    - Broken bindings shared with Star Wars: `wmpprop:mainModeVis.visible`, `wmppprop:visFrame.visible`, `currentEffectType_onchange` on `<player>`.
    - `albumArtOn` / `albumArtOff` prefs written, never read.
    - **Unreferenced images** (per the importer): `eq_1..21.png`, `speaker_1..2.png` (built at run time), `vid_set_map.png` (truly unused). Referenced but missing: `pl_copy_right.png`, `pl_dropdown.png`, `pl_dropdown_arrow.png` (commented), `vid_drawer_do.png`, `vid_drawer_do1.png` (dead code).
12. The preview image carries a little Superman shield "™" badge that the skin never shows.

---

## 9. Runtime requirements

As Star Wars §9, plus: `resizeBackgroundImage` subviews fed `WMPImage_AlbumArtLarge`; a regular `slider` with a thumb (balance); custom sliders with vertical strips for volume, seek, TruBass and WOW.

---

## 10. Web-port notes

1. The main window and the metadata bar are two windows; place the bar under the shield. Open the bar and the playlist by default so the library and the display are reachable (first-run deviation).
2. Vertical film strips (volume, seek, TruBass, WOW): local slider.
3. Album art: the library has `coverUrl`s; show the current album's cover when the toggle is on.
4. Asymmetric frames (131 / 83 px corners) and the inner playlist frame.
5. Ratings stored per track in local preferences; CD ripping, video and the remote left out.

---

## Port notes

Ported 2026-12-01 to `components/skins/alienware-superman/` (`index.tsx`, `main-view.tsx`, `meta-view.tsx`, `side-views.tsx`, `playlist-view.tsx`). Reuses `StripSlider`, `CornerFrame`, `TrackList` and `totalDuration` from `components/skins/star-wars/extras.tsx` (same template).

Album window: the visualization window's blue frame, ◀ ▶ pair (flips between the info page and the zoomed cover), close button, resize grip and screen glare (`side-views.tsx` `AlbumView`; the glare is now the local `ScreenGlare`, shared with visView), 360×290 (min 356×192) left of the shield, ending above the metadata bar (the closed-by-default EQ and vis windows open on that side too), opened by clicking the metadata bar's scrolling title (the shield has no display of its own). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- The shield (322×267): left / right glyph groups with hover, pressed and disabled sheets, the pause overlay, Minimize / Return To Full Mode / Close, and the "≡" metadata-bar toggle (`window.wav`).
- The metadata bar (475×70) as its own window: scrolling title (Star Wars rules), play / pause / stop status icon, mute, the vertical-strip volume and seek sliders (frames follow the drag), the six-cell clock with its stuck leading 0 (`drawSeekDigits` arithmetic), the remaining-time toggle with no minus sign and tooltips only after the first click, the non-clickable colon, playlist / EQ / vis buttons and the alien head → alienware.com (Internet Archive, 2006).
- EQ (356×193): bands, bitmap preset / speaker captions, reset (+balance), crossfade, skin-sound switch (down = off; its click sounds on the way off only), SRS with the 300 ms fades to the original alphas (sliders 0, labels 10, speaker caption 100), balance thumb slider, arrow-key steps.
- Playlist (555×302, resizable): outer 131/83 px frame, inner red frame, **album art** toggle (pref `albumArt`, default off) showing the current album's `coverUrl` under the glass glare over the Superman shield panel, `PlaylistControl` as "Now Playing", the album list box, search, footer, shuffle / repeat.
- Vis (356×192, resizable): visualizer, now-playing / star-rating overlays with their hover fades, effect-name bar, and the 8-piece glass glare with the swapped tile widths (the 3 px seam).
- Sounds per §5, hotkeys Z X C V B L, open-window prefs.

**Easter eggs implemented (how to trigger)**
1. Metadata bar: the "≡" glyph at the top of the shield's right flank hides / shows it.
2. Alien head (4th button of the bar's strip): archived alienware.com.
3. Album art: playlist strip, third button.
4. Clock: click a digit; elapsed and remaining look the same (watch the tooltip); the first digit is always 0.
5. SRS off makes the TruBass / WOW sliders vanish.
6. Skin-sound switch click asymmetry (EQ waveform button).
7. Ratings: hover the visualization, click a star (stored per track in `rating:<YouTube id>`).

**Deviations**
- The metadata bar and the playlist start open on a first run (the original opens neither, leaving only the shield), since every other window is reached through the bar.
- Compact (phone) layout puts the bar above the shield and one side window under it.
- Video window, remote and CD ripping left out (the CD button has no element); file-open → library. Library list box lists albums; search results play their album from the chosen track; footer shows total length instead of file size; no auto-ratings.
- `WMPImage_AlbumArtLarge` → the library's cover URL; with no cover the shield panel shows.

**Kit gaps**: none new (uses the Star Wars `extras.tsx` helpers).

**Not verified**: sounds by ear; hit shapes of the vertical-strip sliders; whether the cover art aspect matches WMP's `resizeBackgroundImage` stretch (it is stretched to 115×115 here).

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged. Nothing is imported from `../star-wars` any more.
- Star Wars' `StripSlider` → kit `CustomSlider layout="vertical"` (volume, seek, TruBass, WOW); `CornerFrame` → kit `layer`; `TrackList` / `TrackRow` / `totalDuration` → kit `playlist`.
- Vis prev/next: the wrapper's `onPointerLeave` → `GroupElement.onLeave` on both buttons.
- Alien head → kit `openArchived(2006, …)` (`links`).
- Kept local: the six-cell, hour-aware clock (its reworked drawSeekDigits is not the kit's four-digit `seekDigits`), the SRS fades, ratings in `rating:<id>` prefs.
- Checked in the browser: volume drag and ±5 keys (15 stacked frames), TruBass drag with SRS on, both frames, a library album's track list, the vis name bar fading in and out, the alien-head URL; no console errors.
