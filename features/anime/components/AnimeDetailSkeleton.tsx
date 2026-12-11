import { Skeleton } from "@/shared/components/ui/skeleton";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import React from "react";

const AnimeDetailSkeleton: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full bg-background text-white selection:bg-blue-600 selection:text-white pb-10 md:pb-20">
      {/* Cinematic Backdrop (matches AnimeDetailHero) */}
      <div className="absolute inset-0 w-full h-[50vh] overflow-hidden">
        <div className="w-full h-full bg-white/[0.03] animate-pulse" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
      </div>

      {/* Hero Content (matches AnimeDetailHero) */}
      <div className="relative z-10 container mx-auto px-6 lg:px-20 pt-62 lg:pt-98 flex flex-col items-start text-left lg:flex-row gap-8 lg:gap-20">
        {/* Poster */}
        <div className="w-42 md:w-58 shrink-0">
          <div className="relative aspect-2/3 w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.8)]">
            <Skeleton className="w-full h-full rounded-none" />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 max-w-3xl space-y-6 md:space-y-8 w-full">
          <div className="space-y-3 md:space-y-5">
            {/* Badges row */}
            <div className="flex flex-wrap items-center justify-start gap-3">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-3.5 w-10 rounded" />
              <Skeleton className="h-5 w-10 rounded" />
              <Skeleton className="h-5 w-20 rounded" />
              <Skeleton className="h-3.5 w-14 rounded" />
              <Skeleton className="h-3.5 w-16 rounded" />
            </div>

            {/* Title */}
            <Skeleton className="h-9 md:h-11 lg:h-12 w-3/4 max-w-xl rounded-lg" />

            {/* Native / romaji subtitle */}
            <Skeleton className="h-5 md:h-6 w-1/2 max-w-sm rounded-md" />

            {/* Genres */}
            <div className="flex flex-wrap items-center justify-start gap-x-2 gap-y-1">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-18 rounded-full" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-start gap-3">
            <Skeleton className="h-12 w-40 rounded-full" />
            <Skeleton className="size-11 lg:size-12 rounded-full" />
          </div>

          {/* Storyline */}
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center justify-start gap-3">
              <Skeleton className="h-3 w-20 rounded" />
              <div className="h-px flex-1 bg-white/10 hidden lg:block" />
            </div>
            <div className="space-y-2.5">
              <Skeleton className="h-4 md:h-5 w-full rounded" />
              <Skeleton className="h-4 md:h-5 w-11/12 rounded" />
              <Skeleton className="h-4 md:h-5 w-5/6 rounded" />
              <Skeleton className="h-4 md:h-5 w-3/4 rounded" />
            </div>
          </div>

          {/* Extra metadata grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2 border-t border-white/5">
            {[...Array(6)].map((_, i) => (
              <div key={i}>
                <Skeleton className="h-2.5 w-16 mb-1.5 rounded" />
                <Skeleton className="h-4 w-24 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Episodes Section (matches AnimeEpisodeSectionContent) */}
      <div className="mt-12">
        <section className="ps-6! lg:ps-24! md:py-6 pb-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pe-8! lg:pe-24! border-b border-white/5 pb-4 md:pb-6 mb-8 gap-4">
            <div className="space-y-1 md:space-y-2">
              <Skeleton className="h-3 w-24 rounded" />
              <Skeleton className="h-8 md:h-12 w-44 rounded-lg" />
            </div>
          </div>

          <div className="pe-8! lg:pe-24! grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 p-3.5 rounded-[10px] border border-white/5 bg-zinc-900/40"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-10 rounded" />
                </div>
                <Skeleton className="h-4 w-3/4 rounded" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Characters Section (matches AnimeCharactersSlider) */}
      <div className="mt-12">
        <section className="ps-8! lg:ps-24! md:py-6 pb-6 relative z-10 overflow-hidden">
          <div className="pe-8! lg:pe-24! border-b border-white/5 pb-4 md:pb-6 mb-8 space-y-2">
            <Skeleton className="w-20 h-3 rounded-full" />
            <Skeleton className="w-40 h-8 rounded-full" />
          </div>
          <div className="flex gap-4 md:gap-6 overflow-hidden!">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="w-[120px] sm:w-[140px] md:w-[160px] shrink-0 flex flex-col gap-3"
              >
                <Skeleton className="aspect-2/3 w-full rounded-xl" />
                <div className="space-y-1.5 px-1">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recommended Anime Section (matches AnimeSlider) */}
      <div className="mt-4">
        <SliderSkeleton />
      </div>
    </div>
  );
};

export default AnimeDetailSkeleton;
