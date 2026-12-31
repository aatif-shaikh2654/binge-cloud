import {
  addToHistory as apiAddToHistory,
  removeFromHistory as apiRemoveFromHistory,
} from "@/features/history/services/history.service";
import { del, get, set } from "idb-keyval";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface HistoryItem {
  id: number;
  media_type: "movie" | "tv" | "anime";
  title: string;
  poster_path: string;
  backdrop_path: string;
  server: string;
  season?: number;
  episode?: number;
  watchedAt: number;
  currentTime?: number;
  duration?: number;
  watchedEpisodes?: string[];
}

export function getEpisodeKey(
  mediaType: "tv" | "anime",
  episode: number,
  season?: number,
): string {
  if (mediaType === "anime") return `ep${episode}`;
  return `s${season ?? 1}e${episode}`;
}

export function isEpisodeWatched(
  item: HistoryItem | undefined,
  episode: number,
  season?: number,
): boolean {
  if (!item) return false;
  if (item.media_type === "movie") return false;
  const key = getEpisodeKey(item.media_type, episode, season);
  if (item.watchedEpisodes?.includes(key)) return true;
  const isCurrent =
    item.media_type === "anime"
      ? item.episode === episode
      : item.season === season && item.episode === episode;
  return isCurrent && hasFinishedEpisode(item);
}

const CONTINUE_WATCHING_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export function isContinueWatching(item: HistoryItem, now = Date.now()): boolean {
  if (now - item.watchedAt > CONTINUE_WATCHING_WINDOW_MS) return false;
  return !(item.media_type === "movie" && hasFinishedEpisode(item));
}

// Share of the runtime after which an episode counts as watched (end credits are skipped often).
const WATCHED_THRESHOLD = 0.85;

function hasFinishedEpisode(item: HistoryItem): boolean {
  return (
    !!item.currentTime &&
    !!item.duration &&
    item.currentTime / item.duration >= WATCHED_THRESHOLD
  );
}

function historyEpisodeKey(item: HistoryItem): string | null {
  if (!item.episode || item.media_type === "movie") return null;
  return getEpisodeKey(item.media_type, item.episode, item.season);
}

function isLaterEpisode(next: HistoryItem, prev: HistoryItem): boolean {
  const nextSeason = next.season ?? 0;
  const prevSeason = prev.season ?? 0;
  if (nextSeason !== prevSeason) return nextSeason > prevSeason;
  return (next.episode ?? 0) > (prev.episode ?? 0);
}

interface HistoryState {
  history: HistoryItem[];
  setHistory: (items: HistoryItem[]) => void;
  addToHistory: (item: HistoryItem, options?: { syncServer?: boolean }) => void;
  removeFromHistory: (id: number, media_type: string) => void;
  clearHistory: () => void;
}

// Custom storage for IndexedDB using idb-keyval
const idbStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof indexedDB === "undefined") return null;
    const isClient = typeof document !== "undefined";
    const isLoggedIn = isClient && document.cookie.includes("token=");
    if (isLoggedIn) {
      return null;
    }
    const value = await get(name);
    return value ? JSON.stringify(value) : null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof indexedDB === "undefined") return;
    const isClient = typeof document !== "undefined";
    const isLoggedIn = isClient && document.cookie.includes("token=");
    if (isLoggedIn) {
      await del(name);
      return;
    }
    await set(name, JSON.parse(value));
  },
  removeItem: async (name: string): Promise<void> => {
    if (typeof indexedDB === "undefined") return;
    await del(name);
  },
};

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      history: [],
      setHistory: (items) => set({ history: items }),
      addToHistory: (item, options) => {
        let finalMergedItem: HistoryItem = item;
        set((state) => {
          const existingItem = state.history.find(
            (h) => h.id === item.id && h.media_type === item.media_type,
          );

          const mergedItem: HistoryItem = { ...item };
          const watchedSet = new Set<string>(existingItem?.watchedEpisodes || []);

          if (existingItem) {
            const isSameEpisode =
              item.media_type === "anime"
                ? existingItem.episode === item.episode
                : item.media_type === "tv"
                ? existingItem.season === item.season && existingItem.episode === item.episode
                : true;

            if (isSameEpisode) {
              if (mergedItem.currentTime === undefined && existingItem.currentTime !== undefined) {
                mergedItem.currentTime = existingItem.currentTime;
              }
              if (mergedItem.duration === undefined && existingItem.duration !== undefined) {
                mergedItem.duration = existingItem.duration;
              }
            } else {
              // Leaving an episode marks it watched if finished or if the user advanced on a non-tracking server.
              const leftKey = historyEpisodeKey(existingItem);
              const finished = hasFinishedEpisode(existingItem);
              const movedOnWithoutTracking =
                existingItem.duration === undefined &&
                isLaterEpisode(item, existingItem);
              if (leftKey && (finished || movedOnWithoutTracking)) {
                watchedSet.add(leftKey);
              }
            }
          }

          const currentKey = historyEpisodeKey(mergedItem);
          if (currentKey && hasFinishedEpisode(mergedItem)) {
            watchedSet.add(currentKey);
          }

          if (item.watchedEpisodes?.length) {
            for (const epKey of item.watchedEpisodes) {
              watchedSet.add(epKey);
            }
          }

          if (watchedSet.size > 0) {
            mergedItem.watchedEpisodes = Array.from(watchedSet);
          }

          finalMergedItem = mergedItem;

          // Remove existing item if it exists (check both id and media_type)
          const filteredHistory = state.history.filter(
            (h) => !(h.id === item.id && h.media_type === item.media_type),
          );
          // Add new item and sort by watchedAt descending
          const newHistory = [mergedItem, ...filteredHistory].sort(
            (a, b) => b.watchedAt - a.watchedAt,
          );
          return {
            history: newHistory,
          };
        });
        if (
          (options?.syncServer ?? true) &&
          typeof document !== "undefined" &&
          document.cookie.includes("token=")
        ) {
          apiAddToHistory(finalMergedItem).catch(() => {
            /* ignore error */
          });
        }
      },
      removeFromHistory: (id, media_type) => {
        set((state) => ({
          history: state.history.filter(
            (h) => !(h.id === id && h.media_type === media_type),
          ),
        }));
        if (
          typeof document !== "undefined" &&
          document.cookie.includes("token=")
        ) {
          apiRemoveFromHistory(id, media_type).catch(() => {
            /* ignore error */
          });
        }
      },
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "binge-watch-history",
      storage: createJSONStorage(() => idbStorage),
    },
  ),
);
