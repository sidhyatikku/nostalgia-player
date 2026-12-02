import { CATALOG as SKINS } from "@/components/skins/catalog"
import { SITE_DESCRIPTION, SITE_NAME, SITE_REPO, SITE_URL, skinUrl } from "@/lib/site"

export const dynamic = "force-static"

/** /llms.txt (llmstxt.org): what the site is, how it works, and a link to every skin. */
export function GET() {
  const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is a single-page web app. The home screen is a grid of skins; opening one puts that Windows Media Player skin on screen, hand-ported to React from the original .wmz file (its layout, JScript, bitmaps, sounds, animations and hidden features). Every skin's playlist doubles as the music library: browse artists, then albums, then songs, view an album's details and cover, or shuffle the whole library. Songs play as 30-second Deezer previews. The equalizer and visualizations work on the real audio. It is a non-commercial fan preservation project; the original skins belong to their creators (TheSkinsFactory, Microsoft and others).

## Pages

- [Home: all skins](${SITE_URL}/): the skin-select grid
${SKINS.map((s) => `- [${s.title}](${skinUrl(s.id)}): ${s.author}, ${s.year}`).join("\n")}

## Source

- [GitHub repository](${SITE_REPO}): Next.js, React, TypeScript
- [Porting a skin](${SITE_REPO}/blob/main/docs/porting-a-skin.md): how a .wmz skin is imported and hand-ported
- [The album window](${SITE_REPO}/blob/main/docs/album-window.md)
- [Skin history](${SITE_REPO}/blob/main/docs/skin-history.md): release history and documented easter eggs
`
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
