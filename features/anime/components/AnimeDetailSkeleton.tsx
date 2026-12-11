"use client";

import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { AvatarRowSkeleton } from "@/features/media/components/CastCard";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import {
  DetailHeroSkeleton,
  DetailSectionNavSkeleton,
  EpisodeSectionSkeleton,
} from "@/features/media/components/DetailSkeleton";
import React from "react";

/** Matches AnimeDetail: split hero, section tabs, episodes, characters, related. */
const AnimeDetailSkeleton: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground pb-24 lg:pb-16">
      <DetailHeroSkeleton />
      <DetailSectionNavSkeleton count={5} />

      <div className="pt-2 md:pt-4">
        <EpisodeSectionSkeleton chips={0} />
        <AvatarRowSkeleton title="Characters" className={DETAIL_ROW_CLASS} />
        <SliderSkeleton title="Related anime" className={DETAIL_ROW_CLASS} />
      </div>
    </div>
  );
};

export default AnimeDetailSkeleton;
