"use client";

import { FORMAT_LABEL, STATUS_LABEL } from "@/features/anime/constants/anilist";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { type AniListMedia } from "@/features/anime/types/anilist";
import { type MediaType } from "@/shared/types/common";
import GenreBadge from "@/features/media/components/GenreBadge";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Bookmark, Play, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { FaPlay } from "react-icons/fa";
import { toast } from "sonner";

interface AnimeCardProps {
  anime: AniListMedia;
  badge?: string;
  disableHoverCard?: boolean;
}

const AnimeCard: React.FC<AnimeCardProps> = ({ anime, badge, disableHoverCard }) => {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const { toggleWatchlist, isInWatchlist } = useWatchlistStore();
  const { handleWatchClick } = useWatchNavigation();
  const history = useHistoryStore((state) => state.history);

  const tmdbType: MediaType = "anime";
  const inWatchlist = isInWatchlist(anime.id, tmdbType);

  const handleWatchlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist({
      ...anime,
      media_type: tmdbType,
      title:
        anime.title.english ||
        anime.title.romaji ||
        anime.title.native ||
        "Unknown",
    });
    if (inWatchlist) {
      toast.error(`Removed from Watchlist`);
    } else {
      toast.success(`Added to Watchlist`);
    }
  };

  const title =
    anime.title.english ||
    anime.title.romaji ||
    anime.title.native ||
    "Unknown";
  const format = anime.format
    ? (FORMAT_LABEL[anime.format] ?? anime.format)
    : null;
  const status = anime.status
    ? (STATUS_LABEL[anime.status] ?? anime.status)
    : null;
  const year = anime.seasonYear;

  const historyItem = history.find(
    (h) => h.id === Number(anime.id) && h.media_type === "anime",
  );

  const isResumable = !!historyItem;
  const progressPercent =
    historyItem?.currentTime && historyItem?.duration && historyItem.duration > 0
      ? Math.min(
          100,
          Math.max(0, (historyItem.currentTime / historyItem.duration) * 100),
        )
      : 0;
  const isMovie = anime.format === "MOVIE";

  const watchUrl = isResumable
    ? `/anime/watch?id=${anime.id}${
        historyItem.episode ? `&ep=${historyItem.episode}` : ""
      }${historyItem.server ? `&server=${historyItem.server}` : ""}`
    : `/anime/watch?id=${anime.id}`;

  const resumeText = isResumable
    ? `Resume Ep ${historyItem.episode}`
    : "Play Now";

  const coverSrc = anime.coverImage.extraLarge || anime.coverImage.large;

  const latestEpisode = anime.nextAiringEpisode
    ? anime.nextAiringEpisode.episode - 1
    : anime.episodes;

  const hasNoEpisodes = !latestEpisode || latestEpisode <= 0;

  return (
    <div
      className={cn(
        "relative w-full transition-all duration-300",
        isHovered ? "z-150" : "z-10",
      )}
      onMouseEnter={() => {
        setIsHovered(true);
        router.prefetch(`/anime/detail?id=${anime.id}`);
      }}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link
        href={`/anime/detail?id=${anime.id}`}
        className="group flex flex-col gap-3 cursor-pointer"
      >
        <div className="relative aspect-2/3 w-full overflow-hidden rounded-xl border border-white/5 bg-white/5 transition-all duration-500 group-hover:border-white/20">
          {coverSrc ? (
            <Image
              src={coverSrc}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="absolute inset-0 bg-white/5 flex items-center justify-center">
              <span className="text-white/20 text-xs">No Image</span>
            </div>
          )}

          {/* Play overlay */}
          {!hasNoEpisodes && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 bg-black/40 backdrop-blur-[2px] z-20">
              <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.6)] transform scale-50 group-hover:scale-100 transition-all duration-500 ease-out">
                <FaPlay className="text-white text-xl ml-1" />
              </div>
            </div>
          )}

          {/* Latest Episode/Movie Badge + Relation Badge */}
          <div className="absolute top-2 left-3 right-3 flex items-center justify-between gap-1.5 z-10 pointer-events-none">
            <div className="flex items-center gap-1.5">
              {isMovie ? (
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">
                  Movie
                </span>
              ) : (
                latestEpisode != null &&
                latestEpisode > 0 && (
                  <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">
                    EP {latestEpisode}
                  </span>
                )
              )}
              {badge && (
                <span className="bg-black/75 backdrop-blur-md border border-white/15 text-blue-300 text-[9px] font-black px-1.5 py-0.5 rounded tracking-wider uppercase">
                  {badge}
                </span>
              )}
            </div>
            {inWatchlist && (
              <span className="bg-black/70 backdrop-blur-md border border-white/15 text-blue-400 p-1 rounded">
                <Bookmark className="w-2.5 h-2.5 fill-blue-400" />
              </span>
            )}
          </div>

          {isResumable && (
            <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
              <span className="bg-black/75 backdrop-blur-md border border-white/15 text-emerald-400 text-[9px] font-black px-1.5 py-0.5 rounded tracking-wider uppercase">
                {historyItem?.episode ? `EP ${historyItem.episode}` : "Watched"}
              </span>
            </div>
          )}

          {progressPercent > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15 z-10 pointer-events-none">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-0.5 px-1">
          <h3 className="text-sm font-bold text-white line-clamp-1">{title}</h3>
          <p className="text-[11px] font-medium text-white/40 tracking-tight">
            {[year, status].filter(Boolean).join(" • ")}
          </p>
        </div>
      </Link>

      {/* Hover detail card */}
      {isHovered && !disableHoverCard && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] bg-card rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-300 animate-in zoom-in-95 duration-200"
          style={{ transformOrigin: "center" }}
        >
          {/* Banner / cover preview */}
          <Link
            href={`/anime/detail?id=${anime.id}`}
            className="relative h-[200px] block overflow-hidden"
          >
            <Image
              src={anime.bannerImage || coverSrc || ""}
              alt={title}
              fill
              sizes="320px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-card via-card/40 to-transparent" />

            {isMovie ? (
              <div className="absolute top-2.5 left-3 z-30">
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">
                  Movie
                </span>
              </div>
            ) : (
              latestEpisode != null &&
              latestEpisode > 0 && (
                <div className="absolute top-2.5 left-3 z-30">
                  <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded tracking-wider uppercase">
                    EP {latestEpisode}
                  </span>
                </div>
              )
            )}
          </Link>

          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {hasNoEpisodes ? (
                  <Button
                    variant="glass"
                    size="sm"
                    className="gap-2 px-3 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    Upcoming
                  </Button>
                ) : (
                  <Link href={watchUrl} onClick={handleWatchClick}>
                    <Button
                      variant={isResumable ? "premiumBlue" : "premium"}
                      size="sm"
                      className="gap-2 px-3"
                    >
                      {isResumable ? (
                        <Play className="w-3! h-3! fill-current" />
                      ) : (
                        <FaPlay className="w-3! h-3!" />
                      )}
                      {resumeText}
                    </Button>
                  </Link>
                )}
                <Button
                  variant={inWatchlist ? "premium" : "glass"}
                  size="icon-sm"
                  className={cn(
                    "size-9",
                    inWatchlist && "bg-white text-black hover:bg-white/90",
                  )}
                  onClick={handleWatchlistToggle}
                >
                  {inWatchlist ? (
                    <Bookmark className="w-3! h-3! fill-black" />
                  ) : (
                    <Plus className="w-3! h-3!" />
                  )}
                </Button>
              </div>
            </div>
            <Link
              href={`/anime/detail?id=${anime.id}`}
              className="block cursor-pointer! space-y-3"
            >
              <div className="flex items-center gap-2 flex-wrap">
                {anime.averageScore != null && (
                  <span className="text-green-500 font-black text-xs uppercase tracking-wider">
                    {anime.averageScore}% Score
                  </span>
                )}
                {year && (
                  <span className="text-white/40 text-[10px] font-bold border border-white/10 px-1.5 py-0.5 rounded uppercase">
                    {year}
                  </span>
                )}
                {format && (
                  <span className="text-white/40 text-[10px] font-bold border border-white/10 px-1.5 py-0.5 rounded uppercase">
                    {format}
                  </span>
                )}
              </div>

              <h3 className="text-base font-black text-white leading-tight truncate hover:text-blue-500 transition-colors">
                {title}
              </h3>

              {anime.genres.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {anime.genres.slice(0, 3).map((g) => (
                    <GenreBadge key={g} name={g} />
                  ))}
                </div>
              )}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnimeCard;
