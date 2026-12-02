"use client"

// iPod Shuffle Red Windows Media Player skin (Mediaworks, 2020), hand-ported from
// skins-src/ipod-shuffle-red/source/ipod shuffle red.wms: a (PRODUCT)RED 4th-generation iPod
// shuffle whose click wheel and top buttons are a mapped button group. No script, no art for
// hover or pressed states, so the buttons are invisible regions on the photo.
//
// Like the real screenless shuffle, the skin has no playlist, display or Open button: it plays
// whatever album is cued.
//
// Added: the album window (the playing album's info and cover), cut from the photo. With no
// display to click, the red face around the wheel shows or hides it.

import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Layer } from "@/components/wmp/layer"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"

const MAIN_W = 224
const MAIN_H = 208

type Album = { open: boolean; toggle: () => void }

export default function IpodShuffleRed({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  // Right of the shuffle, centred on it; on phones, under it.
  const albumAt = compact
    ? { x: origin.x + (MAIN_W - ALBUM_W) / 2, y: origin.y + MAIN_H + 6 }
    : { x: origin.x + MAIN_W + 8, y: origin.y + (MAIN_H - ALBUM_H) / 2 }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={MAIN_W} h={MAIN_H} label="iPod Shuffle Red player">
        {() => <MainView windowManager={windowManager} album={{ open: album, toggle: () => setAlbum(!album) }} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={ALBUM_W} h={ALBUM_H} label="Album">
          {() => <AlbumView onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}

function MainView({ windowManager, album }: { windowManager: SkinProps["windowManager"]; album: Album }) {
  const player = usePlayer()
  const body = assets.images["background.bmp"]
  return (
    <div style={{ position: "relative", width: MAIN_W, height: MAIN_H }}>
      {/* clippingColor="#FF00FF": the window is the iPod's outline, top buttons included. */}
      <Layer img={body} shaped />
      {/* Not in the original: the face around the wheel (the mapped regions sit above it) shows or
          hides the album window, as there is no display or title to click. */}
      <div
        title={album.open ? "Hide Album Info" : "Show Album Info"}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={album.toggle}
        style={{
          position: "absolute",
          inset: 0,
          clipPath: body.region ? `path('${body.region}')` : undefined,
          cursor: "pointer",
          pointerEvents: "auto",
        }}
      />
      {/* Plain buttonelements (always enabled) with only a mappingImage: no feedback art. */}
      <ButtonGroup
        map={assets.maps["map.bmp"]}
        elements={[
          // The ▶❚❚ centre button is split: ▶ half plays, ❚❚ half pauses.
          { color: "00ff00", tooltip: "Play", onClick: player.play },
          { color: "0000ff", tooltip: "Pause", onClick: player.pause },
          // The left bump on the top edge (the real VoiceOver button).
          { color: "007f7f", tooltip: "Stop", onClick: player.stop },
          { color: "00ffff", tooltip: "Next", onClick: player.next },
          { color: "ff7f00", tooltip: "Previous", onClick: player.previous },
          // The wheel's volume marks are window buttons: − minimizes, ＋ returns to full mode.
          { color: "ff0000", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "ffff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          // The right bump (the real power switch).
          { color: "7f7f7f", tooltip: "Close", onClick: windowManager.close },
        ]}
      />
    </div>
  )
}
