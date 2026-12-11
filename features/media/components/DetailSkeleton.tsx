"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { useParams } from "next/navigation";
import React from "react";
import {
  DETAIL_HERO_CLASS,
  DETAIL_HERO_PANEL_CLASS,
  DETAIL_ROW_CLASS,
} from "./DetailHero";
import { AvatarRowSkeleton } from "./CastCard";
import { EPISODE_SECTION_CLASS, EpisodeGridSkeleton, SEASON_CHIP_ROW_CLASS } from "./EpisodeSection";

/** Split hero placeholder (matches DetailHero / AnimeDetailHero). */
export const DetailHeroSkeleton: React.FC = () => (
  <section className={DETAIL_HERO_CLASS}>
    <div className="absolute inset-x-0 top-0 h-[56vh] md:h-[64vh] lg:inset-x-auto lg:right-0 lg:h-full lg:w-[66%] overflow-hidden bg-background">
      <Skeleton className="absolute inset-0 rounded-none" />
      <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent lg:via-transparent" />
      <div className="absolute inset-y-0 -left-0.5 hidden lg:block w-2/5 bg-linear-to-r from-background via-background/40 to-transparent" />
    </div>

    <div className={DETAIL_HERO_PANEL_CLASS}>
      {/* Badge line */}
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-5 w-16 rounded" />
        <Skeleton className="h-4 w-24 rounded" />
      </div>

      {/* Title */}
      <div className="min-h-[56px] lg:min-h-[96px] flex items-end">
        <Skeleton className="h-10 lg:h-14 w-3/4 rounded-lg" />
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Skeleton className="h-5 w-12 rounded" />
        <Skeleton className="h-5 w-10 rounded" />
        <Skeleton className="h-5 w-16 rounded" />
        <Skeleton className="h-6 w-16 rounded-md" />
        <Skeleton className="h-6 w-20 rounded-md" />
      </div>

      {/* Tagline */}
      <Skeleton className="h-5 w-2/3 rounded" />

      {/* Overview */}
      <div className="max-w-xl flex flex-col gap-2">
        <Skeleton className="h-4 lg:h-5 w-full rounded" />
        <Skeleton className="h-4 lg:h-5 w-11/12 rounded" />
        <Skeleton className="h-4 lg:h-5 w-4/5 rounded" />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Skeleton className="h-12 w-32 rounded-lg" />
        <Skeleton className="size-12 rounded-lg" />
      </div>
    </div>
  </section>
);

/** Sticky section tabs placeholder (matches DetailSectionNav). */
export const DetailSectionNavSkeleton: React.FC<{ count: number }> = ({ count }) => (
  <div className="sticky top-16 z-60 bg-background border-b border-border">
    <div className="h-14 px-6 lg:px-20 flex items-center gap-2 overflow-hidden">
      {[...Array(count)].map((_, i) => (
        <Skeleton key={i} className="h-9 w-24 rounded-lg shrink-0" />
      ))}
    </div>
  </div>
);

/** Episodes section placeholder (matches EpisodeSection / AnimeEpisodeSectionContent). */
export const EpisodeSectionSkeleton: React.FC<{ chips?: number }> = ({ chips = 3 }) => (
  <section className={EPISODE_SECTION_CLASS}>
    <div className="flex items-end justify-between gap-4 mb-4">
      <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">Episodes</h2>
      <Skeleton className="h-4 w-20 rounded" />
    </div>
    {chips > 0 && (
      <div className={SEASON_CHIP_ROW_CLASS}>
        {[...Array(chips)].map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 rounded-lg shrink-0" />
        ))}
      </div>
    )}
    <EpisodeGridSkeleton />
  </section>
);

const DetailSkeleton: React.FC = () => {
  const params = useParams();
  const isTv = params?.media_type === "tv";

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground pb-24 lg:pb-16">
      <DetailHeroSkeleton />
      <DetailSectionNavSkeleton count={isTv ? 4 : 3} />

      <div className="pt-2 md:pt-4">
        {isTv && <EpisodeSectionSkeleton />}
        <AvatarRowSkeleton title="Cast" className={DETAIL_ROW_CLASS} />
        <SliderSkeleton title="More like this" className={DETAIL_ROW_CLASS} />
      </div>
    </div>
  );
};

export default DetailSkeleton;
