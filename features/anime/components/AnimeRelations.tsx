"use client";

import { type AniListRelationEdge } from "@/features/anime/types/anilist";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import dynamic from "next/dynamic";

interface AnimeRelationsProps {
  relations: AniListRelationEdge[];
}

const AnimeRelationsSwiper = dynamic(() => import("./AnimeRelationsSwiper"), {
  ssr: false,
  loading: () => <SliderSkeleton title="Related anime" className={DETAIL_ROW_CLASS} />,
});

const AnimeRelations = (props: AnimeRelationsProps) => {
  return <AnimeRelationsSwiper {...props} />;
};

export default AnimeRelations;
