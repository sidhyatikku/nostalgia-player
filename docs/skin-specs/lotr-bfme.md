# LOTR: BFME — "Lord of the Rings: The Battle for Middle Earth" WMP skin (TheSkinsFactory, 2004–05)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`, `preview.js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/lotr-bfme/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `lotr.wms` (504 lines), `lotr.js` (1946 lines), `preview.js` (49 lines). Archive: `skins-src/lotr-bfme.wmz`, 183 files, file dates 27 Dec 2004 – 11 Jan 2005. **No sounds.** Nothing about this skin was found in `docs/skin-history.md`.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Lord of the Rings: The Battle for Middle Earth` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© MMIV New Line Productions, Inc. … Game code and certain audio visual elements © 2004 Electronic Arts Inc.` |
| Template | TheSkinsFactory's multi-window template, the same script as World of Warcraft (2005) and S.T.A.L.K.E.R., minus WoW's colour themes. An invisible `controlView` opens and closes floating windows through preference "mailboxes". |
| Branding | "Games for Windows" (Microsoft Games for Windows promotion): the intro animation and the info window's "Game with Windows XP" link. |

**Main window: 301 × 411** (`main_back.png`, magenta = cut-out): a silver-and-gold shield with the BFME logo in a gilded ring, two tabs on each upper side, a row of five gold transport plates at the bottom.

### Views

| id | Size | Purpose | Opened by |
|---|---|---|---|
| `previewView` (wms:11) | 0×0 | Chooser thumbnail (`preview.png`, 283×402). `onLoadSkinPreview()` → `checkPlayerVersion()` (preview.js:6-49). | WMP |
| `upgradeView` (wms:14-41) | 402×285 | "This skin is designed to work with Windows Media Player 10 and Windows XP" message. | `checkPlayerVersion()` on WMP 7, 8, 9 |
| `controlView` (wms:43-46) | invisible | Window controller, 100 ms timer `checkRemoteViewStatus()`. | `checkPlayerVersion()` on WMP 10+ |
| `mainView` (wms:49-126) | 301×411 | The shield. | `onLoadSkin()` |
| `plView` (wms:129-227) | declared 602×345, **min 642×350** (so always ≥ 642 wide) | Playlist + library listbox + search + album art + CD rip mode. Resizable, size remembered (`plWidth/plHeight`). | `remoteCallPl` |
| `eqView` (wms:230-276) | 348×263 (`resizAble="true"` but no grip, one fixed bitmap) | EQ, balance, SRS WOW. | `remoteCallEq` |
| `visView` (wms:279-357) | min 402×285 | Visualization with artist/title band, star rating, effect-name band. Resizable, size remembered (`visWidth/visHeight`). | `remoteCallVis` |
| `videoView` (wms:360-412) | min 402×286 | Video, zoom button, settings remote. | controlView, automatically for video media |
| `vidRemoteView` (wms:415-445) | 164×198 | Brightness/contrast/saturation/hue. | video window's first pill |
| `infoView` (wms:448-501) | declared 402×285, min 465×374, **forced to 465×374 on load** (js:1842-1847); resizable but has no grip | "Information" pages: 16 screenshots and a links page. | `remoteCallInfo` |

### Window protocol (js:10-105)

Every main-window button only writes a preference: `remoteCallPl/Eq/Vis/Info/VidRemote` = "true", `minimizeView` = "true", `exitView` = "true". The controlView's 100 ms timer alternates: first tick runs `onChangeControlPlayerState()` (auto-opens the video window when `ImageSourceWidth > 0`), every later tick reads the mailboxes, toggles the window (`toggleView`), clears the mailbox, minimizes, or closes the skin. Each window's `onLoad` saves `<x>Viewer = "true"`, its close button saves "false" (`onViewClose`, js:619-629), and `onLoadSkin()` reopens every window whose pref is "true" (js:10-39). `onLoadSkin` resets `vidViewer` and `exitView` to "false".

---

## 2. Look

- Main window: stone/silver shield, gold ring around a sunset BFME logo. Text is white Tahoma: metadata 10 pt at (100,205) 100 wide, centred marquee (40 ms / 1 px); time 10 pt bold at (120,220) 60 wide, centred.
- Side windows share an 8-piece stone frame with orange leather corner straps (`f_*` for vis/info/upgrade, `pl_*` for the playlist, `vid_*` for video). Close buttons are small gold "X" plates; button sets are gold pills.
- Playlist: striped light-grey rows (`pl_background.png`, 143×140), text `#383632`, playing row white on `#c85c1f`, selected `#101010` on `#948F87` (`#B1AEA9` unfocused) (js:716-781). Library listbox `#f5f5f5` / `#383632`, Arial 8. Search edit box white Verdana 8 on `#C1531D`. Labels white Tahoma/Verdana 8.
- Vis overlays: `#c85c1f` bands tiled with `vis_star_back.png` / `vis_star_back2.png`, white text (artist 12 pt, title 14 pt bold).
- EQ: a single stone plate (`eq_back.png`) with ten slots, each with its own track bitmap (`eq_slider_1..10.png`), orange bars for balance/WOW/TruBass, gold thumbs.
- Info pages: 418×292 sepia-orange Minas Tirith art (`c_back.jpg`, menu "Screenshots / Web destinations", New Line, EA, Games for Windows and ESRB "T" logos).

---

## 3. States & modes

- **Main window**: no modes; the pause plate replaces play while pause is available (`visible="wmpenabled:player.controls.pause"`).
- **Playlist window**: Library mode (playlist1 + plListBox1, label "Media Library") ⇄ **Rip Audio CD** mode (playlist2 with checkboxes and a "Rip Status" column, plListBox2 listing CD drives, label "Rip Audio CD", an orange `plCopySub` bar with "Rip Music" / "Abort Copy" text buttons) via the sticky `btnCdRip` pill (`loadCopyPlaylist`, js:1247-1281).
- **Album art**: on/off via sticky `btnAlbumArt` (pref `albumArt`, js:788-827); off by default (pref unset reads "--").
- **Library search mode**: pref `searchPl` = "true" after a search, suppressing the now-playing refresh (js:889-941).
- **Info window**: menu ⇄ Screenshots (16 pages, prev/next) ⇄ Web Destinations (one page with link hotspots).
- **EQ**: SRS on/off (labels fade 100 ⇄ 255, WOW/TruBass sliders and speaker button enabled only when on).
- **Video**: zoom cycle 50→100→150→200→75 % (`onVideoZoom`, js:1696-1711), "snap to video" vs remembered size (pref `vidSnapper`).
- No mini/compact mode.

---

## 4. Intro/outro & animations

1. **Intro: "Games for Windows" in the ring** (wms:109). `m_intro.gif`, 169×166 at (67,89), zIndex 20, passThrough, 138 frames, played once on every mainView load:
   - frame 0 (the BFME logo, identical to the background) holds **1500 ms**,
   - 136 frames at **40 ms**: the logo darkens, blue/green/orange light streaks, "Games for Windows" letters fly in, the Games for Windows badge holds, an orange swoosh, blue streaks, fade back to the logo,
   - the last frame is **fully transparent**, revealing the screen beneath (metadata and time). Total ≈ 6.98 s. No sound. The controls stay clickable through it.
2. **Info pages**: `infoSub.alphaBlend = 50`, new page, `alphaBlendTo(255, 400)`; when the fade ends the page becomes `menuBack`'s background so the next page fades over it. Return to menu: `menuBack` goes back to `c_back.jpg` instantly, then the page fades out over 500 ms (js:1853-1945).
3. **Vis overlays**: artist/title and rating bands fade in 200 ms on mouse move, out 400 ms on mouse out (only while media is open); the effect-name band fades in 200 ms on hovering/focusing the prev/next arrows, out 500 ms on leaving (js:1610-1633).
4. **EQ SRS labels**: `alphaBlendTo(255, 300)` on, `alphaBlendTo(100, 300)` off (`alphaBlendTo(100, 0)` on load when off) (js:1391-1431).
5. **Video splash**: `vid_back.png` fades in over 600 ms when nothing is playing (js:1784-1794).
6. Hover glows: every `*_hov.gif` is a 3-frame, 60 ms one-shot fade-in.

---

## 5. Sounds

None in the archive. The template's `checkSoundPref('button.wav')` on shuffle/repeat (wms:148-149) only plays when pref `soundFX` is "true", and `loadSoundPref()` (which would set it) is commented out in `onLoadMain` (js:138), so it never plays; `button.wav` is missing anyway.

---

## 6. Controls map

### mainView (all in `mainBackGroup1`, zIndex 10)

| Element | Pos / size | Action | Tooltip |
|---|---|---|---|
| `m_left` group | (31,72) 29×87 | #0000ff `remoteCallInfo`; #0033ff `remoteCallEq` | Show/Hide Lord of the Rings Information; Show/Hide Equalizer (`updateToolTip` on mouse over, js:468-478) |
| `m_mid` group | (95,89) 111×30 | #0000ff `minimizeView`; #0033ff `view.returnToMediaCenter()`; #0066ff `exitView` | Minimize / Return To Full Mode / Close |
| `m_right` group | (240,72) 29×87 | #0000ff `remoteCallVis`; #0033ff `remoteCallPl` | Show/Hide Visualizations / Playlist |
| `seek` customSlider | (66,161), map 73×94, 14 frames | drag; `onMouseUp` seeks; `onPositionChange` → `updateSeekToolTip()` | "mm:ss / duration" while dragging, "Seek" after |
| `volume` customSlider | (161,161), map 74×94, 14 frames | sets volume, unmutes | the value while dragging, "Volume" after |
| `mute` button (sticky) | (206,125) 29×34 | toggles mute | Mute / Sound |
| `m_open` group | (35,267) 72×91 | #0000ff `openMediaFile('file')`; #0033ff **prevelement** | Open Media File / (Previous) |
| play / pause | (110,300) 81×79 | `playbutton` / `pausebutton` (pause visible while pause is available) | WMP defaults |
| `m_stop` group | (193,267) 72×91 | #0000ff **nextelement**; #0033ff **stopelement** | WMP defaults |
| `metadata` text | (100,205) 100×30 | `updateMetadata` | |
| `time` text | (120,220) 60 | `currentPositionString`; "00:00" when Stop is unavailable | |

### plView

| Element | Pos | Action |
|---|---|---|
| `pl_set` group | (W-134,27) 101×19 | #0000ff shuffle (sticky); #0033ff repeat (sticky); #0066ff album art (sticky, "Show/Hide album art"); #0099ff CD rip (sticky, "Rip Audio CD" / "Show Playlist"); #00ccff close |
| `plSearchEdit` | (19,185) 103×13 | "Search..." placeholder cleared on focus / restored on blur; Enter searches (js:1185-1216) |
| `btnPlSearch` | (133,182) 22×19 | "Search Media Library", disabled until text is typed |
| `plListBox1` | (17,228) 137 wide, ≤ H-265 tall | "Now Playing", CD drives, every WMP playlist; select → shows it in playlist1; double-click → plays it and jumps back to "Now Playing" (js:829-1059). Height = 14 px × items + 1, capped (`resizeListBox`). |
| `plLibText` | (25,209) 122 wide | "Media Library" / "Rip Audio CD" |
| `plNameText` | (174,30) | "N Items in <listbox item>" (`updatePlInfo`, js:1102-1150) |
| `plCountText` | (W-140,H-27) | total file size "x.xx MB/GB" or "CD Drive", **in a `visible="false"` subview: computed, never shown** |
| `plAlbumArt` | (20,34) 130×130 | `WMPImage_AlbumArtLarge`, over the painted logo |
| `playlist1` | (172,50) W-202 × H-86 | columns #, Title, Artist, Album, Rating, Bitrate, Length |
| `pl_resize` | (W-28,H-27) 28×27 | drag, or arrow keys ±20 px |

### eqView

`eq_set` (253,27): reset (also `balance = 0`), crossfade (sticky, window 7000 ms), close. Ten vertical sliders at x = 44, 70, 96, 122, 149, 175, 202, 228, 254, 280, y 54 (tracks 14×91, thumb 14×9, borderSize 4, −14..14, tooltips 31hz…16khz). Balance (49,152) 92×12. Preset prev (170,151) / next (295,151), preset name (198,153) 92 wide. SRS (24,182) sticky; speaker size (170,182) enabled with SRS; WOW (49,206) and TruBass (199,206) sliders enabled with SRS. Labels drawn as disabled buttons: `speaker_N.png` (209,185) "Headphones / Normal Speakers / Large Speakers", `srs_text` (64,185), `wow_text` (63,218), `trubass_text` (224,218).

### visView

`vis_set` (W-96,27): previous / next visualization (hover/focus shows the name band) / close. `visFrame` (20,49) W-49 × H-84 hosts the effect, `visMeta` (artist 12 pt, title 14 pt bold), `visRating` (5 blank / rated / auto stars, "Rate Song" / "Rated" / "Rating" / "Auto Rated", big empty star with no playlist), `visName` ("<effect> - <preset>", 12 pt). Grip `f_resize` (W-29,H-31).

### infoView

Close (W-59,25). `menuBack` (19,48) 418×292 with the menu group at (+99,+142): #0000ff **Screenshots** → `showInfo('true','true',1)`; #0033ff **Web Destinations** → `showInfo('true','false',2)`. Prev (+138,+257), Return To Menu (+167,+257), Next (+252,+257). `link1` (+53,+85) 311×114: #0000ff "Lord of the Rings: Battle for Middle Earth" → `http://www.eagames.com/official/lordoftherings/thebattleformiddleearth/us/home.jsp`; #0033ff "Game with Windows XP" → `http://windowsgaming.com`.

### videoView / vidRemoteView (not ported)

Remote (#0000ff), zoom (#0033ff), close (#0066ff, **also stops playback**); `metadata2` marquee; resize grip that also saves the size and turns off snapping. Remote: four sliders −127..127 and reset buttons.

---

## 7. Media features

- **Metadata** `updateMetadata(type)` (js:327-395), on `status_onChange` and `currentPlaylist_onChange`:
  - status form when media is open: `"<status> - <author> - <name> / <playlist name>"` (author part dropped when empty), scrolling only when wider than the box;
  - not open: empty, then the playlist form if the playlist has items: `"<author> - <name> / <playlist name>"`, no scrolling. (WoW's version says "Waiting..." here; this one writes "".)
- **Time**: elapsed `currentPositionString`; "00:00" when Stop isn't available (`onChangeMainPlayerState`, js:179-201). **While the seek ball is dragged, the time display shows the dragged position** (`updateSeekToolTip` writes `time.value`, js:480-512).
- **Library search** (js:1185-1243): substring match, case-insensitive, on Author, Title, Album, Album Artist, Genre over the whole media library, shown in playlist1.
- **Now-playing refresh** (js:889-941): when the current playlist's name changes and the listbox is on "Now Playing", playlist1 blanks and the 800 ms plView timer reloads it.
- **Rating** (js:1509-1596): `UserRating` 10/40/60/80/99 for 1-5 stars; auto stars from `UserEffectiveRating`.
- **Video** auto-open/close, zoom snapping, video settings.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **"Games for Windows" intro** (wms:109). Trigger: open the skin. The BFME logo holds 1.5 s, then a ~5.5 s Games for Windows animation plays inside the ring and ends transparent (§4.1).
2. **WMP version gate** (preview.js:24-49, wms:14-41). On WMP 7, 8 or 9 the skin opens `upgradeView` instead: "This skin is designed to work with Windows Media Player 10 and Windows XP, you are currently using version: Windows Media Player N", a bold link "Download Windows Media 10 for Windows XP" (`go.microsoft.com/fwlink/?LinkID=16350`) whose tooltip still says "Download Windows Media 9 Series at WindowsMedia.com" (a copy-paste leftover), and "Close the skin to return to Full Mode". Its close button is "Return To Full Mode". Unreachable on WMP 10+ (and in the web port).
3. **Winamp hotkeys** on every view (`onHotKeyPress`, js:658-687; `event.keycode` = character code): Z/z (90/122) previous, X/x (88/120) play, C/c (67/99) pause, V/v (86/118) stop, B/b (66/98) next. **L/l (76/108) calls `openMediaFile()` without its `'file'` argument, so it does nothing** (js:1074-1076).
4. **Focused-control keys**: volume (`onVolKeyPress`, js:552-576) Right/Up +5, Left/Down −5 (clamped to 100/0), and any key unmutes; seek (`onSeekKeyPress`, js:578-602) Left/Down −10 s, Right/Up +10 s, only with media open; resize grips (`onViewResize`, js:689-709) Left/Up −20, Right/Down +20.
5. **Seek preview in the time display**: dragging the seek ball rewrites the time text with the dragged position (js:510).
6. **"Open" and "Previous" share a plate; "Next" and "Stop" share another** (m_open/m_stop groups use predefined `prevelement`/`nextelement`/`stopelement`, wms:94-105).
7. **Album art in the playlist window** (`btnAlbumArt`, the third pill): shows the current track's large album art over the painted BFME logo box; remembered (pref `albumArt`). It also writes never-read prefs `albumArtOn` / `albumArtOff`.
8. **Rip Audio CD mode** (fourth pill): swaps the whole playlist window to a CD ripping view (drive list, checkbox track list with Rip Status, "Rip Music" / "Abort Copy" text buttons that shift 1 px down-right while pressed: `onMouseDown="left=1;top=4"`, wms:179-183). Its bar art `pl_copy_left.png` / `pl_copy_right.png` is missing from the archive, so only the plain `#c85c1f` bar would show.
9. **Hidden playlist size counter**: `plCountText` gets the total file size of the listed tracks ("12.34 MB", "1.2 GB", or "CD Drive", `calcPlSize`, js:1152-1183) but sits in a `visible="false"` subview (wms:208-210).
10. **Info window link hotspots**: on Web Destinations, `link1` appears **immediately** (js:1880), not after the fade. `endAlphaBlend()` only reveals it for `infoMode == 3` (js:1938), a mode no button reaches.
11. **Unreachable info modes**: `showInfo` cases 3 ("links", which also moves the nav buttons to +41/+88/+220) and 4 ("bleh") (js:1882-1896); comments label mode 1 "story" and mode 2 "screenshots", but the buttons say Screenshots and Web Destinations. No `c_sub_3_*` / `c_sub_4_*` art exists.
12. **Star ratings** in the vis window, "Auto Rated" stars from WMP's effective rating, a big empty star with no playlist.
13. **Self-managing windows**: the video window opens itself for video media and closes for audio; the vis window closes itself when video plays (js:1457-1481); **closing the video window stops playback** (js:622-626).
14. **Typos with effects**: `visible="wmppprop:visFrame.visible"` on the effect (three p's, wms:341) is not a valid binding; `downToolTIp` on the SRS button; `resizAble`.
15. **Template leftovers** (no UI): the digit clock with elapsed/remaining toggle (`drawSeekDigits`, `SetTimeShowState`, `setTimeStatus`, pref `seekStatus`, hidden tooltips "Click to show elapsed/remaining time", js:154-323, wms:120-121), `onFastFwd/onRewind/onVolInc/onVolDec` (missing `btnVolUp/Down`), `fixSeek` (missing `screenTrackTime`), "Show/Hide Bars Visualization" tooltips (wms:122-123), `toggleVidDrawer` (missing `vid_drawer_do*.png`), commented `pl_shuff_*`, `pl_rep_*`, `pl_dropdown*` art.
16. **Unreferenced images**: none in effect. The importer's literal scan flags `c_sub_1_1..16`, `c_sub_2_1` and `speaker_1/2`, which are built by concatenation (`"c_sub_" + infoMode + "_" + navGo + ".jpg"`, `"speaker_" + speaker + ".png"`). **Referenced but missing**: `button.wav`, `pl_copy_left.png`, `pl_copy_right.png` (+ commented ones above).
17. **Preferences**: `plViewer, eqViewer, visViewer, infoViewer, vidViewer, vidRemoteViewer`; mailboxes `remoteCallPl/Eq/Vis/Info/VidRemote/VidRemoteStart, minimizeView, exitView`; sizes `plWidth, plHeight, visWidth, visHeight, videoWidth, videoHeight`; playlist `loadList, searchPl, refreshPl, plCompName, nList, selectAudioCd, loadCopyList, albumArt, albumArtOn, albumArtOff`; video `vidSnapper`; dead `soundFX, seekStatus`.

---

## 9. Runtime requirements

Same object model as World of Warcraft (see `world-of-warcraft.md` §9): `player` (playState, openState 13, status, currentMedia/currentPlaylist, controls, settings, playlistCollection, mediaCollection, cdromCollection, launchURL), `theme` (open/closeView, load/savePreference returning "--", openDialog, playSound), `view` (size, timerInterval, minimize, close, returnToMediaCenter), `mediacenter` (effectType/effectPreset/videoZoom), `eq`, `vidset`. Elements: subview with stretch alignments and `jscript:` geometry, button/buttongroup with predefined elements, customSlider (14-frame strips), slider, text, editbox, listbox, playlist, effects, video. JScript quirks: `eval`-built ids, `with(element)` handler scope, string→bool coercion (`showInfo('true','false',2)`), post-increment arguments (`infoNavNext(navGo++)`), case-insensitive members (`currentmedia`, `loadpreference`). Timers: controlView 100 ms, plView 800 ms. Fonts: Tahoma, Verdana, Arial (points).

---

## 10. Web-port notes

- Reuse the World of Warcraft port's `tsf-template.tsx` (`useControlView`, `useAlphaBlend`, `ResizeGrip`, `LibraryPanel`, `VisScreen`, saved sizes): it is the same template script.
- Leave out the video window, the video remote, the upgrade view and CD ripping. "Open Media File" opens the playlist (library).
- Album art can use the library album's cover image.
- The two web links go to Internet Archive snapshots.
- The intro has no sound, so it need not wait for the first click.

---

## Port notes

Hand-port in `components/skins/lotr-bfme/`: `index.tsx` (controlView, window state, remembered sizes, compact layout), `main-view.tsx` (the shield), `side-views.tsx` (8-piece frames, playlist, visualization, equalizer) and `info-view.tsx` (the information window). The template pieces shared with World of Warcraft and S.T.A.L.K.E.R. are imported from `components/skins/world-of-warcraft/tsf-template.tsx` (`useControlView`, `remoteCall`, `useAlphaBlend`, `ResizeGrip`, `loadViewSize`/`useSaveViewSize`, `LibraryPanel`, `VisScreen`), not copied.

Album window: the visualization window's 8-piece stone frame and its vis_set (◀ ▶ flip between info and art, × closes; `side-views.tsx` `AlbumView`), info page in the playlist's colours, 402×320 (min 402×285) left of the shield (where the info and visualization windows, closed by default, also open), open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the metadata text (through a new `remoteCallAlbum` mailbox).

**Ported**
- Main window: shield, metadata marquee (`updateMetadata`: "" or the playlist form until media opens, then `<status> - <author> - <name> / <album>`, scrolling only when it doesn't fit), elapsed time ("00:00" when stopped), minimize / Return To Full Mode / close, Info/EQ and Vis/Playlist tabs with Show/Hide tooltips, 14-frame seek and volume dials, sticky mute, Open + Previous plate, play with the pause plate on top while playing, Next + Stop plate, Z/X/C/V/B hotkeys, and the "Games for Windows" intro.
- controlView: every window button writes its `remoteCallPl/Eq/Vis/Info`, `minimizeView` or `exitView` mailbox and the 100 ms timer acts on it, as in `checkRemoteViewStatus()`. Open windows persist (`plViewer`/`eqViewer`/`visViewer`/`infoViewer`), so do the playlist and vis sizes (`plWidth/plHeight`, `visWidth/visHeight`). The playlist starts open (it is the music library).
- Playlist (642×350 minimum, resizable): the stretching 8-piece frame, the music library in `playlist1`'s place (orange playing row, grey selection), "N Items in Now Playing", shuffle / repeat / album art / close pills, "Media Library" label, search box (white on orange, "Search..." placeholder, button enabled once something is typed) and the listbox ("Now Playing" plus every album, double-click plays), resize grip (drag or arrows ±20 px).
- Visualization (402×285 minimum, resizable): simulated effect, artist/title and rating bands that fade on mouse move/leave, star rating, effect-name band on hovering/focusing the arrows, prev/next/close, resize grip.
- Equalizer: ten bands on their own track bitmaps at the original irregular spacing, balance (value tooltip while dragging), preset prev/next and name, reset (also centres balance), crossfade, SRS on/off with the four labels fading 100 ⇄ 255 over 300 ms, speaker size (`speaker_0..2.png`), WOW and TruBass enabled only with SRS.
- Information window (465×374): menu → Screenshots (16 pages, prev/next with disabled ends) or Web Destinations (two links), the 400 ms fade-in from alpha 50, each finished page becoming the next one's background, the 500 ms fade-out back to the menu, and the `navGo++`/`navGo--` argument trick. The 30 px nav subviews clip the bottom 3 px of their 33 px buttons, as in WMP.

**Easter eggs and how to trigger them**
1. **"Games for Windows" intro**: load the skin. The logo holds 1.5 s, then the Games for Windows animation plays in the ring (~7 s in all) and ends transparent. It has no sound, so it starts on load rather than waiting for the first click.
2. **Seek preview**: drag the seek dial; the time display under the logo shows the dragged position and the tooltip "mm:ss / duration" until you let go.
3. **Album art**: third pill in the playlist window's top-right set. The album's cover replaces the painted BFME logo box; remembered.
4. **Web Destinations links appear at once**: the two hotspots show as soon as the page starts fading in (`endAlphaBlend` only waits in an unreachable mode 3).
5. **Keyboard**: Z/X/C/V/B transport; **L does nothing** (`openMediaFile()` without its 'file' argument). Focused volume dial: Right/Up +5, Left/Down −5, any key unmutes. Focused seek dial: ±10 s. Resize grips: ±20 px.
6. **Star ratings** in the vis window (stored per song in a global preference, shared with the other TSF ports).
7. Shared plates: Open shares its plate with Previous, Next with Stop.

**Deviations**
- Left out: the video window, the video settings remote, the WMP 7-9 upgrade view (the browser plays the WMP 10 role), CD ripping (the fourth pill keeps its art but has no element) and the file dialog ("Open Media File" opens the playlist/library).
- The listbox lists the library's albums instead of WMP playlists (see the World of Warcraft notes for `LibraryPanel`). `plNameText` always names "Now Playing", which is what it showed after any play.
- The playlist is drawn on flat `#f5f5f5` instead of the striped `pl_background.png` (`PlaylistControl` takes a colour). Header colours are a guess.
- Album art uses the library album's cover URL; with no cover the painted logo stays.
- No play counts, so the auto-rated stars never show.
- Disabled sliders (WOW, TruBass with SRS off) are dimmed by the kit; WMP only stopped them responding.
- The playlist header row and the plain playing/selection colours come from `PlaylistControl`, not WMP's control.

**Kit gaps worked around locally**: none new; everything comes from the kit or the World of Warcraft `tsf-template.tsx` (whose candidates for the kit are listed in `world-of-warcraft.md`). `Clip` in `info-view.tsx` is a `Layer` with `overflow: hidden` to reproduce WMP's subview clipping.

**Verified** in the shared browser (2026-12-01): the skin renders with no console errors; the Info, EQ and Vis buttons open their windows through the controlView mailboxes; Screenshots → Next → Next shows page 3; Return To Menu and Web Destinations show the link hotspots.

**Not verified**: the intro's look in motion, hover glows, drag on the dials, playback-driven states, resizing, the compact phone layout, and the exact overlap of the default window positions on small desks.

### Kit migration

- From the kit: `useControlView`, `remoteCall`, `loadViewSize` / `useSaveViewSize`, `LibraryPanel`, `VisScreen` (`components/wmp/tsf.tsx`), `useAlphaBlend` (`motion.tsx`), `ResizeGrip` (`window.tsx`), and the two info links through `openArchived(2005, url)` (`links.ts`, same URLs). Nothing is imported from `world-of-warcraft/` any more.
- The vis_set group lost its wrapper div: Previous and Next now carry `GroupElement` `onLeave` / `onFocus` / `onBlur` (lotr.wms's per-element handlers; the Close element has none, as in the .wms). Two small differences from the old wrapper, both now matching the original: focusing Close no longer shows the effect name, and sliding the pointer from Next straight onto Close hides it (the wrapper only hid it on leaving the whole group).
- Kept local: the frames (`fPieces` / `plPieces` / `Frame`), the info window's `Clip` (a `Layer` with `overflow: hidden` for WMP's subview clipping), the EQ labels.
- Verified in the browser (2026-12-01): the vis arrows' hover / leave / focus / blur fades, Next changes the effect and shows the band, Web Destinations links open the same archive URLs, no console errors.
