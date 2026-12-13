import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import React from "react";

const SLIDE_COUNT = 6;

interface HeroSkeletonProps {
  variant?: "media" | "anime";
}

/** Matches the Marquee layout of Herosection (home) and AnimeHero (anime landing). */
const HeroSkeleton: React.FC<HeroSkeletonProps> = ({ variant = "media" }) => {
  const isAnime = variant === "anime";

  return (
    <section className="relative -mt-16 w-full h-[calc(82dvh+4rem)] min-h-[664px] lg:min-h-[584px] lg:h-screen lg:max-h-[924px] overflow-hidden bg-background">
      {/* Mobile: full-bleed poster with details at the bottom */}
      <div className="absolute inset-0 bg-muted/60 animate-pulse lg:hidden" />
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-background from-15% via-background/70 to-transparent lg:hidden" />
      <div className="relative z-10 h-full flex flex-col justify-end gap-3 px-5 pb-14 lg:hidden">
        <Skeleton className="h-4 w-32 rounded" />
        <Skeleton className="h-9 w-4/5 rounded-lg" />
        <Skeleton className="h-3.5 w-3/5 rounded" />
        <div className="flex items-center gap-3 pt-2">
          <Skeleton className="h-11 w-32 rounded-full" />
          <Skeleton className="size-11 rounded-full" />
          {!isAnime && <Skeleton className="size-11 rounded-full" />}
        </div>
      </div>

      {/* Artwork area (desktop) */}
      <div className="absolute inset-y-0 right-0 hidden lg:block lg:w-[72%] bg-muted/60 animate-pulse lg:[mask-image:linear-gradient(to_right,transparent_0%,rgb(0_0_0/0.15)_12%,rgb(0_0_0/0.45)_25%,rgb(0_0_0/0.8)_38%,black_50%)]" />

      {/* Info panel */}
      <div className="relative z-10 h-full hidden lg:flex flex-col justify-center gap-4 px-20 max-w-2xl">
        <div className="flex items-center gap-2.5 h-5">
          <Skeleton className="h-5 w-14 rounded" />
          <Skeleton className="h-3.5 w-24 rounded" />
        </div>
        {isAnime ? (
          <div className="flex items-center h-[38px] lg:h-[63px]">
            <Skeleton className="h-8 lg:h-12 w-4/5 rounded-lg" />
          </div>
        ) : (
          <div className="min-h-[64px] lg:min-h-[110px] flex items-end">
            <Skeleton className="w-[220px] lg:w-[340px] aspect-3/1 rounded-lg" />
          </div>
        )}
        <div className="flex items-center gap-4 h-6">
          <Skeleton className="h-4 w-12 rounded" />
          <Skeleton className="h-4 w-10 rounded" />
          <Skeleton className="h-5 w-14 rounded" />
          <Skeleton className="h-5 w-16 rounded" />
        </div>
        <div className="max-w-xl flex flex-col gap-2 py-1">
          <Skeleton className="h-3.5 lg:h-4 w-full rounded" />
          <Skeleton className="h-3.5 lg:h-4 w-full rounded" />
          <Skeleton className="h-3.5 lg:h-4 w-2/3 rounded" />
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Skeleton className="h-12 w-32 rounded-full" />
          <Skeleton className="h-12 w-36 rounded-full" />
          {!isAnime && <Skeleton className="size-12 rounded-full" />}
        </div>
      </div>

      {/* Progress dots */}
      <div className="absolute bottom-6 left-5 lg:bottom-8 lg:left-20 z-50 flex items-center gap-2">
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <span
            key={i}
            className={cn("h-1.5 rounded-full bg-foreground/20", i === 0 ? "w-10" : "w-4")}
          />
        ))}
      </div>

      {/* Thumbnails */}
      <div className="absolute bottom-8 right-20 z-50 hidden lg:flex items-center gap-3">
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <Skeleton
            key={i}
            className={cn(
              "w-24 aspect-video rounded-md border-2",
              i === 0 ? "border-primary/60" : "border-transparent opacity-60",
            )}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSkeleton;
