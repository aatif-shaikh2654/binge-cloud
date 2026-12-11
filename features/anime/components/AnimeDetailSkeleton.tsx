"use client";

import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { AvatarRowSkeleton } from "@/features/media/components/CastCard";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import {
  DetailAboutSkeleton,
  DetailHeroSkeleton,
  DetailSectionNavSkeleton,
  EpisodeSectionSkeleton,
} from "@/features/media/components/DetailSkeleton";
import React from "react";

const ANIME_FACT_LABELS = [
  "Format",
  "Status",
  "Episodes",
  "Episode length",
  "Aired",
  "Season",
  "Studio",
  "Source",
  "Country",
  "Score",
  "Popularity",
  "Native title",
];

/** Matches AnimeDetail: split hero, section tabs, episodes, characters, related, recommendations, details. */
const AnimeDetailSkeleton: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground pb-24 lg:pb-16">
      <DetailHeroSkeleton variant="anime" />
      <DetailSectionNavSkeleton
        labels={["Episodes", "Characters", "Related", "More like this", "Details"]}
      />

      <div className="pt-2 md:pt-4">
        <EpisodeSectionSkeleton chips={0} withOverview={false} />
        <AvatarRowSkeleton title="Characters" className={DETAIL_ROW_CLASS} />
        <SliderSkeleton title="Related anime" className={DETAIL_ROW_CLASS} />
        <SliderSkeleton title="More like this" className={DETAIL_ROW_CLASS} />
        <DetailAboutSkeleton labels={ANIME_FACT_LABELS} />
      </div>
    </div>
  );
};

export default AnimeDetailSkeleton;
