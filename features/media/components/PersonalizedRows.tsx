"use client";

import AnimeSlider from "@/features/anime/components/AnimeSlider";
import {
  getAnimeByGenre,
  getAnimeDetails,
} from "@/features/anime/services/anilist.service";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import MediaSlider from "@/features/media/components/MediaSlider";
import { getSimilarMedia } from "@/features/media/services/all.service";
import {
  openGlobalSearch,
  openMoodPicker,
} from "@/features/search/components/GlobalCommandPalette";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { useQuery } from "@tanstack/react-query";
import { Search, Sparkles, Wand2 } from "lucide-react";
import React, { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Renders a quick-discovery strip (Global Search + Mood Picker) and
 * personalized home rows based on the user's latest watched title and watchlist.
 */
const PersonalizedRows: React.FC = () => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const history = useHistoryStore((s) => s.history);
  const watchlist = useWatchlistStore((s) => s.watchlist);

  const anchorItem = history[0];

  const { data: becauseWatchedData } = useQuery({
    queryKey: [
      "because-you-watched",
      anchorItem?.media_type,
      anchorItem?.id,
    ],
    queryFn: async () => {
      if (!anchorItem) return null;
      if (anchorItem.media_type === "anime") {
        const details = await getAnimeDetails(anchorItem.id);
        if (!details?.genres?.length) return null;
        const recs = await getAnimeByGenre(
          details.genres.slice(0, 2),
          anchorItem.id,
          1,
          16,
        );
        return {
          kind: "anime" as const,
          title: anchorItem.title,
          items: recs.media || [],
        };
      }
      const res = await getSimilarMedia(anchorItem.id, anchorItem.media_type);
      return {
        kind: anchorItem.media_type,
        title: anchorItem.title,
        items: (res.results || []).slice(0, 18),
      };
    },
    enabled: isClient && !!anchorItem,
    staleTime: 10 * 60 * 1000,
  });

  // Also allow TMDB recommendations from the first non-anime watchlist item if history is empty
  const watchlistAnchor = !anchorItem
    ? watchlist.find((w) => w.media_type === "movie" || w.media_type === "tv")
    : undefined;

  const { data: watchlistRecData } = useQuery({
    queryKey: [
      "watchlist-recs",
      watchlistAnchor?.media_type,
      watchlistAnchor?.id,
    ],
    queryFn: async () => {
      if (!watchlistAnchor) return null;
      const type = watchlistAnchor.media_type === "tv" ? "tv" : "movie";
      const res = await getSimilarMedia(watchlistAnchor.id, type);
      return {
        kind: type,
        title: watchlistAnchor.title || watchlistAnchor.name || "Your Watchlist",
        items: (res.results || []).slice(0, 18),
      };
    },
    enabled: isClient && !anchorItem && !!watchlistAnchor,
    staleTime: 10 * 60 * 1000,
  });

  return (
    <>
      {/* Sleek Quick Discovery Bar */}
      <section className="px-6 lg:px-24 pt-4 pb-2">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-card/70 border border-white/10 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/15 border border-blue-500/25 shrink-0">
              <Sparkles className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-black text-white tracking-tight">
                Not sure what to watch next?
              </p>
              <p className="text-xs text-white/45 font-medium">
                Pick a mood for instant picks, or press Cmd/Ctrl+K to search Movies, Series &amp; Anime.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={openGlobalSearch}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white/80 hover:text-white transition-all cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-white/60" />
              <span>Quick Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[9px] font-black text-white/40">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={openMoodPicker}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition-all cursor-pointer active:scale-95"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Mood Picker</span>
            </button>
          </div>
        </div>
      </section>

      {/* Personalized "Because You Watched" Row */}
      {isClient && becauseWatchedData && becauseWatchedData.items.length > 0 && (
        becauseWatchedData.kind === "anime" ? (
          <AnimeSlider
            title={`Because You Watched ${becauseWatchedData.title}`}
            anime={becauseWatchedData.items}
          />
        ) : (
          <MediaSlider
            title={`Because You Watched ${becauseWatchedData.title}`}
            movies={becauseWatchedData.items}
            media_type={becauseWatchedData.kind}
          />
        )
      )}

      {/* Fallback Watchlist Recommendation Row when History is empty */}
      {isClient && watchlistRecData && watchlistRecData.items.length > 0 && (
        <MediaSlider
          title={`Inspired by ${watchlistRecData.title}`}
          movies={watchlistRecData.items}
          media_type={watchlistRecData.kind}
        />
      )}
    </>
  );
};

export default PersonalizedRows;
