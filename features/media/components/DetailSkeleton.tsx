import { Skeleton } from "@/shared/components/ui/skeleton";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import React from "react";

const DetailSkeleton: React.FC = () => {
  return (
    <div className="relative min-h-screen w-full bg-background text-white selection:bg-blue-600 selection:text-white pb-10 md:pb-20">
      {/* Cinematic Background Backdrop (matches HeroBackdrop) */}
      <div className="absolute inset-0 w-full h-[58vh] md:h-[80vh] lg:h-screen overflow-hidden bg-background">
        <div className="w-full h-full bg-white/[0.03] animate-pulse" />
        <div className="absolute bottom-0 w-full h-1/2 bg-linear-to-t from-background via-background/30 md:via-background/50 to-transparent" />
      </div>

      {/* Volume Control Button Placeholder (matches HeroBackdrop) */}
      <div className="absolute md:top-10 md:right-8 top-7 right-6 z-50">
        <Skeleton className="size-12 lg:size-14 rounded-full border border-white/10" />
      </div>

      {/* Hero Section: Poster & Main Info (matches DetailHero) */}
      <div className="relative z-10 container mx-auto px-6 lg:px-20 pt-[45vh] md:pt-[60vh] lg:pt-[642px] flex flex-col items-start text-left lg:flex-row gap-8 lg:gap-20 min-h-[75vh] md:min-h-[90vh] lg:min-h-[95vh] pb-10">
        {/* Poster */}
        <div className="w-32 md:w-48 lg:w-64 shrink-0">
          <div className="relative aspect-2/3 w-full rounded-2xl overflow-hidden border border-white/10 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.8)]">
            <Skeleton className="w-full h-full rounded-none" />
          </div>
        </div>

        {/* Info Content */}
        <div className="flex-1 max-w-3xl space-y-6 md:space-y-8 w-full">
          <div className="space-y-4">
            {/* Metadata Badges Row */}
            <div className="flex flex-wrap items-center justify-start gap-3">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-3.5 w-10 rounded" />
              <Skeleton className="h-5 w-12 rounded" />
              <Skeleton className="h-3.5 w-11 rounded" />
            </div>

            {/* Title */}
            <Skeleton className="h-9 md:h-11 lg:h-12 w-3/4 max-w-xl rounded-lg" />

            {/* Tagline */}
            <Skeleton className="h-5 md:h-6 w-1/2 max-w-md rounded-md" />

            {/* Genres */}
            <div className="flex flex-wrap items-center justify-start gap-2">
              <Skeleton className="h-6 w-18 rounded-full" />
              <Skeleton className="h-6 w-22 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>

          {/* Action Buttons */}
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
              <Skeleton className="h-4 md:h-5 w-4/5 rounded" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Casting Section (matches CastSlider & CastCard) */}
      <div className="relative z-10 mt-12 md:mt-24">
        <section className="ps-8! lg:ps-24! md:py-6 pb-6 relative z-10 overflow-hidden space-y-8 md:space-y-12">
          <div className="flex justify-between pe-8! lg:pe-24! items-end mb-8 border-b border-white/5 pb-4 md:pb-6">
            <div className="space-y-1 md:space-y-2">
              <Skeleton className="h-3 w-28 rounded" />
              <Skeleton className="h-7 md:h-12 w-48 md:w-64 rounded-lg" />
            </div>
            <div className="hidden md:flex items-center gap-2">
              <Skeleton className="w-12 h-12 rounded-full" />
              <Skeleton className="w-12 h-12 rounded-full" />
            </div>
          </div>

          <div className="flex gap-4 md:gap-6 overflow-hidden">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="w-[140px] sm:w-[160px] md:w-[175px] lg:w-[190px] shrink-0 space-y-4 pb-10"
              >
                <Skeleton className="aspect-4/5 w-full rounded-2xl border border-white/5" />
                <Skeleton className="h-4 w-3/4 rounded" />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related Media Section (matches RelatedMedia) */}
      <div className="relative z-10 mt-12 md:mt-24">
        <SliderSkeleton />
      </div>
    </div>
  );
};

export default DetailSkeleton;
