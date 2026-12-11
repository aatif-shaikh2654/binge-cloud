"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { cn } from "@/shared/lib/utils";
import { useParams } from "next/navigation";
import React from "react";
import {
  DETAIL_HERO_CLASS,
  DETAIL_HERO_PANEL_CLASS,
  DETAIL_ROW_CLASS,
} from "./DetailHero";
import { AvatarRowSkeleton } from "./CastCard";
import { EPISODE_SECTION_CLASS, EpisodeGridSkeleton, SEASON_CHIP_ROW_CLASS } from "./EpisodeSection";

type DetailSkeletonVariant = "movie" | "tv" | "anime";

/** Split hero placeholder (matches DetailHero / AnimeDetailHero). */
export const DetailHeroSkeleton: React.FC<{ variant?: DetailSkeletonVariant }> = ({
  variant = "movie",
}) => {
  const isAnime = variant === "anime";

  return (
    <section className={DETAIL_HERO_CLASS}>
      <div className="absolute inset-x-0 top-0 h-[calc(56vh+4rem)] md:h-[calc(64vh+4rem)] lg:inset-x-auto lg:right-0 lg:h-full lg:w-[66%] overflow-hidden bg-background">
        <Skeleton className="absolute inset-0 rounded-none" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent lg:via-transparent" />
        <div className="absolute inset-y-0 -left-0.5 hidden lg:block w-2/5 bg-linear-to-r from-background via-background/40 to-transparent" />
      </div>

      <div className={DETAIL_HERO_PANEL_CLASS}>
        {/* Badge line */}
        <div className="flex items-center gap-2.5 h-5">
          <Skeleton className="h-5 w-16 rounded" />
          <Skeleton className="h-3.5 w-24 rounded" />
        </div>

        {/* Title (anime also shows an alternate title under it) */}
        <div className="min-h-[56px] lg:min-h-[96px] flex flex-col justify-end gap-2">
          <Skeleton className="h-9 lg:h-14 w-3/4 rounded-lg" />
          {isAnime && (
            <div className="h-5 lg:h-6 flex items-center">
              <Skeleton className="h-3.5 lg:h-4 w-1/3 rounded" />
            </div>
          )}
        </div>

        {/* Meta row: rating, year, runtime / counts, genre badges */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 min-h-6">
          <Skeleton className="h-4 w-12 rounded" />
          <Skeleton className="h-4 w-10 rounded" />
          <Skeleton className="h-4 w-16 rounded" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-16 rounded-md" />
            <Skeleton className="h-6 w-20 rounded-md" />
          </div>
        </div>

        {/* Tagline (movies / series only) */}
        {!isAnime && (
          <div className="h-6 flex items-center">
            <Skeleton className="h-4 w-2/3 max-w-xl rounded" />
          </div>
        )}

        {/* Overview: three clamped lines */}
        <div className="max-w-xl flex flex-col">
          {["w-full", "w-11/12", "w-4/5"].map((width) => (
            <div key={width} className="h-[22.75px] lg:h-[26px] flex items-center">
              <Skeleton className={cn("h-3.5 lg:h-4 rounded", width)} />
            </div>
          ))}
        </div>

        {/* Actions: Play, Episodes (series / anime), My List */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Skeleton className="h-12 w-32 rounded-full" />
          {variant !== "movie" && <Skeleton className="h-12 w-[150px] rounded-full" />}
          <Skeleton className="size-12 rounded-full" />
        </div>
      </div>
    </section>
  );
};

/** Sticky section tabs (matches DetailSectionNav); the first tab is shown active. */
export const DetailSectionNavSkeleton: React.FC<{ labels: string[] }> = ({ labels }) => (
  <div className="sticky top-16 z-60 bg-background border-b border-border">
    <div className="h-14 px-6 lg:px-20 flex items-center gap-2 overflow-hidden">
      {labels.map((label, i) => (
        <span
          key={label}
          className={cn(
            "h-9 px-4 rounded-lg text-sm font-semibold shrink-0 flex items-center",
            i === 0 ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
          )}
        >
          {label}
        </span>
      ))}
    </div>
  </div>
);

/** Episodes section placeholder (matches EpisodeSection / AnimeEpisodeSectionContent). */
export const EpisodeSectionSkeleton: React.FC<{ chips?: number; withOverview?: boolean }> = ({
  chips = 3,
  withOverview = true,
}) => (
  <section className={EPISODE_SECTION_CLASS}>
    <div className="flex items-end justify-between gap-4 mb-4">
      <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">Episodes</h2>
      <div className="h-5 flex items-center">
        <Skeleton className="h-3.5 w-20 rounded" />
      </div>
    </div>
    {chips > 0 && (
      <div className={SEASON_CHIP_ROW_CLASS}>
        {[...Array(chips)].map((_, i) => (
          <Skeleton key={i} className="h-9 w-[92px] rounded-lg shrink-0" />
        ))}
      </div>
    )}
    <EpisodeGridSkeleton withOverview={withOverview} />
  </section>
);

/** "Details" section placeholder (matches DetailAbout): poster beside a grid of facts. */
export const DetailAboutSkeleton: React.FC<{ labels: string[] }> = ({ labels }) => (
  <section className="px-6 lg:px-20 py-6 md:py-8">
    <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground mb-5">
      Details
    </h2>
    <div className="flex flex-col sm:flex-row gap-6 lg:gap-10">
      <Skeleton className="w-32 sm:w-40 lg:w-48 aspect-2/3 shrink-0 rounded-lg" />
      <dl className="flex-1 min-w-0 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-5 content-start">
        {labels.map((label) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
            <dd className="mt-1 h-5 flex items-center">
              <Skeleton className="h-3.5 w-20 rounded" />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

const MOVIE_FACT_LABELS = ["Status", "Released", "Runtime", "Rating", "Genres", "IMDb"];
const TV_FACT_LABELS = [
  "Status",
  "First aired",
  "Seasons",
  "Episodes",
  "Episode length",
  "Rating",
  "Genres",
  "IMDb",
];

const DetailSkeleton: React.FC = () => {
  const params = useParams();
  const isTv = params?.media_type === "tv";

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground pb-24 lg:pb-16">
      <DetailHeroSkeleton variant={isTv ? "tv" : "movie"} />
      <DetailSectionNavSkeleton
        labels={isTv ? ["Episodes", "Cast", "More like this", "Details"] : ["Cast", "More like this", "Details"]}
      />

      <div className="pt-2 md:pt-4">
        {isTv && <EpisodeSectionSkeleton />}
        <AvatarRowSkeleton title="Cast" className={DETAIL_ROW_CLASS} />
        <SliderSkeleton title="More like this" className={DETAIL_ROW_CLASS} />
        <DetailAboutSkeleton labels={isTv ? TV_FACT_LABELS : MOVIE_FACT_LABELS} />
      </div>
    </div>
  );
};

export default DetailSkeleton;
