# Melvin (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/melvin/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `skins/Melvin/melvin.wms` (689 lines, Latin-1, CRLF), `melvin.js` (282 lines), 70 GIFs.
Line numbers below are from the UTF-8 copies in `text/Melvin/` (identical content).
Preview composites I rendered while analysing (not skin assets): `previews/melvin_full.png`, `previews/melvin_open.png`, `previews/melvin_little_crop.png`, `previews/melvin_face_freak.png`, `previews/melvin_eyes.png`.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Melvin` (wms l.6) |
| author | `Ed Averett` |
| copyright | `Averett Associates ©2000` (comment l.2: "Designed by Ed Averett all rights reserved. Averett&Associates ©2000") |
| JS header | `©2000 Averett&Associates. All rights reserved.` |
| file dates | assets 13 Jul 2000, little3/littleeye/lleye/melvin.js/melvin.wms 22 Jul 2000 (mini-mode was added last) |
| scriptFile | `melvin.js;res://wmploc.dll/RT_TEXT/#132;` (trailing `;` → empty 3rd entry, ignore) |
| view events | `onload="Init();"`, `onClose="OnClose();"` |
| player events | `PlayState_onchange="OnPlayStateChange();"`, `OpenState_onchange="OnOpenStateChange();"` |

**One view only** (no id), `width=440 height=336`, `backgroundColor="none"` (shaped/transparent window), `titleBar="false" resizable="false"`.
The script resizes it at runtime: **full mode 440×336, mini mode ("minimelvin") 280×130** (top-left stays fixed).

Subview tree (all coordinates relative to parent; absolute = view coords):

| id | parent | pos (rel) | abs | size | bg | initial | purpose / how opened-closed |
|---|---|---|---|---|---|---|---|
| `base` | view | 135,0 | 135,0 | 171×336 (trial1.gif) | trial1.gif, transp #ff00ff, zindex -1 | visible | Melvin's body (full mode). Hidden by `shrink()` |
| `look` | base | 12,132 | 147,132 | 148×116 explicit | backgroundColor white, zindex -2 | visible | The belly "screen" (shows through the magenta hole in trial1). Holds `viss` (effects) + `vidd` (video) |
| `rightllo` | view | 272,66 | 272,66 | 105×137 (rightlo.gif) | transp #ff00ff, zindex 1 | visible | Right flipper DOWN with stop/next. Toggled by `Move()` |
| `righthi` | view | 273,78 | 273,78 | 169×64 (righthi.gif) | transp #ff00ff, zindex 1 | hidden | Right flipper RAISED horizontally, holding the playlist board. Toggled by `Move()` |
| `pltr` | righthi | 36,36 | 309,114 | 124×138 explicit | backgroundcolor black, enabled=false | hidden | Playlist board (black frame) hanging below raised right flipper |
| `leftlo` | view | 65,66 | 65,66 | 105×137 (leftlo.gif) | transp #ff00ff, zindex 1 | visible | Left flipper DOWN with play/pause/prev. Toggled by `Move2()` |
| `lefthi` | view | 0,78 | 0,78 | 169×64 (lefthi.gif) | transp #ff00ff, zindex 1 | hidden | Left flipper RAISED holding the EQ board. Toggled by `Move2()` |
| `eqtr` | lefthi | 10,36 | 10,114 | 124×138 explicit | #000000, zindex -2, enabled=false | hidden | EQ board black frame |
| `eqtrs` | lefthi | 12,38 | 12,116 | 120×134 explicit | #4848a8, zindex 4, enabled=false | hidden | EQ board face with sliders |
| `righteye` | view | 234,12 | 234,12 | 22×30 (righteye.gif) | transp #ff00ff, zindex 1 | visible | Screen-right eye (white + pupil `reye`) |
| `x` | righteye | 0,0 | 234,12 | 22×30 (clip.gif) | transp #ff0000, **clippingcolor #ff00ff**, zindex 2 | visible | Eyelid clip mask for right eye (contains `eyelid`, `eyeclose1`) |
| `lefteye` | view | 189,12 | 189,12 | 22×30 | transp #ff00ff, zindex 1 | visible | Screen-left eye (pupil `leye`) |
| `y` | lefteye | 0,0 | 189,12 | 22×30 (clip.gif) | same as `x` | visible | Eyelid clip mask (contains `eyelid2`, `eyeclose2`) |
| `little` | view | 163,0 | 163,0 | 117×126 (little3.gif) | transp #ff00ff | hidden | Mini Melvin (mini mode body + controls) |
| `lw` | little | 46,6 | 209,6 | 7×9 explicit | backgroundcolor "" | hidden | Clip window for mini left pupil `lleye` (exactly the eye-white area of little3) |
| `rw` | little | 65,6 | 228,6 | 7×9 explicit | backgroundcolor "none" | hidden | Clip window for mini right pupil `rleye` |

Main window: 440×336 (full), 280×130 (mini). Mini Melvin's body (163..280) is horizontally centred on the same x (~221) as big Melvin's body, and pinned to the top — so it looks like Melvin shrinks upward in place.

## 2. Look

**Melvin is a cartoon penguin** (Averett "character skin"): royal-blue body (#4848A8) with black outline, white egg-shaped belly, orange/yellow beak, two big white oval eyes with black pupils, a **red bow tie** whose yellow neck-straps double as sliders, yellow webbed feet, flippers hanging at his sides. Flat vector-cartoon style, no gradients except on the button icons. Everything outside him is transparent (magenta #FF00FF colour-key).

Asset inventory (all GIF; most have an unused GIF transparent index → treat **only #FF00FF (and the attributes' colours) as transparent**, except where noted):

| asset | size | use |
|---|---|---|
| trial1.gif | 171×336 | full body; belly contains a magenta hole (rows 132–247, x 13–158, rounded corners) where the `look` screen shows |
| leftlo.gif / rightlo.gif | 105×137 | flippers hanging down (diagonal) |
| lefthi.gif / righthi.gif | 169×64 | flippers raised straight out horizontally (long ellipse) |
| lefteye/righteye.gif | 22×30 | normal eye white, black outline |
| lfreak/rfreak.gif | 22×30 | **bloodshot** eye white (red veins) — "freak" expression |
| leye/reye.gif | 10×12 | black oval pupils |
| clip.gif | 22×30 | red ellipse on magenta — eyelid clip mask |
| eyelid.gif | 20×28 | solid #4848A4 rectangle (lid, same blue as body) |
| little3.gif | 117×126 | mini penguin, eyes are blank whites (pupils supplied by `lleye`) |
| lleye.gif | 5×5 | tiny pupil for mini mode |
| track.gif / track2.gif | 20×20 / 20×22 | yellow strap parallelogram on red (#FF0000 = clipping key) — volume / seek fill |
| bar.gif | 1×20 | 100% magenta → **invisible slider thumb** |
| eqbac.gif | 100×10 | blue recessed slider trough |
| eqlb / eqlbh / eqlbd.gif | 4×10 | yellow / orange / red thumb |
| play,pause,stop,next,back (+h,+d) | 16×16 | full-mode transport icons on #4848A8 (blue) bg: **orange = normal, blue = hover, red/pink = pressed** |
| playlh/playl/playld, pausehl/pausel/pausedl, stoph, fl/flh/fld, bl/blh/bld | 16×16 | mini-mode transport on white bg. Note the inversion: in mini mode the **blue** "h" images are the *normal* state and orange is hover (`image="playlh.gif" hoverImage="playl.gif"`) |
| PL/pld/plh.gif | 16×20 | playlist (page) icon orange/blue/red (note: wms says `pl.gif`, file is `PL.gif` → case-insensitive lookup) |
| sk/skh/skd.gif | 28×28 | asterisk "visualization" icon on white |
| eq/eqh/eqd.gif | 19×20 | bar-graph EQ icon |
| ar/arh/ard.gif | 16×17 | up-arrow on yellow (sits on left foot) — "minimelvin" |
| up1/up1h/up1d.gif | 20×20 | two-overlapping-windows icon on magenta (right foot) — return to full WMP |
| artl/artlh/art.gif | 12×11 | down-arrow (blue/orange/pink) — mini → full Melvin |
| **unused**: tie.gif (103×38 bow tie + blue neck on white), littleeye.gif (12×14 white eye w/ grey ring, uses real GIF transparency), playhl.gif (blue play on white) | | see §8 |

Layout of full Melvin (abs coords): eyes at y 12–42; bow tie y≈70–105 with volume strap slider at (168,76) [left strap] and seek strap slider at (256,73) [right strap], elapsed time text on the knot at (207,80); chest icons just under the tie: EQ (180,110), visualization asterisk (207,107), playlist (245,110); belly screen 148×116 at (147,132); song title on lower belly (169,247, 108×32, centred, wrapped); status text at (207,282) just above the feet; left foot: "_" minimize text (165,288) and minimelvin arrow (191,296); right foot: return-to-full-mode (243,295) and "x" close text (276,297); left flipper (down): prev (113,135), play/pause (95,161); right flipper (down): next (310,134), stop (333,161).

### Characters, poses and expressions (complete list)

* **Pose A – standing, both flippers down** (default). `leftlo`+`rightlo`.
* **Pose B – left flipper raised**, holding a black-framed blue **EQ board** below it (`lefthi`+`eqtr`+`eqtrs`). Transport on the raised flipper: prev (60,93), play/pause (90,93); yellow-hover "x" (18,99) closes.
* **Pose C – right flipper raised**, holding the **playlist board** (`righthi`+`pltr`). Next (341,93), stop (371,93), "x" (417,98) closes.
* Pose B+C together = arms spread like a "T" with two boards (see `previews/melvin_open.png`).
* **Mini Melvin** – little3.gif, flippers down, transport buttons drawn on his white belly in a 2×2 grid (play/pause, stop / prev, next) plus a blue down-arrow "melvin" button; "_" on his left flipper, "x" on his right flipper.
* **Eye expressions**: (1) normal eyes, pupils centred (6,9); (2) gaze in ~14 directions (see §4 table); (3) **cross-eyed** (pupils converge, `skmove`/`crossem`); (4) **bloodshot "freak-out"** — eye whites swap to lfreak/rfreak with red veins, pupils snap to bottom (`freak`); (5) **blink** — blue lid slides down over the eye and back up; (6) **asleep** — lids closed and stay closed while paused/stopped; (7) **waking** — lids slowly lift.
* Mini eyes: 5×5 pupils inside 7×9 clip windows, 6 gaze positions incl. cross-eyed. Mini Melvin never blinks or freaks out (lids/whites exist only in full mode).

## 3. States & modes

No `moveTo` slide transitions between modes; all mode changes are **instant visibility swaps**. Only the eyes animate (§4).

### 3.1 Playlist board — `Move()` (js l.119-124)
```js
119 function Move()
120 {   righthi.visible=righthi.enabled=!righthi.visible;
121     rightllo.visible=rightllo.enabled=!rightllo.visible;
122     pltr.visible=pltr.enabled=!pltr.visible;
```
Triggered by the chest playlist button (wms l.34-43) and the "x" text on the raised flipper (l.228-237). Swaps flipper-down ⇄ flipper-up+board.

### 3.2 EQ board — `Move2()` (js l.126-133)
Toggles `leftlo`, `lefthi`, `eqtr`, `eqtrs` (visible+enabled) and flips global `hold` (never read). Triggered by chest EQ button (l.56-65) and the "x" on the raised left flipper (l.335-344).

### 3.3 Mini mode — `shrink()` (js l.80-103)
```js
 83 view.height = (base.visible ? 130 : 336);
 84 view.width = (base.visible ? 280 :440 );
 85 little.visible=!little.visible;
 86 base.visible=!base.visible;
 87 lw.visible=rw.visible=!lw.visible;
 88 lefteye.visible=righteye.visible=x.visible=y.visible=!lefteye.visible;
 90 if (little.visible == true)
 91   {leftlo.visible=leftlo.enabled= false;  ... lefthi, eqtr, eqtrs, rightllo, righthi, pltr all false
 99  else
100  {leftlo.visible=leftlo.enabled= true;
101  rightllo.visible=rightllo.enabled=true;}
```
* Enter: "minimelvin" up-arrow on the left foot (`id="minimelvin"`, wms l.68-77, tooltip "minimelvin").
* Leave: blue down-arrow on mini Melvin's belly (wms l.674-684, tooltip "melvin").
* Leaving mini mode always comes back with both flippers DOWN and boards closed (open boards are discarded).
* **Automatic**: if a video starts while in mini mode, `SetVisibility(vid)` calls `shrink()` → Melvin pops back to full size (js l.68-73).
* Window resizes 440×336 → 280×130 (top-left anchored). In a browser, anchor the skin at top-left (or anchor so that x≈221 stays put); **do not re-centre on resize** or Melvin will jump.

### 3.4 Screen state machine (belly)
* `vis=0`, `vid=1` globals; `SetVisibility(newPane)` (l.59-78) shows effects (`viss`) or video (`vidd`).
* `OnOpenStateChange` (l.29-37): on `osMediaOpen`, `vidIsRunning = currentMedia.ImageSourceWidth>0` → choose pane.
* `OnPlayStateChange` (l.39-57): first calls `reset()` (pupils re-centre, normal whites), then
  * psStopped / psPaused → `viss.visible=false` (belly goes **blank white** = `look`'s white bg) + `eyeclosed()` (falls asleep)
  * psPlaying → `viss.visible = !vidIsRunning` + `eyes()` (wakes up or blinks)
  * every other state (buffering, transitioning, media-ended, ready…) → only `reset()`.
* `vidd`: `onVideoStart="vidIsRunning=true;SetVisibility(vid);"`, `onVideoEnd="vidIsRunning=false;"` (does not hide the video pane — it stays until the next MediaOpen).

## 4. Intro/outro & animations

No intro/outro, no alphaBlend, no timers, no frame animations. All motion is `moveTo(x,y,ms)` on small buttons (pupils, lids).

### 4.1 Load-time "intro"
`Init()` (l.13-21) → `OnPlayStateChange()`: if nothing is playing at load, the lids (`eyeclose1/2`) slide down over **1500 ms** → Melvin falls asleep as soon as the skin appears. If music is already playing he does a single slow blink.

### 4.2 Lids (inside clip masks `x`/`y`, clipped to the red ellipse of clip.gif)
* Rest position of all four lid buttons: (1,-28) = fully above the eye, invisible thanks to the clip mask.
* `eyes()` (l.258-271): if `temp` (eyes are shut) → `eyeclose1/2.moveto(1,-28,1500)` (**wake up**, 1.5 s). Else → `eyelid/eyelid2.moveto(1,1,1000)` (**blink down 1 s**), then each lid's own `onendmove="eyelid.moveto(1,-28,1000)"` (wms l.527, l.560) lifts it back (1 s). `temp=false`.
* `eyeclosed()` (l.273-278): `eyeclose1/2.moveto(1,1,1500)` (**fall asleep**, 1.5 s), `temp=true`.
* Because playback start passes through psPlaying for each new track (Transitioning → Playing), **Melvin blinks at the start of every track** and sleeps whenever paused/stopped.
* Gotcha: after the lid returns to -28 its `onendmove` fires again and issues `moveto(1,-28,1000)` to the same spot → a harmless self-sustaining 1 s no-op loop in WMP. The runtime must fire onEndMove asynchronously (never re-enter synchronously) or skip zero-distance moves' end events after the first.

### 4.3 Pupil gaze (hover reactions) — full mode
Pupils are `reye` (right eye, rest (6,9)) and `leye` (left eye, rest (6,9)) inside 22×30 eye subviews. Larger y = looking down; x<6 = towards screen-left.

| handler (js lines) | triggered by onmouseover of… | reye → | leye → | ms | visual |
|---|---|---|---|---|---|
| `plstmove` 191-196 | chest Playlist button | 7,19 | 8,19 | 500 | looks down, slightly right |
| `eqmove` 198-202 | chest EQ button | 4,19 | 6,19 | 500 | looks down-left |
| `skmove` 204-208 | chest visualization (asterisk) button | **-1,19** | **13,19** | 500 | **cross-eyed**, looking down at the asterisk under his beak |
| `minimove` 142-146 | minimelvin arrow (left foot) | 5,19 | 5,19 | 500 | looks down at his left foot |
| `freak` 135-140 | "Return to Full mode" (right foot), "_" minimize, "x" close | 7,19 | 7,19 | **100** | **eye whites → bloodshot** + pupils snap down (see §8) |
| `stmove` 210-214 | stop & next on lowered right flipper | 13,20 | 13,19 | 500 | looks right-down |
| `plmove` 216-220 | play/pause & prev on lowered left flipper | 4,19 | 4,20 | 500 | looks left-down |
| `rhimove` 222-227 | "x" and stop on raised right flipper | 14,13 | 14,12 | 500 | looks hard right |
| `nxhimove` 247-251 | next on raised right flipper | 14,16 | 14,15 | 500 | right, a bit down |
| `plhimove` 253-257 | **onclick** of the playlist list (no mouseover) | 14,18 | 14,17 | 500 | right-down at the board |
| `lhimove` 229-233 | "x" and prev on raised left flipper | -1,12 | -1,13 | 500 | looks hard left |
| `lhimoves` 241-245 | play/pause on raised left flipper | -1,14 | -1,15 | 500 | left, a bit down |
| `resmove` 235-239 | every EQ-board slider and label + RESET | 2,16 | 2,17 | 500 | down-left at the EQ board |
| `reset` 183-189 | every onmouseout (and every PlayState change) | 6,9 | 6,9 | 500 | restores `righteye.gif`/`lefteye.gif`, pupils back to centre |

Pupils at extreme positions overflow the 22×30 eye by 1–2 px (e.g. y 19..31, x -1 or 14..24); don't clip them to the eye rect (WMP drew them over the outline).

### 4.4 Mini-mode pupils
`lleye` in `lw`, `rleye` in `rw` (both 7×9 explicit-size subviews that **must clip** — they are exactly the eye-white areas; the pupil sliding against the edge is the effect). Rest (1,2). All moves 100 ms.

| handler | trigger (mouseover) | lleye | rleye | visual |
|---|---|---|---|---|
| `lmini` 153-157 | "_" on left flipper | -2,4 | -2,4 | look left |
| `lclose` 159-163 | "x" on right flipper | 4,4 | 4,4 | look right |
| `downl` 165-169 | play/pause, prev (left column) | 0,5 | 0,5 | down-left |
| `downr` 171-175 | stop, next (right column) | 2,5 | 2,5 | down-right |
| `crossem` 177-181 | "melvin" down-arrow (centre) | 4,4 | **-2,4** | **cross-eyed** ("cross 'em") |
| `resetl` 148-152 | all onmouseout | 1,2 | 1,2 | centre |

`moveTo` semantics: linear interpolation of left/top from the current position to the target over `ms`; a new moveTo on the same element replaces the running one (starting from the current interpolated position); `onEndMove` fires when the motion completes.

## 5. Sounds
None. No `theme.playSound`, no .wav files.

## 6. Controls map (absolute coords; all hover/down images listed as image / hoverImage / downImage)

### Full mode
| control | element (wms line) | abs pos / size | action | images | tooltip | hover script |
|---|---|---|---|---|---|---|
| Playlist toggle | button l.34 | 245,110 16×20 | `Move()` | pl.gif(PL.gif) / pld / plh (orange/blue/red) | "Playlist" (`uptooltip`) | plstmove |
| Visualization | button l.45 | 207,107 28×28 | `viss.previous()` (tooltip says *next*) | sk / skh / skd | "next visualization" | skmove |
| EQ toggle | button l.56 | 180,110 19×20 | `Move2()` | eq / eqh / eqd | "Equalizer" | eqmove |
| Mini mode | button `minimelvin` l.68 | 191,296 16×17 | `shrink()` | ar / arh / ard | "minimelvin" | minimove |
| Return to full WMP | button l.79 | 243,295 20×20, transp #ff00ff | `view.returnToMediaCenter()` | up1 / up1h / up1d | "Return to Full mode" | freak |
| Minimize | text "_" l.91 | 165,288 w8, 14pt bold | `view.minimize()` | colour default → hover #FF1501 | "minimize" | freak |
| Close | text "x" l.102 | 276,297, 10pt bold | `view.close()` | hover #FF1501 | "Close" | freak |
| Elapsed time | text l.113 | 207,80, 8pt bold, left | `wmpprop:player.controls.currentPositionString` | | "Time" | – |
| Status | `<statusText>` l.121 | 207,282 w40, 7pt, wordWrap | player.status | | – | – |
| Title | text l.128 | 169,247 108×32, 7pt, centre, wordWrap | `wmpprop:player.currentmedia.name` | | – | – |
| Volume | slider l.137 | 168,76 20×20 | `player.settings.volume=value` on change | fg track.gif (yellow strap), clippingImage track.gif + clippingColor #ff0000, thumb bar.gif (invisible), no bg, slide=false, min 0 max 100, borderSize "" | "Volume" | – |
| Seek | slider l.152 | 256,73 20×22 | `onDragEnd: player.controls.currentposition=value` | fg/clip track2.gif, thumb bar.gif | "seek" | – |
| Belly vis | effects `viss` l.170 | 147,132 148×116 | click → `viss.next()` | | – | – |
| Video | video `vidd` l.177 | 159,144 124×92, enabled=false | – | | – | – |
| Prev (down flipper) | prevbutton l.316 | 113,135 16×16 | previous | back / backh / backd | (built-in) | plmove |
| Play (down flipper) | playbutton `Playb` l.294 | 95,161 | play | play / playh / playd | | plmove |
| Pause (down flipper) | pausebutton l.305, zIndex 2, `visible="wmpenabled:player.controls.pause"` | 95,161 (on top of play) | pause | pause / pauseh / paused | | plmove |
| Next (down flipper) | nextbutton l.208 | 310,134 | next | next / nexth / nextd | | stmove |
| Stop (down flipper) | stopbutton l.198 | 333,161 | stop | stop / stoph / stopd | | stmove |
| Close playlist | text "x" l.228 | 417,98 10pt bold | `Move()` | hover #ffff00 | "Close" | rhimove |
| Stop (raised R) | stopbutton l.241 | 371,93 | stop | stop set | | rhimove |
| Next (raised R) | nextbutton l.251 | 341,93 | next | next set | | nxhimove |
| Playlist list | playlist `plst` l.267 | 311,114 120×136 | built-in list; onclick → plhimove | bg #4848a4, transp #FF00ff, columnsVisible=false, columns "name=Name;", dropDownVisible=true | | (onclick) plhimove |
| Close EQ | text "x" l.335 | 18,99 | `Move2()` | hover #ffff00 | "Close" | lhimove |
| Play/Pause (raised L) | playbutton `P2` l.346 / pausebutton `ps2` l.357 | 90,93 | play / pause | same sets | | lhimoves |
| Prev (raised L) | prevbutton l.368 | 60,93 | previous | back set | | lhimove |
| Balance | slider `balance` l.420 | 22,136 100×10 | `player.settings.balance=value` (-100..100) | bg eqbac, thumb eqlb/eqlbh/eqlbd, transp #FF00FF, borderSize 2 | "Balance" | resmove |
| Bass | slider `bass` l.444 | 22,162 | `AdjustAudio()` (-14..14) **value bound to eq.gainLevel10** | same, **borderSize 10** | "Bass" | resmove |
| Treble | slider `treble` l.395 | 22,188 | `AdjustAudio()` **value bound to eq.gainLevel1** | same, borderSize 2 | "Treble" | resmove |
| Volume (EQ board) | slider `Volume2` l.479 | 22,214 | volume | same | "Volume" | resmove |
| Labels | texts l.410/435/459/493 | centred w120 at y 124/150/176/202 (abs) | – | 7pt bold | | resmove |
| RESET | text l.468 | 12,230 w120 centre, 7pt "UNDERLINE, bold" | `eq.reset()` | hover #ffff00 | "reset" | resmove |
| Pupils/lids | buttons `reye`,`leye`,`eyelid*`,`eyeclose*` | – | no onclick | | | |

### Mini mode (`little` at 163,0)
| control | element | abs | action | images (normal/hover/down) | tooltip | hover |
|---|---|---|---|---|---|---|
| Minimize | text "_" l.599 | 173,48 w7 13pt bold | `view.minimize()` | hover #ffff00 | "Minimize" | lmini |
| Close | text "x" l.608 | 265,58 8pt bold | `view.close()` | hover #ffff00 | "Close" | lclose |
| Play | playbutton `Pll` l.650 | 203,47 | play | playlh (blue) / playl (orange) / playld | | downl |
| Pause | pausebutton `pasel` l.662 zIndex 2, visible=wmpenabled pause, transp #4848a8 | 203,47 | pause | pausehl / pausel / pausedl | | downl |
| Stop | stopbutton `stl` l.618 | 225,47 | stop | stoph / stop / stopd | | downr |
| Prev | prevbutton `llprev` l.640 | 203,72 | previous | blh / bl / bld | | downl |
| Next | nextbutton `fl` l.628 | 225,72 | next | flh / fl / fld | | downr |
| Back to full Melvin | button l.674 | 215,90 12×11 | `shrink()` | artl / artlh / art | "melvin" | crossem |

No buttongroups/mappingImages in this skin. `transparencyColor=""` on most buttons means "none" (the icon bitmaps carry their own body-blue or belly-white backgrounds). `tabStop="wmpenable:…"` (typo, missing "d") — unknown prefix, treat as literal/no-op.

## 7. Media features

* **Visualization**: one `<effects id="viss">` 148×116 in the belly (white surround). Init copies `mediacenter.effectType/effectPreset` into it; OnClose writes them back (cross-skin persistence). Click on belly = next preset; chest asterisk = previous preset. Hidden (white belly) when paused/stopped.
* **Video**: `vidd` 124×92 centred in the belly with a 12 px white mat; replaces the vis when `ImageSourceWidth>0`; forces exit from mini mode.
* **Playlist**: `<playlist id="plst">` 120×136 on the right board, blue #4848a4 background, single "Name" column (headers hidden), **playlist drop-down visible** at top. `Init` → `plst.setColumnResizeMode(0,"Stretches")`.
* **EQ**: `<equalizerSettings id="eq" enable="true">` (typo `enable`, should be `enabled` → ignored). The board is a 2-knob tone control (Bass/Treble) that writes bands 2–9 as a linear blend (js l.106-116):
  `eq.gainLevelN = ((10-N)*bass + (N-1)*treble)/9` for N=2..9. Bands 1 and 10 are not written; the **Bass slider displays band 10 and the Treble slider band 1 (swapped)** — faithful-port quirk. Plus Balance (−100..100) and Volume, RESET = `eq.reset()`.
* **Metadata**: song title (`currentmedia.name`) on the lower belly, elapsed time `currentPositionString` ("MM:SS", WMP style e.g. `01:07`) on the bow-tie knot, status text ("Playing", "Paused", "Stopped", "Buffering…") above the feet. No duration/artist display. No scrolling text.
* **Seek/volume**: the bow-tie's two yellow neck-straps fill left→right with yellow as value increases (fg image clipped to value), on red strap background drawn in trial1; thumbs are 1-px invisible.

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Eyes follow your mouse to every control** (14 gaze targets, §4.3). Trigger: hover any control. The eyes return to centre on mouse-out.
2. **Freak-out / bloodshot eyes** — hover "Return to Full mode", "_" minimize or "x" close in full mode:
   ```js
   135 function freak ()
   137     reye.moveto(7,19,100);
   138     leye.moveto(7,19,100);
   139     onendmove(righteye.backgroundimage="rfreak.gif",lefteye.backgroundimage="lfreak.gif");
   ```
   Melvin panics that you're leaving him: pupils snap down in 100 ms and the whites become **red-veined (rfreak/lfreak)** until mouse-out (`reset()` restores). Line 139 calls an undefined global `onendmove` — in JScript (ES3 evaluation order: arguments evaluated *before* the callee reference is resolved) the two assignments run, then a runtime error is thrown and (as far as we know) silently swallowed by WMP. **In a modern JS engine (ES5+) the callee is resolved first, the ReferenceError fires before the assignments, and the bloodshot eyes NEVER appear.** Fix: define a global no-op `function onendmove(){}` in the skin scope (or patch line 139 into two statements), and wrap every handler in try/catch.
3. **Cross-eyed Melvin** — hover the chest asterisk (full) → `skmove` pupils converge; hover the blue down-arrow on mini Melvin → `crossem()`.
4. **Melvin sleeps** — eyes close over 1.5 s whenever playback is paused or stopped (and right after the skin loads if idle); **wakes** (1.5 s lid lift) when play resumes.
5. **Blinks at each new track** — every transition into psPlaying while awake triggers a 1 s down + 1 s up blink.
6. **Belly goes blank** (white) when paused/stopped — the vis disappears.
7. **Mini Melvin** ("minimelvin") — arrow on his left foot shrinks the whole window to a 117×126 baby penguin whose tiny pupils also track controls; blue arrow on his belly grows him back.
8. **Video wakes the big Melvin** — starting a video while in mini mode auto-restores full mode (js l.71-72).
9. **Clicking inside the playlist** (not hovering) makes him look at the board (`plhimove`).
10. **Mislabelled vis button** — tooltip "next visualization" but calls `viss.previous()`; clicking the belly itself does `next()`.
11. **Bass/Treble swap** — Bass slider shows band 10, Treble shows band 1 (wms l.403/452) and bands 1/10 are never written by `AdjustAudio`.
12. **Inverted mini-mode colour scheme** — mini buttons are blue at rest, orange on hover (reverse of full mode).
13. **Dead code / unused state**: `hold` (toggled by Move2, never read), `currentPane` written never read, `vis` global used only as pane id.
14. **Unreferenced bitmaps** (verified case-insensitively against .wms/.js; no names are built by concatenation in this skin): `tie.gif` (stand-alone bow tie + blue collar on white — probably an early overlay for the tie/sliders), `littleeye.gif` (12×14 eye-white with grey ring — an early mini-mode eye before little3 had baked-in whites), `playhl.gif` (blue play on white — alternate mini play). None are reachable; optional to expose as a bonus.
15. **Lid loop** — `eyelid` onendmove re-issues its own move forever (no visual effect).
16. No key handlers, no click counters, no timers, no randomness, no preferences in this skin.

## 9. Runtime requirements

**WMP object model used**
* `player`: `PlayState`, `OpenState`, `status` (statusText), `currentMedia.ImageSourceWidth`, `currentmedia.name`, `currentmedia.duration`, `controls.currentPosition` (r/w), `controls.currentPositionString`, `controls.play/pause/stop/next/previous` + availability (for `wmpenabled:` and the built-in buttons), `settings.volume`, `settings.balance`.
* `mediacenter.effectType`, `mediacenter.effectPreset` (persisted across skins/sessions).
* `view.width`, `view.height` (set at runtime), `view.minimize()`, `view.close()`, `view.returnToMediaCenter()`.
* `eq` (equalizerSettings): `gainLevel1..10` (−14..+14), `reset()`.
* Elements: `visible`, `enabled` (r/w), `moveto(x,y,ms)` (lowercase!), `backgroundimage` (r/w, lowercase), effects `next()/previous()/currentEffectType/currentPreset`, playlist `setColumnResizeMode(i,mode)`, slider `value`.
* Constants from #132 (see below): `psStopped`, `psPaused`, `psPlaying`, `osMediaOpen`.

**Bindings/attributes**: `wmpprop:` (one-way property binding, re-evaluated on change); `wmpenabled:` (true when `player.controls.isAvailable(name)`); `value_onchange`, `onDragEnd`, `onClick`/`onclick`, `onmouseover`, `onmouseout`, `onendmove`, `onVideoStart/End`, `PlayState_onchange`, `OpenState_onchange`.

**JScript quirks to emulate**
* **Case-insensitive** object model (IDispatch): `moveto`, `backgroundimage`, `currentmedia`, `OpenState`, `PlayState`, `ImageSourceWidth`, `mediacenter`. Wrap every WMP/element object in a Proxy that lower-cases names. Attributes are case-insensitive too (`onClick`/`onclick`, `uptooltip`/`upToolTip`, `ToolTip`, `Width`, `zindex`/`zIndex`, `backgroundcolor`).
* **Element ids are globals**; script globals (`vis`, `vid`, `temp`…) are visible to attribute handlers.
* Attribute handlers run with the element in scope (`with(element)`): slider handlers use bare `value`.
* ES3 call-argument evaluation order (freak, §8.2).
* Unhandled script errors must be swallowed per handler.
* `fontStyle` values like `"UNDERLINE, bold"`, `"bold "`; `foregroundColor=""`/`transparencyColor=""`/`borderSize=""` = default/none/0.
* Latin-1 source with `©` in comments.
* `moveTo` end events fire asynchronously; zero-distance moves still complete (avoid sync recursion).

**Rendering model (inferred; consistent across all five WMP7 skins analysed)**
* Paint order per container: backgroundColor → children with **negative zIndex** → container's backgroundImage (colour-keyed) → children with zIndex ≥ 0 (by zIndex, then document order). Melvin's `look` (zindex -2) therefore shows only through trial1's belly hole (the 148×116 rect is slightly larger than the rounded hole — mask it with the hole).
* `transparencyColor` = colour key for that element's own bitmap (holes are see-through and should be click-through). `clippingColor`/`clippingImage` = shape mask for the element **and its children** (Melvin's clip.gif masks the lids to the eye ellipse; track.gif masks the strap sliders).
* Subview size = explicit width/height if given (and then children are clipped to it — `lw`/`rw` rely on this), otherwise the background image size **without clipping children** (`lefthi`/`righthi` are 64 px tall but their boards extend to y=174; clipping them would cut the EQ/playlist boards off).
* `<playlist>` and `<video>` were real child windows in WMP (always on top of skin graphics); keep them in a top layer.

**Built-in elements used and required behaviour**
| element | behaviour to implement |
|---|---|
| `<playbutton>` | image button; onclick `player.controls.play()`; enabled ⇔ play available; default tooltip "Play" |
| `<pausebutton>` | `controls.pause()`; enabled ⇔ pause available (the skins also set `visible="wmpenabled:player.controls.pause"` so pause covers play only while playing) |
| `<stopbutton>` | `controls.stop()`; enabled ⇔ stop available |
| `<prevbutton>` / `<nextbutton>` | `controls.previous()` / `controls.next()`; enabled ⇔ available |
| `<statusText>` | text bound to `player.status` (e.g. "Ready", "Opening media…", "Buffering (45%)", "Playing", "Paused", "Stopped") |
| `<playlist>` | list of current playlist items, double-click plays, playing item highlighted; `dropDownVisible` shows a playlist chooser combo above the list; `columns="attr=Header;…"`; `columnsVisible` header row; `setColumnResizeMode(i,"Stretches"|"AutoSizeData"…)` |
| `<effects>` | visualization surface; `next()`, `previous()`, `currentEffectType`, `currentPreset`, `currentPresetTitle`; black/idle when not playing |
| `<video>` | video surface; `onVideoStart`/`onVideoEnd` |
| `<equalizerSettings>` | non-visual 10-band EQ object |

**`res://wmploc.dll/RT_TEXT/#132`** — a JScript text resource inside WMP's localisation DLL that skins of this era list in `scriptFile`. We can't read it; from usage, its only observable contribution to these skins is the **PlayState/OpenState enumeration constants** (`psStopped`=1, `psPaused`=2, `psPlaying`=3, `osMediaOpen`=13 are used here; full sets: ps: Undefined 0, Stopped 1, Paused 2, Playing 3, ScanForward 4, ScanReverse 5, Buffering 6, Waiting 7, MediaEnded 8, Transitioning 9, Ready 10, Reconnecting 11; os: Undefined 0, PlaylistChanging 1, PlaylistLocating 2, PlaylistConnecting 3, PlaylistLoading 4, PlaylistOpening 5, PlaylistOpenNoMedia 6, PlaylistChanged 7, MediaChanging 8, MediaLocating 9, MediaConnecting 10, MediaLoading 11, MediaOpening 12, MediaOpen 13, BeginCodecAcquisition 14, EndCodecAcquisition 15, BeginLicenseAcquisition 16, EndLicenseAcquisition 17, BeginIndividualization 18, EndIndividualization 19, MediaWaiting 20, OpeningUnknownURL 21). It may also contain helpers for the predefined elements. Melvin calls no function from it (the undefined `onendmove` is not plausibly from it; the no-op shim covers either case). Implement as: inject these constants as globals and implement predefined elements natively.

## 10. Web port notes

* **freak() needs a shim** (ES5 order) — otherwise the best gag silently disappears.
* **YouTube = always video**: if `ImageSourceWidth` reports the YouTube frame size, Melvin permanently shows video in his belly, hides the vis and can never stay in mini mode. Recommend reporting `ImageSourceWidth=0` by default (audio mode → visualization) and offering an explicit "show video" toggle that fires `onVideoStart` and sets it >0; the 124×92 belly video is a natural place for the YouTube iframe (must be in a top layer and sized exactly).
* EQ/balance cannot affect YouTube audio → cosmetic only (keep state, maybe drive the fake visualizer's band weights).
* Visualization must be simulated (148×116 canvas, behind the trial1 hole mask).
* Window resizing to 280×130: carousel layout must anchor top-left (or keep the penguin centre fixed) and handle shaped hit-testing (transparent areas click-through).
* Case-insensitive asset lookup (`pl.gif` → `PL.gif`).
* Subview clipping rules (explicit size clips, implicit size doesn't) and negative-zIndex-under-background are essential to look right.
* Fonts: text uses WMP default face (Tahoma/Arial-class 7–14 px bold); bitmap-crisp rendering, no anti-aliased scaling. Render at integer scale with `image-rendering: pixelated`.
* `view.close()` / `view.minimize()` / `returnToMediaCenter()` need app equivalents (close → back to carousel; minimize → dock; return-to-full-mode → app's standard/library UI).
* **Library browsing (Artist → Album → Song)**: the right flipper's playlist board (120×136, blue) is the natural home — reuse its drop-down row (`dropDownVisible="true"`) as an Artist/Album breadcrumb picker with songs in the list, and keep Melvin's `plhimove` gaze on click. Alternative: open a larger "sign" board from the same flipper. Nothing in mini mode.

## Port notes

Hand-ported to `components/skins/melvin/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and melvin.js, function for function), `eyes.tsx` (eyes, lids, mini pupils), `boards.tsx` (EQ and playlist boards), `buttons.tsx` (built-in transport buttons), `extras.tsx` (local kit gaps).

Album window: `album-view.tsx`, one of Melvin's boards (`Board`: the black frame and blue face of the playlist board) with the album title along its top and the flippers' bold "x" to close it; 290x300, resizable, right of Melvin (under him on phones), opened by clicking the song title on his belly.

**Ported**
- Full mode, both boards (separately or together, the "T" pose) and Mini Melvin, as instant visibility swaps. `shrink()` resizes the window to 280×130 around its top-left corner, so Mini Melvin stands where big Melvin's head was; leaving it discards open boards, as in the original.
- All 14 gaze handlers with their exact targets and durations (`moveTo` = `Layer moveMs`), mini-mode pupils clipped to their 7×9 windows, lids clipped to clip.gif's red ellipse (the path was generated from the original GIF, since the imported PNG has both its colours keyed).
- `OnPlayStateChange` / `OnOpenStateChange` / `eyes()` / `eyeclosed()`: asleep on pause/stop (1.5 s), awake on play (1.5 s), a blink (1 s down, 1 s up) at every track start, belly white while paused/stopped. A cued, never-played track (the player context's `ready`) counts as stopped, so Melvin dozes off shortly after the skin opens.
- Bow-tie straps: volume (live) and seek (on release), their yellow foreground revealed from the left over the red strap, hit-tested on the strap shape (`shapes` added to the import config for track.gif / track2.gif).
- EQ board: Balance, Bass, Treble, Volume, RESET, with `AdjustAudio()`'s linear blend of bands 2–9, the Bass/Treble band 10/1 bindings and Bass's larger borderSize. Playlist board: the kit playlist (album drop-down = `dropDownVisible`), one Title column, blue.
- Visualization in the belly: click = next preset, chest asterisk = previous (with the original's "next visualization" tooltip).

**Easter eggs implemented**
1. Eyes follow the mouse: hover any control (chest icons, flipper buttons, foot buttons, board sliders/labels, the "x"s).
2. Bloodshot freak-out: hover "Return to Full mode" (right foot), "_" or "x" (feet). The pupils drop in 100 ms and the whites swap to rfreak/lfreak. `freak()`'s undefined `onendmove(...)` call is ported as its two assignments (JScript ran them as arguments before failing; ES5+ would throw first and lose the gag).
3. Cross-eyed: hover the chest asterisk (full) or the blue down-arrow on Mini Melvin (`crossem`).
4. Sleeps when paused/stopped, wakes on play, blinks on every new track.
5. Mini Melvin: arrow on the left foot; his tiny pupils look at each control.
6. Clicking inside the playlist makes him look at the board (`plhimove`). Real WMP never raised `onclick` for PLAYLIST, so this probably never fired in 2000.
7. Quirks kept: asterisk tooltip says "next" but goes back; Bass shows band 10 and Treble band 1; RESET leaves the knobs where they were when bands 1 and 10 were already 0; mini buttons are blue at rest, orange on hover.

**Deviations**
- No video pane (music is audio), so the "video in mini mode restores full mode" branch is unreachable and left out.
- The blink lid's `onendmove` return runs on a timer instead of transitionend (a background tab skips transitions and would leave the lid shut); WMP's endless zero-distance `onendmove` loop is dropped after one no-op.
- The belly's white is extended 1 px under the body outline to avoid a seam when the stage scales.
- The playlist shows the kit's header and footer rows (WMP had `columnsVisible="false"`).
- `preview.png` is composed from the skin's parts (body, flippers, eyes, icons, 70 % volume strap), cropped to 312×336. Re-running the importer wipes `public/skins/melvin/`, so it would need re-composing.

**Not verified**: lid/pupil animation smoothness in a visible tab (the test pane was hidden, so transitions were skipped; end states and timers were checked through the DOM); the unreferenced tie.gif / littleeye.gif / playhl.gif are not exposed.

### Kit migration

Phase 2 (2026-12-01): `extras.tsx` is gone.
- `WmpSlider` (bow-tie straps, board sliders) → kit `WmpSlider` with `snap="edge" thumbSize="base" tiled={false} slide={false}` (the `SLIDER` preset exported from `boards.tsx`); `clip`, `onHover` / `onLeave`, `thumbDown` unchanged.
- `WrapText` → kit `WrapText` (same defaults). `HoverText` → kit `SkinText` with `onHover` / `onLeave` (it takes the mouse for them; no forced `hoverColor` wrapper needed).
- `writeGains({ band: gain })` → kit `writeGains` (partial record update, identical).
- Kept local: the multi-element `moveto()` in `main-view.tsx` (one state record for every pupil and lid, the blink lid's timer-driven return and the dropped zero-distance re-issue loop). It is skin-specific and not covered by the kit's per-element `useMover`.
- Verified in the browser: strap thumbs and reveal at 70 / 65 % (same rounding), strap arrow keys, board Bass drag (bands 2–9 written, gaze `resmove` on hover), RESET (hover colour, reset), label gaze, the "_" freak-out (bloodshot eyes on hover, reset on leave), wrapped texts, no console errors.
