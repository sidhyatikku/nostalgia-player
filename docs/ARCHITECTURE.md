# Architecture

How Nostalgia Media Player is put together: where the skins and the music come from, how a skin runs in the browser, how the sound gets to your speakers, and what changes on phones.

## Contents

- [Stack](#stack)
- [The big picture](#the-big-picture)
- [Build pipeline](#build-pipeline)
- [Runtime](#runtime)
- [The player and the sound](#the-player-and-the-sound)
- [The stage: size, placement, window manager](#the-stage-size-placement-window-manager)
- [Loading fast](#loading-fast)
- [Phones and tablets: lite mode](#phones-and-tablets-lite-mode)
- [Analytics](#analytics)
- [Caching summary](#caching-summary)

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, `output: "export"`: a fully static site) |
| UI | React 19, TypeScript 5, Tailwind CSS 4 for the app chrome; skins are pixel-positioned bitmaps |
| Skin engine | `components/wmp/`: WMP's skin elements (buttons, button groups, sliders, text, windows, sounds, prefs, timers, playlist, visualizer) reimplemented in React |
| Audio | One `<audio>` element routed through Web Audio (equalizer, effects, analyser) |
| Music | The [record-company](https://github.com/sidhyatikku/record-company) collection: 1,254 artists, 1,944 albums, 21,776 songs |
| Previews | Deezer's public API, called from the browser over JSONP (no key, no server) |
| Asset tooling | `sharp` (images), `fflate` (`.wmz` archives), headless Chrome over the DevTools protocol (renders and screenshots) |
| Analytics | Google Tag Manager (`GTM-KDDLXRF3`) and Microsoft Clarity (`zmy8apo2ph`), production builds only |
| Hosting | GitHub Pages at [player.sidhyatikku.com](https://player.sidhyatikku.com), deployed by GitHub Actions on every push to `main` ([DEPLOYMENT.md](DEPLOYMENT.md)) |

## The big picture

```mermaid
flowchart LR
  subgraph build["Build time (npm scripts)"]
    WMZ[".wmz skin archives<br/>skins-src/"] --> IMP["skins:import"]
    RC[("record-company<br/>data/albums")] --> LIB["library:build"]
    IMP --> SKA["public/skins/{id}/<br/>+ assets.gen.ts"]
    LIB --> LJ["lib/library.json<br/>public/covers · public/album-info"]
    SKA --> LITE["lite:build"] --> LA["public/lite/ + lite-sw.js"]
    SKA --> NB["next build"]
    LJ --> NB
    LA --> NB
    NB --> OUT[("out/<br/>static site")]
  end

  subgraph browser["Browser"]
    HOME["Home grid<br/>skin-picker.tsx"] --> STAGE["Stage<br/>stage.tsx"]
    STAGE --> SKIN["Skin<br/>components/skins/{id}"]
    SKIN --> KIT["Kit<br/>components/wmp"]
    KIT --> PLAYER["PlayerProvider<br/>player-context.tsx"]
    PLAYER --> AUDIO["audio element + Web Audio<br/>audio-engine.ts"]
  end

  OUT --> browser
  PLAYER -- "JSONP: album tracklists,<br/>fresh preview links" --> DZ[("api.deezer.com")]
  AUDIO -- "30-second MP3s" --> CDN[("*.dzcdn.net")]
  browser -. "events (production)" .-> GTM[("Google Tag Manager")]
```

Everything the site needs is built ahead of time into `out/`. At runtime the only outside calls are Deezer (preview links and the MP3s) and, in production, Google Tag Manager.

## Build pipeline

```mermaid
flowchart TD
  A["1. skins:import {id}<br/>.wmz → transparent PNGs, sprite sheets,<br/>hit regions, slider value maps, sounds,<br/>typed manifest assets.gen.ts"] --> B["2. skins:new {id}<br/>meta.ts, index.tsx, main-view.tsx,<br/>album-view.tsx, spec outline, registry entry"]
  B --> C["3. Hand port<br/>layout (.wms) + JScript → React,<br/>using the kit"]
  C --> D["4. Album window<br/>in the skin's own art"]
  D --> E["5. previews:build / previews:capture<br/>home-screen picture with no backdrop"]
  E --> F["6. npm run build<br/>prebuild → lite:build, then next build → out/"]
```

| Script | Reads | Writes |
| --- | --- | --- |
| `skins:import <id>` | the `.wmz` named in `scripts/skins/skins.config.mjs` | `public/skins/<id>/`, `components/skins/<id>/assets.gen.ts`, `skins-src/<id>/source/` |
| `skins:new <id>` | the imported `.wms` | the skin's starting files, `docs/skin-specs/<id>.md`, a `registry.ts` entry |
| `library:build [path]` | `record-company/data/albums` | `lib/library.json`, `public/covers/<id>.webp`, `public/album-info/<id>.json` |
| `previews:build` | each skin's `meta.ts` preview | `public/previews/cut/`, `components/skins/previews.gen.ts` |
| `previews:capture -- <id>` | the running dev server | `public/previews/render/<id>.png` |
| `lite:build` (also `prebuild`) | `public/skins/**/*.png`, the home previews | `public/lite/`, `public/lite-sw.js` (both gitignored) |
| `icons:build` | `scripts/brand/app-icon.png` | favicons, app icons |
| `docs:screenshots` | the running dev server | `docs/images/*.webp` |

## Runtime

```text
app/page.tsx                    static HTML: title, description, a link to every skin (for crawlers)
└── App                         components/app.tsx: audio unlock, outbound links, lite service worker
    └── PlayerProvider          contexts/player-context.tsx: the one player every skin shares
        └── Shell               ?skin=<id> decides: home or a skin (Back returns home)
            ├── SkinPicker      components/skin-picker.tsx: the endless grid
            └── Stage           components/stage.tsx: scale, placement, window manager, ← ▦ → buttons
                └── <Skin>      components/skins/<id>/index.tsx
                    ├── SkinWindow (main)    the skin's main view
                    ├── SkinWindow (side)    playlist, equalizer, info... as the skin had them
                    └── SkinWindow (album)   the album window (docs/album-window.md)
```

- **Skins are code-split.** `components/skins/catalog.ts` lists every skin's metadata; `components/skins/registry.ts` adds each skin's code as a lazy `component`. Only client code imports the registry: server-rendered pages (the home page's skin links, `sitemap.xml`, `llms.txt`) import the catalog, because a server import of the lazy imports would make every skin's code part of the first page load. See [Loading fast](#loading-fast).
- **A skin is a translation, not an emulator.** Each port reads the original `.wms` layout and JScript and rewrites them as React components over the kit, keeping their quirks (and bugs, where they show). Every skin's research notes, element map and easter eggs are in [`docs/skin-specs/`](skin-specs/).
- **Shared behaviour** (how every skin behaves in this app: centred main window, no minimize, X goes home, nothing autoplays) is listed under *House rules* in [porting-a-skin.md](porting-a-skin.md#5-house-rules-how-skins-behave-in-this-app).

### From the original to the port

The original Half-Life 2 skin's mute button, in `hl2_se.wms`:

```xml
<button id="mute" left="40" top="189" image="m_mute_no.png" hoverImage="m_mute_hov.gif"
        downImage="m_mute_do.png" upToolTip="Mute" downToolTip="Sound"
        onClick="player.settings.mute = !player.settings.mute"
        down="wmpprop:player.settings.mute" sticky="true" />
```

and its port, in `components/skins/half-life-2/main-view.tsx`:

```tsx
<ImageButton
  x={40}
  y={189}
  img={I["m_mute_no.png"]}
  hover={I["m_mute_hov.gif"]}
  down={I["m_mute_do.png"]}
  isDown={player.mute}
  tooltip="Mute"
  downTooltip="Sound"
  onClick={() => player.setMute(!player.mute)}
/>
```

`I` is the skin's typed image manifest (`assets.gen.ts`), so a misspelt file name is a type error. The kit handles the rest of WMP's behaviour: hover art, pressed art, hit-testing against the image's own shape, tooltips, focus.

## The player and the sound

`usePlayer()` gives every skin the same WMP-shaped player (`contexts/player-context.tsx`):

| Field / call | What it is |
| --- | --- |
| `library`, `playlist`, `current` | the whole collection, the album being played, the track |
| `playState`, `status`, `mediaOpen` | WMP's states (`WMP_PLAY_STATE` maps them to WMP's numbers for ported scripts) |
| `position`, `duration`, `seek()` | seconds |
| `play()`, `pause()`, `stop()`, `next()`, `previous()`, `playAlbum()`, `playIndex()` | transport |
| `volume`, `mute`, `shuffle`, `repeat` and their setters | settings, shared by every skin |
| `prepareAlbum()` | an album was opened in a library: fetch its preview links in the background |
| `shuffleAll(autoplay?)` | shuffle on, a random track from the whole library (cued, or playing) |

### Finding a preview

```mermaid
sequenceDiagram
  participant S as Skin (library)
  participant P as PlayerProvider
  participant D as lib/deezer.ts
  participant API as api.deezer.com (JSONP)
  participant A as audio element

  S->>P: open an album (prepareAlbum)
  P->>D: albumPreviews(artist, album)
  D->>API: album tracklist (by Deezer id, else a scored album search)
  API-->>D: tracks with signed 30-second preview links
  D-->>P: link per track (matched by Deezer id, then title, then position)
  S->>P: Play
  P->>A: src = preview link (crossOrigin="anonymous")
  A-->>P: ended
  P->>P: next track, or a random one when shuffling
  Note over D,API: Links expire, so they're never stored: a link near expiry is fetched again,<br/>and a track with no preview is skipped (preview_unavailable)
```

Deezer's API sends no CORS headers, so lookups use its JSONP mode. The MP3s themselves come from `*.dzcdn.net` with CORS headers, which is what lets Web Audio read them.

### The sound path

```mermaid
flowchart LR
  EL["audio element<br/>Deezer MP3"] --> PRE["Preamp"]
  PRE --> EQ["10-band EQ<br/>31 Hz – 16 kHz, ±14 dB"]
  EQ --> TB["TruBass<br/>low shelf"]
  TB --> WOW["SRS WOW<br/>stereo width"]
  WOW --> BAL["Balance"]
  BAL --> AN["Analyser"]
  AN --> VOL["Volume"]
  VOL --> OUT(("Speakers"))
  AN -. "spectrum + waveform" .-> VIS["Visualizations"]
```

`components/wmp/audio-engine.ts` builds the graph on the first click (browsers keep audio locked until a gesture). The equalizer settings are one shared preference (`components/wmp/equalizer.ts`), so a preset picked in one skin is heard in all of them. The visualizations read the analyser; before the audio is unlocked they draw a synthetic beat instead.

## The stage: size, placement, window manager

`components/stage.tsx` is the desk the skins sit on.

```mermaid
flowchart TD
  VP["Viewport"] --> Q1{"narrower than 760 px?"}
  Q1 -- yes --> PH["phone<br/>skin ≈ full width<br/>side windows stack under it"]
  Q1 -- no --> Q2{"touch-only device<br/>held upright?"}
  Q2 -- yes --> TB["tablet<br/>skin ≤ 42% of the height, near the top<br/>album window underneath"]
  Q2 -- no --> DK["desktop<br/>skin ≈ 60% of the width or 78% of the height<br/>side windows beside it"]
```

- **Scale.** Skin pixels are scaled to the screen (up to 2.6×). The scale is worked out once the skin's opening windows have settled (900 ms with no change), then **locked**: opening a playlist or equalizer later never rescales or moves the skin.
- **The main window stays centred.** Side windows open at their own offsets; the main window never moves when they do. If it grows past the screen (NASCAR's or NVIDIA's playlist mode), the stage draws everything smaller until it fits and re-centres it; when it shrinks back, so does the scale. A main window that fills most of the screen can be dragged.
- **Side windows are window-sized.** The album window, playlist, equalizer and the rest are drawn smaller than the skin (`sideZoom`): about 62% of its scale and no wider than the room beside it, between 0.9× and 1.4× skin pixels (phones keep the skin's scale). Each shrinks toward the main window (`shrinkToward`), so a window to the right keeps its left edge and stays attached. A window whose original offset would put it over more than 12% of itself on the skin opens beside the skin instead (below, above, right or left, wherever covers least), unless the user has dragged it. Pointer maths inside them is unaffected: the kit's `localPoint` reads the drawn size, and resizes divide by `stage.scale × win.zoom`.
- **The library window is one setting.** Whether a skin's playlist / library window shows comes from `useLibraryWindow()` (`_global/libraryWindow`): hidden by default, and hiding or showing it in one skin does the same in all of them.
- **The album window** keeps its own spot if it's clear; otherwise it goes under or over the main window, beside another side window, or beside the main window; failing all of those, wherever it covers least. Overlap is allowed: windows can be dragged or hidden.
- **Phones and tablets open with the skin alone.** The album window and metadata panels start closed on touch devices (`useAlbumWindow()`, `sideOpenByDefault()`) and open on desktop; the library window is hidden everywhere until opened. Either way the user's choice is remembered.
- **Window manager.** Minimize does nothing (there's no taskbar). Close (X) stops the music and goes home. "Return to Full Mode" goes home too.

## Loading fast

- **The first page carries no skin code.** The home page loads 9 script chunks (556 KB gzipped, most of it the music library). Before the catalog / registry split it loaded all 41 chunks, every skin's code, 1.3 MB gzipped.
- **A skin loads what it needs when it opens:** its code chunk and its images. Its images come through the service worker below as pixel-identical WebP, and stay cached.
- **Neighbours are fetched ahead** (`lib/prefetch.ts`). Once a skin is on screen, the next and previous skins' code and images (`public/lite/prefetch/<id>.json`: a skin's top-level images, without its intro frame sequences, at most 4 MB) are fetched in the background, two at a time; on the home screen, the spotlit skin's. A skin that starts loading stops the batch, so it gets the network to itself. Images are prefetched on desktops only, and not on Save-Data or 2G/3G connections.
- **The home grid's pictures are WebP** (`public/lite/previews-hd/`, 1.5 MB in all instead of 9 MB of PNG; phones get 360-px thumbnails).
- **"Loading {skin}…"** shows if a skin takes more than 300 ms.

```mermaid
sequenceDiagram
  participant U as User
  participant St as Stage
  participant R as registry.ts
  participant P as lib/prefetch.ts
  participant SW as Service worker

  U->>St: open Halo 2
  St->>P: cancel (Halo 2 gets the network)
  St->>R: load Halo 2's code
  R-->>St: skin renders once its images are in (through SW, as WebP)
  St->>P: after 800 ms: prefetch [next, previous]
  P->>R: their code
  P->>SW: their images, 2 at a time (kept in the cache)
  U->>St: → (next skin)
  St-->>U: code and images already here: instant
```

## Phones and tablets: lite mode

Touch-only devices get **lite mode** (`lib/device.ts`). It looks the same and is lighter to run. A script in `app/layout.tsx` marks `<html data-touch data-lite>` before the page hydrates; CSS and code read the marks. `?lite=1` / `?lite=0` force it on or off on any device, and are remembered.

The service worker (`public/lite-sw.js`, from `npm run lite:build`) runs for every production visitor, desktop included, since its images are pixel-identical; it needs HTTPS.

```mermaid
sequenceDiagram
  participant Page as Skin page
  participant SW as lite-sw.js
  participant Cache as Cache Storage
  participant Host as Static host

  Page->>SW: GET /skins/halo-2/eq_back.png
  SW->>Cache: /lite/skins/halo-2/eq_back.webp ?
  alt cached
    Cache-->>SW: WebP
  else not cached
    SW->>Host: GET /lite/skins/halo-2/eq_back.webp
    alt the WebP twin exists
      Host-->>SW: WebP (same pixels, about 40% smaller)
    else missing
      SW->>Host: GET the original PNG
      Host-->>SW: PNG
    end
    SW->>Cache: keep it (cache named after the assets' version)
  end
  SW-->>Page: image
```

| | Desktop | Lite (phones, tablets) |
| --- | --- | --- |
| Skin images | lossless WebP twins through the service worker (41.2 MB in all instead of 67.7 MB of PNG), pixel-identical, so hit maps still work | the same |
| Home-screen pictures | full-size WebP (1.5 MB in all) | 360-px WebP thumbnails (1.0 MB) |
| Reopening a skin | service-worker cache, no round trips | the same |
| Prefetching neighbours | code and images | code only |
| Visualizer | the screen's frame rate | 30 fps |
| Blur behind the round buttons, spotlight shadow | on | off |
| Layout | desktop | phone; tablets held upright get the tablet layout |

Audio is never routed through the service worker: media elements need range requests.

## Analytics

`lib/analytics.ts` pushes events to Google Tag Manager's `dataLayer` (production builds only), and passes each event's name to Microsoft Clarity as a Clarity event, with the skin on screen as Clarity's `skin` tag, so recordings and heatmaps can be filtered by both. Every event carries the skin on screen (`skin_id`, `skin_title`).

| Event | Parameters |
| --- | --- |
| `skin_open` | `method` (home, previous, next, link, back_forward, full_mode), `home_moves`, `home_input` |
| `skin_engagement` | `seconds` the skin was on screen while the page was visible |
| `return_home` | `via` (grid_button, close, full_mode, back_forward) |
| `song_play`, `song_pause`, `song_stop`, `song_complete`, `song_skip`, `autoplay_advance` | `artist`, `album`, `song` (+ `position_s`, `direction`, `shuffle`) |
| `preview_unavailable` | the song Deezer had no preview for |
| `shuffle_all`, `shuffle_toggle`, `repeat_toggle`, `mute_toggle`, `srs_wow` | `enabled` |
| `library_artist_open`, `library_album_open`, `album_view` | `artist`, `album` |
| `album_info_toggle`, `album_cover_zoom`, `album_more_by_play` | the album window |
| `library_toggle` | `open`: the playlist / library window (one setting for every skin) |
| `eq_preset`, `vis_preset` | `preset` |
| `outbound_link` | `url`, `domain` |

## Caching summary

| Resource | Where | Lifetime |
| --- | --- | --- |
| Skin images, prefetched neighbours' images, home pictures | service-worker cache | until the assets' version changes |
| Skins' code | browser HTTP cache (hashed file names) | per the host's headers |
| Skin images loaded by a skin | in memory | for the visit: reopening a skin is instant |
| Deezer preview links | in memory | until about 5 minutes before they expire |
| Preferences (EQ, windows, theme colours, last skin) | `localStorage`, `wmp:<skin>:<key>` | permanent |
