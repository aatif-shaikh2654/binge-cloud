import HeroSkeleton from "@/features/media/components/HeroSkeleton";
import { WatchHistorySkeleton } from "@/features/history/components/WatchHistory";
import { SliderSkeleton } from "@/shared/components/sliders/SliderSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";
import { Search } from "lucide-react";

// Mirrors page.tsx: collapsed AnimeSearch button, AnimeHero, then the Suspense fallbacks
export default function Loading() {
  return (
    <div className="relative flex flex-col w-full min-h-screen">
      <ScrollToTop />
      <div className="absolute top-6 right-4 sm:right-8 z-200">
        <div className="flex items-center justify-center w-[44px] h-[44px] rounded-full border border-foreground/10 bg-blue-600 text-white">
          <Search className="w-5 h-5" />
        </div>
      </div>
      <HeroSkeleton variant="anime" />
      <WatchHistorySkeleton />
      <div className="mt-8 space-y-2">
        <SliderSkeleton title="Trending Now" />
        <SliderSkeleton title="Most Popular" />
      </div>
    </div>
  );
}
