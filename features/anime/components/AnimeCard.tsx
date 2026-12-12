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
import React, { useRef, useState } from "react";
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
  const prefetchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
        // Prefetch only once the pointer rests here; cards sliding under it during a swipe skip it
        prefetchTimeoutRef.current = setTimeout(
          () => router.prefetch(`/anime/detail?id=${anime.id}`),
          200,
        );
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        if (prefetchTimeoutRef.current) clearTimeout(prefetchTimeoutRef.current);
      }}
    >
      <Link
        href={`/anime/detail?id=${anime.id}`}
        className="group flex flex-col gap-2.5 cursor-pointer"
      >
        <div className="dark relative aspect-2/3 w-full overflow-hidden rounded-lg bg-muted ring-0 ring-primary transition-shadow duration-300 group-hover:ring-2">
          {coverSrc ? (
            <Image
              src={coverSrc}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 bg-foreground/5 flex items-center justify-center">
              <span className="text-muted-foreground text-xs">No Image</span>
            </div>
          )}

          {/* Play overlay */}
          {!hasNoEpisodes && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 bg-black/40 z-20">
              <div className="size-12 bg-primary rounded-full flex items-center justify-center">
                <FaPlay className="text-white text-base ml-0.5" />
              </div>
            </div>
          )}

          {/* Latest Episode/Movie Badge + Relation Badge */}
          <div className="absolute top-2 left-3 right-3 flex items-center justify-between gap-1.5 z-10 pointer-events-none">
            <div className="flex items-center gap-1.5">
              {isMovie ? (
                <span className="bg-red-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                  Movie
                </span>
              ) : (
                latestEpisode != null &&
                latestEpisode > 0 && (
                  <span className="bg-primary text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                    EP {latestEpisode}
                  </span>
                )
              )}
              {badge && (
                <span className="bg-black/75 text-blue-300 text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                  {badge}
                </span>
              )}
            </div>
            {inWatchlist && (
              <span className="bg-black/70 border border-foreground/15 text-blue-400 p-1 rounded">
                <Bookmark className="w-2.5 h-2.5 fill-blue-400" />
              </span>
            )}
          </div>

          {isResumable && (
            <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
              <span className="bg-black/75 border border-foreground/15 text-emerald-400 text-[9px] font-black px-1.5 py-0.5 rounded tracking-wider uppercase">
                {historyItem?.episode ? `EP ${historyItem.episode}` : "Watched"}
              </span>
            </div>
          )}

          {progressPercent > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-foreground/15 z-10 pointer-events-none">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-0.5 px-1">
          <h3 className="text-sm font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">{title}</h3>
          <p className="text-xs text-muted-foreground">
            {[year, status].filter(Boolean).join(" · ")}
          </p>
        </div>
      </Link>

      {/* Hover detail card */}
      {isHovered && !disableHoverCard && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] bg-popover text-popover-foreground border border-border rounded-xl overflow-hidden shadow-2xl z-300 animate-in zoom-in-95 duration-200"
          style={{ transformOrigin: "center" }}
        >
          {/* Banner / cover preview */}
          <Link
            href={`/anime/detail?id=${anime.id}`}
            className="dark relative aspect-video block overflow-hidden bg-black"
          >
            <Image
              src={anime.bannerImage || coverSrc || ""}
              alt={title}
              fill
              sizes="320px"
              className="object-cover"
            />

            {isMovie ? (
              <div className="absolute top-2.5 left-3 z-30">
                <span className="bg-red-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                  Movie
                </span>
              </div>
            ) : (
              latestEpisode != null &&
              latestEpisode > 0 && (
                <div className="absolute top-2.5 left-3 z-30">
                  <span className="bg-primary text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                    EP {latestEpisode}
                  </span>
                </div>
              )
            )}
          </Link>

          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {hasNoEpisodes ? (
                  <Button
                    variant="playSecondary"
                    size="sm"
                    className="h-9 gap-2 px-4 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    Upcoming
                  </Button>
                ) : (
                  <Link href={watchUrl} onClick={handleWatchClick}>
                    <Button
                      variant="play"
                      size="sm"
                      className="h-9 gap-2 px-4"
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
                  variant={inWatchlist ? "play" : "playSecondary"}
                  size="icon-sm"
                  className="size-9"
                  onClick={handleWatchlistToggle}
                >
                  {inWatchlist ? (
                    <Bookmark className="w-3! h-3! fill-current" />
                  ) : (
                    <Plus className="w-3! h-3!" />
                  )}
                </Button>
              </div>
            </div>
            <Link
              href={`/anime/detail?id=${anime.id}`}
              className="flex flex-col gap-2 cursor-pointer!"
            >
              <div className="flex items-center gap-2 flex-wrap">
                {anime.averageScore != null && (
                  <span className="text-good font-bold text-xs">
                    {anime.averageScore}% score
                  </span>
                )}
                {year && (
                  <span className="text-muted-foreground text-xs font-semibold">
                    {year}
                  </span>
                )}
                {format && (
                  <span className="text-muted-foreground text-xs font-semibold uppercase border border-border rounded px-1.5 py-px">
                    {format}
                  </span>
                )}
              </div>

              <h3 className="text-base font-black text-foreground leading-tight truncate hover:text-primary transition-colors">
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
