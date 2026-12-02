# Migrating skins onto the shared kit

> **Status (2026-12-01): migration complete.** All 56 skins of the time use these kit modules, and the four ported since (Robbie, Main Street, Utomjording, WALL-E) were built on them from the start; the temporary re-export shims (`halo-2/extras.tsx`, `gorillaz/extras.tsx`, `world-of-warcraft/tsf-template.tsx`) are removed. Intentional cross-skin imports that remain: aquarium ← da-vinci (album art, full screen), mlb ← new-york-yankees (ballpark template), plasma-steel ← daft-player (LedBars). This document stays as the reference for what each former helper became.

The skin ports grew local helpers wherever `components/wmp/` fell short, so the same WMP features
exist in many slightly different copies. Phase 1 built one shared version of each in the kit;
this guide is for phase 2, moving every skin onto them **without changing behaviour**. Follow it
mechanically: every local helper below has a kit replacement and an exact prop / argument
mapping. Where ports disagreed on a detail (rounding, timing, edge cases), the kit keeps each
behaviour behind an option, and the mapping names the option that reproduces that port.

Already migrated (use them as worked examples): `halo-2`, `gorillaz`, `nvidia-reactor`, and
`world-of-warcraft/tsf-template.tsx` (now re-exports of `components/wmp/tsf.tsx`).

## How to migrate a skin

1. Read the skin's `extras.tsx` (and any other helper file listed below) and its spec's
   "Port notes" (`docs/skin-specs/<id>.md`).
2. For each helper, apply the mapping in this guide at every call site, then delete the local
   code.
3. **Cross-skin imports.** If another skin imports a helper from this skin's folder (see the list
   at the end), keep that export as a re-export from the kit. When the kit's defaults differ from
   the old helper's, export a one-line preset wrapper instead (as `nvidia-reactor/extras.tsx`'s
   `ThumbSlider` and `gorillaz/extras.tsx`'s `ClippedArt` do), so the importer keeps the old
   behaviour without being touched.
4. Import kit modules directly (`@/components/wmp/...`); never import from another skin's folder.
5. Check: `npx tsc --noEmit -p .` (0 errors), `npx eslint components contexts app` (clean), and
   the skin in the browser (`http://localhost:3100/?skin=<id>`, click to power on): every slider
   (hover, drag, release, arrow keys), fade, move, frame sequence and playlist it uses. Read the
   console. Remove the `wmp:<id>:*` keys you created from localStorage afterwards, and put back
   shared `wmp:_global:*` values you changed (balance, EQ gains / preset).

## The kit modules (new or extended)

| Module | What it has |
|---|---|
| `wmp/sliders.tsx` | `CustomSlider` (film strips: either layout, either order, hover / down / disabled strips, events), `WmpSlider` (full WMP `<slider>`), `Slider` (the old kit slider = WmpSlider with legacy defaults), `CapStrip`, `useAcceptedValues`, `useAcceptedValue` |
| `wmp/gif-timing.ts` | `wmpFrameMs`, `WMP_TICK_MS`, `wmpGif`, `wmpGifCs`, `wmpTimed`, `wmpTimedImages`, `zeroCs`, `mapGifDelays`, `runs` |
| `wmp/motion.tsx` | `useAlphaBlends` (many elements), `useAlphaBlend` (one element, TSF API), `useMover`, `FadeLayer`, `fadeValue`, `Fade`, `Blend`, `blend`, `fadeStyle`, `layerFade`, `showNow` |
| `wmp/timers.ts` | + `useLater`, `useOneShotTimer`, `useCatchUpTimer` |
| `wmp/frames.tsx` | `FrameSequence`, `FrameCanvas`, `useFramesLoaded`, `useProgressiveImages`, `useLoadedPrefix` |
| `wmp/playlist.tsx` | `PlaylistControl` (+ `dropDown`, `header`, `footer`, `total`), `MiniPlaylist`, `TrackList`, `TrackRow`, `totalDuration` (the browsing itself: `wmp/library-browser.tsx`, `useLibraryBrowser`, `BrowseBar`) |
| `wmp/skin-text.tsx` | `SkinText` (+ `italic`, `onHover`, `onLeave`), `WrapText`, `WmpText`, `Marquee` |
| `wmp/clip.tsx` | `Clipped`, `useOpaqueRegion` |
| `wmp/image-button.tsx` | `ImageButton` (+ optional `img` with `w` / `h`, `tabStop`) |
| `wmp/button-group.tsx` | `GroupElement` (+ `onLeave`, `onFocus`, `onBlur`, `tabStop`) |
| `wmp/picture.tsx` | + `blankImage(w, h)` |
| `wmp/equalizer.ts` | `useEqualizer().setGains`, `writeGains`, `useSplineTension`, `enableSplineTension`, `coupledGains` |
| `wmp/visualizer.tsx` | `useVisPreset().set(i)`, `setVisPreset(i)` |
| `wmp/window.tsx` | + `ResizeGrip`, `DragRing`, `useTopRightResize` |
| `wmp/layer.tsx` | + `CornerFrame`, `FramePieces` |
| `wmp/digits.tsx` | `seekDigits`, `DigitCell` |
| `wmp/links.ts` | `archiveUrl`, `openArchived`, `openLink` |
| `wmp/ratings.ts` | `useUserRating`, `useRatingMap`, `starsOf`, `RATE_VALUES`, `STAR_TIPS` |
| `wmp/tsf.tsx` | TheSkinsFactory 2005 template: `useControlView`, `remoteCall`, `loadViewSize`, `useSaveViewSize`, `LibraryPanel`, `LibraryLook`, `VisScreen`, `VisLook`, re-exporting `useAlphaBlend` and `ResizeGrip` |

---

## A. Film-strip sliders → `CustomSlider`

`CustomSlider` props (all old props unchanged): `img`, `hoverImg`, `downImg`, `disabledImg`,
`pos`, `layout` (`"auto"` default | `"horizontal"` | `"vertical"`), `order` (`"min-first"`
default | `"max-first"`), `min`, `max` (may be below `min`), `value`, `frameFollows` (`"drag"`
default | `"value"`), `onChange`, `onCommit` (release after a drag), `onMouseUp` (every release),
`onHover`, `onLeave`, `enabled`, `visible`, `tooltip` (string or `(value, dragging) => string`),
`onKeyDown` (not gated by `enabled`), `cursor`, `tabStop`, `opacity` (0..1), `fadeMs`.

Strip shown: disabled → `disabledImg ?? img`; dragging → `downImg`, else hovered or dragging →
`hoverImg`; else `img`. `layout="auto"` stacks the frames when the strip is at least two frames
tall and less than two frames wide; every StripSlider / LedSlider / HoverCustomSlider call site in
the collection gets the same orientation from it as from its old rule (checked against the
manifests), except call sites whose strip is chosen at run time (`darkfussioon/eq-view.tsx`
`I[s.img]`, `frostbite` `` I[`eq${n}…`] ``, `xbox-music-mixer` `themed("volume", color)`): pass
`layout` explicitly there.

| Local helper | Replacement and mapping |
|---|---|
| `catwoman` `StripSlider` | `CustomSlider`, same props. |
| `halo-2` `StripSlider` | Done: `CustomSlider`, same props (`hoverImg`, `onHover`, `onLeave`). `halo-2/extras.tsx` re-exports it as `StripSlider`. |
| `nascar` `StripSlider` | `CustomSlider`, same props (`hoverImg`). |
| `nfs-underground` `StripSlider` | `CustomSlider`; `reversed` → `order="max-first"`. |
| `nvidia-reactor` `StripSlider` | Done: `CustomSlider layout="vertical" frameFollows="value" cursor="default" tabStop={false}`; `onPointerUp` → `onMouseUp`. |
| `stalker` `StripSlider` | `CustomSlider`; `hover` → `hoverImg`. Stacked strips (`img.h > pos.h * 1.5`: `balance_slider.png`, `srs_slider.png`, frames run bottom = min) → `order="max-first"` (layout "auto" already stacks them); side-by-side strips keep the defaults. `opacity` / `fadeMs` unchanged. Its key handling becomes `onKeyDown={(e) => { if (!enabled) return; if (e.key.startsWith("Arrow")) e.preventDefault(); handler?.(e) }}`. back-to-the-future imports it (its `seek.png` / `vol.png` are stacked, so they run max-first too): keep `StripSlider` as a preset wrapper doing exactly this: `({ hover, onKeyDown, enabled = true, ...p }) => <CustomSlider {...p} enabled={enabled} hoverImg={hover} order={p.img.h > p.pos.h * 1.5 ? "max-first" : "min-first"} onKeyDown={(e) => { if (!enabled) return; if (e.key.startsWith("Arrow")) e.preventDefault(); onKeyDown?.(e) }} />`. |
| `star-wars` `StripSlider` | `CustomSlider layout="vertical"`, same props. Re-export for its importers as a preset: `export const StripSlider = (p: ComponentProps<typeof CustomSlider>) => <CustomSlider layout="vertical" {...p} />`. |
| `the-unit` `StripSlider` | `CustomSlider`, same props (`hoverImg`, `downImg`; inverted ranges such as TDK's `min={100} max={0}` work). |
| `batman-begins` `HoverCustomSlider` | `CustomSlider`, same props (`hoverImg`, `downImg`, plus every CustomSlider prop). |
| `xsn-sports` `LedSlider` | `CustomSlider` (`downImg`); `onKeyDown={enabled ? handler : undefined}`. |

Watch for:
- Hover / down strips no longer show while disabled (they only could if the slider was disabled
  under a resting pointer).
- `batman-begins` showed `downImg` on any press, even with `max === min`; the kit shows it only
  during a drag, which needs `max !== min`.
- `tabStop={false}` gives `tabIndex=-1` (not in the Tab order, still focusable by a click).
  NVIDIA's old readout had no tabIndex at all.

## B. Image sliders → `WmpSlider` (or the old `Slider`)

`WmpSlider` is WMP's `<slider>` / `<progressbar>`. Props:

- Geometry: `x`, `y`, `z`, `w` / `h` (default: background's, else foreground's, else thumb's
  size), `direction` (vertical = min at the bottom), `borderSize`, `clip` (clippingImage region,
  SVG path), `style`.
- Images: `background`, `backgroundHover`, `disabledImage` (replaces the background while
  disabled), `foreground`, `foregroundHover`, `thumb` (none = not interactive), `thumbHover`,
  `thumbDown`, `thumbDisabled`.
- Foreground: `slide` (default `true`: pulled along, its max end at the thumb; `false`: revealed
  in place from the min end), `tiled` (`true` default: CSS repeat; `"caps"`: WMP caps, borderSize
  pixels at each end, middle repeated along the slider, and with `slide` a capped strip over
  exactly the filled part; `false`: drawn once, a vertical one anchored at the bottom),
  `progress` (0..1, useForegroundProgress: the fill ignores the thumb), `fillFollows` (`"drag"`
  default | `"value"`), `foregroundWhenDisabled` (default `true`).
- Value: `min` (0), `max` (100), `value`, `rejectOutOfRange` (WMP: out-of-range values keep the
  last accepted one, initially min).
- Events: `onChange` (drag and keys), `onCommit` (release after a drag; keys in `"commit"` mode),
  `onMouseUp` (every release), `onHover` / `onLeave` (only while interactive).
- Keys: `keys` (`"commit"` default: ±`step`, clamped, preventDefault, onChange + onCommit;
  `"change"`: ±`step`, onChange only, no preventDefault; `"none"`), `step` (default range / 20),
  `onKeyDown` (runs first, not gated by `enabled`; `preventDefault()` in it skips the built-ins).
  Built-ins do nothing while not interactive or with `max <= min`.
- Pixel snapping: `snap` (`"min"` default, `"start"`, `"edge"`, `"none"`), `fillSnap` (`"min"`,
  `"max"`, `"start"`, `"none"`; default follows `snap`: none → none, min → min, start / edge →
  start), `thumbSize` (`"shown"` default: centre the image shown; `"base"`: centre by `thumb`'s
  size).
  - `snap="min"`: thumb centre's distance from the min end rounded, minus half the thumb rounded;
    cross axis rounded. `"start"`: the same measured from the left / top (differs on vertical
    sliders). `"edge"`: the thumb's left / top edge rounded. `"none"`: unrounded.
  - `fillSnap`: the revealed edge's distance from the min end (`"min"`), the max end (`"max"`,
    i.e. a rounded `inset()` from the right / top) or the left / top (`"start"`) is rounded, or
    nothing is (`"none"`).
- Mouse: `cursor` (default `"pointer"`), `tabStop`, `disabledPointer` (`"none"` default: a
  disabled slider lets the mouse through; `"bubble"`: it takes the mouse (tooltip shows) and lets
  presses reach the window; `"block"`: every press is swallowed, enabled or not),
  `dragEmptyRange` (drag even when `max <= min`), `thumbTakesMouse` (default `true`: the thumb's
  pixels outside the slider box take the mouse), `dimDisabled` (60 % opacity while disabled).
- Images by state: disabled → `thumbDisabled ?? thumb`, `disabledImage ?? background`;
  dragging → `thumbDown`, else hovered or dragging → `thumbHover` / `backgroundHover` /
  `foregroundHover`.

`Slider` (the old kit slider) is `WmpSlider` with `background={track} tiled snap="none"
thumbSize="base" keys="none" dragEmptyRange dimDisabled`; every WmpSlider prop also works on it.
Existing `Slider` call sites need no change.

| Local helper | Replacement and mapping |
|---|---|
| `gorillaz` `WmpSlider` | Done: kit `WmpSlider`, same props (its defaults are this port's). `gorillaz/extras.tsx` re-exports it. |
| `melvin` `WmpSlider` | `WmpSlider snap="edge" thumbSize="base" tiled={false} slide={false}`; other props unchanged (`clip`, `onHover`, `onLeave`, `thumbDown`). |
| `pioneer-avic-n3` `WmpSlider` | `WmpSlider snap="none" fillSnap="max" keys="change" disabledPointer="block" thumbTakesMouse={false}`; `back` → `background`, `fill` → `foreground` + `slide={false}` (tiled stays `true`), `onRelease` → `onCommit`, `tooltip` → `tooltip={tip \|\| undefined}`. |
| `the-unit` `WmpSlider` | `WmpSlider thumbSize="base" slide={false}`; `foreground` unchanged (tiled `true`). |
| `windows-classic` `WmpSlider` | `WmpSlider snap="start" thumbSize="base" tiled="caps" foregroundWhenDisabled={false}`; a call site with `tiled={false}` keeps `tiled={false}`. `slide`, `min`/`max` defaults (0 / 100), `w`/`h` defaults all match. Also used by da-vinci, claw, aquarium. |
| `windows-classic` `CapStrip` | kit `CapStrip` (same props). |
| `batman-begins` `FillSlider` | `WmpSlider snap="none" fillSnap="max" keys="none" dragEmptyRange tiled={false} slide={false}`; `fill` → `foreground`, `fillHover` → `foregroundHover`; size comes from the foreground (or pass `w={fill.w} h={fill.h}`). `cursor`, `tooltip(value, dragging)` unchanged. |
| `cerulean` `FillSlider` | `WmpSlider thumbSize="base" tiled={false} slide={false}`; `step` unchanged. |
| `t3-skynet` `FillSlider` | `WmpSlider snap="none" thumbSize="base" keys="none" dragEmptyRange slide={false} fillFollows="value"`; `fill` → `foreground` (tiled `true`). Do **not** use `Slider`/`dimDisabled`: the old version dimmed only the thumb, and its thumbs are fully transparent, so the fill must stay undimmed. |
| `xbox-music-mixer` `FillSlider` | `WmpSlider snap="none" keys="none" dragEmptyRange slide={false}` (foreground tiled `true`); `onRelease` → `onCommit={() => onRelease?.()}`; keys: `onKeyDown={(e) => { const step = (max - min) / 28; if (e.key === "ArrowUp" \|\| e.key === "ArrowRight") onChange?.(Math.min(max, value + step)); else if (e.key === "ArrowDown" \|\| e.key === "ArrowLeft") onChange?.(Math.max(min, value - step)) }}` (no enabled check, as before). |
| `zen-garden` `FillSlider` | `WmpSlider thumbSize="base" tiled={false} slide={false}`. |
| `age-of-kings` `ThumbSlider` | `WmpSlider thumbSize="base" tiled={false}`; `background`, `step` unchanged (size from the background). |
| `nvidia-reactor` `ThumbSlider` | Done: `WmpSlider {...THUMB_SLIDER}` (`snap="none" keys="none" disabledPointer="block" thumbTakesMouse={false}`), `onKeyDown={enabled ? handler : undefined}`, `onPointerUp` → `onMouseUp`. `nvidia-reactor/extras.tsx` keeps `ThumbSlider` as that preset for Secura. |
| `headspace` `ProgressSlider` | `WmpSlider thumbSize="base" tiled={false} keys="none" label="Seek"` with `progress`, `background`, `foreground`; keys: `onKeyDown={(e) => { if (!enabled \|\| max <= 0) return; if (e.key === "ArrowLeft" \|\| e.key === "ArrowDown") onCommit(Math.max(0, value - 10)); if (e.key === "ArrowRight" \|\| e.key === "ArrowUp") onCommit(Math.min(max, value + 10)) }}`. No `onChange` (drags only commit on release). |
| `ocean` `SteelSlider` | `WmpSlider snap="start" thumbSize="base" tiled={false} disabledPointer="bubble" tabStop={max > min}`; `vertical` → `direction="vertical"`, `tooltip={tooltip \|\| undefined}`. Also used by toshiba-satellite, plasma-steel, daft-player. |
| `nfs-underground` `PressSlider` | kit `Slider` with `thumbDown={thumbDown}`; drop any `thumbHover` (PressSlider overrode it). |
| `splinter-cell` `RevealSlider` | `WmpSlider snap="none" keys="none" dragEmptyRange slide={false}` (foreground tiled `true`); keys: the xbox-music-mixer handler above (range / 28, onChange only). |
| `xbox-live` `SliderReveal` + kit `Slider` | One kit `Slider` with `foreground={img} slide={false} fillSnap="start" fillFollows="value"`, plus `foregroundWhenDisabled={false}` where the reveal had `visible={enabled}`. |
| `biomechanical` `ImageSlider` | `WmpSlider snap="none" fillSnap="max" keys="change" dragEmptyRange tiled={false} slide={false} foregroundWhenDisabled={false}`; `images.background` / `backgroundHover` / `foreground` / `foregroundHover` → same names, `images.disabled` → `disabledImage`, `images.thumb*` → `thumb`, `thumbHover`, `thumbDown`, `thumbDisabled`. Keep `sliderImages()` (skin-specific naming) but return those props. |
| `back-to-the-future` `EqBand` | kit `Slider direction="vertical" min={-14} max={14} foreground={fill} tiled={false} slide={false} fillSnap="start" fillFollows="value"` with the band's own `onChange` (start ref + `coupledGains` + `writeGains`) and `onCommit` (clears the ref); keep it as a small local component or inline it. |
| `gorillaz` `useAcceptedValues` | kit `useAcceptedValues` (same signature), or `rejectOutOfRange` on a single WmpSlider. |

Watch for:
- **Never swap one rounding for another**: the mapping's `snap` / `fillSnap` / `thumbSize`
  reproduce each port's own pixel rounding (they differ by 1 px at half pixels, e.g. volume 50 on
  an odd travel).
- Hover images (thumb, background, foreground) are now gated by `enabled`, and a slider disabled
  mid-drag shows `thumbDisabled ?? thumb` (gorillaz / the-unit / windows-classic showed the down
  thumb until release).
- A non-tiled vertical foreground is anchored at the bottom; windows-classic and
  back-to-the-future anchored theirs at the top. Identical wherever the foreground is as tall as
  the slider (true for every current call site); check new ones.
- `WmpSlider` adds `aria-disabled` and an `aria-label` from a string tooltip; harmless.
- Ocean's old slider dropped the pointer cursor when `max <= min` while enabled; the kit keeps it.

## C. GIF timing → `components/wmp/gif-timing.ts`

`wmpFrameMs(cs)` = max(3, ceil(cs·10 / (1000/64))) ticks of 1000/64 ms.

| Local helper | Replacement |
|---|---|
| `xbox-live`, `the-unit`, `gorillaz` `wmpFrameMs` (and private copies in age-of-mythology, aquarium, biomechanical, cfs3, xbox-music-mixer) | kit `wmpFrameMs`. Keep `xbox-live/extras.tsx`'s export as a re-export (secura, transformers import it). |
| `xbox-live` `withCs(img, cs)` (`INTRO_GIF` etc.) | `wmpGifCs(img, cs)` (delays become exactly `cs.map(wmpFrameMs)`); its `runs` → kit `runs`. |
| `the-unit` `wmpTimed(images, tenCs)` (manifest-wide) | `wmpTimedImages(images, tenCs)`. Its importers (frostbite, tdk-mixmaster) call it the same way: re-export as `export { wmpTimedImages as wmpTimed }`. |
| `age-of-mythology` `wmpTimed(img)` | `wmpTimed(img)` (100 ms → 1 cs). |
| `cfs3` `wmpTimed(img, authoredCs?)` | `wmpGif(img, authoredCs)` (missing frames use manifest ms / 10). |
| `gorillaz` `wmpGif(img, cs)` | Done: kit `wmpGif(img, cs)`. |
| `splinter-cell` `authoredDelays(img)` / `ZERO_CS_MS` | `mapGifDelays(img, (ms) => (ms === 100 ? ZERO_CS_MS : ms))`; keep `ZERO_CS_MS = 20` local. This skin deliberately does **not** use WMP's tick rounding. |
| `xbox-music-mixer` `zeroCs(img)` | kit `zeroCs(img)`. |
| `aquarium` `jewel(name)` | `wmpGifCs(assets.images[name] as AnimImage, AUTHORED[name])`; keep the AUTHORED table and `runs` (kit) local. |
| `secura` `img(name)` | Keep the cache and AUTHORED_CS; body: `isAnim(base) && cs && cs.length === base.frames ? wmpGifCs(base, cs) : base`. |
| `biomechanical` `G` | `wmpTimedImages(assets.images) as Record<ImageName, SkinImage>`. |
| `transformers` `withCs` / `runs` | `wmpGifCs` / `runs`. |

## D. Timer-driven motion and fades → `components/wmp/motion.tsx`, `timers.ts`

All end events come from timers (they fire after `ms` even for zero-distance moves, no-op fades
and in background tabs) and are dropped when superseded or unmounted. Elements still animate with
Layer's CSS transitions (`moveMs`, `fadeMs`).

### Moves: `useMover(x, y)` → `[pos, moveTo, current, jump]`

`pos = { x, y, ms }` (pass `ms` as Layer `moveMs`); `moveTo(x, y, ms, onEndMove?)`; `current()`
= rounded live position mid-move; `jump(x?, y?)` = `el.left = x` / `el.top = y` without animation
(a running move's end event still fires).

| Local helper | Replacement |
|---|---|
| `headspace` / `cerulean` `useMover` | `const [pos, moveTo] = useMover(x, y)`. |
| `gorillaz` `useLiveMover` | Done: `const [pos, moveTo, current] = useMover(x, y)` (re-exported as `useLiveMover`). |
| `aquarium` `useDrawer` → `[pos, moveTo, setLeft]` | `const [pos, moveTo, , jump] = useMover(x, y)`; `setLeft(n)` → `jump(n)`. |
| `age-of-mythology` `useMoveTimer()` | `useOneShotTimer()` (timers.ts): `start(ms, onEnd)`, a new start replaces the pending one. |
| `headspace` / `cerulean` `showNow(update)` | kit `showNow` (motion.tsx). |
| `nascar` / `nfs-underground` `useLater()` | kit `useLater()` (timers.ts). |

Watch for: the old headspace / cerulean / aquarium movers cleared the end timer on unmount; the
kit (like gorillaz) lets it run and ignores it once unmounted. Same in production; in dev
(StrictMode remount) an end event scheduled during the first mount now still fires.

### Fades: `useAlphaBlends(initial, options)` → `[blends, api]`

`initial` is a `{ key: alpha }` record or a function returning one. `blends[k] = { a, ms }`
(alpha 0..255 and the running fade's duration): render with `layerFade(blends[k])` (Layer
`opacity` / `fadeMs`), `opacity={blends[k].a / 255} fadeMs={blends[k].ms}`, or
`fadeStyle(blends[k], visible?)`. `api.get(k, fallback?)`, `api.set(k, a)` (alphaBlend = a),
`api.to(k, a, ms, from?)` (alphaBlendTo). Options:

- `onEnd(key, alpha, api)`: onEndAlphaBlend, `ms` after `to` (even if nothing changed).
- `read`: what `get` returns. `"live"` (default) the rounded value mid-fade; `"target"` the latest
  target at once; `"settled"` the value as of the last assignment or finished fade.
- `afterSet`: a fade within two frames of a `set` on the same element. `"none"` (default) starts
  at once; `"frames"` starts the fade (end timer included) two frames later; `"frames-visual"`
  delays only the visual change (end timer starts at once, and a `set` doesn't cancel the pending
  visual change).
- `untouched`: what a live `get` returns for an element never set or faded (default its initial
  value); a fade's start value for interpolation is read the same way.
- `fromDelayMs` (20): with `to(k, a, ms, from)`, `from` shows first and the fade (and its end
  event) start this much later.

| Local helper | Replacement |
|---|---|
| `nvidia-reactor` `useAlphaBlend(initial)` | Done: `useAlphaBlends(initial)`; `blends[k].to` → `blends[k].a`; `Blend` type from motion. |
| `world-of-warcraft/tsf-template` `useAlphaBlend(initial, onEnd)` | Done: kit `useAlphaBlend(initial, onEnd)` (same API: `opacity`, `fadeMs`, `setAlpha`, `alphaBlendTo(a, ms)`, `getAlpha`; = useAlphaBlends with `read: "settled", afterSet: "frames"`). |
| `darkfussioon` `useBlends(initial, onEnd)` | `useAlphaBlends(initial, { read: "target", onEnd })`; `api.to(k, a, ms, from)` keeps its meaning; `Blend` / `BlendApi` → kit `Blend` / `AlphaBlendApi`. Re-export `useBlends` for biomechanical as `(initial, onEnd) => useAlphaBlends(initial, { read: "target", onEnd })`. |
| `darkfussioon` `fadeStyle(visible, b)` | kit `fadeStyle(b, visible)` (**arguments swapped**); re-export for biomechanical as `(visible: boolean, b: Blend) => fadeStyle(b, visible)`. |
| `xsn-sports` `useAlphaGroup(init, onEnd)` → `{ blend, set, fadeTo, current }` | `const [blends, api] = useAlphaBlends(init, { afterSet: "frames-visual", untouched: 0, onEnd })`; `blend(k)` → `layerFade(blends[k])` (it returns `{ opacity, fadeMs }`), `set` → `api.set`, `fadeTo` → `api.to`, `current(k)` → `api.get(k)`, `current(k, f)` → `api.get(k, f)`. |
| `nascar` / `nfs-underground` `alpha(a255, ms)` / `fadeStyle({ a, ms })` / `Alpha` | `blend(a255, ms)` / `fadeStyle(b)` / `Blend`. **Units change**: the old `Alpha.a` was 0..1, kit `Blend.a` is 0..255; replace every read of `.a` with `.a / 255`. |
| `pioneer-avic-n3` `FadeLayer` (+ `script.ts` `Fade` / `fadeValue`) | kit `FadeLayer` / `Fade` / `fadeValue` (identical; the script's `Fade` may keep its extra `seq` field). |
| `nvidia-reactor` / TSF `Blend` usages in Layer props | `layerFade(b)` or `opacity={b.a / 255} fadeMs={b.ms}`. |

## E. TheSkinsFactory template → `components/wmp/tsf.tsx`

Done. `world-of-warcraft/tsf-template.tsx` re-exports everything, so its 12 importers compile
unchanged. When migrating one of them, import from `@/components/wmp/tsf` instead (or from
`motion` / `window` for `useAlphaBlend` / `ResizeGrip`). Ratings: `VisScreen` keeps its global
per-song store, now `useUserRating(songId)` in `components/wmp/ratings.ts`.

| Local helper | Replacement |
|---|---|
| `nvidia-reactor/ratings.ts` `useRatings()` / `starsOf` | Done: `useRatingMap(assets.id)` (same `{ get, rate }`, same `userRatings` preference) / `starsOf`. Its store is per skin and is **not** the template's global one; keep each skin on the store it already used. |
| `nascar` ratings (`wmp:nascar:rating:<song>`) | Not a helper today; if consolidated, keep its keys (a third store). |

## F. Frame sequences → `components/wmp/frames.tsx`, `timers.ts`

`new FrameSequence({ first, last, w, h, src: (n) => url, extra?, concurrency = 6, revisitFrom? })`:
`want(from)` starts streaming `from..last` (frames at or ahead of `setPlayhead(n)` first, then the
ones it passed, from `max(from, revisitFrom ?? first)`); `isReady(n)`, `bufferedAhead(from,
count)`, `image(n)`, `subscribe(fn)`, `settled()`. `extra` frames (e.g. `{ [-1]: url }`) are
requested before any other. `FrameCanvas({ seq, frame, fallback?, style? })` draws a frame (0
clears; a frame still loading keeps the last one drawn).

| Local helper | Replacement |
|---|---|
| `darkfussioon` `FrameStream` (`POD`, `EQ`) | `new FrameSequence({ first: 1, last: 263, w: 550, h: 400, src: (n) => assets.images[...].src })`; `FrameCanvas stream={X}` → `FrameCanvas seq={X}`; `X.last`, `want`, `setPlayhead`, `bufferedAhead` unchanged. |
| `darkfussioon` `useCatchUpTimer` | kit `useCatchUpTimer` (timers.ts), same signature. |
| `alienware-invader/frames.tsx` (module functions) | One `const INTRO = new FrameSequence({ first: 1, last: 568, w: 406, h: 380, src: (n) => assets.images[frameName(n)].src, extra: { [MAIN_BACK]: assets.images["main_back.png"].src }, revisitFrom: SHUTTER_CLOSED })`; `wantFrames(n)` → `INTRO.want(n)`, `setPlayhead` → `INTRO.setPlayhead`, `frameReady` → `INTRO.isReady`, `bufferedAhead` → `INTRO.bufferedAhead`, `<FrameCanvas frame style>` → `<FrameCanvas seq={INTRO} frame style>`. Keep the frame constants local. |
| `alienware-darkstar` `useShutterFrames()` / `FrameCanvas` | `const SHUTTER = new FrameSequence({ first: 1, last: 78, w: 295, h: 297, src })`; `useShutterFrames()` → `useFramesLoaded(SHUTTER)`; `<FrameCanvas frame>` → `<FrameCanvas seq={SHUTTER} frame style={{ pointerEvents: "none" }} />` (it is only rendered for frame ≥ 1, so the kit's frame-0 clear never applies). |
| `batman-begins` `useProgressiveImages` | kit `useProgressiveImages` (same signature and global cache). Re-export for its importers. |
| `nvidia-reactor` `useFramesLoaded` (index.tsx) | Done: `useLoadedPrefix(srcs)` (count of leading loaded images). |

## G. Playlists → `components/wmp/playlist.tsx`

| Local helper | Replacement |
|---|---|
| `gorillaz` `MiniPlaylist` / `MiniPlaylistLook` | Done: kit `MiniPlaylist` (`dropDown`, `duration`, `numbers`; re-exported). |
| `ocean` `CompactPlaylist` / `CompactLook` | `MiniPlaylist w h duration="always" look={{ background, color, playingColor: look.playing, font: "Tahoma", sizePt }} selectStyle={{ margin: "1px 1px 2px", minHeight: undefined, minWidth: undefined }} rowStyle={({ playing, selected }) => ({ minHeight: undefined, color: playing ? look.playing : undefined, background: selected ? look.selected : undefined })}`. Also used by toshiba-satellite, plasma-steel, daft-player. |
| `secura` `MiniPlaylist` / `MiniLook` | `MiniPlaylist w h duration="always" years={false} placeholder="Playlist" selectable={false} look={{ background, color, playingColor, playingBackground, font: "Tahoma", sizePt }} selectStyle={{ margin: 0, width: w, height: Math.round(fs * 1.6), minHeight: undefined, minWidth: undefined, color: look.playingColor, padding: 0, colorScheme: undefined }} rowStyle={() => ({ gap: 3, padding: "0 2px", height: undefined, minHeight: undefined, alignItems: undefined, lineHeight: `${Math.round(fs * 1.35)}px`, whiteSpace: "nowrap" })}` with `fs = ptToPx(look.sizePt)`. |
| `star-wars` `TrackList` / `TrackRow` / `TrackListLook` / `totalDuration` | kit `TrackList` / `TrackRow` / `TrackListLook` / `totalDuration` (identical). Re-export for darkfussioon, alienware-superman, transformers. |
| kit `PlaylistControl` | New optional `dropDown`, `header`, `footer` (all default `true`) and `total` (footer shows "n items, mm:ss"). |
| any other local album drop-down | `useLibraryBrowser()` (level, rows, `open`, `up`, `play`, keyboard, scrolling) + `<BrowseBar />` (this replaced `useAlbumBrowser` / `AlbumOptions`). |

Watch for: secura's and ocean's rows had no fixed `height`/`minHeight` or a different colour rule;
the `rowStyle` overrides above put those back. Compare the rendered rows before/after.

## H. Text → `components/wmp/skin-text.tsx`

| Local helper | Replacement |
|---|---|
| `melvin` `WrapText` | kit `WrapText` (defaults match: Tahoma, line-height 1.15, `whiteSpace: normal`). |
| `tdk-mixmaster` `WrapText` | `WrapText font={font ?? "Arial"} fallback="Arial, Tahoma, sans-serif" preserveBreaks`; `lineHeight={px}` → `linePx={px}`; `underline` unchanged. |
| `xsn-sports` `WrapText` | `WrapText lineHeight={1.2}` (`style` unchanged). The old one inherited `textAlign` / `whiteSpace` from its parent; the kit sets left / normal: pass `align` or `style` if a parent sets them. |
| `melvin` `HoverText` | `SkinText` with `onHover` / `onLeave` (drop the wrapper; no need to force `hoverColor`). |
| `windows-classic` `WmpText` | kit `WmpText` (same props; + `italic`). Re-export for da-vinci, claw, aquarium. |
| `ocean` `Label` | `WmpText sizePt={8}` (or its own size), same `tooltip` semantics (`""` = none). |
| `pioneer-avic-n3` `Label` | Skin-specific `SkinText` preset: keep local. |
| `zen-garden` `Marquee` | kit `Marquee` (same props). |
| italic text (xsn-sports' italic wrapper div) | `SkinText italic` (also `WrapText`, `WmpText`, `Marquee`). |

## I. Clipping and buttons

| Local helper | Replacement |
|---|---|
| `gorillaz` `ClippedArt` | Done: `<Clipped img={img} clip={clip} interactive={!passThrough} />` (`components/wmp/clip.tsx`); `ClippedArt` is re-exported as that preset. |
| `cfs3` `Clipped` | kit `Clipped` with `clip={mask}` (other props unchanged). |
| `secura` `Masked` | `<Clipped mode="alpha" clip={I[mask]} keepMounted visible={visible} w h style>` (stays mounted with display:none while hidden, as before). |
| `windows-classic` `useOpaqueRegion` | kit `useOpaqueRegion` (clip.tsx); pass the path as `region` to `Clipped` or use it in a clip-path. |
| `ocean` / `windows-classic` `MappedGroup` | Kit `ButtonGroup` with the same props: its default `showBackground={false}` paints the base image only inside the elements' regions, exactly like MappedGroup (verified: same union clip, same states). Keep `MappedGroup` as a re-export alias for windows-classic's importers. |
| `cfs3` `PicturelessButton` | `ImageButton` without `img`, with `w` / `h` (WMP's default 192 × 192 when omitted), `hover`, `down`, `tooltip`, `onClick`. |
| `tdk-mixmaster` `blank(w, h)` | Prefer `ImageButton` without `img` (`w` / `h`); where an image is truly required, kit `blankImage(w, h)` (picture.tsx). Same for star-wars' `BLANK` and alienware-teleport's `NO_IMAGE`. |
| `pioneer-avic-n3` `Btn` / `HoldBtn`, `transformers` `TButton` | Skin-specific wrappers (asset naming; HoldBtn draws its art unclipped with pointer capture): keep local. |
| ButtonGroup element leave / focus | `GroupElement` now has `onLeave`, `onFocus`, `onBlur`, `tabStop`: drop wrapper divs added for them (e.g. stalker / lotr-bfme vis prev/next groups, world-of-warcraft spec note). |
| tabStop workarounds | `ImageButton tabStop={false}`, `CustomSlider tabStop={false}`, `WmpSlider tabStop={false}` (all give tabIndex -1); drop DOM `tabIndex` patches (alienware-invader's drum slider). |

## J. EQ and visualization state

| Local helper | Replacement |
|---|---|
| `age-of-kings` / `cerulean` `writeGains(gains[])` | kit `writeGains(gains)` or `eq.setGains(gains)` (rounded, preset → Custom). Re-export for windows-classic, da-vinci, claw, aquarium. |
| `melvin` `writeGains({ band: gain })` | kit `writeGains(record)` (partial update). |
| `back-to-the-future` `setEqGains(gains)` | `writeGains(gains)` (it now rounds; `coupledGains` already returns whole numbers, so the stored values are the same). |
| `back-to-the-future` / `windows-classic` `useSplineTension`, `coupledGains`, `enableSplineTension` | kit versions in `equalizer.ts` (same preference keys `_global` `eqEnableSplineTension` / `eqSplineTension`, same ±14 dB clamp and curve; `useSplineTension` returns `{ enabled, tension, set }`, a superset of windows-classic's). No other skin imports these. |
| `zen-garden` `setVisPreset(i)` | kit `setVisPreset(i)` (visualizer.tsx) or `useVisPreset().set(i)`. |

## K. Miscellaneous

| Local helper | Replacement |
|---|---|
| `nascar` `splitDigits(s)` | `seekDigits(Math.max(0, Math.floor(s)))` (digits.tsx). |
| `nascar` `Digits` | Map each cell to `<DigitCell x={c.left} y={c.top ?? 0} w={c.w} h={c.h} img={c.img} digit={c.digit} tooltip={c.tooltip} role="button" label={c.tooltip ?? "Toggle elapsed / remaining time"} onClick={onToggle} />` inside the positioned wrapper. |
| `nvidia-reactor` `StripDigit` | Done: `<DigitCell x w={15} h={11} img digit tooltip onClick />`; digits from `seekDigits(seconds)`. |
| `alienware-invader` `TimeDigits` (`seekDigits` offsets) | Digits: `seekDigits(seconds)` (offset = `-digit * step`); cells: `<DigitCell x={c.x} w={c.w} h={h} img={c.img} digit={d} step={c.step} tooltip onClick role={i === 0 ? "button" : undefined} label={i === 0 ? ... : undefined} hidden={i !== 0} />`. Keep `useSeekStatus` and the cell tables local. |
| `xsn-sports` `Grip` | `<ResizeGrip win x y z img tooltip="Resize - Use Mouse or Arrow Keys" />` (window.tsx). |
| `age-of-mythology` `CursorGrip` | `<ResizeGrip win x y z img tooltip={tooltip} cursorUrl={cursor} />`. |
| `cfs3` `InvisibleGrip` | `<ResizeGrip win x={win.w - size} y={win.h - size} z={10} w={size} h={size} tooltip={tooltip} cursorUrl={cursor} />`. |
| `transformers` `Grip` (in Frame) | `<ResizeGrip win x={win.w - 16} y={win.h - 16} img={I["f_resize.png"]} tooltip="Resize - Use Mouse or Arrow Keys" />`. |
| `halo-2` `DragRing` | Done: kit `DragRing` (window.tsx). (halo-2's own `frame.tsx` ResizeGrip is a different, two-element grip and stays local.) |
| `the-unit` `useTopRightResize` | kit `useTopRightResize` (window.tsx), same signature. |
| `the-unit` `openLink(url, year)` | kit `openLink` (links.ts). Re-export for frostbite, tdk-mixmaster. |
| `darkfussioon` `openArchived(year, url)` | kit `openArchived` (links.ts), same argument order. |
| `star-wars` `CornerFrame` / `FramePieces` | kit `CornerFrame` / `FramePieces` (layer.tsx). Re-export for darkfussioon, alienware-superman, transformers. |
| `transformers` `Frame` | Keep local (title logo, close button), but draw the eight pieces with `<CornerFrame w h p={...} shaped={false} />` (its corners were not `shaped`); its corner / tile sizes must give the same rectangles (they do when `f_top_left` is 12 × 64 and the bottom corners 12 × 12; check). |

Left where they are (skin-specific): theme colours (`xbox-music-mixer` ID / colorOf / themed /
textColor / useThemeFollower), `DialBars`, `LedBars`, da-vinci's `AlbumArt` / `useFullScreen` /
`FullScreenVis`, `MetaView`s, `LinksView`, `SideView`, `MiniView`, alienware-invader's frame and
cell constants, nascar's ratings.

## Cross-skin imports to keep compiling

Keep these exports (as kit re-exports or preset wrappers) when migrating the source skin:

| Source | Exports imported elsewhere |
|---|---|
| `age-of-kings/extras` | `writeGains` |
| `batman-begins/extras` | `HoverCustomSlider` |
| `darkfussioon/extras` | `useBlends`, `fadeStyle` (preset wrappers, see D) |
| `gorillaz/extras` | `ClippedArt`, `MiniPlaylist`, `useAcceptedValues`, `useLiveMover`, `WmpSlider`, `wmpGif` (done) |
| `halo-2/extras` | `StripSlider` (done) |
| `headspace/extras` | `useMover`, `showNow` |
| `nvidia-reactor/extras` | `ThumbSlider` (done) |
| `ocean/extras` | `SteelSlider` (preset wrapper with the B mapping), `Label` |
| `stalker/extras` | `StripSlider` (preset wrapper, see A) |
| `star-wars/extras` | `StripSlider` (preset `layout="vertical"`), `CornerFrame`, `TrackList`, `totalDuration`, `TrackRow` |
| `the-unit/extras` | `openLink`, `StripSlider`, `wmpTimed` (as `wmpTimedImages`) |
| `windows-classic/extras` | `MappedGroup` (alias of `ButtonGroup`), `WmpSlider` (preset wrapper with the B mapping), `WmpText` |
| `xbox-live/extras` | `wmpFrameMs` |
| `world-of-warcraft/tsf-template` | everything (done) |
| `da-vinci/extras`, `daft-player/extras`, `new-york-yankees/ballpark` | skin-specific, unchanged |

## Added with the album windows (December 2026)

Shared pieces that came out of giving every skin an album window. New ports use these instead of local copies.

| Module | What it is |
|---|---|
| `wmp/cut.tsx` | `cutStyle`, `Cut`, `CutButton`: a rectangle of an image stretched into a box (optional mask, mirror). Replaced ten local `Cut` / `Crop` helpers (daft-player, plasma-steel, elvis, gorillaz, secura, spider-man, toshiba-satellite, nvidia-reactor, nascar, ipod-shuffle-red, pioneer-avic-n3). |
| `wmp/album-info.tsx` | `AlbumInfoPanel` (info page and zoomed cover, keeps itself square), `useAlbumWindow` (the global open state), `viewAlbum` / `useViewedAlbum` (the library's View Album), `loadAlbumInfo` / `useAlbumInfo`. |
| `wmp/window.tsx` | `ALBUM_WINDOW_LABEL` (the stage places the window with this label clear of the skin), `WindowContext` (a window's size API for its contents), windows report to the stage (`report` / `spotOf`). |
| `wmp/library-browser.tsx` | `useLibraryBrowser`, `BrowseBar` (Library › Artist › Album, View Album, Shuffle), used by `PlaylistControl` / `MiniPlaylist`. |
| `wmp/audio-engine.ts` | The Web Audio chain (EQ, SRS WOW, balance, analyser, volume), `readSpectrum` / `readWaveform` for a skin's own bars. |
| `wmp/links.ts` | `openExternal` (new tab); every skin's links go through it, `openArchived` or `openLink`. |


## Added with window sizing, the shared library window and faster loading (December 2026)

- **`useLibraryWindow()`** (`library-browser.tsx`): whether the playlist / library window shows. One setting for every skin, hidden by default; it replaced each skin's own `plViewer` / `Playlistview` / `plStatus` pref.
- **`sideOpenByDefault()`** (`prefs.ts`): the default for another side window a skin opens by itself (a metadata panel): open on desktop, closed on touch devices.
- **Side-window sizing** (`window.tsx`): the stage's `sideZoom` draws non-main windows smaller than the skin. `shrinkToward()` keeps them attached to the main window, and `windowZoom()` combines the zoom with the phone fit. `WindowApi.zoom` is how much smaller the window is drawn: divide pointer deltas by `stage.scale * win.zoom` when resizing.
- **Big main windows** (`window.tsx`, `stage.tsx`): the stage fits a main window that has grown past the screen and passes `mainDraggable` when it fills most of it. `floor` is the desk height windows stay above.
- **`playUiClick()`** (`sounds.ts`): the app's own button click (NFS Underground's `button.wav`), loaded on the first gesture.
- **`catalog.ts` / `registry.ts`** (`components/skins/`): server code imports the catalog (metadata only); the registry adds lazy loaders and `preloadSkinCode()`, which `lib/prefetch.ts` uses for neighbours.
