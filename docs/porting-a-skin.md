# Porting a Windows Media Player skin

Every skin is hand-ported to React. The boring parts are automated: an import script turns the original `.wmz` into web-ready assets plus a typed manifest, a scaffold script sets up the skin's files, and a small kit in `components/wmp/` reimplements WMP's skin elements. Half-Life 2 (`components/skins/half-life-2/`) is the reference port.

How the pieces fit together (the stage, the player, the sound path, lite mode) is in [ARCHITECTURE.md](ARCHITECTURE.md); what the kit offers is in [kit-migration.md](kit-migration.md); how WMP itself ran skins is in [wmp-engine-semantics.md](wmp-engine-semantics.md).

## The process

1. **Import** the archive: add it to `scripts/skins/skins.config.mjs`, then `npm run skins:import <id>` (§1).
2. **Scaffold** the skin: `npm run skins:new <id>` (§2).
3. **Research** the original into `docs/skin-specs/<id>.md`, easter eggs included (§3).
4. **Port** each view with the kit (§4).
5. **Build the album window** from the skin's own art (`docs/album-window.md`).
6. **Follow the house rules**: how every skin behaves in this app (§5).
7. **Home-screen preview**: make sure it shows the player alone, with no backdrop (§6).
8. **Check** it in the browser and with the type checker, linter and build (§7).

## 1. Import the assets

1. Copy the original archive to `skins-src/<id>.wmz` (lowercase, dashes: `halo-2`, `world-of-warcraft`). Commit the archive with the port: the README's skins table links to it for download, and it's what `skins:import` re-runs from.
2. Add an entry to `scripts/skins/skins.config.mjs`:

   ```js
   "halo-2": { wmz: "skins-src/halo-2.wmz", title: "Halo 2" },
   ```

   Set `key` if the skin's transparency color isn't `#FF00FF`, or use `extraKeys` for individual images that use a different key color.
3. Run the import:

   ```bash
   npm run skins:import halo-2
   ```

You get:

| Output | What it is |
|---|---|
| `public/skins/<id>/` | Images with color keys converted to real transparency. Animated GIFs become sprite sheets, and BMP/GIF stills become PNG. Sounds are converted to PCM WAV. |
| `components/skins/<id>/assets.gen.ts` | A typed manifest. Images are keyed by original lowercase file name, plus button hit regions, slider value maps and sounds with durations. |
| `skins-src/<id>/source/` | The skin's `.wms` and `.js` as UTF-8, to read while porting. |

The importer ignores commented-out markup, understands named colours (`transparencyColor="white"`), keys a `clippingColor` into the `clippingImage` (not the artwork), and accepts hit-map pixels within 2 of a declared `mappingColor` (some tools saved `#00FF00` as `#01FF00`); it warns when that happens.

The script prints the **unreferenced images** in the archive. Look at each one: they're often leftovers from a cut or hidden feature.

## 2. Scaffold it

```bash
npm run skins:new <id>
```

It reads the `.wms` (the main view's size, the author, the year; the newest file date in the archive when the source has no year) and writes, without overwriting anything:

| File | What it is |
|---|---|
| `components/skins/<id>/meta.ts` | Title, author, year, preview (`public/previews/<id>.png` / `.jpg` if you add one, else the biggest image), main window size. Check it. |
| `components/skins/<id>/index.tsx` | The main window at the stage's origin, and the album window wired to `useAlbumWindow()`. |
| `components/skins/<id>/main-view.tsx` | A stub: the main background and a now-playing line that toggles the album window. Replace it with the port. |
| `components/skins/<id>/album-view.tsx` | A stub album window in a plain frame. Rebuild it from the skin's art. |
| `docs/skin-specs/<id>.md` | The spec outline every skin's research follows. |

It also adds the skin to `components/skins/registry.ts`, so it appears in the carousel and on the home screen straight away.

## 3. Read the skin

- `docs/skin-specs/<id>.md`: per-skin research notes covering views, state machines, animation timings, sound triggers, easter eggs and porting risks.
- `docs/wmp-engine-semantics.md`: how WMP itself behaves (z-order, hit testing, sliders, timers, text).
- `docs/skin-history.md`: release history, documented easter eggs and reference videos of the original skins running (watch them to match intro timing).
- `skins-src/<id>/source/*.wms` / `*.js`: the ground truth.

## 4. Port it

Create `components/skins/<id>/index.tsx` with a default export taking `SkinProps` (`components/skins/types.ts`). Split views into files as Half-Life 2 does.

| WMP | Kit |
|---|---|
| `<view>` (each floating window) | `SkinWindow` (`wmp/window.tsx`): draggable by painted pixels, with a `startResize` grip API; `ResizeGrip` (bottom-right grip, arrow keys ±20 px, custom cursor), `useTopRightResize` (`view.size('topright')`), `DragRing` (a frame that drags its window around a see-through hole) |
| `<subview>` with `backgroundImage`, `alphaBlendTo`, `moveTo` | `Layer` (`fadeMs` / `moveMs`); for WMP's end events and mid-animation reads use `wmp/motion.tsx`: `useMover` (moveTo with a timer-driven onEndMove, live `left`/`top`, jumps), `useAlphaBlends` / `useAlphaBlend` (alphaBlendTo with a timer-driven onEndAlphaBlend, live `alphaBlend`), `FadeLayer`, `showNow` (show and animate in the same tick). `shaped` makes transparent pixels click-through |
| `clippingImage` / `clippingColor` | `Clipped` (`wmp/clip.tsx`: the importer's region, or an alpha mask), `useOpaqueRegion` for images without a region |
| `<button>` | `ImageButton` (hover / down / disabled images, sticky `isDown`, up/down tooltips, `tabStop`; no `img` = WMP's image-less button, `w` x `h` or 192 x 192) |
| `<buttongroup>` + `mappingImage` | `ButtonGroup` with `map={M["x_map.png"]}`; each element is `{ color: "0000ff", onClick, tooltip, onHover, onLeave, onFocus, onBlur, tabStop }`. Like WMP, the base `img` is drawn only inside the group's button regions; pass `showBackground` when the .wms sets `showBackground="true"` |
| `<customSlider>` + `positionImage` | `CustomSlider` (film strip side by side or stacked, min- or max-first, hover / down / disabled strips, grayscale value map, `onMouseUp`, `onHover` / `onLeave`, `cursor`, `tabStop`) |
| `<slider>`, `<progressbar>` | `WmpSlider` (background, foreground pulled along or revealed in place, WMP `tiled` caps, `useForegroundProgress`, thumb normal / hover / down / disabled, out-of-range values rejected, no dimming); `Slider` is the original kit slider (WmpSlider with its old defaults). Pixel-rounding options exist because ports differ: see `docs/kit-migration.md` |
| `<text>` | `SkinText` (sizes in points, stepping marquee, `shadow` for the two-TEXT emboss trick, `italic`, `onHover` / `onLeave`); `WmpText` (a width crops with "…" and the full text becomes the tooltip; underline, clickable); `WrapText` (`wordWrap="true"`); `Marquee` (scrolls all the time, even when it fits) |
| `<playlist>` | `PlaylistControl`: also the music library (browse bar with back, Library › Artist › Album and Shuffle, then artists → albums → tracks; header / footer optional, album total); `MiniPlaylist` (`columnsVisible="false"`: compact browse bar and bare rows); `TrackList` (rows chosen by the skin, e.g. search results) + `totalDuration`; `useLibraryBrowser` / `BrowseBar` (`wmp/library-browser.tsx`) to build others |
| part of an image (a new window built from the skin's art) | `Cut` / `CutButton` / `cutStyle` (`wmp/cut.tsx`): rectangle `[sx, sy, sw, sh]` stretched into a box, with an optional mask and mirror |
| (album window) | Not in the originals: every skin adds an Album window (`AlbumInfoPanel` from `wmp/album-info.tsx`) in its own chrome; see `docs/album-window.md` |
| `<effects>` | `Visualizer` + `useVisPreset()` (driven by the music through `audio-engine.ts`; `readSpectrum` / `readWaveform` for a skin's own `<bars>` and scopes; `.set(i)` / `setVisPreset(i)` store a preset) |
| `<equalizerSettings>` | `useEqualizer()` (shared by all skins and applied to the sound by `audio-engine.ts`; `setGains` for several bands at once), `writeGains`, `useSplineTension` / `coupledGains` (eq.splineTension) |
| animated GIF background | `Picture` / `Layer img` (sprite player; change `key` to restart; `onImageEnd` fires on play-once animations). The importer stores 0/1 cs frames as 100 ms: restore WMP's timing with `wmp/gif-timing.ts` (`wmpGif`, `wmpGifCs`, `wmpTimed`, `zeroCs`, `wmpFrameMs`) |
| numbered frames assigned from script (`"f" + n + ".png"`) | `FrameSequence` + `FrameCanvas` (`wmp/frames.tsx`: streamed in playhead order, the last frame stays up while the next loads), `useCatchUpTimer` for a drift-free cadence, `useProgressiveImages` / `useLoadedPrefix` |
| digit strips moved by `left` (drawSeekDigits) | `seekDigits` + `DigitCell` (`wmp/digits.tsx`) |
| `view.timerInterval` + `onTimer` | `useViewTimer(intervalMs, fn)`; `useLater` (timeouts cancelled on unmount), `useOneShotTimer` (a zero-distance moveTo used as a timer) |
| `theme.loadPreference/savePreference` | `usePref(skinId, key, default)` / `useBoolPref` |
| `theme.playSound` | `useSkinSounds(assets.sounds, enabled)` |
| `onKeyPress` hotkeys | `useHotkeys(active, fn)` |
| `player.*` | `usePlayer()` (`contexts/player-context.tsx`) |
| `UserRating` | `useUserRating` (global, per song) / `useRatingMap` (per skin) + `starsOf` (`wmp/ratings.ts`) |
| links out | `openExternal` (new tab), `openLink` / `openArchived` (`wmp/links.ts`: Internet Archive snapshots for dead sites) |
| TheSkinsFactory 2005 template (controlView, remembered sizes, library list box, vis overlays) | `wmp/tsf.tsx` |
| minimize / close / "Return to Full Mode" | `windowManager` prop |

If the kit lacks something, add it to `components/wmp/` (backward compatibly) rather than writing a local helper; `docs/kit-migration.md` lists the shared helpers and how each older local copy maps onto them.

Porting rules learned on Half-Life 2:

- **Port state machines literally.** Copy the script's variables into a `useRef` and its function body statement by statement (see `toggleShutter` in `half-life-2/main-view.tsx`). Timing quirks are part of the skin.
- **Gate intros on `powered`.** Browsers block audio until the first click, so sound-bearing intros wait for it. The skin shows its "closed" state until then.
- **Put stills under animations.** Shutter GIFs end on a fully transparent frame and the "closed" still belongs underneath them, even when WMP's literal z-order says otherwise.
- **Coordinates are skin pixels.** The stage scales everything, so never convert units by hand.
- **`justification` without a width does nothing in WMP.** Place such text at its `left`.
- **Treat media as audio.** Skins auto-open their video window for video files; music plays here as audio, so leave video windows out unless a feature needs them.
- **Dead links** (2004 promo sites) go to their Internet Archive snapshot, in a new tab.
- Name the hidden behaviors in comments: they're the point of the project.

## 5. House rules: how skins behave in this app

These hold for every skin; the stage and kit do most of it, but a port must not fight them.

- **The main window opens at `origin` and stays put.** The stage centres it on the size it opens at (including a size restored in its first moment, like a remembered mode) and then never moves it: drawers and panes grow outward from where it is, it can't be dragged, and the stage's scale is fixed once the opening layout settles. Open the main `SkinWindow` exactly at `origin.x` / `origin.y`: that's how the stage recognises it.
- **Side windows** open at an offset from `origin` (use a `place()` helper like Half-Life 2's), follow the main window when the screen changes, and can be dragged. On phones (`compact`) show one side window at a time under the main window, the album window first.
- **The playlist / library window is one setting for every skin:** `const [pl, setPl] = useLibraryWindow()` from `wmp/library-browser.tsx`, never a pref of the skin's own. It's hidden by default, and hiding or showing it in one skin does the same in all of them.
- **Phones and tablets open with the skin alone.** Another side window the skin opens by itself (a metadata panel) defaults to `sideOpenByDefault()` from `wmp/prefs.ts` (open on desktop, closed on touch devices), e.g. `useBoolPref(ID, "metaViewer", sideOpenByDefault())`. The album window does the same through `useAlbumWindow()`. Once the user opens or closes a window, that's remembered. A window the original forced open at load (Xbox Music Mixer's equalizer, XSN Sports' HTCP notice) stays faithful.
- **Side windows are drawn window-sized** by the stage (smaller than the skin, shrunk toward it): place them as in the original and let the kit scale them. Code that turns a pointer drag into a window size divides by `stage.scale * win.zoom`, not `stage.scale`.
- **The window buttons** go through `windowManager`: minimize does nothing (there's no taskbar), close (X) stops the music and returns to the home screen, "Return to Full Mode" returns to the home screen. Don't build a skin chooser.
- **The playlist is the music library.** Use `PlaylistControl` / `MiniPlaylist` (browse bar: back, Library › Artist › Album, View Album, Shuffle; then artists → albums → tracks). A skin with its own library list uses `useLibraryBrowser`. The `player.playlist` is one album; shuffle is library-wide.
- **Nothing plays on its own.** Opening a skin loads a shuffled song and waits for Play; songs are 30-second Deezer previews. Intros and sounds wait for the first click (`powered`).
- **The album window is required.** In the skin's own chrome, labelled `ALBUM_WINDOW_LABEL`, open state from `useAlbumWindow()` (open by default on desktop, closed on phones and tablets), toggled by the now-playing text; the stage places it clear of the skin and the panel keeps itself square. See `docs/album-window.md`.
- **Equalizer and visualizations are real.** Use `useEqualizer()` / `useVisPreset()` and `Visualizer`; a skin's own bars or scope read `readSpectrum` / `readWaveform` (`wmp/audio-engine.ts`).
- **Links open in a new tab.** Use `openExternal` (live sites) or `openArchived` / `openLink` (dead 2000s promo sites, through the Internet Archive) from `wmp/links.ts`; never navigate the page.
- **Preferences** go through `usePref(skinId, key, default)` / `useBoolPref`; the equalizer, visualization preset and album window are global (`"_global"`).
- **Shared code first.** If the kit lacks something, add it to `components/wmp/` (backward compatibly) instead of a local helper, and note it in `docs/kit-migration.md`.

## 6. The home-screen preview

The home grid shows every skin on plain grey, so a preview must be the player alone with no
backdrop around it.

- **A screenshot on a solid backdrop** (white, blue, black…): `npm run previews:build` cuts the
  backdrop away (`public/previews/cut/<id>.png`). Look at the result: a backdrop colour that also
  runs into the skin's own edge gets eaten.
- **A promo card** (box art, a banner, a credit line) or a bad cut: with `npm run dev` running,
  `npm run previews:capture -- <id>` renders the skin's main window in headless Chrome on a
  transparent background (`public/previews/render/<id>.png`). Then run `npm run previews:build`.
  Add `--wait <seconds>` if the skin's intro is longer than 6 s.

Both write `components/skins/previews.gen.ts`, which the home screen reads before falling back to
`meta.ts`'s preview. Renders win over cut-outs.

## 7. Check it

Run `npm run dev` and open `/?skin=<id>`:

- The intro after the first click, with sound, plus the whole open/close cycle of every shutter or drawer.
- Every button's hover glow and pressed state, and that clicks land inside each button's own shape.
- Transport, seek, volume and mute; hotkeys (most TheSkinsFactory skins use Winamp's Z/X/C/V/B).
- The library: browse artists → albums → tracks, View Album, Shuffle; a track plays only on Play / double-click.
- The album window: open by default on desktop and closed on a touch device (`?lite=1` doesn't change that; use the phone emulation), its close button and the now-playing text toggle it, the info page and zoomed cover, square panel, clear of the skin.
- Each side window: open, close, drag, resize; reload to confirm it remembers what was open. The main window must not move while you do this.
- Minimize (nothing), close and Return to Full Mode (home screen).
- Every easter egg listed in the skin's spec.
- A phone-width viewport (`compact` layout), once with `?lite=1`: phones and tablets get lite mode (`lib/device.ts`), where the service worker swaps every PNG for its lossless WebP twin (`npm run lite:build`). Nothing to do per skin, but a skin with its own `requestAnimationFrame` loop can check `isLite()` to draw less often. `?lite=0` turns it back off.
- Its tile on the home screen: the player alone, nothing behind it.
- `npx tsc --noEmit -p .`, `npm run lint` and `npm run build`.

Finally, fill in the spec's **Port notes**: what the port does differently and why, plus the `Album window:` line.
