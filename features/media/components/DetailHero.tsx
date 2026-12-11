"use client";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { fetchMovieLogo, getMovieVideos } from "@/features/media/services/all.service";
import { type HistoryItem, useHistoryStore } from "@/features/history/store/useHistoryStore";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { type MediaType } from "@/shared/types/common";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, ChevronDown, ChevronUp, ListVideo, Play, Plus, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FaPlay } from "react-icons/fa";
import { toast } from "sonner";
import HeroBackdrop from "./HeroBackdrop";
import GenreBadge from "@/features/media/components/GenreBadge";

/* ------------------------------------------------------------------ */
/* Building blocks shared with the anime detail hero                   */
/* ------------------------------------------------------------------ */

/** Section wrapper for the split hero: artwork right, info panel left. */
export const DETAIL_HERO_CLASS =
  "relative -mt-16 w-full overflow-hidden bg-background lg:min-h-[min(100vh,884px)] lg:flex lg:items-center";
export const DETAIL_HERO_PANEL_CLASS =
  "relative z-10 w-full max-w-2xl flex flex-col gap-4 px-6 lg:px-20 pt-[calc(34vh+4rem)] md:pt-[calc(42vh+4rem)] lg:pt-32 pb-8 lg:pb-16";

/** Vertical rhythm for slider rows on the detail pages (overrides BaseSwiperSlider's py). */
export const DETAIL_ROW_CLASS = "py-6! md:py-8!";

export const formatRuntime = (minutes: number) => {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
};

export const getHistoryProgress = (item?: HistoryItem) =>
  item?.currentTime && item.duration
    ? Math.min(100, Math.max(0, (item.currentTime / item.duration) * 100))
    : 0;

export const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export const HeroOverview: React.FC<{ text: string }> = ({ text }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 220;

  return (
    <div className="max-w-xl">
      <p
        className={cn(
          "text-sm lg:text-base text-muted-foreground font-medium leading-relaxed whitespace-pre-line",
          !expanded && "line-clamp-3",
        )}
      >
        {text}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
        >
          {expanded ? "Show less" : "Read more"}
          {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
      )}
    </div>
  );
};

interface HeroPlayLinkProps {
  href: string;
  onClick: React.MouseEventHandler<HTMLAnchorElement>;
  resumable: boolean;
  label: string;
}

export const HeroPlayLink: React.FC<HeroPlayLinkProps> = ({ href, onClick, resumable, label }) => (
  <Link
    href={href}
    onClick={onClick}
    className="h-12 px-8 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/30 hover:bg-blue-700 active:scale-[0.97] transition-all text-base flex items-center gap-2.5"
  >
    {resumable ? <Play className="size-5 fill-current" /> : <FaPlay className="size-4" />}
    {label}
  </Link>
);

export const HeroSecondaryButton: React.FC<{
  onClick: () => void;
  icon: React.ElementType;
  label: string;
}> = ({ onClick, icon: Icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="h-12 px-6 rounded-full bg-foreground/10 ring-1 ring-foreground/15 backdrop-blur-md text-foreground font-semibold hover:bg-foreground/20 active:scale-[0.97] transition-all text-base flex items-center gap-2.5 cursor-pointer"
  >
    <Icon className="size-5" />
    {label}
  </button>
);

export const HeroWatchlistButton: React.FC<{ inWatchlist: boolean; onClick: () => void }> = ({
  inWatchlist,
  onClick,
}) => (
  <Button
    variant="ghost"
    onClick={onClick}
    aria-label={inWatchlist ? "Remove from My List" : "Add to My List"}
    title={inWatchlist ? "Remove from My List" : "Add to My List"}
    className={cn(
      "size-12 rounded-full! ring-1 ring-foreground/15 backdrop-blur-md active:scale-95 transition-all",
      inWatchlist
        ? "bg-primary text-white hover:bg-blue-700 hover:text-white"
        : "bg-foreground/10 text-foreground hover:bg-foreground/20",
    )}
  >
    {inWatchlist ? <Bookmark className="size-5 fill-current" /> : <Plus className="size-5" />}
  </Button>
);

/** Thin resume bar shown under the actions when there is saved progress. */
export const HeroResumeProgress: React.FC<{ progress: number; label?: string | null }> = ({
  progress,
  label,
}) => {
  if (progress <= 0) return null;
  return (
    <div className="flex items-center gap-3 w-full max-w-sm">
      <div className="h-1 flex-1 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
      </div>
      <span className="text-xs font-semibold text-muted-foreground shrink-0">
        {label ? `${label} · ` : ""}
        {Math.round(progress)}% watched
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */

interface DetailHeroProps {
  details: TMDBMovie;
  tmdbType: MediaType;
}

const DetailHero: React.FC<DetailHeroProps> = ({ details, tmdbType }) => {
  const { toggleWatchlist, isInWatchlist } = useWatchlistStore();
  const { handleWatchClick } = useWatchNavigation();
  const history = useHistoryStore((state) => state.history);

  const [videoKeys, setVideoKeys] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;
    const fetchVideo = async () => {
      try {
        const type = tmdbType === "tv" ? "tv" : "movie";
        const videos = await getMovieVideos(details.id, type);
        const youtubeVideos: { type: string; site: string; key: string }[] =
          videos.results?.filter(
            (v: { type: string; site: string; key: string }) =>
              v.site === "YouTube",
          ) || [];
        // Prioritise trailers, then teasers, then anything else
        const sorted = [
          ...youtubeVideos.filter((v) => v.type === "Trailer"),
          ...youtubeVideos.filter((v) => v.type === "Teaser"),
          ...youtubeVideos.filter(
            (v) => v.type !== "Trailer" && v.type !== "Teaser",
          ),
        ];
        if (sorted.length > 0 && isMounted) {
          setVideoKeys(sorted.map((v) => v.key));
        }
      } catch (error) {
        console.error("Error fetching video:", error);
      }
    };
    fetchVideo();
    return () => {
      isMounted = false;
    };
  }, [details.id, tmdbType]);

  // Title logo (shown in dark mode; most TMDB logos are light artwork)
  const { data: logoPath, isPending: isLogoPending } = useQuery({
    queryKey: ["media-logo", tmdbType, details.id],
    queryFn: async () => (await fetchMovieLogo(details.id, tmdbType)) ?? null,
    initialData: details.logo_path || undefined,
    staleTime: Infinity,
    enabled: !!details.id,
  });

  const inWatchlist = isInWatchlist(details.id, tmdbType);

  const historyItem = history.find(
    (h) => h.id === details.id && h.media_type === tmdbType,
  );

  const isResumable = !!historyItem;

  const handleWatchlistToggle = () => {
    toggleWatchlist({
      ...details,
      media_type: tmdbType,
      title: details.title || details.name,
    });
    if (inWatchlist) {
      toast.error(`Removed from Watchlist`);
    } else {
      toast.success(`Added to Watchlist`);
    }
  };

  const title = details.title || details.name || "";
  const releaseYear = new Date(
    details?.release_date || details?.first_air_date || "",
  ).getFullYear();
  const rating = details?.vote_average ? details.vote_average.toFixed(1) : null;
  const runtime = formatRuntime(details?.runtime || details?.episode_run_time?.[0] || 0);
  const isTv = tmdbType === "tv";
  const seasonCount = details.number_of_seasons ?? details.seasons?.filter((s) => s.season_number > 0).length;

  const watchUrl = isResumable
    ? `/${tmdbType}/watch?id=${details.id}${
        historyItem.server ? `&server=${historyItem.server}` : ""
      }${historyItem.season ? `&season=${historyItem.season}` : ""}${
        historyItem.episode ? `&episode=${historyItem.episode}` : ""
      }`
    : `/${tmdbType}/watch?id=${details.id}`;

  const resumeText = isResumable
    ? isTv
      ? `Resume S${historyItem.season} E${historyItem.episode}`
      : "Resume"
    : "Play";

  const showLogo = !!logoPath;

  return (
    <section className={DETAIL_HERO_CLASS}>
      <HeroBackdrop details={details} videoKeys={videoKeys} />

      <div className={DETAIL_HERO_PANEL_CLASS}>
        {/* Badge line */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
          <span className="bg-primary text-white px-2 py-0.5 rounded font-black tracking-wide">
            {isTv ? "SERIES" : "MOVIE"}
          </span>
          {details.status && (
            <span className="text-foreground/80">{details.status}</span>
          )}
        </div>

        {/* Title / logo */}
        <div className="min-h-[56px] lg:min-h-[96px] flex items-end">
          {showLogo && (
            <div className="relative hidden dark:block w-[220px] lg:w-[340px] aspect-3/1">
              <Image
                src={`${TMDB_IMAGE_BASE_URL}/original${logoPath}`}
                alt=""
                fill
                sizes="(max-width: 1024px) 220px, 340px"
                className="object-contain object-left-bottom animate-in fade-in duration-500"
                priority
              />
            </div>
          )}
          <h1
            className={cn(
              "text-4xl lg:text-6xl font-black text-foreground tracking-tight leading-[0.95] text-balance",
              showLogo && "dark:sr-only",
              isLogoPending && "dark:opacity-0",
            )}
          >
            {title}
          </h1>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-muted-foreground">
          {rating && (
            <span className="flex items-center gap-1.5 text-good font-black">
              <Star className="size-4 fill-current" />
              {rating}
            </span>
          )}
          {!isNaN(releaseYear) && <span>{releaseYear}</span>}
          {isTv
            ? !!seasonCount && (
                <span>
                  {seasonCount} {seasonCount === 1 ? "season" : "seasons"}
                </span>
              )
            : runtime && <span>{runtime}</span>}
          {isTv && details.number_of_episodes ? (
            <span>{details.number_of_episodes} episodes</span>
          ) : null}
          {details.genres && details.genres.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {details.genres.slice(0, 3).map((genre) => {
                const genreSlug = genre.name.toLowerCase().replace(/\s+/g, "-");
                const pathType = tmdbType === "movie" ? "movie" : "series";
                return (
                  <GenreBadge
                    key={genre.id}
                    name={genre.name}
                    href={`/${pathType}/${genreSlug}`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {details.tagline && (
          <p className="text-base font-semibold italic text-foreground/80 max-w-xl">
            {details.tagline}
          </p>
        )}

        {details.overview && <HeroOverview text={details.overview} />}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <HeroPlayLink
            href={watchUrl}
            onClick={handleWatchClick}
            resumable={isResumable}
            label={resumeText}
          />
          {isTv && details.seasons && details.seasons.length > 0 && (
            <HeroSecondaryButton
              onClick={() => scrollToSection("episodes")}
              icon={ListVideo}
              label="Episodes"
            />
          )}
          <HeroWatchlistButton inWatchlist={inWatchlist} onClick={handleWatchlistToggle} />
        </div>

        <HeroResumeProgress
          progress={getHistoryProgress(historyItem)}
          label={isTv && historyItem ? `S${historyItem.season} E${historyItem.episode}` : null}
        />
      </div>
    </section>
  );
};

export default DetailHero;
