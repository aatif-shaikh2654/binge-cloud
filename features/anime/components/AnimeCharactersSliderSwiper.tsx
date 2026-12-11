"use client";

import { type AniListCharacterEdge } from "@/features/anime/types/anilist";
import {
  AVATAR_BREAKPOINTS,
  AVATAR_SLIDES_PER_VIEW,
  AvatarCard,
} from "@/features/media/components/CastCard";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import { cn } from "@/shared/lib/utils";
import BaseSwiperSlider from "@/shared/components/sliders/BaseSwiperSlider";
import React from "react";
import { SwiperSlide } from "swiper/react";

interface AnimeCharactersSliderSwiperProps {
  characters: AniListCharacterEdge[];
}

const ROLE_LABEL: Record<string, string> = {
  MAIN: "Main",
  SUPPORTING: "Supporting",
  BACKGROUND: "Background",
};

const AnimeCharactersSliderSwiper: React.FC<
  AnimeCharactersSliderSwiperProps
> = ({ characters }) => {
  if (!characters || characters.length === 0) return null;

  return (
    <BaseSwiperSlider
      title="Characters"
      positionKey="detail-characters"
      className={DETAIL_ROW_CLASS}
      slidesPerView={AVATAR_SLIDES_PER_VIEW}
      breakpoints={AVATAR_BREAKPOINTS}
    >
      {characters.map(({ role, node: char, voiceActors }) => {
        const charName =
          char.name.full ||
          `${char.name.first ?? ""} ${char.name.last ?? ""}`.trim();
        const va = voiceActors[0] ?? null;
        const vaName = va
          ? va.name.full ||
            `${va.name.first ?? ""} ${va.name.last ?? ""}`.trim()
          : null;
        const roleLabel = ROLE_LABEL[role] ?? role;

        return (
          <SwiperSlide key={char.id} className="pt-1 pb-2">
            <AvatarCard
              image={char.image.large}
              name={charName}
              subtitle={
                <>
                  <span className={cn(role === "MAIN" && "font-semibold text-primary")}>
                    {roleLabel}
                  </span>
                  {vaName && ` · ${vaName}`}
                </>
              }
              insetImage={va?.image.large}
              insetAlt={vaName ?? undefined}
            />
          </SwiperSlide>
        );
      })}
    </BaseSwiperSlider>
  );
};

export default AnimeCharactersSliderSwiper;
