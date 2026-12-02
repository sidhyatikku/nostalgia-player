"use client"

// player.currentMedia.setItemInfo("UserRating", v) / getItemInfo("UserRating"). WMP kept ratings
// in the media library (0 = unrated, 1-99; the star buttons write 1, 25, 50, 75, 99 or the
// TheSkinsFactory template's 10, 40, 60, 80, 99). Two stores exist, kept apart because skins
// already saved ratings in them:
// - useUserRating: one global preference per song, shared by every skin (the 2005 template).
// - useRatingMap: one skin preference holding a song id -> rating map (NVIDIA Reactor).

import { useCallback } from "react"
import { usePref } from "./prefs"

/** The template's star values (rateSong(10 | 40 | 60 | 80 | 99)) and tooltips. */
export const RATE_VALUES = [10, 40, 60, 80, 99] as const
export const STAR_TIPS = ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"] as const

/** getVisRating(): Math.round(UserRating * 0.05) stars (10 -> 1 ... 99 -> 5). */
export const starsOf = (rating: number) => Math.round(rating * 0.05)

/** One song's UserRating in the global store: [rating, setRating]. No song: 0, and setting does nothing. */
export function useUserRating(songId: string | undefined) {
  const [raw, set] = usePref("_global", `userRating:${songId ?? "-"}`, "0")
  return [Number(raw) || 0, (v: number) => songId && set(String(v))] as const
}

/** Ratings kept in one skin preference (`key`, a JSON map of song id -> rating). */
export function useRatingMap(skinId: string, key = "userRatings") {
  const [raw, set] = usePref(skinId, key, "{}")
  let map: Record<string, number> = {}
  try {
    map = JSON.parse(raw) as Record<string, number>
  } catch {}
  const rate = useCallback(
    (songId: string, value: number) => {
      let cur: Record<string, number> = {}
      try {
        cur = JSON.parse(raw) as Record<string, number>
      } catch {}
      set(JSON.stringify({ ...cur, [songId]: value }))
    },
    [raw, set],
  )
  return {
    /** UserRating, 0 = not rated. */
    get: (songId: string | undefined) => (songId ? (map[songId] ?? 0) : 0),
    rate,
  }
}
