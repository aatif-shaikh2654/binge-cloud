"use client";

import { type TMDBCast } from "@/features/media/types/tmdb";
import CastCard, {
  AVATAR_BREAKPOINTS,
  AVATAR_SLIDES_PER_VIEW,
} from "@/features/media/components/CastCard";
import BaseSwiperSlider from "@/shared/components/sliders/BaseSwiperSlider";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import React from "react";
import { SwiperSlide } from "swiper/react";

interface CastSliderProps {
  cast: TMDBCast[];
}

const CastSlider: React.FC<CastSliderProps> = ({ cast }) => {
  if (!cast || cast.length === 0) return null;

  return (
    <BaseSwiperSlider
      title="Cast"
      positionKey="detail-cast"
      className={DETAIL_ROW_CLASS}
      slidesPerView={AVATAR_SLIDES_PER_VIEW}
      breakpoints={AVATAR_BREAKPOINTS}
    >
      {cast.map((person, index) => (
        <SwiperSlide key={person.id} className="pt-1 pb-2">
          <CastCard person={person} index={index} />
        </SwiperSlide>
      ))}
    </BaseSwiperSlider>
  );
};

export default CastSlider;
