"use client";

import { MediaType } from "@/shared/types/common";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { cn } from "@/shared/lib/utils";
import React from "react";
import { SwiperSlide } from "swiper/react";
import MovieCard from "./MovieCard";
import BaseSwiperSlider from "@/shared/components/sliders/BaseSwiperSlider";

interface MediaSliderProps {
  movies: TMDBMovie[];
  title: string;
  className?: string;
  media_type?: string;
  seeAllHref?: string | null;
  showRank?: boolean;
}

// Ranked rows give each slide extra room on the left for the big number.
// Phones: poster matches a regular card's poster. Tablet/desktop: poster (title inside)
// is as tall as a regular card's poster + title.
const RANKED_BREAKPOINTS = {
  0: { slidesPerView: 1.5, spaceBetween: 12 },
  480: { slidesPerView: 1.9, spaceBetween: 16 },
  640: { slidesPerView: 2.3, spaceBetween: 16 },
  768: { slidesPerView: 2.5, spaceBetween: 20 },
  1024: { slidesPerView: 3.1, spaceBetween: 24 },
  1280: { slidesPerView: 3.8, spaceBetween: 24 },
  1536: { slidesPerView: 4.4, spaceBetween: 28 },
  1920: { slidesPerView: 5.3, spaceBetween: 28 },
}

const MediaSliderSwiper: React.FC<MediaSliderProps> = ({
  movies,
  title,
  className,
  media_type,
  seeAllHref,
  showRank,
}) => {
  if (!movies || movies.length === 0) return null;

  return (
    <BaseSwiperSlider
      title={title}
      seeAllHref={
        seeAllHref === null
          ? undefined
          : seeAllHref || (media_type ? `/${media_type}` : undefined)
      }
      className={className}
      {...(showRank && { breakpoints: RANKED_BREAKPOINTS, slidesPerView: 1.5 })}
    >
      {movies.map((movie, index) => (
        <SwiperSlide key={movie.id} className="pb-4 overflow-visible!">
          {showRank ? (
            <RankedSlide rank={index + 1}>
              <MovieCard movie={movie} mediaType={media_type as MediaType} titleInside />
            </RankedSlide>
          ) : (
            <MovieCard movie={movie} mediaType={media_type as MediaType} />
          )}
        </SwiperSlide>
      ))}
    </BaseSwiperSlider>
  );
};

/**
 * Top-10 slide: a large outlined rank number with the poster overlapping its right side.
 * The number is bottom-aligned with the poster (the title is drawn inside the poster).
 */
function RankedSlide({ rank, children }: { rank: number; children: React.ReactNode }) {
  return (
    <div className="relative pl-[78px] md:pl-[100px]">
      {/* Number sits flush against the poster's left edge */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 z-0 flex w-[78px] md:w-[100px] items-end pointer-events-none",
          // Every slide keeps the same left room so all posters are the same size;
          // a two-digit rank starts at the left and tucks behind the poster instead.
          rank < 10 ? "justify-end" : "justify-start",
        )}
      >
        <span
          className={cn(
            "select-none font-black leading-[0.75] text-transparent translate-y-[0.36em]",
            rank < 10
              ? "tracking-[-0.06em] text-[160px] md:text-[210px]"
              : "tracking-[-0.12em] text-[130px] md:text-[170px]",
          )}
          style={{
            WebkitTextStroke: "3px color-mix(in srgb, var(--muted-foreground) 55%, transparent)",
          }}
        >
          {rank}
        </span>
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default MediaSliderSwiper;
