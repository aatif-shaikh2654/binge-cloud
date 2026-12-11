import HeroSkeleton from "@/features/media/components/HeroSkeleton";
import { WatchHistorySkeleton } from "@/features/history/components/WatchHistory";
import { SliderSkeleton } from "@/shared/components/sliders/SliderSkeleton";
import StreamingPlatformsSkeleton from "@/shared/components/sliders/StreamingPlatformsSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

// Mirrors the Suspense fallbacks in page.tsx so the swap to real content is seamless
export default function Loading() {
  return (
    <div className="flex flex-col w-full min-h-screen">
      <ScrollToTop />
      <HeroSkeleton />
      <WatchHistorySkeleton />
      <StreamingPlatformsSkeleton />
      <SliderSkeleton title="Trending" />
      <SliderSkeleton title="Top 10 Movies" ranked />
    </div>
  );
}
