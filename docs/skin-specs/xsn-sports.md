# xsn-sports — "XSN Sports" WMP skin (TheSkinsFactory, 2003)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to `skins-src/xsn-sports/source/xsn.wms` (789 lines) and `xsn.js` (1942 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

XSN Sports was Microsoft's Xbox sports label (2003-2004: NFL Fever, RalliSport Challenge 2, NBA Inside Drive, Links, Top Spin, NHL Rivals, Amped 2). The skin is a "WMP 9 Series" TSF skin with no sounds. Its signature feature is **Hyper-Transient Color Phasing™ (HTCP)**: every window exists in eight colours and the whole skin slowly cross-fades through them, while the main window's screen runs an ad carousel of the XSN games.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `XSN Sports` (wms:10) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2003, Microsoft Corporation. All Rights Reserved.` |
| Header comments | "XSN Sports WMP 9Series skin (XP)" (wms:5, js:4); HTCP block comment: "Hyper-Transient Color Phasing is a trademark of The Skins Factory, Inc. Patent Pending. … Private use only." (js:523-527) |
| Preview | `preview.png` 399×269 (the orange colour) |

### Views

| id | Size | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `versionView` (wms:12) | preview.png | `checkPlayerVersion()` (js:25-49): WMP 7/8 → `upgradeView`, else `mainView` | WMP | – |
| `upgradeView` (wms:16-52) | 379×288 | "This skin is designed to work with Windows Media Player 9 Series…", the version found, links to download WMP 9 / "Do Amazing Things With Windows XP", × = Return To Full Mode | WMP 7/8 only | × |
| `mainView` (wms:55-170) | 409×277 | the player; `timerInterval=500 onTimer=htcpMain()`; `onKeyPress=viewHotKeys()` | always | Close |
| `plView` (wms:173-270) | 379×288, min 379×288, resizable | playlist | ☰ (`toggleView('plView','plViewer')`) or `plViewer=true` at load | × (`closeView('plViewer')`) |
| `eqView` (wms:273-395) | 379×288 | EQ, SRS WOW, balance, crossfade | III | × |
| `visView` (wms:399-536) | 379×338, min 379×338, resizable | visualization + a slide-out drawer holding the **HTCP controls** | ✲ | × |
| `videoView` (wms:539-687) | 379×396, resizable | video + video-settings drawer (hue/saturation/brightness/contrast), zoom button | auto when video plays (`checkPlayerState`, js:75-104) | × (stops playback) |
| `msgView` (wms:691-787) | 379×304 (`loadMsgPrefs` sets the min height) | the start-up notice about HTCP | at load while `htcpMsg="true"` (default) | × |
| `infoView` | – | **does not exist**: `loadMainPrefs` opens it if `infoViewer="true"` (js:488-491) and the main bar paints an "i" for it (§8) | – | – |

Every view except the upgrade view has the HTCP frame and a 500 ms timer that follows the colour.

---

## 2. Look

- **Main window**: a glossy, rounded-triangle shell like an Xbox controller wing (`main_back_N.png`, 409×277), with a black glass face: the XSN SPORTS logo button at the top (`m_logo_*`, orange-swoosh XSN logo), a dark icon bar (open / ✲ vis / III eq / ☰ playlist / i / ⧉ / – / ×), a 205×70 **screen** that shows an orange-gradient light streak or a game logo, a scrolling blue (#4ABBFE) italic title line and blue LED time digits under it, a thin seek track, a transport row (prev, play/pause, stop, next) and, on the right wing, a **round black d-pad** (+ volume, − volume, ◄◄ / ►► seek, centre speaker = mute) with a curved LED **volume** bar (13 frames) beside it. Glass glare `m_glare.png` over the face.
- **Eight colours** (`main_back_1..8`, and `_1.._8` copies of every frame slice, drawer and drawer cover): 1 orange, 2 brown, 3 red, 4 dark orange, 5 green, 6 yellow, 7 ice blue, 8 white.
- **Side windows**: a chunky rounded frame in the current colour around a dark grey bezel, round × top-right, ◄ ► buttons top-left (vis/eq), resize corner bottom-right (pl/vis), glass glare (eq/msg).
- **EQ** (`eq_back.png`): ten blue LED-column sliders, an SRS/speaker/reset/crossfade button panel (`eq_set_*`, grey → blue hover → orange down), "SRS WOW Effects" / speaker-name LED labels, TruBass / WOW LED bars and a balance LED bar.
- **Vis drawer** (`vis_drawer_N.png`, 141×73): a colour-matched tray under the vis window with the HTCP pause button (`vis_color_*`, a half-filled circle) and a 14-step LED slider + "10 Seconds" readout.
- **Message**: `htcp_msg.png` (a picture of that drawer), explanatory text, a round check box.

---

## 3. States & modes

### 3.1 Hyper-Transient Color Phasing (js:523-1589)

Preferences (all per skin): `htcpID` (current colour 1..8; default `8`), `htcpTimer` (fade length, default 1500 ms, never changed by the UI), `htcpViewTimer` (hold time, default 10000 ms, slider 4000-20000), `htcpTimerStatus` (`true` = running), `htcpMsg` (show the notice), `winAlpha` (alpha sampled for a window being opened).

**Main window** (`htcpStartup` js:635-712, `htcpMain` js:714-797, `htcpCheck` js:799-810):

- `mainBack1..8` stacked (z1..8); `mainBack2..8` start at alpha 0.
- Variables `mainStatus` (1..8) and `htcpStatus` (0..7) step in lock-step: `htcpMain` advances `mainStatus` when it starts a fade, `htcpCheck` (every `mainBack2..8` `onEndAlphaBlend`) advances `htcpStatus` when it ends.
- `htcpMain` (timer): if running, hide the game links, then for colour k = 1..7: `mainBack(k+1).alphaBlendTo(255, htcpTimer)`, save `htcpID=k`, `wipeAnim ← m_wipe_k.gif`; for 8: `mainBack8.alphaBlendTo(0, …)` (white fades out to the orange base), `mainBack2..7.alphaBlend = 0`, `htcpID=8`, `m_wipe_8.gif`. Then `timerInterval = htcpViewTimer + htcpTimer` (11.5 s by default). Paused: `timerInterval = 500`.
- `htcpCheck`: `htcpStatus++` (8 → 0), `spinnerAnim ← spinner_spin_<htcpStatus>.gif`, `link<htcpStatus>.visible = true`.
- `htcpStartup` (load): raises the saved colour's copy, sets the matching wipe, `spinner_open_<k+1>.gif` and link. It sets `mainStatus = k` (not k+1), so the first tick "re-fades" the current colour and replays its ad wipe.
- First run (`htcpID=8`): the first tick fades `mainBack8` to 0 while it is already 0; only WMP's habit of firing `onEndAlphaBlend` anyway gets the cycle going.

**Side windows** (`htcpStartupPl/Eq/Vis/Vid/Msg` + `htcpPl/Eq/Vis/Vid/Msg`): each polls `htcpID` every 500 ms with its own status variable and fades its own frame copy k+1 over `htcpTimer`, so the whole desktop changes colour together (up to 0.5 s behind the main window). A window opened mid-fade starts at `winAlpha`, which `toggleView` → `sampleAlpha()` (js:820-865) read from the main window's fading copy. The vis window also fades its drawer and drawer cover copies. Differences: `htcpPl`/`htcpVis`/`htcpVid` snap the previous copy to 255 before fading the next, `htcpEq`/`htcpMsg` don't.

**Controls** (vis drawer): pause button `htcpTimerPause()` (js:614-629): "Pause Hyper-Transient Color Phasing™" / "Restart …" (sticky), readout "Paused"; slider `htcpAdjust` (4000-20000) → `htcpSliderUpdate()` (js:596-611) saves `htcpViewTimer`, readout and tooltip "N Seconds" while dragging, tooltip "Adjust Hyper-Transient Color Phasing™ Timer" (or "… Is Paused") otherwise. Playing a **video** silently pauses HTCP for good (`checkPlayerState`, js:88; `checkVideoPlayerState`, js:1881).

### 3.2 Time display (js:150-191, 498-508)

`time1..4` are 14×12 windows onto `time.png` (digits 0-9), offset by `-digit*14`; `time_mark.png` is the colon; `timeDash` (a minus) shows in countdown mode. Clicking any digit runs `SetTimeShowState()`: elapsed ⇄ remaining (`duration - position`). The digits follow the seek slider's value, so they track a drag.

`seekStatus` is saved on close; `loadMainPrefs` loads it **inverted** and `SetTimeShowState()` flips it back, so with nothing saved the first run starts in **countdown** mode.

### 3.3 Vis drawer (js:1675-1755)

`toggleVisDrawer()`: open = `visDrawer.moveTo(0, h-73, 400)` + controls visible + button down; close = `moveTo(0, h-123, 400)`; `onEndMove` → `checkVisDrawerFrame()` hides the controls once closed. `visDrawerStatus` is saved on close and loaded inverted (and forced to "closed" when unsaved) before a `toggleVisDrawer()`: the drawer slides out every time the window opens unless it was closed last time. The drawer button's tooltips say "Show Video Settings" / "Hide Video Settings" (copied from the video window).

### 3.4 Windows

`toggleView(name, id)`: close if the `xxxViewer` pref is "true", else `sampleAlpha()` and open; each view's onLoad saves `xxxViewer=true`, `closeView(id)` saves false (and stops playback for video). `plWidth/plHeight`, `visWidth/visHeight` remembered (`autoSizeView` / `saveViewSize`). Icon-bar tooltips are set on mouse-over from the prefs: "Show/Hide Visualizations / Equalizer / Playlist" (`updateToolTip`, js:292-302, via the hidden `locSub` strings).

---

## 4. Animations & timings

| What | Where | Timing |
|---|---|---|
| Colour fade | every window | `htcpTimer` 1500 ms linear, every `htcpViewTimer + htcpTimer` (default 11.5 s) |
| Ad wipe `m_wipe_1..8.gif` | `wipeAnim` 68,88 · 205×70, z18, passThrough | 27 × 100 ms, plays once, holds the last frame. The chain: orange streak → NFL Fever 2004 → RalliSport Challenge 2 → NBA Inside Drive 2004 → Links 2004 → Top Spin → NHL Rivals 2004 → Amped 2 → orange streak. |
| D-pad open `spinner_open_1..8.gif` | `spinnerAnim` 297,65 · 76×76, z20, passThrough | at load: a disc in the current colour holds 1 s, then flips open to reveal the d-pad (16 × 100 ms), last frame transparent |
| D-pad spin `spinner_spin_0..7.gif` | same | after each colour fade: the d-pad flips into a disc of the new colour and back (32 × 100 ms), last frame transparent |
| Vis drawer | `visDrawer` | `moveTo` 400 ms linear |

---

## 5. Sounds

None (the EQ's skin-sounds button is commented out, wms:376; `toggleSkinFx` js:1634-1640 is dead).

---

## 6. Controls map (main view)

| Control | Pos | Action |
|---|---|---|
| XSN logo | 121,20 | `launchURL('http://xbox.com/xsnsports')`, "XSN Sports" |
| icon bar `m_top` (buttongroup) | 73,71 | #0000ff Open File (`openFile()`: dialog, then play), #0033ff vis, #0066ff eq, #0099ff playlist, (#00ccff "i" commented out), #00ffff Return To Full Mode, #00ffcc Minimize, #00ff99 Close |
| screen links `link1..7` | 68,94 · 184×59 | invisible until their colour's fade ends; `link.png` is blank, `link_N.png` (hover) lights the game's logo; click → the game's xbox.com page |
| metadata | 136,162 · 80×30 | Verdana 8 italic #4ABBFE, scrolling |
| time digits | 66,163 | click: elapsed ⇄ remaining |
| seek `<slider>` | 74,174 · 136×11 | thumb `seek_thumb` / down `seek_thumb_do`, borderSize 5; tooltip "m:ss / duration" while dragging, "Seek" on release |
| volume `<customSlider>` | 232,85 | LED arc, `volume_do.png` while dragging; tooltip = level while changing, "Volume" on release; any change unmutes; ←/↓ −5, →/↑ +5 (`volKey`) |
| prev | 78,187 | with disabled image |
| play / stop / next (`m_trans`) | 102,187 | buttongroup with disabled sheet; pause button (z3) over play while playing |
| d-pad (`m_spinner`) | 299,66 | + `volInc()`, centre mute (sticky, "Mute"/"Sound"), − `volDec()`, ◄◄ `seekDec()` (−10 s), ►► `seekInc()` (+10 s; `< duration` check, so it can overshoot by up to 10 s) |
| keys | all views | Z prev, X play, C pause, V stop, B next, L open file (`viewHotKeys`, js:242-271, both cases) |

---

## 7. Media features

- Metadata (`updateMetadata`, js:108-146): on status change, `status - author - name`; on playlist change while media is not open, `author - name`.
- Playlist: WMP `<playlist>`, black, #cccccc text, playing item white on #2699fc, columns # / Title / Artist / Album / Type / Length, status bar "Selected: … / Total Time: …".
- EQ: ten bands with LED customSliders (↑/→ +1, ↓/← −1), preset ◄ ► and title, SRS WOW on/off, speaker size (enabled with SRS; label image `speaker_N.png`), reset (also centres the balance), crossfade (`crossFadeWindow = 7000`), TruBass / WOW (shown only with SRS on, ±9 keys), balance (±10 keys).
- Visualization: one effect, ◄ ►.
- Video (not ported): zoom button cycling 75/100/150/200 % and snapping the window to the video, resize remembered, settings drawer.

---

## 8. Easter eggs & hidden behaviours

1. **Hyper-Transient Color Phasing™** (§3.1): the whole skin, every open window included, fades through eight colours, one every ~11.5 s. Trigger: just wait. Pause it or change the hold time (4-20 s) from the visualization window's drawer.
2. **The ad carousel** (wms:120-131, js:644-780): the screen wipes to a new XSN Sports game at each colour change (seven games, then back to the orange streak during white).
3. **Hidden game links** (wms:121-127): the screen is a button: hover it to light the current game's logo, click to open its xbox.com page (`xbox.com/nflfever2004`, `/rallisportchallenge2`, `/nbainsidedrive2004`, `/links`, `/topspin`, `/nhlrivals2004`, `/amped2`). They are hidden at each colour change and reappear when the fade ends; there is no link in the white phase (`link0` is a 1×1 dummy).
4. **D-pad flips** (wms:158, js:808): the d-pad turns into a disc of the next colour and back at every change; at start-up it flips open from the saved colour.
5. **The HTCP notice** (msgView): "If you experience performance problems, the Hyper Transient Color Phasing™ (HTCP) functionality can be paused…", "Do not show this message at startup" check box, and the deadpan small print "Hyper-Transient Color Phasing is a registered trademark of The Skins Factory, Inc. Patent Pending." (the script header only says "trademark").
6. **Countdown on first run** (§3.2): the inverted `seekStatus` load makes a fresh install show remaining time with a minus; click the digits to switch.
7. **Dead "i" button**: the icon bar paints an "i" (#00ccff) whose `<buttonelement>` (`toggleContent()`, "Show XSN Sports Information") is commented out (wms:86), along with its `contentMode` subview (`m_content.gif`, not in the archive, wms:118) and `toggleContent()` (js:7-23); `loadMainPrefs` still tries to reopen an `infoView` that doesn't exist (js:488-491), and `locShowInfo`/`locHideInfo` tooltips remain (wms:167-168).
8. **Red cover in the white phase** (js:1191): opening the vis window while the skin is white sets `visDrawerCover3` (red) instead of `visDrawerCover8`, so the drawer's lip shows red until the next colour change.
9. **Colour 3 start-up** (js:659): `htcpStartup` raises `mainBack3` as well as `mainBack4` (harmless, 4 covers 3).
10. **"Video Settings" drawer**: the vis drawer's button tooltips talk about video settings (wms:514).
11. **Video pauses HTCP forever**: playing any video sets `htcpTimerStatus=false` (js:88, 1881), so the colours stop until you press restart in the vis drawer.
12. **Metadata append bug** (js:125-144): a playlist change while media is open appends the title to the current line ("Playing - Artist - Title" + "Title").
13. **Dead code**: `updateShuffRep()` (js:343-358) is wired to `plView`'s `<player modeChange>` but `shuffleButton`/`repeatButton` don't exist (a script error when shuffle/repeat changes with the playlist open); `seekKey()` (js:388-411) and `checkVisualsPlayerState()`'s body (js:1717-1731) do nothing; `//checkPlViewSize()` (js:1608).
14. **Version gate** (js:25-59): on WMP 7 or 8 the skin opens a frame that says it needs WMP 9 and names the version found (via the hidden `mp9` tooltip string "Windows Media Player ").
15. **Unreferenced images**: `eq_thumb.png` (17×11, a slider thumb from before the LED sliders), `slider_temp.png` (114×17) and `tem.png` (106×17) (blank LED-strip templates), `link_0.png` (a second NFL Fever logo for the dummy `link0`). **Missing images** the `.wms` asks for: `pl_dropdown.png`, `pl_dropdown_back.png` (playlist drop-down art, wms:260) and `m_content.gif` (the cut content mode).

---

## 9. Runtime requirements & web-port notes

- Main window 409×277. Side windows 379 wide; the vis window's drawer hangs 50 px below its frame.
- No sounds, so nothing waits for `powered`; HTCP starts at load.
- HTCP needs `onEndAlphaBlend` to fire from a timer even for zero-distance fades, and a readable mid-fade alpha for `sampleAlpha()`.
- WMP's effects and playlist are windowed controls drawn over the frame copies and over the tucked-in vis drawer.
- Audio only: no video window; "Open File" opens the library.
- The 2003 xbox.com pages go to Internet Archive snapshots.

---

## Port notes

Ported 2026-12-01 to `components/skins/xsn-sports/`:

- `index.tsx`: windows (main, HTCP notice, playlist, EQ, vis), prefs, compact layout, `viewHotKeys` (Z/X/C/V/B/L).
- `main-view.tsx`: the main window with `htcpStartup` / `htcpMain` / `htcpCheck` / `sampleAlpha` ported statement for statement, the ad wipes, game links, d-pad spins, LED time digits (`drawSeekDigits`, `SetTimeShowState` with the inverted first-run load), metadata (`updateMetadata` both branches), seek/volume/d-pad.
- `htcp.tsx`: the side windows' half of HTCP (`htcpStartupPl/Eq/Vis/Msg` + `htcpPl/Eq/Vis/Msg`, including the cover-3 and visDrawer3 quirks) and the eight-copy frame.
- `side-views.tsx`: playlist (resizable, remembered size), EQ (LED sliders, SRS panel, TruBass/WOW/balance, speaker label), vis (effect, ◄ ►, the HTCP drawer with pause/slider/readout and remembered open state), HTCP notice (with the start-up check box).
- `extras.tsx` (kit gaps): `useAlphaGroup` (many alphaBlend/alphaBlendTo targets with timer-fired onEndAlphaBlend and mid-fade sampling), `LedSlider` (customSlider with downImage and stacked strips), `Grip` (resize corner with the skin's tooltip), `WrapText` (word-wrapped text).
- `meta.ts`: 409×277, 2003, the skin's own `preview.png`.

Album window: the playlist's eight-colour HTCP frame (`htcp.tsx` `FrameChrome` + `useWindowHtcp("pl")`, round ×, resize grip) with the vis window's ◀ ▶ pair (`side-views.tsx` `AlbumView`), 379×310 (min 379×288) right of the main window under the playlist (where the vis window, closed by default, also opens), opened by default and by clicking the scrolling metadata (at the sampled HTCP colour, like the other windows); ◀ ▶ and the cover flip between info and art.

**Easter eggs implemented**: HTCP across all open windows (wait ~11 s; pause / 4-20 s hold in the vis drawer), the ad carousel and hidden game links (hover the screen), d-pad flips, the start-up notice and its check box, first-run countdown and digit-click toggle, the dead "i", the red cover in the white phase, the "Video Settings" drawer tooltips, the colour-3 start-up quirk, the metadata append quirk.

**Deviations**

- Not ported: version/upgrade views (no WMP version here), video window (audio only; so the "video pauses HTCP" quirk can't happen), the file dialog ("Open File" and L open the library).
- The playlist window starts open on a first visit (it is the music library). Preferences the original saved on close (`seekStatus`, `visDrawerStatus`, window sizes) are saved as they change.
- The game links take the mouse on their whole 184×59 rectangle (their normal image is blank).
- The seek slider shows `seek_thumb_do.png` while dragging (the kit `Slider` has no thumbDownImage; done by swapping the thumb).
- The playlist has no Type column and no drop-down art (missing from the archive anyway).
- The L hotkey opens the library at the last sampled `winAlpha` rather than re-sampling.

**Verified** in the browser (2026-12-01): start-up (notice, playlist), colour phasing through orange → brown → red → dark orange → green on all windows in step, ad wipes and the NBA link appearing, the vis window and its drawer (open on first show, close hides the controls), HTCP pause/restart, the notice check box, countdown time, no console errors. **Not verified**: clicking a game link, a full eight-colour cycle including the white phase, opening a window mid-fade, compact layout, window resizing.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `extras.tsx` removed:
  - `useAlphaGroup` → kit `useAlphaBlends(init, { afterSet: "frames-visual", untouched: 0, onEnd })` (`HTCP_BLENDS` in `htcp.tsx`): `blend(k)` → `layerFade(blends[k])`, `set` → `set`, `fadeTo` → `to`, `current(k, f)` → `get(k, f)`.
  - `LedSlider` → kit `CustomSlider` (`downImg`, automatic strip layout; TruBass / WOW pass their `onKeyDown` only while enabled).
  - `Grip` → kit `ResizeGrip` with "Resize - Use Mouse or Arrow Keys".
  - `WrapText` → kit `WrapText lineHeight={1.2}` (no ancestor sets `textAlign` / `whiteSpace`).
- The italic wrapper around the metadata → `SkinText italic`; the seek bar's thumb swap → kit `Slider thumbDown` (same 15×11 size).
- The LED time's arithmetic → kit `seekDigits` (still clamped at 0); its clickable cells stay local (pointer cursor, clipped picture).
- Links → kit `openArchived(year, url)`; `loadViewSize` / `useSaveViewSize` → `components/wmp/tsf`.
- Checked in the browser: colour phasing on the main, playlist, vis and notice windows (1500 ms fades, onEndAlphaBlend advancing the ad link), opening the EQ mid-fade (winAlpha 145 ≈ 650 ms into the white fade-out), a balance drag (downImage and value tooltip, "Balance" after), the frames of every LED slider (side by side and stacked), the seek thumbDown and tooltip during a drag, italic metadata, both grips, the notice's wrapped text, the logo and game-link URLs; no console errors.
