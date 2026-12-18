"use client";

import MovieCard from "@/features/media/components/MovieCard";
import { PosterCardSkeleton } from "@/features/media/components/MediaListSkeleton";
import { type TMDBPersonCredits } from "@/features/media/types/tmdb";
import EmptyState from "@/shared/components/feedback/EmptyState";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useQueryParamUpdater } from "@/shared/hooks/useQueryParams";
import { cn } from "@/shared/lib/utils";
import { Film, Loader2, Tv } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type FilmographyTab = "all" | "movies" | "tv";

const ITEMS_PER_LOAD = 20;

const GRID_CLASS =
  "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6";

const HEADER_CLASS = "flex flex-col sm:flex-row sm:items-end justify-between gap-4";
const TITLE_CLASS = "text-xl md:text-2xl font-black tracking-tight text-foreground";
const CHIP_CLASS = "h-9 px-4 rounded-lg text-sm font-semibold flex items-center gap-2 shrink-0";

export const PersonFilmographySkeleton = () => (
  <section className="flex flex-col gap-6">
    <div className={HEADER_CLASS}>
      <h2 className={TITLE_CLASS}>Filmography</h2>
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {["w-[76px]", "w-[118px]", "w-[104px]"].map((width, i) => (
          <Skeleton key={i} className={cn("h-9 rounded-lg shrink-0", width)} />
        ))}
      </div>
    </div>
    <div className={GRID_CLASS}>
      {Array.from({ length: 7 }).map((_, i) => (
        <PosterCardSkeleton key={i} />
      ))}
    </div>
  </section>
);

interface PersonFilmographyProps {
  credits?: TMDBPersonCredits;
  isLoading?: boolean;
}

export default function PersonFilmography({ credits, isLoading }: PersonFilmographyProps) {
  const { searchParams, updateParams } = useQueryParamUpdater();
  const rawType = searchParams.get("type");
  const activeTab: FilmographyTab =
    rawType === "movies" || rawType === "tv" ? rawType : "all";
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_LOAD);

  // Cast credits with artwork, most popular first
  const allCredits = useMemo(() => {
    return (credits?.cast || [])
      .filter((item) => item.poster_path || item.backdrop_path)
      .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  }, [credits?.cast]);

  const movieCredits = useMemo(
    () => allCredits.filter((item) => item.media_type === "movie"),
    [allCredits],
  );

  const tvCredits = useMemo(
    () => allCredits.filter((item) => item.media_type === "tv"),
    [allCredits],
  );

  const activeCredits =
    activeTab === "movies" ? movieCredits : activeTab === "tv" ? tvCredits : allCredits;
  const visibleCredits = activeCredits.slice(0, visibleCount);
  const hasMore = visibleCount < activeCredits.length;

  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setVisibleCount((prev) => prev + ITEMS_PER_LOAD);
        }
      },
      { threshold: 0.1, rootMargin: "100px" },
    );

    const target = observerTarget.current;
    if (target) {
      observer.observe(target);
    }

    return () => {
      if (target) {
        observer.unobserve(target);
      }
    };
  }, [activeTab, hasMore]);

  if (isLoading) {
    return <PersonFilmographySkeleton />;
  }

  const tabs = [
    { id: "all", label: "All", count: allCredits.length, icon: null },
    { id: "movies", label: "Movies", count: movieCredits.length, icon: Film },
    { id: "tv", label: "TV Shows", count: tvCredits.length, icon: Tv },
  ] as const;

  const emptyText =
    activeTab === "movies"
      ? "No movies found in their credits."
      : activeTab === "tv"
        ? "No TV shows found in their credits."
        : "No acting credits found.";

  return (
    <section className="flex flex-col gap-6">
      <div className={HEADER_CLASS}>
        <h2 className={TITLE_CLASS}>Filmography</h2>
        <div
          role="tablist"
          aria-label="Filmography type"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  updateParams({ type: tab.id === "all" ? null : tab.id });
                  setVisibleCount(ITEMS_PER_LOAD);
                }}
                className={cn(
                  CHIP_CLASS,
                  "transition-colors cursor-pointer",
                  active
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {Icon && <Icon className="size-4" aria-hidden />}
                {tab.label}
                <span className="tabular-nums">{tab.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleCredits.length > 0 ? (
        <div key={activeTab} className={cn(GRID_CLASS, "animate-in fade-in duration-300")}>
          {visibleCredits.map((item) => (
            <MovieCard
              key={`${item.id}-${item.media_type}`}
              movie={item}
              mediaType={item.media_type}
            />
          ))}
        </div>
      ) : (
        <EmptyState size="inline" icon={Film} title="Nothing here yet" description={emptyText} />
      )}

      {/* Infinite scroll sentinel */}
      {hasMore && (
        <div
          ref={observerTarget}
          role="status"
          className="flex items-center justify-center gap-3 py-8 text-sm font-semibold text-muted-foreground"
        >
          <Loader2 className="size-5 animate-spin text-primary" aria-hidden />
          Loading more credits…
        </div>
      )}
    </section>
  );
}
