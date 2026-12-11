import { type TMDBSeason } from "@/features/media/types/tmdb";
import {
  type HistoryItem,
  useHistoryStore,
} from "@/features/history/store/useHistoryStore";

export interface TvEpisodeTarget {
  season: number;
  episode: number;
}

/**
 * Computes the adjacent TV episode across season boundaries.
 */
export function getAdjacentTvEpisode(
  seasons: TMDBSeason[] | undefined,
  currentSeason: number,
  currentEpisode: number,
  direction: -1 | 1,
): TvEpisodeTarget | null {
  if (!seasons || seasons.length === 0) {
    if (direction === -1 && currentEpisode > 1) {
      return { season: currentSeason, episode: currentEpisode - 1 };
    }
    return null;
  }

  // Sort standard seasons (>=1) first; include season 0 only if user is currently watching it
  const orderedSeasons = seasons
    .filter((s) => (currentSeason === 0 ? true : s.season_number > 0))
    .filter((s) => s.episode_count > 0)
    .sort((a, b) => a.season_number - b.season_number);

  const currentSeasonIdx = orderedSeasons.findIndex(
    (s) => s.season_number === currentSeason,
  );

  if (currentSeasonIdx === -1) {
    if (direction === -1 && currentEpisode > 1) {
      return { season: currentSeason, episode: currentEpisode - 1 };
    }
    return null;
  }

  const seasonObj = orderedSeasons[currentSeasonIdx];

  if (direction === 1) {
    if (currentEpisode < seasonObj.episode_count) {
      return { season: currentSeason, episode: currentEpisode + 1 };
    }
    const nextSeason = orderedSeasons[currentSeasonIdx + 1];
    if (nextSeason) {
      return { season: nextSeason.season_number, episode: 1 };
    }
    return null;
  }

  // direction === -1
  if (currentEpisode > 1) {
    return { season: currentSeason, episode: currentEpisode - 1 };
  }
  const prevSeason = orderedSeasons[currentSeasonIdx - 1];
  if (prevSeason) {
    return {
      season: prevSeason.season_number,
      episode: prevSeason.episode_count,
    };
  }
  return null;
}

/**
 * Saves progress locally, then sends it via navigator.sendBeacon so it survives the tab closing.
 */
export function flushHistoryBeacon(item: HistoryItem) {
  useHistoryStore.getState().addToHistory(item, { syncServer: false });
  // Send the merged entry so episodes marked watched by the store reach the server too
  const merged =
    useHistoryStore
      .getState()
      .history.find(
      (h) => h.id === item.id && h.media_type === item.media_type,
    ) ?? item;

  if (
    typeof navigator === "undefined" ||
    typeof navigator.sendBeacon !== "function" ||
    typeof document === "undefined" ||
    !document.cookie.includes("token=")
  ) {
    return;
  }

  try {
    const blob = new Blob([JSON.stringify(merged)], {
      type: "application/json",
    });
    navigator.sendBeacon("/api/history", blob);
  } catch {
    // Ignore beacon failures on unload
  }
}
