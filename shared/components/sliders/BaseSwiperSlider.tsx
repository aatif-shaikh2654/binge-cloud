"use client";

import React, { useState } from "react";
import { Swiper } from "swiper/react";
import { FreeMode, Navigation, Mousewheel } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/shared/lib/utils";
import { useSwiperPosition } from "@/shared/hooks/useSwiperPosition";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";

export interface BaseSwiperSliderProps {
  title: string;
  subtitle?: string;
  titlePulse?: boolean;
  seeAllHref?: string;
  seeAllText?: string;
  className?: string;
  containerClassName?: string;
  headerClassName?: string;
  navigationSize?: "sm" | "lg";
  spaceBetween?: number;
  slidesPerView?: number;
  breakpoints?: React.ComponentProps<typeof Swiper>["breakpoints"];
  /** Identifies this slider when remembering its scroll position; defaults to `title` */
  positionKey?: string;
  children: React.ReactNode;
}

const DEFAULT_BREAKPOINTS = {
  480: { slidesPerView: 2.6, spaceBetween: 16 },
  640: { slidesPerView: 3.2, spaceBetween: 16 },
  768: { slidesPerView: 4.2, spaceBetween: 16 },
  1024: { slidesPerView: 5.2, spaceBetween: 20 },
  1280: { slidesPerView: 6.2, spaceBetween: 20 },
  1536: { slidesPerView: 7.2, spaceBetween: 20 },
  1920: { slidesPerView: 8.2, spaceBetween: 20 },
};

const BaseSwiperSlider: React.FC<BaseSwiperSliderProps> = ({
  title,
  subtitle,
  titlePulse = false,
  seeAllHref,
  seeAllText = "See all",
  className,
  containerClassName,
  headerClassName,
  spaceBetween = 16,
  slidesPerView = 2.2,
  breakpoints = DEFAULT_BREAKPOINTS,
  positionKey,
  children,
}) => {
  const [prevEl, setPrevEl] = useState<HTMLButtonElement | null>(null);
  const [nextEl, setNextEl] = useState<HTMLButtonElement | null>(null);
  const positionHandlers = useSwiperPosition(positionKey ?? title);

  const isDetailStyle = !!subtitle;

  return (
    <section
      className={cn(
        "ps-6! lg:ps-20! py-4 md:py-6 relative z-10 hover:z-50 transition-all duration-300 overflow-hidden",
        className
      )}
    >
      {/* Section Header */}
      <div
        className={cn(
          "flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!",
          headerClassName,
        )}
      >
        <div className="flex flex-col gap-1 min-w-0">
          {isDetailStyle && (
            <span className="text-xs font-semibold text-muted-foreground">
              {subtitle}
            </span>
          )}
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5 min-w-0">
            <span className="line-clamp-2 md:line-clamp-1 break-words">{title}</span>
            {titlePulse && (
              <span className="size-2 rounded-full bg-primary shrink-0" aria-hidden />
            )}
          </h2>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {seeAllHref && (
            <Link
              href={seeAllHref}
              className="flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              {seeAllText}
              <ChevronRight className="size-4" />
            </Link>
          )}

          {/* Navigation Buttons */}
          <div className="hidden md:flex items-center gap-1.5">
            <button
              ref={setPrevEl}
              aria-label="Previous"
              className="size-9 rounded-lg bg-muted text-foreground flex items-center justify-center hover:bg-foreground/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              ref={setNextEl}
              aria-label="Next"
              className="size-9 rounded-lg bg-muted text-foreground flex items-center justify-center hover:bg-foreground/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Slider Container */}
      <div className={cn("movie-slider-container lg:pe-20 pe-6", containerClassName)}>
        <Swiper
          modules={[Navigation, FreeMode, Mousewheel]}
          navigation={{ prevEl, nextEl }}
          mousewheel={{ forceToAxis: true }}
          onBeforeInit={(swiper) => {
            // @ts-expect-error swiper navigation params
            swiper.params.navigation.prevEl = prevEl;
            // @ts-expect-error swiper navigation params
            swiper.params.navigation.nextEl = nextEl;
          }}
          spaceBetween={spaceBetween}
          slidesPerView={slidesPerView}
          freeMode={true}
          breakpoints={breakpoints}
          className="overflow-visible!"
          {...positionHandlers}
        >
          {children}
        </Swiper>
      </div>
    </section>
  );
};

export default BaseSwiperSlider;
