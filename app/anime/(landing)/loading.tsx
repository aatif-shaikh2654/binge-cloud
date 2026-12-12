import HeroSkeleton from "@/features/media/components/HeroSkeleton";
import { WatchHistorySkeleton } from "@/features/history/components/WatchHistory";
import { SliderSkeleton } from "@/shared/components/sliders/SliderSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

// Mirrors page.tsx: AnimeHero, then the Suspense fallbacks
export default function Loading() {
  return (
    <div className="relative flex flex-col w-full min-h-screen">
      <ScrollToTop />
      <HeroSkeleton variant="anime" />
      <WatchHistorySkeleton />
      <div className="mt-8 space-y-2">
        <SliderSkeleton title="Trending Now" />
        <SliderSkeleton title="Most Popular" />
      </div>
    </div>
  );
}
