# Web research: 15 classic Windows Media Player skins

> Web research from 2026-12-01: release history, contemporary descriptions, documented easter eggs and reference videos for each skin. Every claim is tagged with its source strength. Few easter eggs are documented online, so the skins' own code (see `skin-specs/`) is the main source for hidden behavior.

Research date: 2026-12-01. Sources: WebSearch, WebFetch, and the Wayback Machine (queried with its CDX API and `id_` raw snapshots via curl, since WebFetch can't reach web.archive.org).

**Legend**
- **[CONFIRMED]**: stated directly by the cited source (usually the publisher, the designer's own portfolio, or Microsoft).
- **[3RD-PARTY]**: stated by a fan site, forum, or YouTube description. Plausible but not authoritative.
- **[INFERRED]**: my deduction from the sources. Not stated anywhere.
- **[NOT FOUND]**: searched for and not found.

**Headline result on easter eggs.** Very few easter eggs or hidden features are documented anywhere on the web for these 15 skins. The only ones stated by a first-party source are:
- **Halo 2:** clicking the equalizer's "wavelength" icon shortens the intro and sound effects.
- **Official Xbox:** the X-key page (`xbox.com/downloads/wmskinee`). It exists, but its content was never archived (details in section 3).

Everything else about hidden behaviour will have to come from the skin code itself.

---

## Key source pages (reused below)

- **TSF-2002/03 fullview:** The Skins Factory (TSF) portfolio, 2002–2003 site with the richest feature lists. URL pattern: `theskinsfactory.com/fullview.asp?alt=CustomSkins&item=N`.
  - Xbox, item 73: https://web.archive.org/web/20020609080718/http://theskinsfactory.com:80/fullview.asp?alt=CustomSkins&item=73
  - Xbox Live : Remix, item 130: https://web.archive.org/web/20030214233320/http://theskinsfactory.com:80/fullview.asp?alt=CustomSkins&item=130
  - MechAssault (91), Quantum Redshift (112), Blinx (127), and Combat Flight Simulator 3 (107) are sister Xbox-era skins, useful for TSF conventions.
- **TSF-2006 detail pages:** `theskinsfactory.com/skinsfactory/?page=view&portID=N`.
  - Halo 2 (70): https://web.archive.org/web/20060526041015/http://www.theskinsfactory.com:80/skinsfactory/?page=view&portID=70&portPage=1
  - Alienware Teleport (71): https://web.archive.org/web/20060423061601/http://www.theskinsfactory.com:80/skinsfactory/?page=view&portID=71&portPage=1
  - NVIDIA Reactor (73): https://web.archive.org/web/20070703161305/http://www.theskinsfactory.com:80/skinsfactory/?page=view&portID=73&portPage=1
  - Half-Life 2 (83): https://web.archive.org/web/20060502032859/http://theskinsfactory.com:80/skinsfactory/?page=view&portID=83&portPage=3
  - Xbox Live : Remix (85): https://web.archive.org/web/20060502032911/http://theskinsfactory.com:80/skinsfactory/?page=view&portID=85&portPage=3
  - Splinter Cell (99): https://web.archive.org/web/20060502033046/http://theskinsfactory.com:80/skinsfactory/?page=view&portID=99&portPage=6
  - World of Warcraft (115): https://web.archive.org/web/20060502033242/http://theskinsfactory.com:80/skinsfactory/?page=view&portID=115&portPage=9
  - S.T.A.L.K.E.R. (171): https://web.archive.org/web/20070306073702/http://theskinsfactory.com:80/skinsfactory/?page=view&portID=171&portPage=1
  - Alienware Invader WMP (66): https://web.archive.org/web/20060423171251/http://www.theskinsfactory.com:80/skinsfactory/?page=view&portID=66&portPage=1
- **TSF-2012 portfolio entries:** `theskinsfactory.com/portfolio.php/entry/media-player-skins/<slug>/`. Snapshots:
  - halo-2: https://web.archive.org/web/20121205004100/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/halo-2/
  - xbox: https://web.archive.org/web/20121120081459/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/xbox
  - xbox-live: https://web.archive.org/web/20120423235216/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/xbox-live
  - tom-clancys-splinter-cell: https://web.archive.org/web/20120911234401/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/tom-clancys-splinter-cell
  - alienware-invader: https://web.archive.org/web/20130103105810/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/alienware-invader
  - nvidia-reactor: https://web.archive.org/web/20130102210859/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/nvidia-reactor
  - world-of-warcraft: https://web.archive.org/web/20131106075430/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/world-of-warcraft
  - stalker: https://web.archive.org/web/20121104153613/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/stalker
  - half-life-2: https://web.archive.org/web/20130427042711/http://www.theskinsfactory.com/portfolio.php/entry/media-player-skins/half-life-2
- **TSF-now:** current TSF showcase, https://www.theskinsfactory.com/wmpdesign (also mirrored at https://theskinsfactory.myportfolio.com/legacy-work-windows-media-player-skins).
- **WMG-2001:** WindowsMedia.com "Media Guide" WMP7 skin gallery, April 2001.
  - A–E: https://web.archive.org/web/20010420193147/http://windowsmedia.com:80/mg/skins.asp?ws=0&
  - K–O: https://web.archive.org/web/20010420194459/http://windowsmedia.com:80/mg/skins.asp?ws=2
  - P–T: https://web.archive.org/web/20010430222537/http://windowsmedia.com:80/mg/skins.asp?ws=3&
  - U–Z: https://web.archive.org/web/20010423031030/http://windowsmedia.com:80/mg/skins.asp?ws=4&
- **MS-gallery-2006/08:** microsoft.com WMP skins gallery.
  - 2006: https://web.archive.org/web/20060822042847/http://www.microsoft.com:80/windows/windowsmedia/player/skins.aspx?
  - 2008 pages: https://web.archive.org/web/2008/http://www.microsoft.com:80/windows/windowsmedia/player/skins2.aspx (…skins3, skins4, skins5.aspx)
- **WMPGoodies:** fan archive with sizes and blurbs.
  - Microsoft page: https://sites.google.com/view/wmpgoodies/skins
  - TSF page: https://sites.google.com/view/wmpgoodies/skins/skins-2
  - Ed Averett page: https://sites.google.com/view/wmpgoodies/skins/skins-4
- **Neocities archive:** fan index of about 150 skins with the original .wmz filenames, linking to the archive.org collection. https://wmpskinsarchive.neocities.org/ and https://archive.org/details/windowsmediaplayerskinscollection (uploaded 2019-11-13 by satania2000).

---

## 1. Halo 2 Combat Media Player (TSF, 2004, Microsoft/Xbox, WMP 10)

**Release and context**
- [CONFIRMED] TSF (2006 and 2012 pages): "Commemorating the hyper-anticipated release of Halo 2, The Halo 2 Combat Media Player brings some of the style of the game straight to your desktop. Microsoft's Windows Media Division awarded The Skins Factory the project of creating the Official Halo 2 Windows Media Player 10 skin." Format WMP 10 on Windows XP. Links on the page: Xbox homepage, "Buy the Halo 2 Game".
- [CONFIRMED] Xbox.com hosted it as an exclusive download (captured 2004-11-11). The page says "Download our exclusive Halo 2 Windows® Media Player skin to shoot the game's look and feel over to your desktop… (Compatible with Windows XP and Windows Media Player Series 10.)" https://web.archive.org/web/20041111030957/http://www.xbox.com:80/en-us/halo2/downloads.htm
- [CONFIRMED] Microsoft blogger kclemson posted about it on 2004-11-11, via Sean Alexander's blog. https://learn.microsoft.com/en-us/archive/blogs/kclemson/halo-2-skin-for-windows-media-player
- [CONFIRMED] Later listed on Microsoft's WMP skin gallery: "Get the official Halo 2 skin." 4.99 MB. Source: MS-gallery-2008 (skins2.aspx).
- [3RD-PARTY] WMPGoodies lists it at 5 MB with "Contains sound effects".

**Features and behaviour**
- [CONFIRMED] Intro sequence plus sound effects.
- [CONFIRMED, closest thing to a hidden control] TSF note: "The Intro sequence and sound effects can be shortened by clicking the wavelength icon in the Equalizer." Sources: TSF-2006 portID 70, TSF-2012 halo-2, TSF-now.

**Easter eggs**
- [NOT FOUND] Beyond the wavelength-icon intro skip, no documented easter egg.

**Trivia**
- [3RD-PARTY] Halopedia says the visual design of the "Chatter" device on its ChatterNet page "was based on a Halo 2-themed skin for Windows Media Player". https://www.halopedia.org/ChatterNet
- [3RD-PARTY] In August 2026 a modder (GeneralKidd) built a physical MP3 player that mimics the skin's UI. https://retrododo.com/modder-turns-halo-2-windows-media-skin-into-an-actual-mp3-player/
- [3RD-PARTY] A YouTube description says there was also a Winamp version ("Halo 2 Media Player and Winamp skin by The Skins Factory").

**Videos**
- "Halo 2 - Windows Media Player Skin (Windows XP)" by SandwichGambino, 2024, 2:53. https://www.youtube.com/watch?v=MRXXB1tj1MA
- "Skin Para Windows Media Player - Halo 2.mp4". https://www.youtube.com/watch?v=qO5tpEL0izU

---

## 2. Xbox: Live Remix (TSF, January 2003, WMP 9 Series)

**Release and context**
- [CONFIRMED] Launched with Microsoft's WMPlugins.com site on 2003-01-23. The press release says "New official Xbox Live skins. Created by The Skins Factory Inc. for Microsoft, these skins include enhancements for the Windows Media Player 9 Series such as cross-fading and equalizer settings." https://news.microsoft.com/source/2003/01/23/microsoft-debuts-wm-plugins-com-offering-over-100-cool-new-enhancements-for-windows-media-player-9-series/
- [CONFIRMED] TSF (item 130, captured 2003-02-14):
  - Format WMP 9 Series, 2.59 MB. Requirements: Windows XP and WMP 9 Series.
  - Credits: "Original Graphics by D. Parise, Remixed and Additional Graphics by A. Roman, Custom Animations by Stefano and Full Recode by A. Roman."
  - Blurb: "A remix of our Official Xbox Windows Media Player skin… super-swank, hyper-enhanced… Sound boosted, dynamically animated and more features than you can shake a controller at."
- [CONFIRMED] Microsoft gallery blurb: "The ultimate online gaming experience meets the ultimate digital media player. New goodies include an enhanced graphic equalizer and out-of-this-world animations." 2.59 MB. Source: MS-gallery-2008 (skins5.aspx).
- [3RD-PARTY] WMPGoodies adds: "But be warned, this skin runs only with a full tank of gas, Windows XP and Windows Media Player 9 Series."

**Features (TSF item 130 list)** [CONFIRMED]
- Video: "Separate resizable/zoomable Video Window with movable video control remote."
- Sound: "Intro sound enriched animation with full button sound events."
- Marketing: graphics, information and links to the Xbox Live and WMP 9 Series web pages.
- Playlist: resizable, re-sortable playlist mode.
- Visualization/animations: choice of a static TSF background, a custom audio-playback animation, or "a separate resizable visualization window."
- Shutter: "Button to open and close the shutter over the main display area without disrupting audio or video playback. Sound-enhanced."
- Links: Xbox Live homepage, Buy Xbox, Buy Xbox DVD Movie Playback Kit.

**Easter eggs**
- [NOT FOUND] None documented.
- [INFERRED] As a "remix" of the Official Xbox skin, it may have inherited that skin's X-key easter egg. Check the code.

**Related**
- [CONFIRMED] A separate "Official Xbox Live Plus! Party Mode" skin also existed (1.04 MB). https://web.archive.org/web/20041017045256/http://www.microsoft.com:80/windowsxp/downloads/desktop/moreskins.mspx

**Videos**
- "Xbox LIVE windows media player skin!" (2013). https://www.youtube.com/watch?v=Z1GoHLaRtAQ
- "Skin Para Windows Media Player - Xbox Live.mp4" (2012). https://www.youtube.com/watch?v=YwvZ9M81z50
- "Xbox Live Design für Windows Media Player" (2009). https://www.youtube.com/watch?v=Rkk7_uRYFsM

---

## 3. Official Xbox Skin for Windows Media Player (TSF, March 2002; file Official_Xbox_MP71.wmz)

**Release and context**
- [CONFIRMED] TSF press release dated 2002-03-11, "The Skins Factory Unleashes the Official Xbox Skin for Windows Media Player". https://web.archive.org/web/20020608222202/http://theskinsfactory.com:80/Index3.asp?alt=Press
  - Two versions: "one optimized to take advantage of the extra features found in Windows Media Player for Windows XP and another version for the Windows Media Player 7.1 users."
  - Download location: http://www.xbox.com/downloads/wmskin/
  - Jonathan Usher (Microsoft): "With a stylish look inspired by Xbox, a compact size, and custom visualizations and animations, this skin is a great way to experience streaming game previews, soundtracks, and gamer interviews on your PC."
  - Jeff Schader (TSF president) described "an ergonomic style… an excellent companion to its 'real-world' counterpart."
- [CONFIRMED] Filenames per the Neocities archive:
  - `Official_Xbox_MP71.wmz` (WMP 7.1 for 98/ME/2000)
  - `Official_Xbox_XP.wmz` (WMP for XP)
  - `XBOX.wmz` (an alternate copy)
  - Neowin's (undated) post likewise offered an XP build ("Enhanced features for Windows XP") and a WMP 7.1 build.
- [3RD-PARTY] WMPGoodies, likely quoting xbox.com: "The Ultimate Game System meets the Ultimate Media Player! Enjoy custom visualizations and animations, resizable video window & playlist and fun links… A quick and painless registration is required to download." 2 MB.
- [CONFIRMED] A companion Official Xbox WindowBlinds theme and wallpaper suite also existed. https://archive.org/details/officialxboxthemeandwmpskin and TSF portID 8.

**Features (TSF item 73, captured 2002-06-09)** [CONFIRMED]
- Credits: "Created by D.Parise/A.Roman of The Skins Factory with additional animations by Stefano."
- Version differences: "Both skins have different display backgrounds, different player button areas and the XP version has a longer introduction animation which utilizes alpha transparencies."
- Video: moved "off the main skin mode and onto its own resizable mode." Has a "video control drawer to adjust hue, brightness, saturation and contrast", plus extra transport and seek controls.
- Marketing: graphics, info and links to Xbox and Windows Media pages.
- Playlist: resizable, re-sortable mode.
- Visualization: choice of "a static Skins Factory created background, Windows Media visualization plug-ins or the custom Skins Factory audio playback animation."
- Shutter: "Button to open and close the shutter over the main visualization area."
- Animations: "Introduction and audio playback animations."
- Links: Xbox Homepage, Download Xbox WMP Skins, Buy Xbox Game Console, Buy Xbox DVD Movie Playback Kit.

**Easter egg: X key opens http://www.xbox.com/downloads/wmskinee**
- [CONFIRMED that the page existed] The Wayback CDX index has these captures under `xbox.com/downloads/wmskinee/`:
  - `default.htm`, captured 2002-06-06, 2002-08-07, 2002-10-03, 2003-02-26, 2003-04-12, 2003-10-03, and periodically through 2007-05-06.
  - `wmskinee/` (directory URL), captured 2003-02-08.
  - `SiteRequirements.htm`, captured 2002-07-26 and 2002-08-07.
- [CONFIRMED that the content is not archived] Every capture of `default.htm` is an HTTP 302:
  - 2002 captures redirect to `/downloads/wmskinee/SiteRequirements.htm` or `/SiteRequirements.htm`.
  - Late-2003 captures redirect to `/en-us/cultureSelectLanding.htm`.
  - Late-2005 captures redirect to `/en-US/downloads/wmskinee/default.htm`, which was a 404 by 2006-09 and 2007-10.
  - The archived `SiteRequirements.htm` is just an xbox.com "Page Not Found" template.
  - xbox.com in 2002 used a browser and age gate (the `wmskin` gate even shows "Your account shows you are under 12 years of age…"), so the crawler never got the real page. The same happened to all 2002 xbox.com skin pages (wmskin, wmpskin-tcsc, wmskin-ma, etc.).
- [INFERRED] "ee" almost certainly means "easter egg". The hidden page probably offered exclusive content: a wallpaper, a video, or a bonus skin. That is speculation, because no web text describing the page was found.
- [NOT FOUND] No forum post, review, or eeggs.com entry describes the Xbox skin's X-key egg. Searches covered: "wmskinee"; Xbox skin easter egg; eeggs.com WMP entries; the MDGx eggs list; Wikipedia's "List of Easter eggs in Microsoft products". The Xbox entries on that Wikipedia list are all console dashboard eggs.
  - Recommendation: in the recreation, have the X key open a self-made "easter egg" overlay, or link to the Wayback CDX listing. The original page content is lost.

**Videos**
- [NOT FOUND] No video specifically of the 2002 Official Xbox skin found.

---

## 4. Tom Clancy's Splinter Cell (TSF, late 2002, Ubisoft/Microsoft)

**Release and context**
- [CONFIRMED] TSF (2006 portID 99 and 2012 entry):
  - Client "UBI Soft | Microsoft Corporation". Format listed as WMP 9 on Windows XP.
  - Blurb: "Transform your Windows Media Player into a pair of hi-tech night vision goggles. The Skins Factory was assigned a seriously deadly mission to design a Windows Media Player skin to promote the ground-breaking and award-winning stealth game for the Xbox, Tom Clancy's Splinter Cell. And remember... We were never here."
- [CONFIRMED] Distributed on xbox.com. The Wayback CDX index has `xbox.com/downloads/wmpskin-tcsc.htm` (first captured 2002-11-22) and `wmpskin-tcsc-download.htm` (2003-02-10). Both are gated 302s with no content.
- [CONFIRMED] Neowin reported it together with MechAssault: "Splinter Cell and MechAssault WMP Skins". https://www.neowin.net/news/splinter-cell-and-mechassault-wmp-skins/ (blocked to fetch; title and snippet from search).
- [3RD-PARTY] Archive filename: `SplinterCellWMPSkin.wmz`.

**Features**
- [INFERRED] The sister Xbox skins TSF built in the same months (MechAssault, Quantum Redshift, Blinx; TSF items 91, 112, 127) all list:
  - a "Separate video mode which is resizable and zoomable" with a hue/brightness/saturation/contrast drawer;
  - a "Marketing i-Mode" panel with screenshots and game features;
  - a resizable playlist;
  - a shutter users "may open and close… at will, without affecting audio or video playback."

  Splinter Cell very likely follows the same template. Its own detail page wasn't archived (item number unknown; items 108–111, 115–116 and 119–120 have no captures).

**Easter eggs**
- [NOT FOUND] Nothing about thermal/night-vision toggles or hidden features in the skin was found.

**Video**
- "Splinter Cell Media Player Skin" by Zeok (2012). Its download link points to TSF's page. https://www.youtube.com/watch?v=vOVpsNDhvP8

---

## 5. Alienware Invader (TSF, 2005, Alienware)

**Release and context**
- [CONFIRMED] TSF (2006 portID 66):
  - Format WMP 10 on Windows XP. The later TSF site calls it WMP 11.
  - Blurb: "The Invasion continues... Our boldest and most dynamic Windows Media Player 10 skin to date! Alienware Invader features a 580+ frame stunning intro animation, sound fx and a design that is simply 'out of this world.'"
  - "Part of the Alienware Invader Desktop Skin Suite. Alienware Invader is distributed on all new Alienware PCs and can be downloaded by the public for free."
  - The 2012 TSF tagline is "Introducing the galaxy's most dynamic Windows Media Player skin. The invasion continues..."
- [CONFIRMED] The suite went public around 2005-09-01 (Neowin forum thread, which says "You must have Windows XP and Windows Media Player 10"). https://web.archive.org/web/20230323170413/https://www.neowin.net/forum/topic/366285-alienware-invader-desktop-skin-suite/
- [CONFIRMED] Alienware's own page offered "Invader with AlienGUIse™ Theme Manager [66MB]" and mentions Darkstar, AlienMorph and ALXMorph. https://web.archive.org/web/20051004063823/http://www.alienware.com:80/standalone_pages/invader.aspx
- [CONFIRMED] Wayback also has alienware.com `invader_download_pop.aspx?choice=Invader.wmz` captures.
- [3RD-PARTY] WMPGoodies lists the size as 58 MB, "Contains sound effects". The file is `Alienware_Invader_by_The_Skins_Factory.wmz`, also archived at `theskinsfactory.com/tsf-clients/Alienware_Invader_by_The_Skins_Factory.wmz` and `theskinsfactory.com/tsf-temp/Invader.wmz`.
- [CONFIRMED, context] The 2008 Stardock "Invader" animated desktop theme (MyColors) is a different, later product. https://www.stardock.com/news/1055/alienware-and-stardock-partner-to-deliver-the-first-animated-alienware-desktop-theme-invader

**Easter eggs**
- [NOT FOUND] None documented.

**Videos (official)**
- TSF's channel, "The Skins Factory's Alienware Invader WMP Skin" (2009-04-16, 44 s): https://www.youtube.com/watch?v=mjeERptzg20
- TSF's "Alienware Invader Windows Media Player Skin Animation" (2012-01-21, 25 s). Description: "The pure animation from our Alienware Invader Windows Media Player skin… No sound FX, just the animation in it's entirety." https://www.youtube.com/watch?v=vvYNLg0xJWk

  This is the best visual reference for the intro.
- Other uploads:
  - https://www.youtube.com/watch?v=Tnht509jk6s (2009)
  - https://www.youtube.com/watch?v=GJEhI9CC5Zs (2017)
  - https://www.youtube.com/watch?v=8a_g37l9UNQ (2013)

---

## 6. Alienware Teleport (TSF, 2004, Alienware; WMP 9 Series; a.k.a. the AlienMorph WMP skin)

**Release and context**
- [CONFIRMED] TSF (2006 portID 71):
  - Format WMP 9 on Windows XP.
  - On the commission: "Dream job… Alienware Corporation… contracts us to create not one, but two fully-customized skin suites… pre-install our work on a ton of high-end PCs."
  - "The Alienware Teleport Windows Media Player 9 Series skin is one result."
  - Design: "W. Bart, began skin construction with a palette of lab whites and onyx blacks. He then constructed an introduction animation that is not only rich in genre sound effects, but contains two bi-directional, gyroscopic ring rotations. The animation utilizes over 135 individual animation frames."
  - "This skin is part of the AlienGUIse Alienware AlienMorph Skin Suite" (WMP 9 skin, Icon Packager suite, Windows theme, wallpaper).
- [CONFIRMED] Alienware's AlienGUIse page (captured 2004-10-28): "the Alienware media player skin, which delivers dual-gyroscopic animations and custom time digits. Featuring an animation sequence that contains more than 135 frames." https://web.archive.org/web/20041028150806/http://www.alienware.com:80/standalone_pages/alienguise.aspx?source=330
- [CONFIRMED] The Alienware/Stardock/TSF partnership was announced 2004-06-11. https://www.stardock.com/news/627/alienware-stardock-and-the-skins-factory-announce-partnership
- [3RD-PARTY] Archive filenames: `AlienwareTeleport.wmz`, alternate `AlienMorph.wmz` (Neocities archive).
- [3RD-PARTY] WMPGoodies: 9 MB, contains sound effects, part of the "Alienware AlienGUIse Desktop GUI Kit".
- [3RD-PARTY] A 2004 WinCustomize interview mentions a "WindowBlinds AlienWare Teleport" skin (page blocked; snippet only).

**Easter eggs**
- [NOT FOUND] None documented.

**Videos**
- [3RD-PARTY] "Alienware Windows Media Player Skins HD" lists "Alienware Teleport.wmz". https://www.youtube.com/watch?v=vYIXR9vy-Vo
- [3RD-PARTY] "WMP Skins (alienware)". https://www.youtube.com/watch?v=IlO-jPkh6MA
- No dedicated Teleport video found.

---

## 7. NVIDIA Reactor (TSF, December 2004, NVIDIA; WMP 10 "Media Module")

**Release and context**
- [CONFIRMED] Neowin news, 2004-12-04: "Exclusive: For the next 2 weeks available only at nVidia's nZone site – the nVidia Reactor Windows Media Player 10 Media Module. Created by The Skins Factory… Powered by nVidia – Imagined by The Skins Factory." It also warns that SP2/IE users must click the link directly; "if you right-click and save the skin… it will not relaunch after you close WMP 10." https://web.archive.org/web/20241009125736/https://www.neowin.net/news/nvidia-windows-media-player-10-media-module-skin/
- [CONFIRMED] TSF (2007 portID 73):
  - "NVIDIA contracted TSF to create a companion skin to our XFire application UI."
  - "Forget a moment the exciting intro and runtime animations laced with sound effects… we've created an advanced Playlist module that will let you search you library, rate your songs, access playlists with a quick click of your mouse and even RIP your cds right from the skin."
- [CONFIRMED] TSF-now adds a "157-frame intro animation" and "plasma-style runtime effects".
- [CONFIRMED] Design language of the companion Xfire skin (TSF portID 49): "Designed like a future-world communication device, NVIDIA REACTOR with its obsidian colored glass and jet black rubber trim brings to life a Blade Runner-esque style."
- [3RD-PARTY] Softpedia lists 5.3 MB, updated 2004-12-06. The file is `NVIDIA.wmz`.
- [3RD-PARTY] A Brazilian retro article captions it as a black-and-green skin with the logo on top and animated at runtime. https://www.hardware.com.br/?p=291845

**Easter eggs**
- [NOT FOUND] None documented.

**Video (official)**
- TSF, "The Skins Factory's NVIDIA REACTOR WMP Skin" (2009-04-18). https://www.youtube.com/watch?v=RgBh0ijSXwA

---

## 8. World of Warcraft (TSF, June 2005, Blizzard/Microsoft; WMP 10)

**Release and context**
- [CONFIRMED] Microsoft "Games for Windows" page (captured 2005-06-17): "The official Windows Media Player 10 skin for Blizzard's award-winning World of Warcraft online game." https://web.archive.org/web/20050617234404/http://www.microsoft.com:80/windowsxp/downloads/desktop/wowskin.mspx
- [CONFIRMED] Blizzplanet, 2005-06-16: released by Microsoft Games for Windows. The quoted copy invites you to "bring out your inner warrior" (and rogue, hunter, mage, druid) while listening to the WoW MP3s on the community site. https://blizzplanet.substack.com/p/official_wow_windows_media_skin
- [CONFIRMED] TSF: "The Official World of Warcraft Windows Media Player 10 skin brought to you by Microsoft, Blizzard Entertainment and The Skins Factory. Features two color themes in one skin. Get ready for battle." (2012 entry; 2006 portID 115 has the first sentence.)
- [CONFIRMED] Microsoft gallery: "Check out this skin based on the award-winning World of Warcraft game." 3.18 MB. Source: MS-gallery-2008 (skins5.aspx).
- [3RD-PARTY] File `WoW.wmz`, 3 MB (WMPGoodies).

**Features and easter eggs**
- [CONFIRMED] Two colour themes. The theme names were not documented.
- [INFERRED] The two themes were possibly Alliance and Horde.
- [NOT FOUND] No easter eggs documented.

**Video**
- [3RD-PARTY] "Nuevo Skin 2012 Windows Media Player WORLD WARCRAFT" (2012; probably this skin). https://www.youtube.com/watch?v=d2EByAOKxWc

---

## 9. S.T.A.L.K.E.R. (TSF, 2005, THQ; WMP 10)

**Release and context**
- [CONFIRMED] TSF (2007 portID 171): "In 2005, THQ joined forces with The Skins Factory to create the S.T.A.L.K.E.R. - Shadow of Chernobyl Windows Media Player 10 skin. Now in 2007, the Windows Media Player skin is issued to S.T.A.L.K.E.R.s worldwide. Featuring a start-up animation with sound FX, S.T.A.L.K.E.R. WMP 10 is a 'must have' for those entering the 'zone'." Links: THQ homepage and the official S.T.A.L.K.E.R. site.
  - So it was built in 2005 and released publicly around the game's March 2007 launch.
- [3RD-PARTY] WMPGoodies: 3 MB, "Contains LOUD sound effects". The file is `STALKER.wmz`.

**Easter eggs**
- [NOT FOUND] None documented.

**Video**
- "S.T.A.L.K.E.R. Media Player Skin | Win10" (2025). https://www.youtube.com/watch?v=5_3On12z8_g

---

## 10. Half-Life 2 (TSF, 2003–04, Valve/Microsoft; WMP 9 Series)

**Release and context**
- [CONFIRMED] TSF (2006 portID 83):
  - Client "Microsoft Corporation | Valve".
  - "Contracted by Microsoft and Valve, we set out to create a skin that lead character Gordon might use if he was walking around the Half-Life 2 universe listening/viewing his favorite media files. Complete with a double shutter that the end-user can open and close with a click of the mouse, ripe with introduction animation sound effects and more images than you could shake a crowbar at, The Official Half-Life 2 skin for Windows Media Player 9 Series will keep you primed and ready when this state-of-the-art game hits shelves early next year."
  - "Half-Life 2 is an exciting part of the Windows® XP Extra program": a monthly series of downloads exclusive to Windows XP users.
- [CONFIRMED] Microsoft page (captured 2004-06-19): "The official Windows Media Player skin for the highly anticipated sequel. Immerse yourself in the world of Half-Life 2…" https://web.archive.org/web/20040619102153/http://www.microsoft.com:80/windowsxp/downloads/desktop/halflife2.mspx
- [CONFIRMED] Microsoft gallery: 3.23 MB.
- [CONFIRMED] `half-life2.com/wmp`:
  - 404 in every capture from 2003-11-19 to 2004-03-11.
  - From 2004-09 on it 302-redirects to the half-life2.com home page.
  - No content was ever archived.
- [INFERRED] The link was probably printed in the skin or in promo material, but the skin's real landing page was Microsoft's halflife2.mspx.
- [INFERRED] "Early next year" plus a YouTube uploader's claim that the skin came out in 2003 point to a late-2003 release.
- [3RD-PARTY] One video description says the skin "includes promotional screenshots and artworks along with links to the old Half-Life Website". The file is `Half-Life_2.wmz`.
- [3RD-PARTY] Softpedia: the controls sit in a shutter-style window and the current track title is always visible in the shutter.

**Easter eggs**
- [NOT FOUND] None documented.

**Videos**
- "Half-Life 2 - Windows Media Player Skin" by SandwichGambino (2024). https://www.youtube.com/watch?v=Rf1W9NMU0_4
- Others:
  - https://www.youtube.com/watch?v=CxDkxcdrhGM
  - https://www.youtube.com/watch?v=0QLz31Q6TN0
  - https://www.youtube.com/watch?v=b9MQtCTM7XM

---

## 11. Melvin (Ed Averett, 2000–01; WindowsMedia.com gallery skin)

- [CONFIRMED] WindowsMedia.com WMP7 skin gallery (April 2001, K–O page):
  - "Melvin. Filename: Melvin.wmz. Filesize: 137KB. CreatedBy: Ed Averett. Let this cute little penguin be your guide."
  - Download URL: `http://autoupdate.windowsmedia.com/mediaguide/gallery/wmzfiles/Melvin.wmz`, first archived 2001-04-10. Original files are retrievable, e.g. https://web.archive.org/web/20010410202532id_/http://autoupdate.windowsmedia.com:80/mediaguide/gallery/wmzfiles/Melvin.wmz
- [CONFIRMED] Still on Microsoft's gallery in 2008 with the same blurb and 137 KB (skins3.aspx).
- [3RD-PARTY] WMPGoodies: "A cute penguin plays your music and videos for you. Alternatively, this skin is called Penguin." Listed at 761 KB, which may be a different or later build.
- [CONFIRMED, correction] Melvin was a downloadable gallery skin, not one of the skins bundled with WMP 7. Wikipedia's list of the initial bundled set is Classic, Headspace, Miniplayer, Optik, Roundlet, Rusty, Toothy. https://en.wikipedia.org/wiki/Windows_Media_Player
- [NOT FOUND] No web description of Melvin's personality, idle behaviours or animations (blinking, dancing, sleeping, etc.), and no easter eggs.
- [NOT FOUND] No video.
- **About Ed Averett:**
  - [INFERRED] Almost certainly the Ed Averett of Magnavox Odyssey² fame (K.C. Munchkin). Wikipedia notes his wife Linda "is now a corporate vice president at Microsoft". https://en.wikipedia.org/wiki/Ed_Averett
  - [CONFIRMED] "Averett & Associates" was a WMP plug-in vendor in Microsoft's January 2003 WMPlugins release.
  - [CONFIRMED] Gallery credits to Ed Averett: Melvin, Zen Garden, Spring Flowers. WMPGoodies also credits him with Beck and MSN, but the 2001 gallery says Microsoft made those two.

## 12. Zen Garden (Ed Averett, 2000–01; gallery skin)

- [CONFIRMED] WindowsMedia.com gallery (April 2001, U–Z page): "Zen Garden. Filesize: 161KB. CreatedBy: Ed Averett". No blurb in 2001.
  - File `Zengarden.wmz`, first archived 2001-04-10: https://web.archive.org/web/20010410192019id_/http://autoupdate.windowsmedia.com:80/mediaguide/gallery/wmzfiles/Zengarden.wmz
- [CONFIRMED] Microsoft gallery 2008 (skins5.aspx): "Bring out the peacefulness of your music with this skin." 161 KB.
- [3RD-PARTY] WMPGoodies: "Discover the inner beauty of your Windows Media Player 7. Add this Zen garden to your collection." 160 KB.
- [NOT FOUND] No description of interactive features (raking, stones, water) and no easter eggs.
- [NOT FOUND] No video.

## 13. Headspace (Microsoft, bundled with WMP 7, 2000)

- [CONFIRMED] Part of the initial set of skins shipped with WMP 7: "Classic, Headspace, Miniplayer, Optik, Roundlet, Rusty, Toothy". https://en.wikipedia.org/wiki/Windows_Media_Player
- [3RD-PARTY] A Windows Me skins video lists Canvas, Classic, Headspace, Heart, Miniplayer, Optik, Pyrite, Roundlet, Rusty, Splat, Toothy, WinME. https://www.youtube.com/watch?v=5ASNt1ja68U
- [3RD-PARTY] WMPGoodies lists "Headspace" (Microsoft, 237 KB) and a "Headspace Beta" (236 KB, "There's not much difference").
  - [INFERRED] The beta is the WMP 7 beta-build version.
- [CONFIRMED] Microsoft's WMP SDK docs use "headspace" as the example skin name when referencing skins in URLs.
- [3RD-PARTY] A WinCustomize skinning tutorial uses Headspace as its worked example: extract to `Skins\headspace`, add a "background" bitmap. https://www.wincustomize.com/article/40924
- [3RD-PARTY] A Brazilian retro article cites Headspace as one of the "strange" but "visually striking" WMP skins. https://www.hardware.com.br/?p=291845
- [NOT FOUND] No authoritative text description of its design or behaviours, and no easter eggs.
- [3RD-PARTY, unreliable] A Fandom wiki page "Headspace (Windows Media Player)" apparently describes it as a visualization. That page was inaccessible (HTTP 402) and the snippet looks wrong.

## 14. "Age of Kings": listed by Microsoft as "AOE" (Microsoft, 2000–01; gallery skin)

- [CONFIRMED] WindowsMedia.com gallery (April 2001, A–E page): "AOE. Filename: aoe.wmz. Filesize: 133KB. CreatedBy: Microsoft. If you're an Age of Empires fan you'll love this one."
  - First archived 2001-04-10: https://web.archive.org/web/20010410102224id_/http://autoupdate.windowsmedia.com:80/mediaguide/gallery/wmzfiles/aoe.wmz
- [CONFIRMED] Same entry on the Microsoft gallery in 2006.
- [INFERRED] This is the user's "Age of Kings" skin (Age of Empires II: The Age of Kings theme). The gallery never used the name "Age of Kings".
- [CONFIRMED] Not to be confused with TSF's 2002 Age of Mythology skin ("For all Age of Empires and Age of Mythology fans", 1.52 MB).
- [NOT FOUND] No features, easter eggs or video.

## 15. Cerulean (Microsoft, 2000–01; gallery skin)

- [CONFIRMED] WindowsMedia.com gallery (April 2001, A–E page): "Cerulean. Filename: Cerulean.wmz. Filesize: 212KB. CreatedBy: Microsoft. Experience this android-like skin."
  - First archived 2001-04-10: https://web.archive.org/web/20010410193336id_/http://autoupdate.windowsmedia.com:80/mediaguide/gallery/wmzfiles/cerulean.wmz
  - Same blurb on the Microsoft gallery in 2006.
- [CONFIRMED, correction] Not in the initial bundled WMP 7 set, so it was a gallery download.
- [NOT FOUND] No features, easter eggs or video.

---

## General WMP skin trivia and easter eggs

- [CONFIRMED] WMP 7 (June/July 2000) was the first skinnable version.
  - In WMP 7, Ctrl+1 switches to Full mode and Ctrl+2 to Compact (skin) mode. A skinned player adds a small "Media Player anchor" window in the bottom-right corner. https://ftp.zx.net.nz/pub/archive/ftp.microsoft.com/MISC/KB/en-us/260/020.HTM
  - WMPGoodies: some skins have no "back to library" button; right-click → Switch to Library, or press Ctrl+1 / Ctrl+M.
- [CONFIRMED] Skins Microsoft itself flagged with hidden features:
  - "Gyrosphere": "A futuristic silver ball with hidden features and sliding elements" (WMPGoodies Microsoft page).
  - "Toothy": "your new best friend who stays on your desktop until the party's over" (WMG-2001).
- [3RD-PARTY] "Secret" skins hidden in Windows:
  - Windows XP Media Center Edition ships a hidden Media Center skin at `%windir%\ehome\wcskin.wmz`. "Secret Windows Media Player Skin" (2009): https://www.youtube.com/watch?v=9KPFhH94ltg
  - A hidden skin was reportedly found inside `wmploc.dll` in WMP 10. "Windows Media Player 10 Secret Skin! Part 1 of 2" (2017): https://www.youtube.com/watch?v=8N21DX9-i7s
- [CONFIRMED] Microsoft formally stopped shipping easter eggs in 2002 under Trustworthy Computing (Wikipedia "List of Easter eggs in Microsoft products"). The list has no WMP or skin entries. https://en.wikipedia.org/wiki/List_of_Easter_eggs_in_Microsoft_products
  - [INFERRED] Third-party-built promo skins (TSF) were not bound by this, which fits the Xbox skin's X-key egg.
- [CONFIRMED] Recurring TSF conventions worth reproducing (from TSF 2002–03 detail pages):
  - video moved to a separate resizable "video mode" with a hue/brightness/saturation/contrast drawer;
  - a shutter that opens and closes without interrupting playback;
  - a "Marketing i-Mode" info panel (game screenshots, features, link; NFS:U's is opened by an "i" button);
  - intro animations with sound;
  - choice of static background, custom playback animation, or WMP visualizations.
  - Hidden-ish extras seen in sister skins: CFS3's "small silver button" that cycles seven nose-art images; XSN Sports' "Hyper-Transient Color Phasing" colour cycling.
- [CONFIRMED] TSF origin: founded 2000 (Stardock release). Before founding TSF, its designers made several of Microsoft's "30 Windows Media skins created to seed the launch of Windows Media Player 7 back in August of 2000" (e.g. Vario, Utomjording), per TSF's 2003 portfolio.
  - [NOT FOUND] Whether any of the 15 skins here came from that batch.

## Things searched without results (for transparency)

- The content of `xbox.com/downloads/wmskinee`: lost; see section 3.
- Easter eggs for any TSF skin. Searched TSF pages from 2002, 2003, 2006, 2012 and now; WMPGoodies; Neowin; Microsoft galleries; eeggs.com; MDGx; Wikipedia; Halopedia. The only hit was Halo 2's intro skip.
- Melvin, Zen Garden, Cerulean and AOE behaviours: no descriptions beyond one-line gallery blurbs.
- Videos of the Official Xbox, Melvin, Zen Garden, Cerulean and AOE skins: none found.
- Pages that blocked automated fetching: BetaWiki, Neowin live site, WinCustomize, Softpedia, the Fandom wiki, and the geocities.ws mirror. Some were read through Wayback copies instead.
