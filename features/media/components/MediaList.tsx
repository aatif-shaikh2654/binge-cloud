"use client";

import {
  discoverMedia,
  getSimilarMedia,
  getTrendingMedia,
} from "@/features/media/services/all.service";
import { useQueryParamUpdater } from "@/shared/hooks/useQueryParams";
import { type MediaType } from "@/shared/types/common";
import { type TMDBMovie, type TMDBResponse } from "@/features/media/types/tmdb";
import FilterBarContainer from "@/features/search/components/FilterBarContainer";
import MediaFilterFields from "@/features/search/components/MediaFilterFields";
import MovieCard from "@/features/media/components/MovieCard";
import { useInfiniteQuery } from "@tanstack/react-query";
import { PosterGridSkeleton } from "@/features/media/components/MediaListSkeleton";
import EmptyState from "@/shared/components/feedback/EmptyState";
import { Loader2, SearchX } from "lucide-react";
import React, { useCallback, useMemo, useRef } from "react";

interface MediaListProps {
  initialData: TMDBResponse<TMDBMovie>;
  mediaType: MediaType | "all";
  relatedTo?: string | number;
  filter?: string;
  genreId?: number;
  platformId?: string;
  isBollywood?: boolean;
}

const MediaList: React.FC<MediaListProps> = ({
  initialData,
  mediaType,
  relatedTo,
  filter,
  genreId,
  platformId,
  isBollywood = false,
}) => {
  const { searchParams, updateParams } = useQueryParamUpdater();

  const defaultSort = filter === "trending" ? "trending" : "popularity.desc";
  const defaultGenres = useMemo(
    () => (genreId ? [genreId.toString()] : []),
    [genreId],
  );
  const defaultPlatform = platformId || "all";

  const selectedGenres = useMemo(() => {
    if (searchParams.has("genres")) {
      return (searchParams.get("genres") || "").split(",").filter(Boolean);
    }
    return defaultGenres;
  }, [searchParams, defaultGenres]);

  const selectedYear = searchParams.get("year") || "all";
  const selectedPlatform = searchParams.has("platform")
    ? searchParams.get("platform") || "all"
    : defaultPlatform;
  const selectedSort = searchParams.get("sort") || defaultSort;

  const setSelectedGenres = useCallback(
    (genres: string[]) => {
      const isRouteDefault =
        genres.length === defaultGenres.length &&
        genres.every((g, i) => g === defaultGenres[i]);
      if (isRouteDefault) {
        updateParams({ genres: null });
      } else {
        updateParams({ genres: genreId ? genres.join(",") : genres.length > 0 ? genres.join(",") : null });
      }
    },
    [defaultGenres, genreId, updateParams],
  );

  const setSelectedYear = useCallback(
    (year: string) => {
      updateParams({ year: year === "all" ? null : year });
    },
    [updateParams],
  );

  const setSelectedPlatform = useCallback(
    (platform: string) => {
      updateParams({ platform: platform === defaultPlatform ? null : platform });
    },
    [defaultPlatform, updateParams],
  );

  const setSelectedSort = useCallback(
    (sort: string) => {
      updateParams({ sort: sort === defaultSort ? null : sort });
    },
    [defaultSort, updateParams],
  );

  const resetTmdbFilters = useCallback(() => {
    updateParams({ genres: null, year: null, platform: null, sort: null });
  }, [updateParams]);

  const hasActiveFilters =
    selectedGenres.length > 0 ||
    selectedYear !== "all" ||
    selectedPlatform !== "all" ||
    selectedSort !== defaultSort;

  const isDefault =
    selectedGenres.length === defaultGenres.length &&
    selectedGenres.every((g, i) => g === defaultGenres[i]) &&
    selectedYear === "all" &&
    selectedSort === defaultSort &&
    selectedPlatform === defaultPlatform;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: [
        "media-list",
        mediaType,
        relatedTo,
        filter,
        genreId,
        selectedGenres,
        selectedYear,
        selectedSort,
        selectedPlatform,
        isBollywood,
      ],
      queryFn: async ({ pageParam = 1 }) => {
        if (relatedTo) {
          return getSimilarMedia(relatedTo, mediaType as MediaType, pageParam);
        } else if (selectedSort === "trending" && isDefault && !isBollywood) {
          return getTrendingMedia(
            mediaType as "movie" | "tv",
            "week",
            pageParam,
          );
        } else {
          const params: Parameters<typeof discoverMedia>[1] = {
            page: pageParam,
          };

          if (isBollywood) {
            params.with_original_language = "hi";
            params.with_origin_country = "IN";
          }

          // Commas represent AND operator in TMDB discover genres parameter
          if (selectedGenres.length > 0) {
            params.with_genres = selectedGenres.join(",");
          }

          if (selectedPlatform !== "all") {
            params.with_watch_providers = selectedPlatform;
            params.watch_region = isBollywood ? "IN" : "US";
            params.with_watch_monetization_types = "flatrate";
          }

          if (mediaType === "all") {
            const getParamsForType = (type: "movie" | "tv") => {
              const typeParams = { ...params };
              if (isBollywood) {
                const todayStr = new Date().toISOString().split("T")[0];
                if (selectedSort === "popularity.desc") {
                  const threeYearsAgo = new Date();
                  threeYearsAgo.setFullYear(new Date().getFullYear() - 3);
                  const threeYearsAgoStr = threeYearsAgo.toISOString().split("T")[0];
                  if (type === "movie") {
                    typeParams["primary_release_date.gte"] = threeYearsAgoStr;
                    typeParams["primary_release_date.lte"] = todayStr;
                  } else {
                    typeParams["first_air_date.gte"] = threeYearsAgoStr;
                    typeParams["first_air_date.lte"] = todayStr;
                  }
                } else {
                  if (type === "movie") {
                    typeParams["primary_release_date.lte"] = todayStr;
                  } else {
                    typeParams["first_air_date.lte"] = todayStr;
                  }
                }
              }
              if (selectedYear !== "all") {
                if (type === "movie") typeParams.primary_release_year = selectedYear;
                else typeParams.first_air_date_year = selectedYear;
              }
              if (
                selectedSort === "release_date.desc" ||
                selectedSort === "primary_release_date.desc" ||
                selectedSort === "first_air_date.desc"
              ) {
                typeParams.sort_by = type === "movie" ? "primary_release_date.desc" : "first_air_date.desc";
              } else if (selectedSort === "trending") {
                typeParams.sort_by = "popularity.desc";
              } else {
                typeParams.sort_by = selectedSort;
              }
              return typeParams;
            };

            const [moviesResponse, tvResponse] = await Promise.all([
              discoverMedia("movie", getParamsForType("movie")),
              discoverMedia("tv", getParamsForType("tv")),
            ]);

            const movies = (moviesResponse.results || []).map((item) => ({
              ...item,
              media_type: "movie" as const,
            }));
            const tvShows = (tvResponse.results || []).map((item) => ({
              ...item,
              media_type: "tv" as const,
            }));

            const combined = [...movies, ...tvShows];

            if (selectedSort === "vote_average.desc") {
              combined.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
            } else if (
              selectedSort === "release_date.desc" ||
              selectedSort === "primary_release_date.desc" ||
              selectedSort === "first_air_date.desc"
            ) {
              combined.sort((a, b) => {
                const dateA = new Date(a.release_date || a.first_air_date || 0).getTime();
                const dateB = new Date(b.release_date || b.first_air_date || 0).getTime();
                return dateB - dateA;
              });
            } else {
              combined.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
            }

            return {
              page: pageParam,
              results: combined,
              total_pages: Math.max(moviesResponse.total_pages, tvResponse.total_pages),
              total_results: moviesResponse.total_results + tvResponse.total_results,
            } as TMDBResponse<TMDBMovie>;
          } else {
            if (isBollywood) {
              const todayStr = new Date().toISOString().split("T")[0];
              if (selectedSort === "popularity.desc") {
                const threeYearsAgo = new Date();
                threeYearsAgo.setFullYear(new Date().getFullYear() - 3);
                const threeYearsAgoStr = threeYearsAgo.toISOString().split("T")[0];
                if (mediaType === "movie") {
                  params["primary_release_date.gte"] = threeYearsAgoStr;
                  params["primary_release_date.lte"] = todayStr;
                } else if (mediaType === "tv") {
                  params["first_air_date.gte"] = threeYearsAgoStr;
                  params["first_air_date.lte"] = todayStr;
                }
              } else {
                if (mediaType === "movie") {
                  params["primary_release_date.lte"] = todayStr;
                } else if (mediaType === "tv") {
                  params["first_air_date.lte"] = todayStr;
                }
              }
            }

            if (selectedYear !== "all") {
              if (mediaType === "movie")
                params.primary_release_year = selectedYear;
              else params.first_air_date_year = selectedYear;
            }

            if (selectedSort === "trending") {
              params.sort_by = "popularity.desc";
            } else {
              params.sort_by = selectedSort;
            }

            return discoverMedia(mediaType, params);
          }
        }
      },
      initialPageParam: 1,
      getNextPageParam: (lastPage) => {
        if (lastPage.page < lastPage.total_pages) {
          return lastPage.page + 1;
        }
        return undefined;
      },
      getPreviousPageParam: (firstPage) => {
        if (firstPage.page > 1) {
          return firstPage.page - 1;
        }
        return undefined;
      },
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
      // Load initial data on mount without fetching
      initialData: () => {
        if (initialData && isDefault) {
          return {
            pages: [initialData],
            pageParams: [1],
          };
        }
        return undefined;
      },
    });

  const items = data?.pages.flatMap((page) => page.results || []) || [];

  const observerRef = useRef<IntersectionObserver | null>(null);

  const lastItemRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) {
            fetchNextPage();
          }
        },
        {
          rootMargin: "400px",
        },
      );

      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  return (
    <div className="px-6 lg:px-20 flex flex-col gap-10">
      {/* Hide filters on recommendation pages */}
      {!relatedTo && (
        <FilterBarContainer
          hasActiveFilters={hasActiveFilters}
          onClear={resetTmdbFilters}
        >
          <MediaFilterFields
            mediaType={mediaType}
            selectedGenres={selectedGenres}
            setSelectedGenres={setSelectedGenres}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            selectedPlatform={selectedPlatform}
            setSelectedPlatform={setSelectedPlatform}
            selectedSort={selectedSort}
            setSelectedSort={setSelectedSort}
            filter={filter}
          />
        </FilterBarContainer>
      )}

      {isLoading && items.length === 0 ? (
        <PosterGridSkeleton count={14} mobileGapX="gap-x-4" />
      ) : items.length === 0 ? (
        <EmptyState
          size="inline"
          icon={SearchX}
          title="No titles match these filters"
          description="Try a different genre, year or sort order."
          action={
            hasActiveFilters
              ? { label: "Reset filters", onClick: resetTmdbFilters }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-x-4 gap-y-6">
          {items.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              ref={index === items.length - 1 ? lastItemRef : null}
              className="animate-in fade-in duration-300"
            >
              <MovieCard
                movie={item}
                mediaType={mediaType === "all" ? item.media_type : mediaType}
              />
            </div>
          ))}
        </div>
      )}

      {isFetchingNextPage && (
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-10 text-sm font-semibold text-muted-foreground"
        >
          <Loader2 className="size-5 animate-spin text-primary" aria-hidden />
          Loading more titles…
        </div>
      )}

      {!hasNextPage && items.length > 0 && !isLoading && (
        <div className="flex items-center gap-4 py-10">
          <div className="h-px flex-1 bg-border" />
          <p className="text-sm font-semibold text-muted-foreground">
            You&apos;ve reached the end
          </p>
          <div className="h-px flex-1 bg-border" />
        </div>
      )}
    </div>
  );
};

export default MediaList;
