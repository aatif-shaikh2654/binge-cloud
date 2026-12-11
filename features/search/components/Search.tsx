"use client";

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
import PageHeader from "@/shared/components/layout/PageHeader";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { cn } from "@/shared/lib/utils";
import { type MediaType } from "@/shared/types/common";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Loader2,
  Search as SearchIcon,
  SlidersHorizontal,
  Wand2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

const Search = ({ initialQuery = "" }: { initialQuery?: string }) => {
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState<SearchFilters>(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedQuery = useDebounce(query, 450);
  const scrollRef = useRef<HTMLDivElement>(null);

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

  const updateFilter = <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K],
  ) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "contentType") {
        if (value === "anime" && prev.sortBy.includes(".")) {
          next.sortBy = "POPULARITY_DESC";
        } else if (value !== "anime" && !prev.sortBy.includes(".")) {
          next.sortBy = "popularity.desc";
        }
      }
      return next;
    });
  };

  const applyPreset = (preset: Partial<SearchFilters>) => {
    setFilters({ ...INITIAL_FILTERS, ...preset });
  };

  const toggleGenre = (genreId: number) => {
    setFilters((prev) => ({
      ...prev,
      selectedGenres: prev.selectedGenres.includes(genreId)
        ? prev.selectedGenres.filter((id) => id !== genreId)
        : [...prev.selectedGenres, genreId],
    }));
  };

  const toggleAnimeGenre = (genre: string) => {
    setFilters((prev) => ({
      ...prev,
      animeGenres: prev.animeGenres.includes(genre)
        ? prev.animeGenres.filter((g) => g !== genre)
        : [...prev.animeGenres, genre],
    }));
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const tmdbResults = data?.pages.flatMap((page) => page.tmdbResults) || [];
  const animeResults = data?.pages.flatMap((page) => page.animeResults) || [];
  const totalResults = data?.pages[0]?.totalResults || 0;
  const totalLoadedCount = tmdbResults.length + animeResults.length;

  return (
    <div className="min-h-screen bg-background pt-8 pb-20 px-0 text-white">
      <div className="mx-auto mb-8">
        <PageHeader
          title="Search"
          description="Find your favorite movies, series, and anime across our entire library."
          className="mb-6"
        />

        <div className="flex flex-wrap gap-3 items-center px-4 lg:px-20">
          <div className="relative flex-1 min-w-[220px] group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <SearchIcon className="w-4 h-4 text-white/60 group-focus-within:text-blue-500 transition-colors" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, TV shows, anime..."
              className="w-full bg-card/50 border font-bold border-white/20 text-white pl-12 pr-12 py-3 rounded-lg text-sm placeholder:text-white/40 focus:outline-none focus:border-blue-600 shadow-xl transition-all"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute inset-y-0 right-4 flex items-center text-white/40 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "h-12 px-5 rounded-lg transition-all duration-300 flex items-center gap-2 font-bold text-xs cursor-pointer",
              showFilters
                ? "bg-blue-600 text-white shadow-[0_0_25px_rgba(37,99,235,0.4)]"
                : "bg-card/50 border border-white/20 text-white/60 hover:text-white hover:bg-card/80",
            )}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <button
            onClick={openMoodPicker}
            className="h-12 px-5 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-300 hover:text-white transition-all duration-300 flex items-center gap-2 font-bold text-xs cursor-pointer shadow-lg"
          >
            <Wand2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Mood Picker</span>
          </button>
        </div>

        {/* Quick Content Type Pills directly below search bar */}
        <div className="flex items-center gap-2 px-4 lg:px-20 mt-4 overflow-x-auto no-scrollbar">
          {CONTENT_TYPES.map((type) => (
            <button
              key={type.id}
              onClick={() =>
                updateFilter(
                  "contentType",
                  type.id as SearchFilters["contentType"],
                )
              }
              className={cn(
                "px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer shrink-0",
                filters.contentType === type.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                  : "bg-white/5 text-white/50 hover:text-white hover:bg-white/10",
              )}
            >
              {type.label}
            </button>
          ))}
        </div>

        <div
          className={cn(
            "mt-4 overflow-hidden transition-all duration-500 ease-in-out px-4 lg:px-20",
            showFilters
              ? "max-h-[1400px] opacity-100 mb-10"
              : "max-h-0 opacity-0",
          )}
        >
          <FilterPanel
            filters={filters}
            updateFilter={updateFilter}
            toggleGenre={toggleGenre}
            toggleAnimeGenre={toggleAnimeGenre}
            applyPreset={applyPreset}
            clearFilters={clearFilters}
            totalResults={totalResults}
            resultsCount={totalLoadedCount}
            contentTypes={[...CONTENT_TYPES]}
            sortOptions={isAnimeMode ? ANIME_SORT_OPTIONS : TMDB_SORT_OPTIONS}
            ratingPresets={RATING_PRESETS}
            runtimePresets={RUNTIME_PRESETS}
            languages={LANGUAGES}
            years={YEARS}
          />
        </div>
      </div>

      <div className="max-w-[1800px] mx-auto px-4 lg:px-20">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-40 gap-6">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            <p className="text-white/20 font-bold uppercase tracking-widest text-[9px]">
              Scanning database...
            </p>
          </div>
        ) : totalLoadedCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 text-center animate-in fade-in zoom-in-95 duration-700">
            <SearchIcon className="w-12 h-12 text-white/5 mb-6" />
            <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-tight">
              No Matches
            </h2>
            <p className="text-white/40 max-w-xs text-xs font-medium leading-relaxed">
              Try adjusting your filters or search terms.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Anime Matches Section when in "all" search or "anime" mode */}
            {animeResults.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-8 bg-purple-500 rounded-full" />
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-widest text-white">
                        {isAnimeMode
                          ? debouncedQuery
                            ? `Anime Results for "${debouncedQuery}"`
                            : "Discover Anime"
                          : "Matching Anime"}
                      </h3>
                      {isAnimeMode && (
                        <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest mt-0.5">
                          {totalResults.toLocaleString()} titles found
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6">
                  {animeResults.map((anime, idx) => (
                    <div
                      key={`anime-${anime.id}-${idx}`}
                      className="animate-in fade-in slide-in-from-bottom-5 duration-500"
                      style={{
                        animationDelay: `${(idx % 20) * 20}ms`,
                        animationFillMode: "backwards",
                      }}
                    >
                      <AnimeCard anime={anime} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Movies & TV Shows Section */}
            {tmdbResults.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-8 bg-blue-600 rounded-full" />
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-widest text-white">
                        {debouncedQuery
                          ? `Movies & TV Results for "${debouncedQuery}"`
                          : "Discover"}
                      </h3>
                      <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest mt-0.5">
                        {totalResults.toLocaleString()} titles found
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-3 gap-y-6">
                  {tmdbResults.map((item, idx) => (
                    <div
                      key={`${item.media_type}-${item.id}-${idx}`}
                      className="animate-in fade-in slide-in-from-bottom-5 duration-500"
                      style={{
                        animationDelay: `${(idx % 20) * 20}ms`,
                        animationFillMode: "backwards",
                      }}
                    >
                      <MovieCard movie={item} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div ref={scrollRef} className="py-20 flex justify-center">
              {isFetchingNextPage ? (
                <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              ) : hasNextPage ? (
                <div className="h-10 w-full" />
              ) : (
                <p className="text-[9px] font-bold uppercase tracking-widest text-white/10">
                  End of results
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
