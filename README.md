<div align="center">

# Nostalgia Media Player

**Classic Windows Media Player skins from 2000–2011, rebuilt for the browser: 60 skins with their original animations, sounds and easter eggs, playing a 1,944-album library as 30-second Deezer previews.**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Deezer](https://img.shields.io/badge/Previews-Deezer-A238FF?logo=deezer&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub_Pages-222222?logo=github&logoColor=white)
![Skins](https://img.shields.io/badge/skins-60-orange)
![License](https://img.shields.io/badge/license-GPL--3.0-blue)

![The home screen: an endless grid of skins with Half-Life 2 in the spotlight](docs/images/home.webp)

🌐 **[player.sidhyatikku.com](https://player.sidhyatikku.com)** · 👨‍💻 [sidhyatikku.com](https://sidhyatikku.com) · 🐦 [@sidhyatikku](https://x.com/sidhyatikku) · 🎧 [music-player-skin](https://github.com/sidhyatikku/music-player-skin) · 💿 [record-company](https://github.com/sidhyatikku/record-company)

</div>

---

## Contents

- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [Try it](#try-it)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [By the numbers](#by-the-numbers)
- [Project structure](#project-structure)
- [Adding a skin](#adding-a-skin)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## What it does

Nostalgia Media Player brings back the era when a music player could look like a Halo helmet, a World of Warcraft crest or a shouting painted face. It's the successor to [music-player-skin](https://github.com/sidhyatikku/music-player-skin), which did the same for the iPod, Nokia and Walkman.

| Feature | Description |
| --- | --- |
| **60 skins, ported by hand** | Each skin's layout (`.wms`) and JScript are translated into React, quirks included: intros, shutters, drawers, sounds, hotkeys and easter eggs. |
| **A home screen to browse them** | An endless grid with one skin in the spotlight. Move with the arrow keys, WASD, the on-screen arrows, the scroll wheel, a swipe or a game controller. |
| **A real music library** | The [record-company](https://github.com/sidhyatikku/record-company) collection: 1,254 artists, 1,944 albums, 21,776 songs. Every skin's playlist browses **artist → album → song**, with **View Album** and a library-wide **Shuffle**. The playlist is hidden until you open it, and stays open or hidden across every skin. |
| **Live Deezer previews** | Opening an album fetches fresh 30-second preview links from Deezer's public API, straight from the browser. Nothing plays until you press Play. |
| **Real sound processing** | The audio runs through Web Audio: the 10-band equalizer and its presets, SRS WOW, TruBass and balance change what you hear, and the visualizations react to the music. |
| **An album window for every skin** | Album and artist details, links and cover art, drawn in each skin's own chrome so it looks like it shipped with it. |
| **Behaves like the desktop app** | The skin stays big and centred; its album, playlist and other windows open beside it at window size, and can be dragged, resized and hidden. A skin that grows past the screen (a playlist mode) shrinks to fit and can be dragged. **X** stops the music and goes home; **Return to Full Mode** opens the skin grid. |
| **Phones and tablets** | Lite mode: small thumbnails, a 30 fps visualizer, no blur or shadows, and layouts that stack windows under the player. Skins open on their own, with the album window and playlist a tap away. |
| **Fast to load and switch** | Only the skin on screen downloads, as pixel-identical WebP images that a service worker keeps; the next and previous skins (and the one in the home screen's spotlight) are fetched in the background, so ← and → feel instant. |
| **Static, no keys** | A fully static site on GitHub Pages: no server, no API keys. Analytics (Google Tag Manager, Microsoft Clarity) load only in production builds. |

## Screenshots

| Half-Life 2 (2004) | Halo 2 (2004) |
| :---: | :---: |
| ![Half-Life 2 skin](docs/images/half-life-2.webp) | ![Halo 2 skin](docs/images/halo-2.webp) |
| **World of Warcraft (2005)** | **Star Wars (2005)** |
| ![World of Warcraft skin](docs/images/world-of-warcraft.webp) | ![Star Wars skin](docs/images/star-wars.webp) |
| **Alienware Invader (2005)** | **Xbox: Live Remix (2003)** |
| ![Alienware Invader skin](docs/images/alienware-invader.webp) | ![Xbox Live Remix skin](docs/images/xbox-live.webp) |
| **WALL-E (2008)** | **Robbie (2000)** |
| ![WALL-E skin](docs/images/wall-e.webp) | ![Robbie skin](docs/images/robbie.webp) |

### Every skin

All 60, as a 2000 × 1105 screen shows them with the album window and the library open:

![A grid of all 60 skins, each with its album window and library open](docs/images/all-skins.webp)

<details>
<summary><strong>The album window and the library</strong></summary>

Alienware Invader with its album window (left) and its playlist browsing the library (right): breadcrumbs back to the artist and the library, **View Album** and **Shuffle**.

![Album window and library in the Alienware Invader skin](docs/images/album-window.webp)

</details>

<details>
<summary><strong>On a phone</strong></summary>

<p align="center">
  <img src="docs/images/phone-home.webp" width="280" alt="The home grid on a phone, with Robbie in the spotlight" />
  &nbsp;&nbsp;
  <img src="docs/images/phone-skin.webp" width="280" alt="The NVIDIA Reactor skin on a phone" />
</p>

</details>

<details>
<summary><strong>All 60 skins</strong></summary>

| Skin | Year | Made by | Open |
| --- | :---: | --- | --- |
| [Age of Kings](docs/skin-specs/age-of-kings.md) | 2000 | Microsoft | `?skin=age-of-kings` |
| [Cerulean](docs/skin-specs/cerulean.md) | 2000 | Microsoft | `?skin=cerulean` |
| [Claw](docs/skin-specs/claw.md) | 2000 | Microsoft | `?skin=claw` |
| [Headspace](docs/skin-specs/headspace.md) | 2000 | Microsoft | `?skin=headspace` |
| [Main Street](docs/skin-specs/main-street.md) | 2000 | ess-vid of SkinWerkz | `?skin=main-street` |
| [Melvin](docs/skin-specs/melvin.md) | 2000 | Ed Averett, Averett & Associates | `?skin=melvin` |
| [Ocean](docs/skin-specs/ocean.md) | 2000 | Saltmine, LLC | `?skin=ocean` |
| [Robbie](docs/skin-specs/robbie.md) | 2000 | Hypnosis | `?skin=robbie` |
| [Toshiba Satellite](docs/skin-specs/toshiba-satellite.md) | 2000 | Toshiba Corporation (artwork by Keith Comer) | `?skin=toshiba-satellite` |
| [Utomjording](docs/skin-specs/utomjording.md) | 2000 | Henrik Löwenadler, HL Design of SkinWerkz | `?skin=utomjording` |
| [Zen Garden](docs/skin-specs/zen-garden.md) | 2000 | Ed Averett, Averett & Associates | `?skin=zen-garden` |
| [Gorillaz](docs/skin-specs/gorillaz.md) | 2001 | EMI Parlophone | `?skin=gorillaz` |
| [Plus! Aquarium](docs/skin-specs/aquarium.md) | 2001 | Microsoft | `?skin=aquarium` |
| [Plus! da Vinci](docs/skin-specs/da-vinci.md) | 2001 | Microsoft | `?skin=da-vinci` |
| [Protozoa](docs/skin-specs/protozoa.md) | 2001 | Dan Mauch (Infinil) | `?skin=protozoa` |
| [Secura](docs/skin-specs/secura.md) | 2001 | Henrik Löwenadler (TheSkinsFactory) for E-monee.com | `?skin=secura` |
| [Spider-Man](docs/skin-specs/spider-man.md) | 2001 | Sony Pictures Digital Entertainment Inc. | `?skin=spider-man` |
| [TDK Digital MixMaster](docs/skin-specs/tdk-mixmaster.md) | 2001 | TheSkinsFactory | `?skin=tdk-mixmaster` |
| [The Unit](docs/skin-specs/the-unit.md) | 2001 | TheSkinsFactory | `?skin=the-unit` |
| [Windows Classic](docs/skin-specs/windows-classic.md) | 2001 | Microsoft | `?skin=windows-classic` |
| [Age of Mythology](docs/skin-specs/age-of-mythology.md) | 2002 | TheSkinsFactory for Microsoft Game Studios | `?skin=age-of-mythology` |
| [Back to the Future Trilogy](docs/skin-specs/back-to-the-future.md) | 2002 | TheSkinsFactory for Universal | `?skin=back-to-the-future` |
| [Combat Flight Simulator 3](docs/skin-specs/cfs3.md) | 2002 | TheSkinsFactory for Microsoft Game Studios | `?skin=cfs3` |
| [Elvis](docs/skin-specs/elvis.md) | 2002 | Joe Walker & Jon Munro, Tattoo Media | `?skin=elvis` |
| [Major League Baseball](docs/skin-specs/mlb.md) | 2002 | TheSkinsFactory | `?skin=mlb` |
| [New York Yankees](docs/skin-specs/new-york-yankees.md) | 2002 | TheSkinsFactory | `?skin=new-york-yankees` |
| [Splinter Cell](docs/skin-specs/splinter-cell.md) | 2002 | TheSkinsFactory for Ubisoft and Microsoft | `?skin=splinter-cell` |
| [Xbox](docs/skin-specs/xbox-official.md) | 2002 | TheSkinsFactory for Microsoft | `?skin=xbox-official` |
| [DaftPlayer](docs/skin-specs/daft-player.md) | 2003 | Uncredited | `?skin=daft-player` |
| [Frostbite](docs/skin-specs/frostbite.md) | 2003 | TheSkinsFactory | `?skin=frostbite` |
| [Need for Speed Underground](docs/skin-specs/nfs-underground.md) | 2003 | TheSkinsFactory for Electronic Arts | `?skin=nfs-underground` |
| [T3: Skynet Media Player](docs/skin-specs/t3-skynet.md) | 2003 | TheSkinsFactory | `?skin=t3-skynet` |
| [The Last Samurai](docs/skin-specs/last-samurai.md) | 2003 | TheSkinsFactory for Warner Bros. | `?skin=last-samurai` |
| [Tomb Raider: The Cradle of Life](docs/skin-specs/tomb-raider-2.md) | 2003 | Petrol Designs for Paramount Pictures | `?skin=tomb-raider-2` |
| [XBOX Music Mixer](docs/skin-specs/xbox-music-mixer.md) | 2003 | TheSkinsFactory for Microsoft | `?skin=xbox-music-mixer` |
| [Xbox: Live Remix](docs/skin-specs/xbox-live.md) | 2003 | TheSkinsFactory for Microsoft | `?skin=xbox-live` |
| [XSN Sports](docs/skin-specs/xsn-sports.md) | 2003 | TheSkinsFactory | `?skin=xsn-sports` |
| [Alienware Teleport](docs/skin-specs/alienware-teleport.md) | 2004 | TheSkinsFactory for Alienware | `?skin=alienware-teleport` |
| [Catwoman](docs/skin-specs/catwoman.md) | 2004 | TheSkinsFactory for Warner Bros. | `?skin=catwoman` |
| [Half-Life 2](docs/skin-specs/half-life-2.md) | 2004 | TheSkinsFactory for Valve | `?skin=half-life-2` |
| [Halo 2](docs/skin-specs/halo-2.md) | 2004 | TheSkinsFactory for Microsoft and Bungie | `?skin=halo-2` |
| [NVIDIA Reactor](docs/skin-specs/nvidia-reactor.md) | 2004 | TheSkinsFactory for NVIDIA | `?skin=nvidia-reactor` |
| [Stargate](docs/skin-specs/stargate.md) | 2004 | Fireball | `?skin=stargate` |
| [The Lord of the Rings: The Battle for Middle-earth](docs/skin-specs/lotr-bfme.md) | 2004 | TheSkinsFactory for EA Games | `?skin=lotr-bfme` |
| [Alienware Darkstar](docs/skin-specs/alienware-darkstar.md) | 2005 | TheSkinsFactory for Alienware | `?skin=alienware-darkstar` |
| [Alienware Invader](docs/skin-specs/alienware-invader.md) | 2005 | TheSkinsFactory for Alienware | `?skin=alienware-invader` |
| [Batman Begins](docs/skin-specs/batman-begins.md) | 2005 | TheSkinsFactory for Warner Bros. | `?skin=batman-begins` |
| [Biomechanical](docs/skin-specs/biomechanical.md) | 2005 | KkoNne (DaRkFuSsIoOn) | `?skin=biomechanical` |
| [NASCAR](docs/skin-specs/nascar.md) | 2005 | TheSkinsFactory for Cisnet | `?skin=nascar` |
| [S.T.A.L.K.E.R.](docs/skin-specs/stalker.md) | 2005 | TheSkinsFactory for THQ and GSC Game World | `?skin=stalker` |
| [Star Wars](docs/skin-specs/star-wars.md) | 2005 | TheSkinsFactory for Alienware | `?skin=star-wars` |
| [World of Warcraft](docs/skin-specs/world-of-warcraft.md) | 2005 | TheSkinsFactory for Blizzard Entertainment | `?skin=world-of-warcraft` |
| [Alienware Area-51 Superman Edition](docs/skin-specs/alienware-superman.md) | 2006 | TheSkinsFactory for Alienware | `?skin=alienware-superman` |
| [DaRkFuSsIoOn](docs/skin-specs/darkfussioon.md) | 2006 | DaRkFuSsIoOn | `?skin=darkfussioon` |
| [Pioneer AVIC-N3](docs/skin-specs/pioneer-avic-n3.md) | 2006 | ChoiceInteractive.com | `?skin=pioneer-avic-n3` |
| [Transformers](docs/skin-specs/transformers.md) | 2007 | Sean King (reooo.com) | `?skin=transformers` |
| [WALL-E](docs/skin-specs/wall-e.md) | 2008 | TheSkinsFactory for Disney/Pixar | `?skin=wall-e` |
| [Allumi-Jam](docs/skin-specs/allumi-jam.md) | 2011 | Walt Fuller | `?skin=allumi-jam` |
| [Plasma Steel](docs/skin-specs/plasma-steel.md) | 2011 | G.K. a Gamer | `?skin=plasma-steel` |
| [iPod Shuffle Red](docs/skin-specs/ipod-shuffle-red.md) | 2020 | Mediaworks | `?skin=ipod-shuffle-red` |

</details>

## Try it

### Open a skin directly

Every skin has its own address, so a link opens straight into it:

```text
/?skin=half-life-2
/?skin=world-of-warcraft
/?skin=alienware-invader
```

The id is the skin's folder name under [`components/skins/`](components/skins/). The browser's Back button returns to the grid.

### Controls

| On the home screen | |
| --- | --- |
| ← → ↑ ↓ or W A S D, the round arrows, the scroll wheel, a swipe | move the grid |
| Enter, Space, or a click on the spotlit skin | open it, with a shuffled song cued |
| A game controller | D-pad or left stick to move, **A** to open |

| In a skin | |
| --- | --- |
| The first click or tap | powers the skin on: its intro and sounds start (browsers block audio until then) |
| The skin's own buttons | everything the original did, plus the library, View Album and Shuffle in the playlist |
| Z X C V B | previous, play, pause, stop, next, in the 28 skins that had Winamp-style hotkeys |
| ← ▦ → under the skin | previous skin, all skins, next skin |

### Lite mode

Phones and tablets get lite mode automatically. Add `?lite=1` to try it on a desktop, or `?lite=0` to turn it off on a phone. The choice is remembered.

### Sound

The round buttons (the home screen's arrows, ← ▦ → under a skin) click with Need for Speed Underground's button sound, unless the player is muted.

## Quick start

### Prerequisites

- **Node.js 20.9+** (required by Next.js 16)
- **npm**
- **Google Chrome**, only for the scripts that photograph the site (`previews:capture`, `docs:screenshots`). Set `CHROME` to use another Chrome or Chromium.

### Run locally

```bash
git clone https://github.com/sidhyatikku/nostalgia-player.git
cd nostalgia-player
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server (Turbopack) |
| `npm run build` | Build the static site into `out/` (runs `lite:build` first) |
| `npm run lint` | ESLint |
| `npm run skins:import <id>` | Turn an original `.wmz` into web-ready assets and a typed manifest |
| `npm run skins:new <id>` | Scaffold a skin port: meta, main window, album window, spec outline, registry entry |
| `npm run library:build [path]` | Rebuild the music library from a [record-company](https://github.com/sidhyatikku/record-company) checkout (default `../../record-company`) |
| `npm run previews:build` | Cut solid backdrops off the home-screen previews |
| `npm run previews:capture -- <id>` | Render a skin's main window as its home-screen preview (needs `npm run dev`) |
| `npm run lite:build` | Lossless WebP twins of the skin images, thumbnails and the lite service worker |
| `npm run icons:build` | Favicons and app icons from `scripts/brand/app-icon.png` |
| `npm run docs:screenshots [names]` | Retake the README's screenshots, including the all-skins grid (needs `npm run dev`) |

### Environment variables

| Variable | Default | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://player.sidhyatikku.com` | Canonical URLs, Open Graph images, sitemap, robots.txt |
| `CHROME` | the usual install path for your OS | The capture scripts' Chrome binary |

Deezer's public API needs no key, and the library ships with the repo.

### Deploy

Every push to `main` publishes the site to **GitHub Pages** at [player.sidhyatikku.com](https://player.sidhyatikku.com) through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): install, lint, build (lite assets, type check, static export), deploy. The one-time setup (Pages source, the custom domain, the DNS `CNAME`) and a post-deploy checklist are in **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

`npm run build` writes a fully static site to `out/`, so any static host works, as long as it serves the site at the root of a domain: asset paths are absolute (`/skins/...`) and the lite-mode service worker has to sit at `/`.

## How it works

```mermaid
flowchart LR
  subgraph build["At build time"]
    WMZ[".wmz skins"] -->|skins:import| ASSETS["Skin assets<br/>+ typed manifests"]
    RC[("record-company")] -->|library:build| LIB["Library, covers,<br/>album info"]
    ASSETS -->|lite:build| LITE["WebP twins<br/>+ service worker"]
  end

  subgraph browser["In the browser"]
    GRID["Home grid"] --> STAGE["Stage"] --> SKIN["Ported skin"]
    SKIN --> KIT["WMP kit<br/>components/wmp"] --> PLAYER["Player"]
    PLAYER --> WA["Web Audio<br/>EQ · WOW · analyser"]
  end

  ASSETS --> browser
  LIB --> browser
  LITE -. "phones and tablets" .-> browser
  PLAYER -->|JSONP| DZ[("Deezer API")]
  WA -->|30-second MP3s| CDN[("Deezer CDN")]
```

1. **Importing a skin.** `skins:import` unpacks an original `.wmz` and turns its BMPs into transparent PNGs. It also builds sprite sheets for animated GIFs, extracts button hit regions and slider value maps, converts the sounds, and writes a typed manifest (`assets.gen.ts`).
2. **Porting it.** Each skin in `components/skins/<id>/` is a hand translation of the original layout and JScript onto the kit in `components/wmp/`, which reimplements WMP's skin elements in React. Every skin has research notes in [`docs/skin-specs/`](docs/skin-specs/).
3. **Playing music.** `PlayerProvider` gives every skin the same WMP-shaped player. Opening an album asks Deezer, over JSONP, for fresh signed preview links. The `<audio>` element runs through a Web Audio graph (preamp → 10-band EQ → TruBass → WOW → balance → analyser → volume), so the equalizer and the visualizations are real.
4. **Fitting the screen.** The stage scales skin pixels to the screen and keeps the main window centred; side windows are drawn at window size beside it, and a skin that grows past the screen shrinks to fit. Phones, and tablets held upright, stack windows under the player.
5. **Loading fast.** The home page carries no skin code; a skin's code and images load when it opens, as WebP through a service worker that keeps them, and its neighbours are fetched in the background.

From the original to the port: the Half-Life 2 skin's mute button, as WMP read it…

```xml
<button id="mute" left="40" top="189" image="m_mute_no.png" hoverImage="m_mute_hov.gif"
        downImage="m_mute_do.png" upToolTip="Mute" downToolTip="Sound"
        onClick="player.settings.mute = !player.settings.mute"
        down="wmpprop:player.settings.mute" sticky="true" />
```

…and as it's ported, in [`components/skins/half-life-2/main-view.tsx`](components/skins/half-life-2/main-view.tsx):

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

The full breakdown, with charts of the build pipeline, the sound path, the stage's layouts and lite mode, is in **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

## By the numbers

```mermaid
xychart-beta
  title "Skins by year of release"
  x-axis ["2000", "2001", "2002", "2003", "2004", "2005", "2006", "2007", "2008", "2011", "2020"]
  y-axis "Skins" 0 --> 12
  bar [11, 9, 8, 9, 7, 8, 3, 1, 1, 2, 1]
```

```mermaid
pie showData
  title Who made the skins
  "TheSkinsFactory" : 32
  "Microsoft" : 7
  "Averett & Associates" : 2
  "SkinWerkz" : 2
  "Other studios and fans" : 17
```

```mermaid
xychart-beta
  title "What a phone downloads, desktop vs lite (MB)"
  x-axis ["Skin images", "Skin images, lite", "Home previews", "Home previews, lite"]
  y-axis "MB" 0 --> 70
  bar [67.7, 41.2, 9.0, 1.0]
```

| | |
| --- | --- |
| Skins | 60, released 2000–2020 |
| Skin images | 6,160 PNGs, plus WebP frame sequences for the longest intros |
| Library | 1,254 artists · 1,944 albums · 21,776 songs |
| Research | a spec for every skin in [`docs/skin-specs/`](docs/skin-specs/), plus notes on how WMP ran skins |

## Project structure

```text
.
├── app/                          # Next.js App Router: layout, page, metadata, icons, robots, sitemap, llms.txt
├── components/
│   ├── app.tsx                   # Shell: home grid or a skin (?skin=<id>), audio unlock, lite service worker
│   ├── skin-picker.tsx           # The home screen's endless grid
│   ├── stage.tsx                 # Scales and places skins; window manager; ← ▦ → buttons
│   ├── skins/
│   │   ├── registry.ts           # Every skin's metadata and its lazily loaded component
│   │   ├── previews.gen.ts       # Home-screen pictures with no backdrop (generated)
│   │   └── <id>/                 # One ported skin: index.tsx, views, assets.gen.ts, meta.ts
│   └── wmp/                      # The kit: WMP's skin elements in React, audio engine, album window
├── contexts/player-context.tsx   # The shared player: library, transport, shuffle, Deezer previews
├── lib/
│   ├── deezer.ts                 # Preview lookups over JSONP
│   ├── music-library.ts          # Typed view of library.json
│   ├── library.json              # The record-company collection (generated)
│   ├── device.ts                 # Touch and lite-mode detection
│   ├── analytics.ts              # Google Tag Manager events
│   └── site.ts                   # Site name, URL, description
├── public/
│   ├── skins/<id>/               # Imported skin assets
│   ├── covers/ · album-info/     # Album art and details (generated)
│   ├── previews/                 # Home-screen pictures: cut-outs and renders
│   └── lite/ · lite-sw.js        # Lite mode (generated, not committed)
├── scripts/
│   ├── skins/                    # skins:import, skins:new, the skin list
│   ├── lib/chrome.mjs            # Headless Chrome for the capture scripts
│   └── *.mjs                     # library, previews, lite, icons, screenshots
├── skins-src/<id>/source/        # The original .wms layouts and scripts, for reference
└── docs/                         # Architecture, porting guide, research, skin specs, images
```

## Adding a skin

```bash
# 1. Add the .wmz to scripts/skins/skins.config.mjs, then import it
npm run skins:import my-skin

# 2. Scaffold the port: meta, main window, album window, spec outline, registry entry
npm run skins:new my-skin

# 3. Port it, following docs/porting-a-skin.md, then check it
npm run dev              # open http://localhost:3000/?skin=my-skin
npm run previews:build   # its home-screen picture, without a backdrop
```

The whole process, with the house rules every skin follows and a checklist, is in **[docs/porting-a-skin.md](docs/porting-a-skin.md)**.

## Documentation

| Doc | Covers |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Data flow, build pipeline, the player and sound path, the stage, lite mode, analytics, caching |
| [Porting a skin](docs/porting-a-skin.md) | Import → scaffold → research → port → album window → preview → checks, and the house rules |
| [The album window](docs/album-window.md) | How each skin's album window is built from its own art |
| [The kit](docs/kit-migration.md) | What each shared module in `components/wmp/` does and what it replaced |
| [WMP engine semantics](docs/wmp-engine-semantics.md) | How WMP 7–11 ran skins, from Microsoft's docs and code, for faithful ports |
| [Skin history](docs/skin-history.md) | Release history and documented easter eggs |
| [Skin specs](docs/skin-specs/README.md) | One research spec per skin: views, elements, script, easter eggs, port notes |
| [Deployment](docs/DEPLOYMENT.md) | GitHub Pages: the workflow, DNS and custom domain setup, checks and troubleshooting |
| [Contributing](CONTRIBUTING.md) | Setup, workflow, code guidelines and the pull request checklist |
| [Changelog](CHANGELOG.md) | Notable changes |

## Contributing

Contributions are welcome, especially new skin ports. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** before opening a pull request, and use the issue templates for [bugs](.github/ISSUE_TEMPLATE/bug_report.md), [skin requests](.github/ISSUE_TEMPLATE/skin_request.md) and [ideas](.github/ISSUE_TEMPLATE/feature_request.md).

## Credits

- **The skins** were made for Windows Media Player 7–11 by TheSkinsFactory, Microsoft, Averett & Associates, SkinWerkz, Hypnosis, Saltmine, Infinil, Tattoo Media, Petrol Designs, Fireball, ChoiceInteractive, Mediaworks and independent designers. Who made each one is under **All 60 skins** in [Screenshots](#screenshots).
- **Game, film, product and company names, logos, artwork and sounds** belong to their owners, among them Microsoft, Bungie, Valve, Blizzard Entertainment, THQ / GSC Game World, NVIDIA, Alienware, Ubisoft, Electronic Arts, Lucasfilm, Warner Bros. / DC, Universal, Disney/Pixar, Paramount, Sony Pictures, Hasbro, Apple, Toshiba, TDK, Pioneer, NASCAR and Major League Baseball. This is a non-commercial fan preservation project.
- **Song previews** come from the [Deezer API](https://developers.deezer.com/api): 30-second clips, available per Deezer's licensing for each track and region.
- **Album metadata** comes from the [record-company](https://github.com/sidhyatikku/record-company) collection, which draws on [MusicBrainz](https://musicbrainz.org/) and the sources linked in each album file.

## License

The code is available under the **GNU General Public License v3.0** (see [LICENSE](LICENSE)). The skins' artwork and sounds are not covered by this license and belong to their owners.

---

<div align="center">
<sub>Built with Next.js · For anyone who picked a skin before picking a song</sub>
</div>
