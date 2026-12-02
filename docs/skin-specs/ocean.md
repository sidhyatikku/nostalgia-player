# Ocean (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/ocean/source/` (`ocean.wms`, 286 lines; `ocean.js`, 217 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Archive: `Ocean.wms`, `Ocean.js`, 44 BMPs, plus two Photoshop files the importer skips (`playcontrols_down.psd`, `playcontrols_hover_up.bmp.psd`, working files for the play-control art).

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `ocean` (wms:1) |
| author | `Saltmine, LLC` (a Seattle design studio) |
| copyright | `@2000 Microsoft Corporation.  All Rights Reserved` (sic: `@`, not `©`) |
| scriptFile | `Ocean.js;res://wmploc.dll/RT_TEXT/#132;` |
| view events | `onLoad="Init();"`, `timerInterval="333"` + `onTimer="OnTimerTick();"` |
| player events | `PlayState_onchange="OnPlayStateChange();"`, `OpenState_onchange="OnOpenStateChange();"` (wms:6) |

**One view** `oceanview`, `width=960 height=439`, `backgroundColor="none"`, `titleBar="false" resizable="false"`. Nothing ever draws right of x 790 (the EQ drawer's opened right edge), so the useful window is 790×439; the player sits exactly in its middle (porthole centre x ≈ 395).

Subviews (view coordinates; zIndex is absolute for subviews):

| id | closed pos | open pos | size | bg | zIndex | key | role |
|---|---|---|---|---|---|---|---|
| `PlayerCentral` | 235,0 | – | 320×285 | background_center.bmp | 0 (`z-index="0"`, ignored) | #00FF00 | the porthole player |
| `vEq` | 289,13 | 506,13 | 284×253 | background_eq.bmp | -1 | #00FF00 | right ear + EQ drawer |
| `vPlist` | 220,13 | 1,13 | 280×253 | background_pl.bmp | -2 | #00FF00 | left ear + playlist drawer |
| `vVideo` | 295,137 | 295,285 | 200×154 | background_vis.bmp | -1 | #FFFFFF | visualization / video drawer (below) |
| `visScreen` | 10,59 | – | 214×157 | none | 10 | – | empty leftover (see §8) |

Paint order: vPlist (-2) < vEq (-1) < vVideo (-1, later in the file) < PlayerCentral (0) < visScreen (10, empty).

## 2. Look

A **brushed-steel submarine porthole**: a riveted grey steel panel holds a round porthole (brass-less, riveted ring) looking out on a sunny bay with a rocky island, under which a wide steel control bar carries "Windows Media Player", a long grooved volume track with a speaker glyph, and five black oval transport buttons. Behind the porthole, two **aquarium "ears"** stick out on either side: the left one shows orange fan coral and white coral, the right one a school of angelfish over a reef. They are the bottom halves of the two drawers; a third drawer (a black, steel-rimmed screen) hides under the control bar.

Opened, each ear slides outward and reveals a dark-grey steel cabinet above it: the **Playlist** cabinet on the left (Shuffle / Eject bars, a seek track, the list, a recessed stats bar with ▲▼ arrows), the **equalizer** cabinet on the right (Left–Right balance track, ten green-lit vertical sliders labelled `60 170 310 600 1K 3K 6K 12K 14K 16K`). The video drawer drops below the control bar as a black screen. All text is pure green (#00FF00, default face 8 pt) — the same green the backgrounds use as their transparency key.

Pressed states light the black buttons and slider thumbs green; only the transport buttons have a hover state (green icons).

Assets (keyed sizes):

| asset | size | use |
|---|---|---|
| background_center / _eq / _pl / _vis | 320×285 / 284×253 / 280×253 / 200×154 | the four backgrounds |
| playcontrols_up / _hover / _down + map | 183×31 | transport: Play, Stop, Pause, Previous, Next |
| drawerbuttons_up / _down + map | 181×124 | ◀ (playlist), ▶ (EQ), ▼ (video) at three corners of a mostly white sheet |
| exit_up/_down, minimize_up/_down + maps | 14×14 | × and – (only the 10×10 centre is mapped) |
| togglebutton_up/_down + map | 21×21 | return to full mode |
| b_wmp.bmp | 28×24 | Windows Media logo button |
| shuffleeject_up/_down + map | 208×17 | Shuffle and Eject bars at either end of a white sheet |
| trackselect_up/_down + map | 16×34 | ▲ / ▼ stats selector |
| vol_background / vol_thumb_up / _down | 202×22 / 18×22 | volume (white keyed) |
| bal_background / bal_thumb_up / _down | 76×21 / 16×21 | balance **and** seek (magenta keyed) |
| eqslide_background / eqslide_thumb_up / _down | 20×84 / 20×17 | EQ bands (white keyed) |

## 3. States and modes

ocean.js globals (js:2-20): `eqIsOpen`, `vidIsOpen`, `plIsOpen` (all false), `vPlistClosedPos=220`, `vPlistOpenedPos=1`, `earSpeed=500`, `vidSpeed=500`, plus unused leftovers (`vidOpenedVis`, `visEffectsIsOpen`, `visEffectsOpenedVis`, `visEffectsOpenedPos=294`, `plClosedPos=175`, `plOpenedPos=70`, `plOpenedVis`).

### Drawers
- **Playlist** `togglePlView()` (js:70-82): open → `vPlist.moveto(1, top, 500)`; close → `pl.visible=false` first, then `moveto(220, top, 500)`. `plIsOpen` flips immediately. `plOnEndMove()` (js:84) sets `pl.visible = plIsOpen`, so the list appears only after the drawer has finished opening.
- **Equalizer** `toggleEqView()` (js:93-106): open → `vEq.moveto(506, top, 500)` and set the ten slider tooltips from `eqToolTips`; close → `moveto(289, …)` and clear them to `''`. Comment: "EQ tooltips are set dynamically, because otherwise they popup when the EQ is closed... bug?" (the closed sliders sit under the porthole panel but still showed tooltips).
- **Video/vis** `toggleVidView()` (js:110-119): close → hide `visEffects` and `vid` first, then `vVideo.moveTo(left, 137, 500)`; open → `moveTo(left, 285, 500)`. `vidOnEndMove()` (js:122) shows `vid` if the media has video, else `visEffects`, but only when `vidIsOpen`.

All three slide linearly; `moveTo` on a drawer that is still moving restarts from where it is.

### Stats bar (playlist drawer)
Three label/value pairs share one spot (74,140 / 163,140 drawer coordinates); exactly one pair is visible:
1. `Time` + `currentPositionString` (initial)
2. `Bandwidth` + `metadataBandWidth2`
3. `Buffering Progress` + `player.network.bufferingProgress`

`Rotate('down')` cycles 1→2→3→1, `Rotate('up')` 1→3→2→1 (js:163-211).

### Player events
- `Init()` (js:32, onLoad and every `OpenState == osMediaOpen`): column resize modes, `txtArtist.value = getItemInfo('artist')`, then `OnPlayStateChange()` if media is open.
- `OnPlayStateChange()` (js:53): refresh `txtArtist`; **Stopped (1)** → `endVideo()`; **Playing (3)** with video (`ImageSourceWidth > 0`) → `bePokey(); startVideo()`.
- `endVideo()` (js:145): if the video drawer is open, close it; then `player.controls.stop()`.
- `startVideo()` (js:136): hide effects; open the video drawer (or just show `vid` if open).

## 4. Intro / outro and animations

No intro, outro, sounds or GIFs. Animations: the three 500 ms linear drawer slides (§3). The view timer (333 ms) only refreshes the bandwidth readout.

## 5. Sounds

None.

## 6. Controls map

View coordinates with drawers closed (drawer controls given as drawer-relative + open absolute).

| control | element (wms line) | position | action | images | tooltip |
|---|---|---|---|---|---|
| Minimize | buttongroup l.15, #00FF00 | 310,25 (hit 312–321 × 26–35) | `view.minimize()` | minimize_up/_down | "Minimize" |
| Exit | buttongroup l.12, #00FF00 | 325,25 (hit 326–335 × 26–35) | `view.close()` | exit_up/_down (`transpaerncyColor` typo: no key) | "Exit" |
| Return to Full Mode | buttongroup l.52 | 460,25 | `view.returnToMediaCenter()` | togglebutton_up/_down | "Return to Full Mode" |
| Playlist drawer ◀ | drawerbuttons #00FF00 (l.24), group at 305,158 | 308–323 × 159–182 | `togglePlView()` | drawerbuttons_up/_down | "Open Play List Drawer" (never changes) |
| EQ drawer ▶ | #00CC00 (l.25) | 466–481 × 159–182 | `toggleEqView()` | | "Open Equalizer Drawer" |
| Video drawer ▼ | #009900 (l.26, `mappingCOlor`) | 386–404 × 268–281 | `toggleVidView()` | | "Open Video Drawer" |
| Volume | slider l.31 | 294,205, 202×22, borderSize 15 | volume, **un-mutes** | vol_background, vol_thumb_up/_down, key #FFFFFF | "Volume" |
| Play / Stop / Pause / Previous / Next | buttongroup l.36 at 302,231; #00FF00 / #00CC00 / #009900 / #006600 / #003300 | 305 / 342 / 378 / 416 / 453, y 233–260 | `player.controls.*` (always enabled) | playcontrols_up/_hover/_down | "Play", "Stop", "Pause", "Previous", "Next" |
| WMP logo | button `pl2` l.46, zIndex 2 | 242,200, 28×24 | `launchURL('http://www.windowsmedia.com')` | b_wmp.bmp | "Go to Media player Website" |
| Title | text l.60 | 251,267, w131, right | `currentmedia.name` | | |
| Artist | text `txtArtist` l.68 | 408,267, w131, left | `getItemInfo('artist')`, set by script | | |
| Elapsed | text `tTime` l.76 | 469,195, w45 | `currentPositionString` | | |
| Balance | slider `bal` l.126 in vEq | 77,9 → 583,22 | −100..100 balance | bal_background, bal_thumb_up/_down, key #FF00FF, borderSize 10 | "Balance" |
| EQ bands 1–10 | sliders `eq1..eq10` l.95-123 | x 17,36,56,76,95,114,134,155,176,196 · y 45 → 523…702 × 58 | vertical −20..20, `eq.gainLevelN` | eqslide_*, key #FFFFFF, borderSize 5 | "" closed; "60 Hz" … "16 kHz" open |
| Shuffle | buttongroup l.140, `btnShuffle` #00FF00 | 61,12 → 64–117 × 26–38 | `ChangeMode()` (§8) | shuffleeject_up/_down | "Shuffle" ⇄ "Normal" |
| Eject | #00CC00 | 211–265 × 26–38 | `player.cdromcollection.item(0).eject()` | | "Eject" |
| Seek | slider `seek` l.151, zIndex 5 | 127,8 → 128,21 | seek on drag end | bal_* (the balance art) | "Seek" |
| Playlist | playlist `pl` l.165 | 70,46 → 71,59, 190×82 | list, `columnsVisible="false"`, columns Name / Time | bg #666666, text #00FF00 | |
| Stats ▲ / ▼ | buttongroup l.144, #32FF32 / #32CC32 | 245,131 → 246,144 | `Rotate('up')` / `Rotate('down')` | trackselect_up/_down, key #000000 | "up" / "down" |
| Stats texts | l.171-226 | 74,140 / 163,140 (w60–105, value right-justified) | §3 | | |
| Visualization | effects `visEffects` l.253 (windowed) | 10,9 → 305,294, 177×119 | none | | |
| Media name | text `metadataArtist` l.260 | 21,133 → 316,418, w90, 7 pt, centred | `currentmedia.name` (despite the id) | | |

## 7. Media features

- Transport always enabled (plain buttonelements, no `wmpenabled`), elapsed time, title and artist split around the ▼ button, volume (un-mutes), balance, 10-band EQ (state only on the web), seek in the playlist drawer, playlist (`name` + `Duration` columns, no header), stats bar, visualization in the bottom drawer (no click action, no preset chooser), video in the same drawer.

## 8. Easter eggs and hidden behaviours

No hotkeys, sounds, click counts, random behaviour or preferences. Everything below is read from the code:

1. **Stop shuts the video drawer.** `OnPlayStateChange` → case 1 → `endVideo()` (js:58-59, 145-151): whenever playback stops (Stop button, or the end of the playlist) with the bottom drawer open, it slides shut and the visualization disappears. `endVideo()` then calls `player.controls.stop()` again.
2. **The Shuffle button never shuffles.** `ChangeMode()` (js:154-161) flips `btnShuffle.upToolTip` between "Shuffle" and "Normal", then runs `player.settings.mode=shuffle;`, which throws (`shuffle` is undefined, and `settings.mode` doesn't exist). WMP swallowed the error, so the only effect is the tooltip toggling. Trigger: open the playlist drawer, click Shuffle, hover it.
3. **The 14 kHz slider is dead.** `eq9`'s handler writes `eq.gainLevel19=value` (wms:120), a property that doesn't exist. The thumb stays where you drop it, but the equalizer band never changes, and the thumb snaps back to the real value the next time band 9 changes (preset or another skin).
4. **The bandwidth readout shows one digit.** `OnTimerTick()` (js:22-29, every 333 ms) takes `bandwidth/1000` as a string and keeps everything up to one decimal after the point: `substring(0, indexOf('.')+2)`. For a whole number like 128 kbps there is no point, `indexOf` is −1 and the result is `substring(0,1)`: **"1"**. Only fractional rates (e.g. 44.1) survive. Trigger: open the playlist drawer, click ▼ once.
5. **Stats bar cycling** with the tiny ▲▼ arrows (Time → Bandwidth → Buffering Progress), tooltips in lower case ("up", "down").
6. **Self-hiding EQ tooltips** (js:90-106): the ten band tooltips exist only while the EQ drawer is open, a workaround the author flagged with "bug?". The labels and tooltips are **Winamp's** band frequencies (60 Hz … 16 kHz), not WMP's (31 Hz … 16 kHz), with inconsistent spelling: "1 khz", "3kHz", "6kHz", "12 kHz".
7. **Static drawer tooltips**: "Open Play List Drawer" / "Open Equalizer Drawer" / "Open Video Drawer" even when the drawer is open (the button closes it).
8. **The playlist waits for its drawer**: it hides before the drawer starts closing and appears only once it has finished opening (`plOnEndMove`), because PLAYLIST is a windowed control that would otherwise float over the porthole.
9. **WMP logo button** → `launchURL('http://www.windowsmedia.com')` (web: https://web.archive.org/web/2000/http://www.windowsmedia.com).
10. **Eject** ejects the first CD drive (`cdromcollection.item(0).eject()`); with no drive it throws silently.
11. **`bePokey()`** (js:213-218), labelled "DELAY FUNCTION": computes `69566.9807 / 3456.899080` into a local and throws it away, a no-op "delay" before `startVideo()`.
12. **Typos and leftovers that change nothing visible**: every `z-index="…"` attribute (not a WMP attribute; ignored, so document order rules); `transpaerncyColor` on the Exit group (no key; the black corners never show because only the mapped 10×10 centre is painted); `enable="true"` on equalizerSettings; `<visualization>` (not a WMP element) at zIndex -2 behind the black screen; `onEndMove="vidOnEndMove();visOnEndMove;"` (the second name is undefined and throws after the real handler ran); `verticalAlignment="false"`; `metadataArtist` showing the media name; `txtArtist` initial value " ".
13. **`visScreen`** (wms:272): an empty, background-less subview at zIndex 10 over the playlist drawer's opened position, probably meant to hold the video or visualization on the left before it moved to the bottom drawer. It draws nothing.
14. **Unreferenced art: a cut first version of the control set.** None of these are built from string pieces (the script assigns no images):
    - `playcontrols_hover_up.bmp` / `playcontrols_hover_down.bmp` (182×30, pixel-identical): green-lit icons in a different order, **Play, Pause, Stop, Previous, Next** (the shipped set is Play, Stop, Pause, …), one pixel smaller than the shipped sheets. The skipped `playcontrols_hover_up.bmp.psd` is their Photoshop source.
    - `playcontrols_map_1.bmp` (178×26: five evenly spaced octagons) and `playcontrols_map_2.bmp` (183×31: rounder blobs): two earlier hit maps.
    - `playcontrols_up_map.bmp`: despite the name not a map but an earlier copy of `playcontrols_up.bmp` (102 pixels of highlight differ).
    - `progress_background.bmp` (75×21) / `progress_thumb_up.bmp` / `progress_thumb_down.bmp`: the original seek-slider art, replaced by the `bal_*` set, which both the balance and the seek slider now share.

## 9. Runtime requirements

- `player.network.bandwidth`, `player.network.bufferingProgress`, `currentMedia.getItemInfo('artist')`, `currentMedia.ImageSourceWidth`, `cdromcollection`, `launchURL`.
- `moveTo` with `onEndMove` on subviews; slider `value_onchange` / `onDragEnd`; dynamic `tooltip` on sliders; `upToolTip` on buttonelements.
- Lenient parsing: unknown attributes and the unknown `<visualization>` element must be ignored; errors in handlers swallowed per handler.
- Windowed PLAYLIST and EFFECTS draw above everything (why the script hides them while the drawers move).

## 10. Web port notes

- Use a 790×439 window (nothing draws past x 790) so the porthole is centred.
- Buttongroups must paint only their mapped regions: `drawerbuttons_up` and `shuffleeject_up` are mostly white sheets.
- The playlist is 190×82: keep it compact (no header/footer rows) so a few tracks fit.
- Bandwidth / buffering progress don't exist for YouTube audio: use plausible constants (a 128 kbps stream, which reproduces the "1" readout).

## Port notes

Hand-ported to `components/skins/ocean/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view, PlayerCentral and ocean.js function for function), `drawers.tsx` (the three drawers), `extras.tsx` (local kit gaps: `MappedGroup`, `SteelSlider`, `CompactPlaylist`, `Label`). `useMover` comes from `headspace/extras.tsx`.

Album window: `album-view.tsx`, the video drawer's steel-rimmed screen (background_vis.bmp as a nine-slice border, its bottom bezel carrying the album name in the skin's green like the drawer's title) with the porthole's own buttons there: Return to Full Mode's arrow flips between the info page and the art, Exit closes; an invisible resize grip; 320×280 (min 280×220), right of the player beside the opened EQ drawer's edge, level with the drawers (under the player on phones, where it grows with the stage's smaller scale); opened by clicking the title left of the ▼ button (given a 13 px height so it takes the click while empty). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- The porthole with every button group painting only its mapped regions (pressed art everywhere, hover only on the transport), the volume track (un-mutes), the Windows Media logo (archived windowsmedia.com), title and artist either side of the ▼ button, elapsed time above the volume.
- The three drawers as `togglePlView` / `toggleEqView` / `toggleVidView`, 500 ms linear slides with timer-driven `onEndMove`: the playlist appears only after its drawer is out and goes before it slides back; the visualization appears in the bottom drawer once it has dropped; the band tooltips exist only while the EQ is open.
- Playlist drawer: Shuffle / Eject, the seek track (balance art), a compact album list (190×82, no header rows, green on #666666), the stats bar with ▲▼ cycling.
- EQ drawer: balance and ten vertical −20..20 bands on the app-wide equalizer.
- Player events: `Init` on load and on every new track, `OnPlayStateChange` on every play-state change.

**Easter eggs / hidden behaviours implemented** (how to trigger)
1. Stop shuts the video drawer: open it with ▼, press Stop.
2. Shuffle only flips its tooltip ("Shuffle" ⇄ "Normal"), the play order never changes: open the playlist drawer, click Shuffle, hover it.
3. The dead 14 kHz slider: drag the ninth EQ band; the thumb stays, the equalizer doesn't change, and it snaps back when band 9 next changes.
4. The one-digit bandwidth readout: playlist drawer, ▼ once; it reads "1" while playing (a 128 kbps stream: `"128".substring(0, -1 + 2)`), "0" otherwise.
5. Stats cycling (Time → Bandwidth → Buffering Progress), lower-case "up"/"down" tooltips, self-hiding EQ tooltips with Winamp's frequencies and spellings, the static "Open … Drawer" tooltips.

**Deviations**
- Window 790×439 instead of 960×439 (nothing draws past x 790; at 790 the porthole is centred).
- No video: the bottom drawer always shows the visualization (app-wide preset, no click action, as in the original). Eject does nothing (no CD drive).
- Bandwidth and buffering progress are synthetic: 128 kbps / 100 % while playing or paused, 0 otherwise.
- `endVideo()`'s second `player.controls.stop()` is skipped when the player is already stopped (WMP ignored it; here it would re-seek the YouTube player).
- The playlist adds the kit's album drop-down above the rows; the playing track is white.
- Texts use Tahoma (WMP's default face); overflow ends in "…" with the full text as tooltip.
- `preview.png` is composed from the skin's parts with all three drawers out (`public/previews/ocean.png`).

**Not verified**: slide smoothness in a visible tab, the playing-state readouts (no music was started while testing), the phone layout (the 790-wide window just scales down).

### Kit migration

(2026-12-01) `extras.tsx` now only holds `STEEL_SLIDER`, the kit settings for this port's sliders; everything else comes from `components/wmp/`:
- `MappedGroup` → `ButtonGroup` (its default `showBackground={false}` paints the up image only inside the buttons' regions, as before).
- `SteelSlider` → `WmpSlider` with `STEEL_SLIDER` (`snap="start" thumbSize="base" tiled={false} disabledPointer="bubble"`), `direction="vertical"` for the EQ bands; the seek track adds `tabStop={duration > 0}`.
- `CompactPlaylist` → `MiniPlaylist duration="always"` with select / row overrides that keep the old look (no minimum heights, white playing track, green-tinted selection even on the playing row).
- `Label` → `WmpText sizePt={8}` (7 under the visualization).
- `useMover` (borrowed from headspace) → `motion` `useMover`.

Only kit-side difference: a slider whose range is empty while enabled would now keep the pointer cursor; no Ocean slider can be in that state (the seek track is disabled until a duration is known). Verified in the browser: the three drawers (playlist hidden until its drawer is out, Stop closing the video drawer), the playlist rows (playing / selected colours), EQ band drags including the dead 14 kHz band, balance arrow keys, volume drag; no console errors. Toshiba Satellite, DaftPlayer and Plasma Steel no longer import from this folder.
