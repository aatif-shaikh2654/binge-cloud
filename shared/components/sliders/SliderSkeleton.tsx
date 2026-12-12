"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

interface SliderSkeletonProps {
  title?: string;
  className?: string;
  /** Top-10 style: big outlined numbers beside the posters */
  ranked?: boolean;
}

/*
 * Slide widths mirror Swiper's math for BaseSwiperSlider's breakpoints:
 * (row width - (slidesPerView - 1) * spaceBetween) / slidesPerView.
 */

/** BaseSwiperSlider DEFAULT_BREAKPOINTS (2.2 → 8.2 per view, 16px then 20px gaps). */
const POSTER_ROW_CLASS = "flex gap-4 lg:gap-5 overflow-hidden";
const POSTER_SLIDE_CLASS =
  "w-[calc((100%-19.2px)/2.2)] min-[480px]:w-[calc((100%-25.6px)/2.6)] sm:w-[calc((100%-35.2px)/3.2)] md:w-[calc((100%-51.2px)/4.2)] lg:w-[calc((100%-84px)/5.2)] xl:w-[calc((100%-104px)/6.2)] 2xl:w-[calc((100%-124px)/7.2)] min-[1920px]:w-[calc((100%-144px)/8.2)]";

/** MediaSliderSwiper RANKED_BREAKPOINTS. */
const RANKED_ROW_CLASS =
  "flex gap-3 min-[480px]:gap-4 md:gap-5 lg:gap-6 2xl:gap-7 overflow-hidden";
const RANKED_SLIDE_CLASS =
  "w-[calc((100%-6px)/1.5)] min-[480px]:w-[calc((100%-14.4px)/1.9)] sm:w-[calc((100%-20.8px)/2.3)] md:w-[calc((100%-30px)/2.5)] lg:w-[calc((100%-50.4px)/3.1)] xl:w-[calc((100%-67.2px)/3.8)] 2xl:w-[calc((100%-95.2px)/4.4)] min-[1920px]:w-[calc((100%-120.4px)/5.3)]";

/** Matches BaseSwiperSlider (row header + arrows) holding poster cards. */
export const SliderSkeleton = ({
  title,
  className,
  ranked,
}: SliderSkeletonProps) => (
  <section
    className={cn(
      "ps-6! lg:ps-20! py-4 md:py-6 relative z-10 overflow-hidden",
      className,
    )}
  >
    <div className="flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!">
      {title ? (
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground line-clamp-2 md:line-clamp-1 break-words min-w-0">
          {title}
        </h2>
      ) : (
        <div className="h-7 md:h-8 flex items-center">
          <Skeleton className="h-5 md:h-6 w-48 rounded-md" />
        </div>
      )}
      <div className="hidden md:flex items-center gap-1.5">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="size-9 rounded-lg" />
      </div>
    </div>
    <div className="lg:pe-20 pe-6">
      {ranked ? (
        <div className={RANKED_ROW_CLASS}>
          {[...Array(7)].map((_, i) => (
            <div
              key={i}
              className={cn("relative shrink-0 pb-4 pl-[78px] md:pl-[100px]", RANKED_SLIDE_CLASS)}
            >
              <div
                aria-hidden
                className="absolute top-0 bottom-4 left-0 flex w-[78px] md:w-[100px] items-end justify-end"
              >
                <span
                  className="select-none font-black leading-[0.75] tracking-[-0.06em] text-[160px] md:text-[210px] text-transparent translate-y-[0.36em]"
                  style={{
                    WebkitTextStroke:
                      "3px color-mix(in srgb, var(--muted-foreground) 30%, transparent)",
                  }}
                >
                  {i + 1}
                </span>
              </div>
              <Skeleton className="aspect-2/3 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <div className={POSTER_ROW_CLASS}>
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className={cn("shrink-0 pb-4 flex flex-col gap-2.5", POSTER_SLIDE_CLASS)}
            >
              <Skeleton className="aspect-2/3 w-full rounded-lg" />
              {/* Title (text-sm) + year/type line (text-xs), as in MovieCard / AnimeCard */}
              <div className="flex flex-col gap-0.5 px-0.5">
                <div className="h-5 flex items-center">
                  <Skeleton className="h-3.5 w-3/4 rounded" />
                </div>
                <div className="h-4 flex items-center">
                  <Skeleton className="h-2.5 w-1/3 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
);

export default SliderSkeleton;
