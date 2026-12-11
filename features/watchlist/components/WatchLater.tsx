"use client";

import MovieCard from "@/features/media/components/MovieCard";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { getWatchlist } from "@/features/watchlist/services/watchlist.service";
import {
  useWatchlistStore,
  type WatchlistItem,
} from "@/features/watchlist/store/useWatchlistStore";
import PageHeader from "@/shared/components/layout/PageHeader";
import { Button } from "@/shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { useAuth } from "@/shared/providers/AuthProvider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bookmark,
  Play,
  Search,
  Shuffle,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type FilterTab = "all" | "movie" | "tv" | "anime";
type SortMode = "recent" | "rating" | "title";

export const WatchLaterSkeleton = () => (
  <div className="space-y-8">
    <PageHeader
      title="Watch Later"
      description="Your personal collection of movies, series, and anime to watch next."
      className="px-0 lg:px-0"
    />

    {/* Filter tabs + sort / Pick Random toolbar */}
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-5">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {["w-[62px]", "w-[86px]", "w-[100px]", "w-[78px]"].map((width, i) => (
          <Skeleton key={i} className={cn("h-8 rounded-full shrink-0", width)} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Skeleton className="h-10 w-[155px] rounded-xl" />
        <Skeleton className="h-10 w-[136px] rounded-xl" />
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="aspect-2/3 w-full rounded-xl" />
          <div className="flex flex-col gap-1.5 px-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

interface WatchLaterProps {
  initialWatchlist?: WatchlistItem[];
}

function getItemTitle(item: WatchlistItem): string {
  if (item.title && typeof item.title === "string") return item.title;
  if (item.name && typeof item.name === "string") return item.name;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const animeTitle = (item as any).title;
  if (animeTitle && typeof animeTitle === "object") {
    return animeTitle.english || animeTitle.romaji || animeTitle.native || "Unknown";
  }
  return "Unknown";
}

function getItemRating(item: WatchlistItem): number {
  if (typeof item.vote_average === "number") return item.vote_average;
  if (typeof item.averageScore === "number") return item.averageScore / 10;
  return 0;
}

function getItemPoster(item: WatchlistItem): string {
  if (item.media_type === "anime") {
    return (
      item.coverImage?.extraLarge ||
      item.coverImage?.large ||
      item.poster_path ||
      ""
    );
  }
  return item.poster_path
    ? `${TMDB_IMAGE_BASE_URL}/w342${item.poster_path}`
    : "";
}

const WatchLater = ({ initialWatchlist }: WatchLaterProps) => {
  const { watchlist } = useWatchlistStore();
  const [isClient, setIsClient] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [sortBy, setSortBy] = useState<SortMode>("recent");
  const [searchQuery, setSearchQuery] = useState("");
  const [randomPick, setRandomPick] = useState<WatchlistItem | null>(null);

  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const { isLoading: isWatchlistLoading } = useQuery({
    queryKey: ["watchlist", user?.id],
    queryFn: getWatchlist,
    enabled: !!user,
  });

  if (
    isClient &&
    user &&
    initialWatchlist &&
    !queryClient.getQueryData(["watchlist", user.id])
  ) {
    queryClient.setQueryData(["watchlist", user.id], initialWatchlist);
    useWatchlistStore.getState().setWatchlist(initialWatchlist);
  }

  useEffect(() => {
    setIsClient(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const counts = useMemo(() => {
    return {
      all: watchlist.length,
      movie: watchlist.filter((i) => i.media_type === "movie").length,
      tv: watchlist.filter((i) => i.media_type === "tv").length,
      anime: watchlist.filter((i) => i.media_type === "anime").length,
    };
  }, [watchlist]);

  const filteredWatchlist = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = watchlist.filter((item) => {
      if (activeTab !== "all" && item.media_type !== activeTab) return false;
      if (q && !getItemTitle(item).toLowerCase().includes(q)) return false;
      return true;
    });

    if (sortBy === "rating") {
      return [...filtered].sort((a, b) => getItemRating(b) - getItemRating(a));
    }
    if (sortBy === "title") {
      return [...filtered].sort((a, b) =>
        getItemTitle(a).localeCompare(getItemTitle(b)),
      );
    }
    return filtered;
  }, [watchlist, activeTab, searchQuery, sortBy]);

  const pickRandom = () => {
    if (filteredWatchlist.length === 0) return;
    const pool =
      filteredWatchlist.length > 1 && randomPick
        ? filteredWatchlist.filter(
            (i) =>
              !(i.id === randomPick.id && i.media_type === randomPick.media_type),
          )
        : filteredWatchlist;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setRandomPick(chosen);
  };

  // Drop the spotlight once that title is removed from the watchlist
  const spotlight =
    randomPick &&
    watchlist.some(
      (i) => i.id === randomPick.id && i.media_type === randomPick.media_type,
    )
      ? randomPick
      : null;

  if (!isClient) return <WatchLaterSkeleton />;

  const showSkeleton = isAuthLoading || (!!user && isWatchlistLoading);

  if (showSkeleton) {
    return <WatchLaterSkeleton />;
  }

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
          <Bookmark className="w-10 h-10 text-white/20" />
        </div>
        <h2 className="text-3xl font-black text-white mb-2 tracking-tighter">
          Watchlist Empty
        </h2>
        <p className="text-white/40 max-w-sm font-medium tracking-tight">
          Save movies, series, and anime to watch later. Your saved content will
          appear here.
        </p>
        <Link href="/">
          <Button variant="premium" className="mt-8 px-8">
            Start Exploring
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Watch Later"
        description="Your personal collection of movies, series, and anime to watch next."
        className="px-0 lg:px-0"
      />

      {/* Filter Tabs, Search, Sort & Surprise Me */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              { id: "all", label: "All", count: counts.all },
              { id: "movie", label: "Movies", count: counts.movie },
              { id: "tv", label: "TV Series", count: counts.tv },
              { id: "anime", label: "Anime", count: counts.anime },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 cursor-pointer",
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                  : "bg-white/5 text-white/50 hover:text-white hover:bg-white/10",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-full text-[9px]",
                  activeTab === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-white/10 text-white/60",
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {(watchlist.length > 3 || searchQuery) && (
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter watchlist..."
                className="w-full h-10 bg-card/60 border border-white/10 rounded-xl pl-9 pr-8 text-xs font-semibold text-white placeholder:text-white/35 focus:outline-none focus:border-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as SortMode)}
          >
            <SelectTrigger className="w-[155px] h-10 bg-card/60 border-white/10 text-white text-xs font-bold rounded-xl">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-white/10">
              <SelectItem value="recent">Recently Added</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="title">Title (A–Z)</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="premiumBlue"
            size="sm"
            onClick={pickRandom}
            disabled={filteredWatchlist.length === 0}
            className="h-10 px-4 gap-2 text-xs font-black uppercase tracking-wider rounded-xl!"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Pick Random
          </Button>
        </div>
      </div>

      {/* Random Spotlight Card */}
      {spotlight && (
        <div className="relative flex flex-col sm:flex-row items-center gap-5 p-4 sm:p-5 rounded-2xl bg-blue-600/10 border border-blue-500/30 animate-in fade-in slide-in-from-top-3 duration-300">
          <div className="relative w-24 h-36 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-white/5">
            {getItemPoster(spotlight) && (
              <Image
                src={getItemPoster(spotlight)}
                alt={getItemTitle(spotlight)}
                fill
                sizes="100px"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest">
                Random Pick
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-white/50">
                {spotlight.media_type}
              </span>
              {getItemRating(spotlight) > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-black text-green-400">
                  <Star className="w-3 h-3 fill-green-400" />
                  {getItemRating(spotlight).toFixed(1)}
                </span>
              )}
            </div>
            <h3 className="text-xl font-black tracking-tight text-white">
              {getItemTitle(spotlight)}
            </h3>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
              <Link href={`/${spotlight.media_type}/watch?id=${spotlight.id}`}>
                <Button variant="premiumBlue" size="sm" className="gap-1.5 h-9 px-4">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Watch Now
                </Button>
              </Link>
              <Link href={`/${spotlight.media_type}/detail?id=${spotlight.id}`}>
                <Button variant="glass" size="sm" className="h-9 px-4">
                  View Details
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={pickRandom}
                className="h-9 px-3 text-xs text-blue-300 hover:text-white gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Reroll
              </Button>
            </div>
          </div>
          <button
            onClick={() => setRandomPick(null)}
            aria-label="Close random pick"
            className="absolute top-3 right-3 p-1.5 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Grid */}
      {filteredWatchlist.length === 0 ? (
        <div className="py-20 text-center space-y-2">
          <p className="text-base font-bold text-white/70">
            No items match this filter
          </p>
          <p className="text-xs text-white/40">
            Try switching category tabs or clearing your filter text.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6">
          {filteredWatchlist.map((item) => (
            <MovieCard
              key={`${item.media_type}-${item.id}`}
              movie={item}
              isWatchLaterPage={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default WatchLater;
