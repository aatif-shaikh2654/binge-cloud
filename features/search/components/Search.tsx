"use client";

import EmptyState from "@/shared/components/feedback/EmptyState";

import AnimeCard from "@/features/anime/components/AnimeCard";
import {
  getFilteredAnime,
  searchAnime,
} from "@/features/anime/services/anilist.service";
import {
  type AniListMedia,
  type AniListSort,
} from "@/features/anime/types/anilist";
import MovieCard from "@/features/media/components/MovieCard";
import {
  discoverMedia,
  getTrendingMovies,
  searchMedia,
} from "@/features/media/services/all.service";
import { TMDBMovie } from "@/features/media/types/tmdb";
import { PosterGridSkeleton } from "@/features/media/components/MediaListSkeleton";
import { SectionHeaderSkeleton } from "@/features/search/components/SearchSkeleton";
import { useRecentSearchStore } from "@/features/search/store/useRecentSearchStore";
import PageHeader from "@/shared/components/layout/PageHeader";
import { useDebounce } from "@/shared/hooks/useDebounce";
import {
  type QueryParamUpdates,
  useQueryParamUpdater,
} from "@/shared/hooks/useQueryParams";
import { cn } from "@/shared/lib/utils";
import { type MediaType } from "@/shared/types/common";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Clock,
  Loader2,
  Search as SearchIcon,
  SlidersHorizontal,
  Wand2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FilterPanel from "./FilterPanel";
import { openMoodPicker } from "./GlobalCommandPalette";

const CONTENT_TYPES = [
  { id: "all", label: "All" },
  { id: "movie", label: "Movies" },
  { id: "tv", label: "TV Shows" },
  { id: "anime", label: "Anime" },
] as const;

const TMDB_SORT_OPTIONS = [
  { id: "popularity.desc", label: "Most Popular" },
  { id: "vote_average.desc", label: "Top Rated" },
  { id: "primary_release_date.desc", label: "Latest" },
  { id: "revenue.desc", label: "Box Office" },
];

const ANIME_SORT_OPTIONS = [
  { id: "POPULARITY_DESC", label: "Most Popular" },
  { id: "SCORE_DESC", label: "Top Rated" },
  { id: "TRENDING_DESC", label: "Trending Now" },
  { id: "START_DATE_DESC", label: "Newest" },
];

const RATING_PRESETS = [
  { id: "any", label: "Any Rating", min: 0 },
  { id: "6", label: "6+ Good", min: 6 },
  { id: "7", label: "7+ Great", min: 7 },
  { id: "8", label: "8+ Excellent", min: 8 },
  { id: "9", label: "9+ Masterpiece", min: 9 },
];

const RUNTIME_PRESETS = [
  { id: "any", label: "Any Length" },
  { id: "short", label: "Quick (< 95m)" },
  { id: "medium", label: "Standard (95–130m)" },
  { id: "long", label: "Epic (130m+)" },
];

const LANGUAGES = [
  { id: "all", label: "All Languages" },
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "ko", label: "Korean" },
  { id: "ja", label: "Japanese" },
  { id: "es", label: "Spanish" },
];

const YEARS = Array.from({ length: 127 }, (_, i) => (2026 - i).toString());

export interface SearchFilters {
  contentType: "all" | MediaType;
  selectedGenres: number[];
  animeGenres: string[];
  fromYear: string;
  toYear: string;
  minRating: string;
  sortBy: string;
  ratingPreset: string;
  runtime: string;
  language: string;
}

const INITIAL_FILTERS: SearchFilters = {
  contentType: "all",
  selectedGenres: [],
  animeGenres: [],
  fromYear: "Any",
  toYear: "Any",
  minRating: "Any Rating",
  sortBy: "popularity.desc",
  ratingPreset: "any",
  runtime: "any",
  language: "all",
};

interface NormalizedPage {
  page: number;
  hasNextPage: boolean;
  totalResults: number;
  tmdbResults: TMDBMovie[];
  animeResults: AniListMedia[];
}

function filtersToQueryUpdates(next: SearchFilters): QueryParamUpdates {
  const isAnime = next.contentType === "anime";
  const defaultSort = isAnime ? "POPULARITY_DESC" : "popularity.desc";
  const activeGenres = isAnime
    ? next.animeGenres
    : next.selectedGenres.map(String);

  return {
    type: next.contentType === "all" ? null : next.contentType,
    genres: activeGenres.length > 0 ? activeGenres.join(",") : null,
    from: next.fromYear === "Any" ? null : next.fromYear,
    to: !isAnime && next.toYear !== "Any" ? next.toYear : null,
    rating:
      !isAnime && next.minRating !== "Any Rating" ? next.minRating : null,
    sort: next.sortBy === defaultSort ? null : next.sortBy,
    runtime: !isAnime && next.runtime !== "any" ? next.runtime : null,
    lang: !isAnime && next.language !== "all" ? next.language : null,
  };
}

const Search = () => {
  const { searchParams, updateParams } = useQueryParamUpdater();

  const urlQuery = searchParams.get("q") || "";
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setDraftQuery(null);
  }
  const query = draftQuery ?? urlQuery;

  const filters = useMemo<SearchFilters>(() => {
    const rawType = searchParams.get("type");
    const contentType: SearchFilters["contentType"] =
      rawType === "movie" || rawType === "tv" || rawType === "anime"
        ? rawType
        : "all";
    const isAnime = contentType === "anime";
    const rawGenres = (searchParams.get("genres") || "")
      .split(",")
      .filter(Boolean);
    const minRating = searchParams.get("rating") || "Any Rating";
    const ratingPreset = RATING_PRESETS.some((p) => p.id === minRating)
      ? minRating
      : "any";
    const defaultSort = isAnime ? "POPULARITY_DESC" : "popularity.desc";

    return {
      contentType,
      selectedGenres: isAnime
        ? []
        : rawGenres.map(Number).filter((id) => Number.isInteger(id) && id > 0),
      animeGenres: isAnime ? rawGenres : [],
      fromYear: searchParams.get("from") || "Any",
      toYear: searchParams.get("to") || "Any",
      minRating,
      sortBy: searchParams.get("sort") || defaultSort,
      ratingPreset,
      runtime: searchParams.get("runtime") || "any",
      language: searchParams.get("lang") || "all",
    };
  }, [searchParams]);

  const [showFilters, setShowFilters] = useState(() =>
    ["genres", "from", "to", "rating", "sort", "runtime", "lang"].some((k) =>
      searchParams.has(k),
    ),
  );

  const debouncedQuery = useDebounce(query, 450);
  const debouncedDraft = useDebounce(draftQuery, 450);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debouncedDraft === null) return;
    const nextQ = debouncedDraft.trim() || null;
    const currentQ = urlQuery.trim() || null;
    if (nextQ !== currentQ) {
      updateParams({ q: nextQ });
    }
  }, [debouncedDraft, urlQuery, updateParams]);

  const recentSearches = useRecentSearchStore((state) => state.terms);
  const saveRecentSearch = useRecentSearchStore((state) => state.add);
  const removeRecentSearch = useRecentSearchStore((state) => state.remove);
  const clearRecentSearches = useRecentSearchStore((state) => state.clear);
  useEffect(() => {
    useRecentSearchStore.getState().hydrate();
  }, []);

  const isAnimeMode = filters.contentType === "anime";

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery<NormalizedPage>({
      queryKey: ["search", debouncedQuery, filters],
      queryFn: async ({ pageParam = 1 }) => {
        const page = Number(pageParam) || 1;

        if (isAnimeMode) {
          if (debouncedQuery.trim()) {
            const res = await searchAnime(debouncedQuery.trim(), page, 24);
            return {
              page: res.pageInfo.currentPage,
              hasNextPage: res.pageInfo.hasNextPage,
              totalResults: res.pageInfo.total,
              tmdbResults: [],
              animeResults: res.media || [],
            };
          }
          const validAnimeSorts: AniListSort[] = [
            "POPULARITY_DESC",
            "SCORE_DESC",
            "TRENDING_DESC",
            "START_DATE_DESC",
          ];
          const sort: AniListSort = validAnimeSorts.includes(
            filters.sortBy as AniListSort,
          )
            ? (filters.sortBy as AniListSort)
            : "POPULARITY_DESC";

          const res = await getFilteredAnime({
            sort: [sort],
            page,
            perPage: 24,
            genre_in:
              filters.animeGenres.length > 0 ? filters.animeGenres : undefined,
            seasonYear:
              filters.fromYear !== "Any" ? Number(filters.fromYear) : undefined,
          });
          return {
            page: res.pageInfo.currentPage,
            hasNextPage: res.pageInfo.hasNextPage,
            totalResults: res.pageInfo.total,
            tmdbResults: [],
            animeResults: res.media || [],
          };
        }

        // TMDB Search + Anime mix when query is present and contentType === "all"
        if (debouncedQuery.trim()) {
          const [tmdbRes, animeRes] = await Promise.all([
            searchMedia(debouncedQuery.trim(), page),
            filters.contentType === "all" && page === 1
              ? searchAnime(debouncedQuery.trim(), 1, 8).catch(() => null)
              : Promise.resolve(null),
          ]);

          const filteredTmdb = (tmdbRes.results || []).filter(
            (item: TMDBMovie) => {
              const typeMatch =
                filters.contentType === "all"
                  ? item.media_type === "movie" || item.media_type === "tv"
                  : item.media_type === filters.contentType;
              return typeMatch && item.poster_path;
            },
          );

          return {
            page: tmdbRes.page,
            hasNextPage: tmdbRes.page < tmdbRes.total_pages,
            totalResults: tmdbRes.total_results,
            tmdbResults: filteredTmdb,
            animeResults: animeRes?.media || [],
          };
        }

        // Discovery mode
        const isTv = filters.contentType === "tv";
        let sortBy = filters.sortBy.includes(".")
          ? filters.sortBy
          : "popularity.desc";
        // TV discover has no release-date or revenue sorts
        if (isTv && sortBy === "primary_release_date.desc") {
          sortBy = "first_air_date.desc";
        } else if (isTv && sortBy === "revenue.desc") {
          sortBy = "popularity.desc";
        }
        const params: Record<string, string | number> = {
          page,
          sort_by: sortBy,
        };

        if (filters.selectedGenres.length > 0) {
          params.with_genres = filters.selectedGenres.join(",");
        }

        if (filters.fromYear !== "Any") {
          params["primary_release_date.gte"] = `${filters.fromYear}-01-01`;
          params["first_air_date.gte"] = `${filters.fromYear}-01-01`;
        }

        if (filters.toYear !== "Any") {
          params["primary_release_date.lte"] = `${filters.toYear}-12-31`;
          params["first_air_date.lte"] = `${filters.toYear}-12-31`;
        }

        if (filters.minRating !== "Any Rating") {
          params["vote_average.gte"] = parseFloat(filters.minRating);
          params["vote_count.gte"] = 50;
        }

        if (filters.language !== "all") {
          params.with_original_language = filters.language;
        }

        // Runtime presets are movie lengths; on TV they would filter by episode runtime
        const runtimeRange: Record<string, [number, number | undefined]> = {
          short: [45, 95],
          medium: [95, 130],
          long: [130, undefined],
        };
        const range = isTv ? undefined : runtimeRange[filters.runtime];
        if (range) {
          params["with_runtime.gte"] = range[0];
          if (range[1] !== undefined) params["with_runtime.lte"] = range[1];
        }

        const hasTmdbFilters =
          filters.selectedGenres.length > 0 ||
          filters.fromYear !== "Any" ||
          filters.toYear !== "Any" ||
          filters.minRating !== "Any Rating" ||
          filters.language !== "all" ||
          (!isTv && filters.runtime !== "any");

        if (filters.contentType === "all") {
          const res = hasTmdbFilters
            ? await discoverMedia("movie", params)
            : await getTrendingMovies(page);
          return {
            page: res.page,
            hasNextPage: res.page < res.total_pages,
            totalResults: res.total_results,
            tmdbResults: res.results || [],
            animeResults: [],
          };
        }

        const res = await discoverMedia(filters.contentType, params);
        return {
          page: res.page,
          hasNextPage: res.page < res.total_pages,
          totalResults: res.total_results,
          tmdbResults: (res.results || []).map((m) => ({
            ...m,
            media_type: filters.contentType as MediaType,
          })),
          animeResults: [],
        };
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.hasNextPage ? lastPage.page + 1 : undefined,
    });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    if (scrollRef.current) {
      observer.observe(scrollRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const updateFilter = useCallback(
    <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      const next = { ...filters, [key]: value };
      if (key === "contentType") {
        if (value === "anime" && filters.sortBy.includes(".")) {
          next.sortBy = "POPULARITY_DESC";
        } else if (value !== "anime" && !filters.sortBy.includes(".")) {
          next.sortBy = "popularity.desc";
        }
      }
      updateParams(filtersToQueryUpdates(next));
    },
    [filters, updateParams],
  );

  const applyPreset = useCallback(
    (preset: Partial<SearchFilters>) => {
      updateParams(filtersToQueryUpdates({ ...INITIAL_FILTERS, ...preset }));
    },
    [updateParams],
  );

  const toggleGenre = useCallback(
    (genreId: number) => {
      const nextGenres = filters.selectedGenres.includes(genreId)
        ? filters.selectedGenres.filter((id) => id !== genreId)
        : [...filters.selectedGenres, genreId];
      updateParams({
        genres: nextGenres.length > 0 ? nextGenres.join(",") : null,
      });
    },
    [filters.selectedGenres, updateParams],
  );

  const toggleAnimeGenre = useCallback(
    (genre: string) => {
      const nextGenres = filters.animeGenres.includes(genre)
        ? filters.animeGenres.filter((g) => g !== genre)
        : [...filters.animeGenres, genre];
      updateParams({
        genres: nextGenres.length > 0 ? nextGenres.join(",") : null,
      });
    },
    [filters.animeGenres, updateParams],
  );

  const clearFilters = useCallback(() => {
    updateParams(filtersToQueryUpdates(INITIAL_FILTERS));
  }, [updateParams]);

  const tmdbResults = data?.pages.flatMap((page) => page.tmdbResults) || [];
  const animeResults = data?.pages.flatMap((page) => page.animeResults) || [];
  const totalResults = data?.pages[0]?.totalResults || 0;
  const totalLoadedCount = tmdbResults.length + animeResults.length;

  // Filters set inside the panel (the content type has its own tabs)
  const activeFilterCount = [
    filters.selectedGenres.length > 0 || filters.animeGenres.length > 0,
    filters.fromYear !== "Any",
    filters.toYear !== "Any",
    filters.minRating !== "Any Rating",
    filters.runtime !== "any",
    filters.language !== "all",
  ].filter(Boolean).length;

  const trimmedQuery = debouncedQuery.trim();

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      {/* Search header band */}
      <section className="border-b border-border bg-card">
        <div className="px-6 lg:px-20 pt-8 md:pt-10 pb-5 flex flex-col gap-6">
          <PageHeader
            title="Search"
            description="Find movies, series and anime across the whole library."
            className="px-0 lg:px-0"
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <SearchIcon
                className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setDraftQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    saveRecentSearch(query);
                    setDraftQuery(null);
                    updateParams({ q: query.trim() || null });
                  }
                }}
                placeholder="Search movies, TV shows, anime..."
                aria-label="Search titles"
                className="w-full h-14 rounded-lg bg-background border border-border pl-12 pr-12 text-base font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors [&::-webkit-search-cancel-button]:hidden"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftQuery(null);
                    updateParams({ q: null });
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 size-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer transition-colors"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                aria-expanded={showFilters}
                className={cn(
                  "flex-1 sm:flex-none h-14 px-5 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-colors cursor-pointer",
                  showFilters
                    ? "bg-foreground text-background hover:bg-foreground/85"
                    : "bg-muted text-foreground hover:bg-foreground/10",
                )}
              >
                <SlidersHorizontal className="size-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded bg-primary text-white text-xs font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={openMoodPicker}
                className="flex-1 sm:flex-none h-14 px-5 rounded-lg bg-primary text-white hover:bg-blue-700 flex items-center justify-center gap-2 text-sm font-bold transition-colors cursor-pointer"
              >
                <Wand2 className="size-4" />
                Mood Picker
              </button>
            </div>
          </div>

          {!query.trim() && recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground mr-1">
                Recent
              </span>
              {recentSearches.map((term) => (
                <div
                  key={term}
                  className="inline-flex h-8 items-center rounded-lg bg-muted text-sm font-medium text-foreground transition-colors hover:bg-foreground/10"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDraftQuery(null);
                      updateParams({ q: term });
                    }}
                    className="flex h-full items-center gap-2 pl-3 pr-1.5 cursor-pointer"
                  >
                    <Clock className="size-3.5 text-muted-foreground" />
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRecentSearch(term)}
                    aria-label={`Remove "${term}" from recent searches`}
                    className="flex h-full items-center pl-1 pr-2.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={clearRecentSearches}
                className="h-8 px-2 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Content type tabs */}
          <div
            role="tablist"
            aria-label="Content type"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar"
          >
            {CONTENT_TYPES.map((type) => {
              const active = filters.contentType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() =>
                    updateFilter(
                      "contentType",
                      type.id as SearchFilters["contentType"],
                    )
                  }
                  className={cn(
                    "h-9 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0",
                    active
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>

        {showFilters && (
          <div className="border-t border-border animate-in fade-in duration-200">
            <div className="px-6 lg:px-20 py-6">
              <FilterPanel
                filters={filters}
                updateFilter={updateFilter}
                toggleGenre={toggleGenre}
                toggleAnimeGenre={toggleAnimeGenre}
                applyPreset={applyPreset}
                clearFilters={clearFilters}
                totalResults={totalResults}
                resultsCount={totalLoadedCount}
                sortOptions={isAnimeMode ? ANIME_SORT_OPTIONS : TMDB_SORT_OPTIONS}
                ratingPresets={RATING_PRESETS}
                runtimePresets={RUNTIME_PRESETS}
                languages={LANGUAGES}
                years={YEARS}
              />
            </div>
          </div>
        )}
      </section>

      {/* Results: opening a result counts as a finished search */}
      <div
        className="px-6 lg:px-20 pt-8"
        onClickCapture={() => {
          if (trimmedQuery) saveRecentSearch(trimmedQuery);
        }}
      >
        {isLoading ? (
          <div className="flex flex-col gap-5" role="status" aria-label="Loading results">
            <SectionHeaderSkeleton />
            <PosterGridSkeleton count={14} />
          </div>
        ) : totalLoadedCount === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title={trimmedQuery ? `No matches for "${trimmedQuery}"` : "No matches"}
            description="Try different search terms or adjust your filters."
            action={
              activeFilterCount > 0 || filters.contentType !== "all"
                ? { label: "Clear filters", onClick: clearFilters }
                : undefined
            }
          />
        ) : (
          <div className="flex flex-col gap-12">
            {animeResults.length > 0 && (
              <section className="flex flex-col gap-5">
                <ResultsHeader
                  title={
                    isAnimeMode
                      ? trimmedQuery
                        ? `Anime matching "${trimmedQuery}"`
                        : "Discover anime"
                      : "Anime"
                  }
                  count={isAnimeMode ? totalResults : animeResults.length}
                />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6">
                  {animeResults.map((anime, idx) => (
                    <div
                      key={`anime-${anime.id}-${idx}`}
                      className="animate-in fade-in duration-300"
                    >
                      <AnimeCard anime={anime} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {tmdbResults.length > 0 && (
              <section className="flex flex-col gap-5">
                <ResultsHeader
                  title={
                    trimmedQuery
                      ? filters.contentType === "movie"
                        ? `Movies matching "${trimmedQuery}"`
                        : filters.contentType === "tv"
                          ? `Series matching "${trimmedQuery}"`
                          : "Movies & series"
                      : filters.contentType === "movie"
                        ? "Discover movies"
                        : filters.contentType === "tv"
                          ? "Discover series"
                          : activeFilterCount > 0
                            ? "Discover movies"
                            : "Trending now"
                  }
                  count={totalResults}
                />
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6">
                  {tmdbResults.map((item, idx) => (
                    <div
                      key={`${item.media_type}-${item.id}-${idx}`}
                      className="animate-in fade-in duration-300"
                    >
                      <MovieCard movie={item} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div ref={scrollRef} className="min-h-10 flex items-center justify-center">
              {isFetchingNextPage ? (
                <div
                  role="status"
                  className="flex items-center gap-3 py-4 text-sm font-semibold text-muted-foreground"
                >
                  <Loader2 className="size-5 animate-spin text-primary" aria-hidden />
                  Loading more results…
                </div>
              ) : !hasNextPage ? (
                <div className="flex w-full items-center gap-4 py-4">
                  <div className="h-px flex-1 bg-border" />
                  <p className="text-sm font-semibold text-muted-foreground">
                    You&apos;ve reached the end
                  </p>
                  <div className="h-px flex-1 bg-border" />
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/** Section header for a results group: title on the left, count on the right. */
const ResultsHeader = ({ title, count }: { title: string; count: number }) => (
  <div className="flex items-end justify-between gap-4">
    <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground line-clamp-1">
      {title}
    </h2>
    {count > 0 && (
      <span className="shrink-0 text-sm font-semibold text-muted-foreground">
        {count.toLocaleString()} {count === 1 ? "title" : "titles"}
      </span>
    )}
  </div>
);

export default Search;
