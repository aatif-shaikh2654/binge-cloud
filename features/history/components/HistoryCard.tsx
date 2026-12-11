"use client";

import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { getMediaDetails } from "@/features/media/services/all.service";
import { getAnimeDetails } from "@/features/anime/services/anilist.service";
import { HistoryItem, useHistoryStore } from "@/features/history/store/useHistoryStore";
import { type AniListMediaDetail } from "@/features/anime/types/anilist";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { useQuery } from "@tanstack/react-query";
import { Info, Play, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo } from "react";

interface HistoryCardProps {
  item: HistoryItem;
}

const HistoryCard: React.FC<HistoryCardProps> = ({ item }) => {
  const { removeFromHistory } = useHistoryStore();
  const { handleWatchClick } = useWatchNavigation();

  const isAnime = item.media_type === "anime";
  const isTv = item.media_type === "tv";

  const { data: realTimeDetails } = useQuery({
    queryKey: ["realTimeDetails", item.media_type, item.id],
    queryFn: async () => {
      if (isAnime) {
        return getAnimeDetails(item.id);
      } else if (isTv) {
        return getMediaDetails(item.id, "tv");
      }
      return null;
    },
    enabled: isAnime || isTv,
    staleTime: 5 * 60 * 1000,
  });

  const latestAiredEp = useMemo(() => {
    if (isAnime) {
      const details = realTimeDetails as AniListMediaDetail | null;
      if (details) {
        return details.nextAiringEpisode
          ? `${details.nextAiringEpisode.episode - 1}`
          : `${details.episodes}`;
      }
      return null;
    } else if (isTv) {
      const details = realTimeDetails as TMDBMovie | null;
      if (details?.last_episode_to_air) {
        return `S${details.last_episode_to_air.season_number} E${details.last_episode_to_air.episode_number}`;
      }
      return null;
    }
    return null;
  }, [isAnime, isTv, realTimeDetails]);

  const detailUrl = `/${item.media_type}/detail?id=${item.id}`;

  const watchUrl =
    item.media_type === "anime"
      ? `/anime/watch?id=${item.id}${item.episode ? `&ep=${item.episode}` : ""}${item.server ? `&server=${item.server}` : ""}`
      : `/${item.media_type}/watch?id=${item.id}${item.server ? `&server=${item.server}` : ""}${item.season ? `&season=${item.season}` : ""}${item.episode ? `&episode=${item.episode}` : ""}`;

  const imageSrc =
    item.backdrop_path?.startsWith("http") || item.poster_path?.startsWith("http")
      ? item.backdrop_path || item.poster_path
      : `https://image.tmdb.org/t/p/w500${item.backdrop_path || item.poster_path}`;

  const progress =
    item.currentTime && item.duration
      ? Math.min(100, Math.max(0, (item.currentTime / item.duration) * 100))
      : 0;

  const typeLabel = isTv ? "Series" : isAnime ? "Anime" : "Movie";
  const episodeLabel = isTv
    ? `S${item.season} · E${item.episode}`
    : isAnime && item.episode
      ? `Episode ${item.episode}`
      : null;

  return (
    <div className="group relative w-full flex flex-col gap-2.5">
      {/* Artwork (always dark: overlays sit on the image) */}
      <div className="dark relative w-full aspect-video rounded-lg overflow-hidden bg-muted ring-0 ring-primary transition-shadow duration-300 group-hover:ring-2">
        <Link href={watchUrl} onClick={handleWatchClick} className="absolute inset-0" aria-label={`Resume ${item.title}`}>
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="size-12 rounded-full bg-primary flex items-center justify-center">
              <Play className="size-5 text-white fill-white ml-0.5" />
            </span>
          </span>
        </Link>

        {latestAiredEp && (
          <span className="absolute top-2.5 left-2.5 bg-green-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded pointer-events-none">
            New: {latestAiredEp.startsWith("S") ? latestAiredEp : `EP ${latestAiredEp}`}
          </span>
        )}

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          <Link
            href={detailUrl}
            title="Details"
            aria-label="Details"
            className="size-8 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-black/90 transition-colors"
          >
            <Info className="size-4" />
          </Link>
          <button
            onClick={(e) => {
              e.preventDefault();
              removeFromHistory(item.id, item.media_type);
            }}
            title="Remove from history"
            aria-label="Remove from history"
            className="size-8 rounded-lg bg-black/70 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/25">
            <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      {/* Title + meta below the artwork */}
      <Link href={watchUrl} onClick={handleWatchClick} className="flex items-start justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {item.title}
          </h3>
          <p className="text-xs text-muted-foreground">
            {[typeLabel, episodeLabel].filter(Boolean).join(" · ")}
          </p>
        </div>
        {progress > 0 && (
          <span className="text-xs font-semibold text-muted-foreground shrink-0">
            {Math.round(progress)}%
          </span>
        )}
      </Link>
    </div>
  );
};

export default HistoryCard;
