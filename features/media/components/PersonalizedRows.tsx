"use client";

import AnimeSlider from "@/features/anime/components/AnimeSlider";
import {
  getAnimeByGenre,
  getAnimeDetails,
} from "@/features/anime/services/anilist.service";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import MediaSlider from "@/features/media/components/MediaSlider";
import {
  discoverMedia,
  getMediaDetails,
  getSimilarMedia,
} from "@/features/media/services/all.service";
import { getAiRecommendations } from "@/features/recommendations/services/recommendations.service";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { useAuth } from "@/shared/providers/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import React, { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Personalized home rows: "Because you love" (AI picks when logged in, otherwise top genres
 * across recent history), or "Inspired by" from the watchlist when there is no history yet.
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

  // Recent history drives the row: the most-watched kind (movie / tv / anime) and its top genres
  const recentHistory = history.slice(0, 12);
  const historyKey = recentHistory.map((h) => `${h.media_type}:${h.id}`).join(",");
  const watchlistKey = watchlist.map((w) => `${w.media_type}:${w.id}`).join(",");

  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: aiData, isPending: isAiPending } = useQuery({
    queryKey: ["ai-recommendations", user?.id, historyKey, watchlistKey],
    queryFn: getAiRecommendations,
    enabled: isClient && !!user,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
  const useAiRow = !!user && !!aiData && aiData.items.length > 0;
  const aiSettled = !isAuthLoading && (!user || !isAiPending);

  const { data: becauseWatchedData } = useQuery({
    queryKey: ["because-you-watched", historyKey],
    queryFn: async () => {
      if (recentHistory.length === 0) return null;

      const counts = { movie: 0, tv: 0, anime: 0 };
      recentHistory.forEach((h) => counts[h.media_type]++);
      const kind = (Object.keys(counts) as (keyof typeof counts)[]).reduce(
        (a, b) => (counts[b] > counts[a] ? b : a),
      );
      const items = recentHistory.filter((h) => h.media_type === kind);
      const watchedIds = new Set(
        history.filter((h) => h.media_type === kind).map((h) => h.id),
      );

      // Score each genre by how often it shows up, giving recent titles more weight
      const scores = new Map<string, { score: number; id?: number }>();
      const addGenre = (name: string, weight: number, id?: number) => {
        const prev = scores.get(name);
        scores.set(name, { score: (prev?.score ?? 0) + weight, id });
      };

      if (kind === "anime") {
        const details = await Promise.all(
          items.map((h) => getAnimeDetails(h.id).catch(() => null)),
        );
        details.forEach((d, i) =>
          d?.genres?.forEach((g) => addGenre(g, items.length - i)),
        );
      } else {
        const details = await Promise.all(
          items.map((h) => getMediaDetails(h.id, kind).catch(() => null)),
        );
        details.forEach((d, i) =>
          d?.genres?.forEach((g) => addGenre(g.name, items.length - i, g.id)),
        );
      }

      const topGenres = [...scores.entries()]
        .sort((a, b) => b[1].score - a[1].score)
        .slice(0, 2);
      if (topGenres.length === 0) return null;
      const genreNames = topGenres.map(([name]) => name);

      if (kind === "anime") {
        const recs = await getAnimeByGenre(genreNames, items[0].id, 1, 24);
        return {
          kind: "anime" as const,
          genres: genreNames,
          genreParams: genreNames,
          items: (recs.media || [])
            .filter((m) => !watchedIds.has(Number(m.id)))
            .slice(0, 18),
        };
      }

      const res = await discoverMedia(kind, {
        with_genres: topGenres.map(([, g]) => g.id).join(","),
        sort_by: "popularity.desc",
        "vote_count.gte": 100,
      });
      return {
        kind,
        genres: genreNames,
        genreParams: topGenres.map(([, g]) => String(g.id)),
        items: (res.results || [])
          .filter((m) => !watchedIds.has(m.id))
          .slice(0, 18),
      };
    },
    enabled: isClient && recentHistory.length > 0 && aiSettled && !useAiRow,
    staleTime: 10 * 60 * 1000,
  });

  const becauseTitle = becauseWatchedData
    ? `Because you love ${becauseWatchedData.genres.join(" & ")}`
    : "";
  const becauseSeeAll = becauseWatchedData
    ? `/search?${new URLSearchParams({
        type: becauseWatchedData.kind,
        genres: becauseWatchedData.genreParams.join(","),
      })}`
    : undefined;

  // Recommendations from the first non-anime watchlist item if history is empty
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
      {isClient && useAiRow && (
        aiData.kind === "anime" ? (
          <AnimeSlider title={`Because you love ${aiData.theme}`} anime={aiData.items} />
        ) : (
          <MediaSlider
            title={`Because you love ${aiData.theme}`}
            movies={aiData.items}
            media_type={aiData.kind}
            seeAllHref={null}
          />
        )
      )}

      {/* Personalized "Because You Watched" Row */}
      {isClient && !useAiRow && becauseWatchedData && becauseWatchedData.items.length > 0 && (
        becauseWatchedData.kind === "anime" ? (
          <AnimeSlider
            title={becauseTitle}
            anime={becauseWatchedData.items}
            seeAllHref={becauseSeeAll}
          />
        ) : (
          <MediaSlider
            title={becauseTitle}
            movies={becauseWatchedData.items}
            media_type={becauseWatchedData.kind}
            seeAllHref={becauseSeeAll}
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
