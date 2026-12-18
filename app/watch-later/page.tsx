import { getWatchlist } from "@/app/actions";
import { WatchLater } from "@/features/watchlist";
import { WatchLaterSkeleton } from "@/features/watchlist/components/WatchLater";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My List - Binge Cloud",
  description: "Your personal watchlist of movies and series.",
};

export default async function WatchLaterPage() {
  const initialWatchlist = await getWatchlist();

  return (
    <main className="min-h-screen pt-8 md:pt-10 pb-16 px-6 lg:px-20 bg-background">
      <Suspense fallback={<WatchLaterSkeleton />}>
        <WatchLater initialWatchlist={initialWatchlist || undefined} />
      </Suspense>
    </main>
  );
}
