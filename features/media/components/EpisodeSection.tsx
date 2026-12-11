"use client";

import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { getSeasonDetails } from "@/features/media/services/all.service";
import { isEpisodeWatched, useHistoryStore } from "@/features/history/store/useHistoryStore";
import { type TMDBEpisode, type TMDBSeason } from "@/features/media/types/tmdb";
import EmptyState from "@/shared/components/feedback/EmptyState";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Check, Play, Star, Tv2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useState } from "react";
import { formatRuntime, getHistoryProgress } from "./DetailHero";

interface EpisodeSectionProps {
  tvId: number;
  seasons: TMDBSeason[];
  nextEpisodeToAir?: {
    episode_number: number;
    season_number: number;
    air_date: string;
    name: string;
  } | null;
}

/* Shared by the TV and anime episode sections and their skeletons. */
export const EPISODE_SECTION_CLASS = "px-6 lg:px-20 py-6 md:py-8";
export const EPISODE_GRID_CLASS =
  "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-5 sm:gap-y-7";
export const EPISODE_CARD_CLASS = "group flex flex-row sm:flex-col gap-3 sm:gap-2.5 min-w-0";
export const EPISODE_THUMB_CLASS =
  "dark relative w-36 sm:w-full aspect-video shrink-0 rounded-lg overflow-hidden bg-muted ring-0 ring-primary transition-shadow duration-300 group-hover:ring-2";
export const SEASON_CHIP_ROW_CLASS =
  "flex items-center gap-2 overflow-x-auto pb-1 mb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
export const seasonChipClass = (active: boolean) =>
  cn(
    "h-9 px-4 rounded-lg text-sm font-semibold shrink-0 transition-colors cursor-pointer",
    active
      ? "bg-foreground text-background"
      : "bg-muted text-muted-foreground hover:text-foreground",
  );

/** Overlays shared by TV and anime episode thumbnails. */
export const EpisodeThumbOverlay: React.FC<{
  label: string;
  isCurrent: boolean;
  isWatched: boolean;
  progress: number;
}> = ({ label, isCurrent, isWatched, progress }) => (
  <>
    <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
      <span className="size-11 rounded-full bg-primary flex items-center justify-center">
        <Play className="size-4 text-white fill-white ml-0.5" />
      </span>
    </span>
    <span className="absolute top-2 left-2 bg-black/70 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
      {label}
    </span>
    {isCurrent ? (
      <span className="absolute top-2 right-2 bg-primary text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
        Continue
      </span>
    ) : isWatched ? (
      <span className="absolute top-2 right-2 bg-green-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
        <Check className="size-3 stroke-3" />
        Watched
      </span>
    ) : null}
    {progress > 0 && (
      <span className="absolute bottom-0 inset-x-0 h-1 bg-white/25">
        <span className="block h-full bg-primary" style={{ width: `${progress}%` }} />
      </span>
    )}
  </>
);

export const NextEpisodeNotice: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 mb-5 text-sm text-muted-foreground w-fit max-w-full shadow-sm">
    <CalendarClock className="size-5 text-primary shrink-0" />
    <span>{children}</span>
  </div>
);

export const EpisodeGridSkeleton: React.FC<{
  count?: number;
  /** TV episode cards show a two-line overview from sm up; anime cards don't */
  withOverview?: boolean;
}> = ({ count = 8, withOverview = true }) => (
  <div className={EPISODE_GRID_CLASS}>
    {[...Array(count)].map((_, i) => (
      <div key={i} className={EPISODE_CARD_CLASS}>
        <Skeleton className="w-36 sm:w-full aspect-video shrink-0 rounded-lg" />
        {/* Title (text-sm), meta line (text-xs), two-line overview from sm up */}
        <div className="flex-1 min-w-0 px-0.5">
          <div className="h-5 flex items-center">
            <Skeleton className="h-3.5 w-3/4 rounded" />
          </div>
          <div className="mt-0.5 h-4 flex items-center">
            <Skeleton className="h-2.5 w-1/3 rounded" />
          </div>
          {withOverview && (
            <div className="mt-1.5 hidden sm:flex flex-col">
              <div className="h-[19.5px] flex items-center">
                <Skeleton className="h-2.5 w-full rounded" />
              </div>
              <div className="h-[19.5px] flex items-center">
                <Skeleton className="h-2.5 w-2/3 rounded" />
              </div>
            </div>
          )}
        </div>
      </div>
    ))}
  </div>
);

const formatTMDBAiringDate = (airDateString: string) => {
  const date = new Date(airDateString);
  if (isNaN(date.getTime())) return airDateString;
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const EpisodeSection: React.FC<EpisodeSectionProps> = ({
  tvId,
  seasons,
  nextEpisodeToAir,
}) => {
  const params = useParams();
  const { history } = useHistoryStore();
  const { handleWatchClick } = useWatchNavigation();

  const historyItem = history.find(
    (h) => h.id === tvId && h.media_type === "tv",
  );

  const [selectedSeason, setSelectedSeason] = useState(() => {
    if (historyItem?.season != null) return historyItem.season; // != null handles season 0
    if (!seasons || seasons.length === 0) return 1;
    // Start on the first regular season rather than "Specials" (season 0)
    return (seasons.find((s) => s.season_number > 0) ?? seasons[0]).season_number;
  });

  const [prevHistorySeason, setPrevHistorySeason] = useState(
    historyItem?.season,
  );
  if (historyItem?.season !== prevHistorySeason) {
    setPrevHistorySeason(historyItem?.season);
    if (historyItem?.season != null) { // != null handles season 0
      setSelectedSeason(historyItem.season);
    }
  }

  const { data, isLoading } = useQuery({
    queryKey: ["episodes", tvId, selectedSeason],
    queryFn: () => getSeasonDetails(tvId, selectedSeason),
    enabled: !!tvId,
  });

  const mediaType = params.media_type as string;
  const episodes = data?.episodes || [];
  const watchUrl = (episode: TMDBEpisode) => {
    return `/${mediaType}/watch?id=${tvId}&season=${selectedSeason}&episode=${episode.episode_number}`;
  };
  // Specials go last in the season tabs
  const orderedSeasons = [
    ...seasons.filter((s) => s.season_number !== 0),
    ...seasons.filter((s) => s.season_number === 0),
  ];
  const seasonLabel = (n: number) => (n === 0 ? "Specials" : `Season ${n}`);
  const currentProgress = getHistoryProgress(historyItem);

  return (
    <section className={EPISODE_SECTION_CLASS}>
      <div className="flex items-end justify-between gap-4 mb-4">
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
          Episodes
        </h2>
        {!isLoading && episodes.length > 0 && (
          <span className="text-sm font-semibold text-muted-foreground shrink-0">
            {episodes.length} {episodes.length === 1 ? "episode" : "episodes"}
          </span>
        )}
      </div>

      {/* Season tabs */}
      {seasons.length > 1 && (
        <div role="tablist" aria-label="Seasons" className={SEASON_CHIP_ROW_CLASS}>
          {orderedSeasons.map((season) => (
            <button
              key={season.id}
              type="button"
              role="tab"
              aria-selected={selectedSeason === season.season_number}
              onClick={() => setSelectedSeason(season.season_number)}
              className={seasonChipClass(selectedSeason === season.season_number)}
            >
              {seasonLabel(season.season_number)}
            </button>
          ))}
        </div>
      )}

      {nextEpisodeToAir && (
        <NextEpisodeNotice>
          Next episode{" "}
          <span className="font-semibold text-foreground">
            S{nextEpisodeToAir.season_number} E{nextEpisodeToAir.episode_number}
            {nextEpisodeToAir.name ? ` · ${nextEpisodeToAir.name}` : ""}
          </span>{" "}
          airs{" "}
          <span className="font-semibold text-foreground">
            {formatTMDBAiringDate(nextEpisodeToAir.air_date)}
          </span>
        </NextEpisodeNotice>
      )}

      {isLoading ? (
        <EpisodeGridSkeleton />
      ) : episodes.length === 0 ? (
        <EmptyState
          size="inline"
          icon={Tv2}
          title="No episodes yet"
          description={`We couldn't find any episodes for ${seasonLabel(selectedSeason)} yet. Check back soon.`}
          className="rounded-xl border border-border bg-card"
        />
      ) : (
        <div className={EPISODE_GRID_CLASS}>
          {episodes.map((episode) => {
            const isCurrentlyWatching =
              historyItem?.season === selectedSeason &&
              historyItem?.episode === episode.episode_number;
            const isWatched = isEpisodeWatched(
              historyItem,
              episode.episode_number,
              selectedSeason,
            );
            const progress = isCurrentlyWatching
              ? isWatched
                ? 100
                : currentProgress
              : isWatched
                ? 100
                : 0;
            const runtime = formatRuntime(episode.runtime || 0);
            const airYear = episode.air_date ? new Date(episode.air_date).getFullYear() : null;

            return (
              <Link
                key={episode.id}
                href={watchUrl(episode)}
                onClick={handleWatchClick}
                className={EPISODE_CARD_CLASS}
              >
                <div
                  className={cn(
                    EPISODE_THUMB_CLASS,
                    isCurrentlyWatching && "ring-2",
                  )}
                >
                  {episode.still_path ? (
                    <Image
                      src={`${TMDB_IMAGE_BASE_URL}/w500${episode.still_path}`}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 144px, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="size-8 text-muted-foreground" />
                    </div>
                  )}
                  <EpisodeThumbOverlay
                    label={`E${episode.episode_number}`}
                    isCurrent={isCurrentlyWatching}
                    isWatched={isWatched}
                    progress={progress}
                  />
                </div>

                <div className="flex-1 min-w-0 px-0.5">
                  <h3
                    className={cn(
                      "text-sm font-semibold line-clamp-2 sm:line-clamp-1 transition-colors group-hover:text-primary",
                      isCurrentlyWatching ? "text-primary" : "text-foreground",
                    )}
                  >
                    {episode.name}
                  </h3>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                    <span>E{episode.episode_number}</span>
                    {runtime && <span>· {runtime}</span>}
                    {airYear && !isNaN(airYear) && <span>· {airYear}</span>}
                    {episode.vote_average > 0 && (
                      <span className="flex items-center gap-0.5 text-good font-semibold">
                        · <Star className="size-3 fill-current" />
                        {episode.vote_average.toFixed(1)}
                      </span>
                    )}
                  </p>
                  {episode.overview && (
                    <p className="mt-1.5 hidden sm:block text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {episode.overview}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default EpisodeSection;
