"use client";

import { type AniListCharacterEdge } from "@/features/anime/types/anilist";
import { AvatarRowSkeleton } from "@/features/media/components/CastCard";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import dynamic from "next/dynamic";

interface AnimeCharactersSliderProps {
  characters: AniListCharacterEdge[];
}

const AnimeCharactersSliderSwiper = dynamic(
  () => import("./AnimeCharactersSliderSwiper"),
  {
    ssr: false,
    loading: () => <AvatarRowSkeleton title="Characters" className={DETAIL_ROW_CLASS} />,
  },
);

const AnimeCharactersSlider = (props: AnimeCharactersSliderProps) => {
  return <AnimeCharactersSliderSwiper {...props} />;
};

export default AnimeCharactersSlider;
