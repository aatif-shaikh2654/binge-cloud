import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import React from "react";

const SLIDE_COUNT = 6;

interface HeroSkeletonProps {
  variant?: "media" | "anime";
}

/** Matches Herosection (home) and AnimeHero (anime landing) at their first slide. */
const HeroSkeleton: React.FC<HeroSkeletonProps> = ({ variant = "media" }) => {
  const isAnime = variant === "anime";

  return (
    <section className="relative w-full h-[85vh] lg:h-screen overflow-hidden bg-background">
      {/* Backdrop + the same gradients the real slide draws over its image */}
      <div className="absolute inset-0 bg-white/[0.03] animate-pulse" />
      <div className="absolute inset-0 bg-linear-to-r from-background via-background/70 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent" />

      <div className="absolute inset-0 flex flex-col justify-center px-6 lg:px-20 max-w-4xl z-10">
        {isAnime ? (
          <>
            {/* "# 1 Spotlight" */}
            <div className="flex items-center mb-2 h-4 lg:h-5">
              <Skeleton className="h-3 lg:h-3.5 w-28 lg:w-32 rounded" />
            </div>
            {/* Title */}
            <div className="mb-4 h-[39px] lg:h-[62px] flex items-center">
              <Skeleton className="h-7 lg:h-11 w-3/4 max-w-lg rounded-lg" />
            </div>
          </>
        ) : (
          /* Logo / title block */
          <div className="mb-6 min-h-[80px] lg:min-h-[120px] flex items-end">
            <Skeleton className="w-[220px] lg:w-[320px] aspect-3/1 rounded-lg" />
          </div>
        )}

        {/* Meta row: rating, year, badges */}
        <div className="flex flex-wrap items-center gap-3 lg:gap-5 mb-2 h-6">
          <Skeleton className="h-4 w-12 rounded" />
          <Skeleton className="h-3.5 w-12 rounded" />
          <div className="flex items-center gap-2">
            {isAnime && <Skeleton className="h-[18px] w-9 rounded" />}
            <Skeleton className="h-[18px] w-14 rounded" />
            <Skeleton className="h-[18px] w-16 rounded" />
          </div>
        </div>

        {/* Overview (line-clamp-3) */}
        <div className="mb-6 max-w-xl space-y-[7px] lg:space-y-[9px] py-1">
          <Skeleton className="h-3 lg:h-3.5 w-full rounded" />
          <Skeleton className="h-3 lg:h-3.5 w-full rounded" />
          <Skeleton className="h-3 lg:h-3.5 w-2/3 rounded" />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-[140px] lg:w-[150px] rounded-full" />
          {!isAnime && <Skeleton className="size-11 lg:size-12 rounded-full" />}
          <Skeleton className="size-11 lg:size-12 rounded-full" />
        </div>
      </div>

      {/* Pagination dots */}
      <div className="absolute bottom-24 lg:bottom-10 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2">
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <div
            key={i}
            className={cn("h-2 rounded-full bg-white/20", i === 0 ? "w-8" : "w-2")}
          />
        ))}
      </div>

      {/* Thumbnails */}
      <div className="absolute bottom-10 right-10 z-50 hidden lg:flex items-center gap-3">
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <Skeleton
            key={i}
            className={cn(
              "w-20 aspect-video rounded-md border",
              i === 0 ? "border-white/40 scale-110" : "border-white/10 opacity-50",
            )}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSkeleton;
