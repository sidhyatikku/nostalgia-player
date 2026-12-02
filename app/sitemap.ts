import type { MetadataRoute } from "next"
import { CATALOG as SKINS } from "@/components/skins/catalog"
import { SITE_URL, skinUrl } from "@/lib/site"

export const dynamic = "force-static"

/** The home screen, then each skin's own address. */
export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date()
  return [
    { url: `${SITE_URL}/`, lastModified: built, changeFrequency: "weekly", priority: 1 },
    ...SKINS.map((s) => ({ url: skinUrl(s.id), lastModified: built, changeFrequency: "monthly" as const, priority: 0.7 })),
  ]
}
