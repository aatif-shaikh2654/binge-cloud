"use client";

import { FORMAT_LABEL, STATUS_LABEL } from "@/features/anime/constants/anilist";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { type AniListMediaDetail } from "@/features/anime/types/anilist";
import { type MediaType } from "@/shared/types/common";
import { cn } from "@/shared/lib/utils";
import { ArrowLeft, ArrowRight, Clock, ListVideo, Star } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import GenreBadge from "@/features/media/components/GenreBadge";
import HeroBackdrop from "@/features/media/components/HeroBackdrop";
import {
  DETAIL_HERO_CLASS,
  DETAIL_HERO_PANEL_CLASS,
  HeroOverview,
  HeroPlayLink,
  HeroResumeProgress,
  HeroSecondaryButton,
  HeroWatchlistButton,
  getHistoryProgress,
  scrollToSection,
} from "@/features/media/components/DetailHero";

interface AnimeDetailHeroProps {
  details: AniListMediaDetail;
}

export const getAnimeTitle = (details: Pick<AniListMediaDetail, "title">) =>
  details.title.english || details.title.romaji || details.title.native || "Unknown";

export const cleanAnimeDescription = (description: string | null) =>
  description
    ? description
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : null;

const AnimeDetailHero: React.FC<AnimeDetailHeroProps> = ({ details }) => {
  const { handleWatchClick } = useWatchNavigation();
  const { toggleWatchlist, isInWatchlist } = useWatchlistStore();
  const history = useHistoryStore((state) => state.history);

  const tmdbType: MediaType = "anime";
  const inWatchlist = isInWatchlist(details.id, tmdbType);

  const historyItem = history.find(
    (h) => h.id === Number(details.id) && h.media_type === "anime",
  );

  const isResumable = !!historyItem;

  const title = getAnimeTitle(details);

  const handleWatchlistToggle = () => {
    toggleWatchlist({
      ...details,
      media_type: tmdbType,
      title: title,
    });
    if (inWatchlist) {
      toast.error(`Removed from Watchlist`);
    } else {
      toast.success(`Added to Watchlist`);
    }
  };

  const score =
    details.averageScore != null
      ? (details.averageScore / 10).toFixed(1)
      : null;
  const format = details.format
    ? (FORMAT_LABEL[details.format] ?? details.format)
    : null;
  const status = details.status
    ? (STATUS_LABEL[details.status] ?? details.status)
    : null;
  const cleanDescription = cleanAnimeDescription(details.description);
  const altTitle =
    details.title.english && details.title.romaji && details.title.romaji !== details.title.english
      ? details.title.romaji
      : null;

  const bgImage =
    details.bannerImage ||
    details.coverImage.extraLarge ||
    details.coverImage.large;
  const trailerKeys =
    details.trailer?.site?.toLowerCase() === "youtube" && details.trailer.id
      ? [details.trailer.id]
      : [];

  const latestEpisode = details.nextAiringEpisode
    ? details.nextAiringEpisode.episode - 1
    : details.episodes;
  const hasNoEpisodes = !latestEpisode || latestEpisode <= 0;

  const watchUrl = isResumable
    ? `/anime/watch?id=${details.id}${
        historyItem.episode ? `&ep=${historyItem.episode}` : ""
      }${historyItem.server ? `&server=${historyItem.server}` : ""}`
    : `/anime/watch?id=${details.id}`;

  const resumeText = isResumable ? `Resume Ep ${historyItem.episode}` : "Play";

  const [nowSec, setNowSec] = useState<number | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setNowSec(Math.floor(Date.now() / 1000)), 0);
    return () => clearTimeout(t);
  }, []);

  const airingCountdown = (() => {
    const airingAt = details.nextAiringEpisode?.airingAt;
    if (!airingAt || nowSec === null) return null;
    const secs = airingAt - nowSec;
    if (secs <= 0) return null;
    const days = Math.floor(secs / 86400);
    const hours = Math.floor((secs % 86400) / 3600);
    if (days > 0) return `Ep ${details.nextAiringEpisode?.episode} in ${days}d ${hours}h`;
    const mins = Math.floor((secs % 3600) / 60);
    return `Ep ${details.nextAiringEpisode?.episode} in ${hours}h ${mins}m`;
  })();

  const prequelEdge = details.relations?.edges.find(
    (e) => e.relationType === "PREQUEL" && e.node.type === "ANIME",
  );
  const sequelEdge = details.relations?.edges.find(
    (e) => e.relationType === "SEQUEL" && e.node.type === "ANIME",
  );

  return (
    <section className={DETAIL_HERO_CLASS}>
      <HeroBackdrop
        imageUrl={bgImage}
        alt={title}
        videoKeys={trailerKeys}
        imageClassName={details.bannerImage ? "object-center" : "object-top"}
      />

      <div className={DETAIL_HERO_PANEL_CLASS}>
        {/* Badge line */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
          <span className="bg-primary text-white px-2 py-0.5 rounded font-black tracking-wide">
            {format ? format.toUpperCase() : "ANIME"}
          </span>
          {status && (
            <span
              className={cn(
                details.status === "RELEASING" ? "text-good" : "text-foreground/80",
              )}
            >
              {status}
            </span>
          )}
          {airingCountdown && (
            <span className="inline-flex items-center gap-1 text-foreground/80">
              <Clock className="size-3.5" />
              {airingCountdown}
            </span>
          )}
        </div>

        {/* Title */}
        <div className="min-h-[56px] lg:min-h-[96px] flex flex-col justify-end gap-2">
          <h1 className="text-4xl lg:text-6xl font-black text-foreground tracking-tight leading-[0.95] text-balance line-clamp-3">
            {title}
          </h1>
          {altTitle && (
            <p className="text-sm lg:text-base font-semibold text-muted-foreground line-clamp-1">
              {altTitle}
            </p>
          )}
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-muted-foreground">
          {score && (
            <span className="flex items-center gap-1.5 text-good font-black">
              <Star className="size-4 fill-current" />
              {score}
            </span>
          )}
          {details.seasonYear && <span>{details.seasonYear}</span>}
          {details.episodes != null && (
            <span>
              {details.episodes} {details.episodes === 1 ? "episode" : "episodes"}
            </span>
          )}
          {details.duration != null && <span>{details.duration}m per ep</span>}
          {details.genres.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {details.genres.slice(0, 3).map((g) => {
                const genreSlug = g.toLowerCase().replace(/\s+/g, "-");
                return <GenreBadge key={g} name={g} href={`/anime/${genreSlug}`} />;
              })}
            </div>
          )}
        </div>

        {cleanDescription && <HeroOverview text={cleanDescription} />}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {hasNoEpisodes ? (
            <span
              aria-disabled
              className="h-12 px-8 rounded-full bg-foreground/10 ring-1 ring-foreground/15 text-muted-foreground font-bold text-base flex items-center gap-2.5 cursor-not-allowed"
            >
              <Clock className="size-5" />
              Upcoming
            </span>
          ) : (
            <>
              <HeroPlayLink
                href={watchUrl}
                onClick={handleWatchClick}
                resumable={isResumable}
                label={resumeText}
              />
              <HeroSecondaryButton
                onClick={() => scrollToSection("episodes")}
                icon={ListVideo}
                label="Episodes"
              />
            </>
          )}
          <HeroWatchlistButton inWatchlist={inWatchlist} onClick={handleWatchlistToggle} />
        </div>

        <HeroResumeProgress
          progress={getHistoryProgress(historyItem)}
          label={historyItem?.episode ? `Ep ${historyItem.episode}` : null}
        />

        {/* Prequel / sequel shortcuts */}
        {(prequelEdge || sequelEdge) && (
          <div className="flex flex-wrap items-center gap-2">
            {prequelEdge && (
              <Link
                href={`/anime/detail?id=${prequelEdge.node.id}`}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-muted text-sm font-semibold text-foreground hover:bg-foreground/10 transition-colors max-w-full"
              >
                <ArrowLeft className="size-4 shrink-0" />
                <span className="text-muted-foreground shrink-0">Prequel</span>
                <span className="truncate max-w-[160px]">
                  {prequelEdge.node.title.english || prequelEdge.node.title.romaji}
                </span>
              </Link>
            )}
            {sequelEdge && (
              <Link
                href={`/anime/detail?id=${sequelEdge.node.id}`}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-muted text-sm font-semibold text-foreground hover:bg-foreground/10 transition-colors max-w-full"
              >
                <span className="text-muted-foreground shrink-0">Sequel</span>
                <span className="truncate max-w-[160px]">
                  {sequelEdge.node.title.english || sequelEdge.node.title.romaji}
                </span>
                <ArrowRight className="size-4 shrink-0" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AnimeDetailHero;
