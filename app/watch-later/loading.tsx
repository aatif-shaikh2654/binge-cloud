import { WatchLaterSkeleton } from "@/features/watchlist/components/WatchLater";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <main className="min-h-screen py-10 px-6 lg:px-20 bg-background">
      <ScrollToTop />
      <WatchLaterSkeleton />
    </main>
  );
}
