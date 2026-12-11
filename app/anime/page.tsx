import { getHistory } from "@/app/actions";
import AnimeHero from "@/features/anime/components/AnimeHero";
import AnimeSearch from "@/features/anime/components/AnimeSearch";
import { SliderSkeleton } from "@/shared/components/sliders/SliderSkeleton";
import { WatchHistorySkeleton } from "@/features/history/components/WatchHistory";
import nextDynamic from "next/dynamic";
import { after } from "next/server";
import { Suspense } from "react";
import {
  getAnimeDetails,
  getPopularAnime,
  getTopRatedAnime,
  getTrendingAnime,
  getAnimeMovies,
} from "@/features/anime";

const WatchHistory = nextDynamic(
  () => import("@/features/history/components/WatchHistory"),
);
const AnimeSlider = nextDynamic(
  () => import("@/features/anime/components/AnimeSlider"),
);

export const dynamic = "force-dynamic";

// Wrapper Server Components for Progressive Streaming (Below-the-fold)
async function WatchHistoryWrapper() {
  const initialHistory = await getHistory();
  return (
    <WatchHistory
      filterType="anime"
      initialHistory={initialHistory || undefined}
    />
  );
}

async function PopularAnimeWrapper() {
  const popularData = await getPopularAnime(1, 20);
  const popular = popularData.media ?? [];
  return (
    <AnimeSlider
      title="Most Popular"
      anime={popular}
      seeAllHref="/anime/popular"
    />
  );
}

async function AnimeMoviesWrapper() {
  const moviesData = await getAnimeMovies(1, 20);
  const movies = moviesData.media ?? [];
  return (
    <AnimeSlider
      title="Popular Movies"
      anime={movies}
      seeAllHref="/anime/movies"
    />
  );
}

async function TopRatedAnimeWrapper() {
  const topRatedData = await getTopRatedAnime(1, 20);
  const topRated = topRatedData.media ?? [];
  return (
    <AnimeSlider
      title="Top Rated"
      anime={topRated}
      seeAllHref="/anime/top-rated"
    />
  );
}

export default async function AnimePage() {
  // Eagerly fetch trending anime on the server to render above-the-fold content immediately
  const trendingData = await getTrendingAnime(1, 20);
  const trending = trendingData.media ?? [];

  // Warm server cache in the background for the 6 hero items so detail navigation is instant
  const heroAnime = trending.slice(0, 6);
  if (heroAnime.length > 0) {
    after(async () => {
      await Promise.allSettled(
        heroAnime.map((item) => getAnimeDetails(item.id)),
      );
    });
  }

  return (
    <div className="relative flex flex-col w-full min-h-screen">
      {/* Search Bar - Loaded dynamically on the client */}
      <AnimeSearch />

      {/* Render eagerly */}
      <AnimeHero anime={trending} />

      {/* Lazy loaded and progressively streamed below-the-fold */}
      <Suspense fallback={<WatchHistorySkeleton />}>
        <WatchHistoryWrapper />
      </Suspense>

      <div className="mt-8 space-y-2">
        <Suspense fallback={<SliderSkeleton title="Trending Now" />}>
          <AnimeSlider
            title="Trending Now"
            anime={trending}
            seeAllHref="/anime/trending"
          />
        </Suspense>

        <Suspense fallback={<SliderSkeleton title="Most Popular" />}>
          <PopularAnimeWrapper />
        </Suspense>

        <Suspense fallback={<SliderSkeleton title="Popular Movies" />}>
          <AnimeMoviesWrapper />
        </Suspense>

        <Suspense fallback={<SliderSkeleton title="Top Rated" />}>
          <TopRatedAnimeWrapper />
        </Suspense>
      </div>
    </div>
  );
}
