"use client";

import EmptyState from "@/shared/components/feedback/EmptyState";

import {
  PageHeaderSkeleton,
  PosterCardSkeleton,
} from "@/features/media/components/MediaListSkeleton";
import MovieCard from "@/features/media/components/MovieCard";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { getWatchlist } from "@/features/watchlist/services/watchlist.service";
import {
  useWatchlistStore,
  type WatchlistItem,
} from "@/features/watchlist/store/useWatchlistStore";
import PageHeader from "@/shared/components/layout/PageHeader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useQueryParamUpdater } from "@/shared/hooks/useQueryParams";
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

const SORT_LABELS: Record<SortMode, string> = {
  recent: "Recently added",
  rating: "Highest rated",
  title: "Title (A–Z)",
};

const TYPE_LABELS: Record<string, string> = {
  movie: "Movie",
  tv: "Series",
  anime: "Anime",
};

const PAGE_TITLE = "My List";
const PAGE_DESCRIPTION =
  "Everything you saved to watch next: movies, series and anime.";

const GRID_CLASS =
  "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6";

const TAB_LABELS = ["All", "Movies", "Series", "Anime"];

export const WatchLaterSkeleton = () => (
  <div className="flex flex-col gap-8">
    <PageHeaderSkeleton
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      className="px-0 lg:px-0"
    />

    {/* Toolbar: type tabs + search, sort, Pick Random */}
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-border pb-6">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {TAB_LABELS.map((label, i) => (
          <span
            key={label}
            className={cn(
              "h-9 pl-4 pr-2 rounded-lg text-sm font-semibold flex items-center gap-2 shrink-0",
              i === 0
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground",
            )}
          >
            {label}
            <Skeleton className="h-5 w-6 rounded" />
          </span>
        ))}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <Skeleton className="h-11 w-full sm:w-64 rounded-lg" />
        <div className="flex gap-3">
          <Skeleton className="h-11 flex-1 sm:flex-none sm:w-[170px] rounded-lg" />
          <Skeleton className="h-11 flex-1 sm:flex-none sm:w-[152px] rounded-lg" />
        </div>
      </div>
    </div>

    <div className={GRID_CLASS}>
      {Array.from({ length: 14 }).map((_, i) => (
        <PosterCardSkeleton key={i} />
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
  const { searchParams, updateParams } = useQueryParamUpdater();
  const [isClient, setIsClient] = useState(false);

  const rawType = searchParams.get("type");
  const activeTab: FilterTab =
    rawType === "movie" || rawType === "tv" || rawType === "anime"
      ? rawType
      : "all";

  const rawSort = searchParams.get("sort");
  const sortBy: SortMode =
    rawSort === "rating" || rawSort === "title" ? rawSort : "recent";

  const urlQuery = searchParams.get("q") || "";
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setDraftQuery(null);
  }
  const searchQuery = draftQuery ?? urlQuery;
  const debouncedDraft = useDebounce(draftQuery, 350);

  useEffect(() => {
    if (debouncedDraft === null) return;
    const nextQ = debouncedDraft.trim() || null;
    const currentQ = urlQuery.trim() || null;
    if (nextQ !== currentQ) {
      updateParams({ q: nextQ });
    }
  }, [debouncedDraft, urlQuery, updateParams]);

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
      <EmptyState
        icon={Bookmark}
        title="Your list is empty"
        description="Save movies, series and anime to watch later. Everything you save shows up here."
        action={{ label: "Start exploring", href: "/" }}
      />
    );
  }

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "movie", label: "Movies", count: counts.movie },
    { id: "tv", label: "Series", count: counts.tv },
    { id: "anime", label: "Anime", count: counts.anime },
  ] as const;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        className="px-0 lg:px-0"
      />

      {/* Toolbar: type tabs, search, sort, Pick Random */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-border pb-6">
        <div
          role="tablist"
          aria-label="Filter by type"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  updateParams({ type: tab.id === "all" ? null : tab.id })
                }
                className={cn(
                  "h-9 pl-4 pr-2 rounded-lg text-sm font-semibold flex items-center gap-2 shrink-0 transition-colors cursor-pointer",
                  active
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "min-w-6 h-5 px-1.5 rounded text-xs font-bold flex items-center justify-center tabular-nums",
                    active
                      ? "bg-background/20 text-background"
                      : "bg-background text-foreground",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search
              className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Search your list"
              aria-label="Search your list"
              className="w-full h-11 rounded-lg bg-card border border-border pl-10 pr-10 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setDraftQuery(null);
                  updateParams({ q: null });
                }}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <Select
              value={sortBy}
              onValueChange={(v) =>
                updateParams({ sort: v === "recent" ? null : (v as SortMode) })
              }
            >
              <SelectTrigger
                aria-label="Sort"
                className="flex-1 sm:flex-none sm:w-[170px] data-[size=default]:h-11 h-11 rounded-lg bg-card border border-border text-sm font-semibold text-foreground shadow-none hover:bg-card hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              >
                <SelectValue placeholder="Sort by">
                  {SORT_LABELS[sortBy]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Recently added</SelectItem>
                <SelectItem value="rating">Highest rated</SelectItem>
                <SelectItem value="title">Title (A–Z)</SelectItem>
              </SelectContent>
            </Select>

            <button
              type="button"
              onClick={pickRandom}
              disabled={filteredWatchlist.length === 0}
              className="flex-1 sm:flex-none h-11 px-5 whitespace-nowrap rounded-lg bg-primary text-white hover:bg-blue-700 flex items-center justify-center gap-2 text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-primary"
            >
              <Shuffle className="size-4" />
              Pick Random
            </button>
          </div>
        </div>
      </div>

      {/* Random pick spotlight */}
      {spotlight && (
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5 p-4 sm:p-5 rounded-xl bg-card border border-border shadow-sm animate-in fade-in duration-300">
          <div className="dark relative w-24 aspect-2/3 rounded-lg overflow-hidden shrink-0 bg-muted">
            {getItemPoster(spotlight) && (
              <Image
                src={getItemPoster(spotlight)}
                alt={getItemTitle(spotlight)}
                fill
                sizes="96px"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-2 pr-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-primary text-white text-xs font-bold">
                Random pick
              </span>
              <span className="text-xs font-semibold text-muted-foreground">
                {TYPE_LABELS[spotlight.media_type] ?? spotlight.media_type}
              </span>
              {getItemRating(spotlight) > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-good">
                  <Star className="size-3 fill-current" />
                  {getItemRating(spotlight).toFixed(1)}
                </span>
              )}
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground line-clamp-2">
              {getItemTitle(spotlight)}
            </h2>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href={`/${spotlight.media_type}/watch?id=${spotlight.id}`}
                className="h-10 px-5 rounded-full bg-primary text-white font-bold shadow-lg shadow-primary/30 hover:bg-blue-700 active:scale-[0.97] transition-all flex items-center gap-2 text-sm"
              >
                <Play className="size-4 fill-current" />
                Watch now
              </Link>
              <Link
                href={`/${spotlight.media_type}/detail?id=${spotlight.id}`}
                className="h-10 px-5 rounded-full bg-foreground/10 ring-1 ring-foreground/15 backdrop-blur-md text-foreground font-semibold hover:bg-foreground/20 active:scale-[0.97] transition-all flex items-center text-sm"
              >
                Details
              </Link>
              <button
                type="button"
                onClick={pickRandom}
                className="h-10 px-4 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/10 flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer"
              >
                <Shuffle className="size-4" />
                Pick another
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRandomPick(null)}
            aria-label="Close random pick"
            className="absolute top-3 right-3 size-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Grid */}
      {filteredWatchlist.length === 0 ? (
        <EmptyState
          size="inline"
          icon={Search}
          title="Nothing matches"
          description="Try another tab or clear your search."
          action={
            searchQuery
              ? {
                  label: "Clear search",
                  onClick: () => {
                    setDraftQuery(null);
                    updateParams({ q: null });
                  },
                }
              : undefined
          }
        />
      ) : (
        <div className={GRID_CLASS}>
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
