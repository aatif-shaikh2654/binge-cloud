"use client";

import EmptyState from "@/shared/components/feedback/EmptyState";

import { useDebounce } from "@/shared/hooks/useDebounce";
import { searchAnime } from "@/features/anime/services/anilist.service";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { PosterCardSkeleton } from "@/features/media/components/MediaListSkeleton";
import { cn } from "@/shared/lib/utils";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import AnimeCard from "./AnimeCard";
import AnimeSearchCard from "./AnimeSearchCard";

const AnimeSearch = () => {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 400);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<HTMLDivElement>(null);

  const closeSearch = useCallback(() => {
    setIsExpanded(false);
    setQuery("");
    setSelectedIndex(-1);
  }, []);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["anime-search", debouncedQuery],
      queryFn: ({ pageParam = 1 }) =>
        searchAnime(debouncedQuery, pageParam, 12),
      getNextPageParam: (lastPage) =>
        lastPage.pageInfo.hasNextPage
          ? lastPage.pageInfo.currentPage + 1
          : undefined,
      enabled: debouncedQuery.length > 2 && isExpanded,
      initialPageParam: 1,
    });

  const results = data?.pages.flatMap((page) => page.media) ?? [];

  const scrollToIndex = (index: number) => {
    if (index >= 0 && scrollContainerRef.current) {
      const selectedElement = scrollContainerRef.current.querySelector(
        `[data-index="${index}"]`,
      );
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }

      // Load more if we're near the end of current results
      if (index >= results.length - 4 && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    }
  };

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "s") {
        event.preventDefault();
        if (isExpanded) {
          closeSearch();
        } else {
          setIsExpanded(true);
          setTimeout(() => inputRef.current?.focus(), 0);
        }
        return;
      }

      if (!isExpanded) return;

      if (event.key === "Escape") {
        closeSearch();
        inputRef.current?.blur();
      }
    };

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      if (!isExpanded) return;
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeSearch();
      }
    };

    if (isExpanded) {
      document.body.style.overflow = "hidden";
    }

    document.addEventListener("keydown", handleGlobalKeyDown);
    document.addEventListener("mousedown", handleOutsideClick, {
      capture: true,
    });
    document.addEventListener("touchstart", handleOutsideClick, {
      capture: true,
    });

    return () => {
      document.removeEventListener("keydown", handleGlobalKeyDown);
      document.removeEventListener("mousedown", handleOutsideClick, {
        capture: true,
      });
      document.removeEventListener("touchstart", handleOutsideClick, {
        capture: true,
      });
      document.body.style.overflow = "auto";
    };
  }, [isExpanded, closeSearch]);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = Math.min(selectedIndex + 1, results.length - 1);
      setSelectedIndex(nextIndex);
      scrollToIndex(nextIndex);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIndex = Math.max(selectedIndex - 1, -1);
      setSelectedIndex(nextIndex);
      scrollToIndex(nextIndex);
    } else if (e.key === "Enter") {
      if (selectedIndex >= 0 && results[selectedIndex]) {
        router.push(`/anime/detail?id=${results[selectedIndex].id}`);
        closeSearch();
      }
    }
  };

  return (
    <>
      {isExpanded && (
        <div
          className="fixed inset-0 z-180 bg-black/60 animate-in fade-in duration-200"
          onClick={closeSearch}
        />
      )}
      <div className="absolute top-6 right-4 sm:right-8 z-200">
        <div className="relative z-300" ref={containerRef}>
          {/* Sits on the hero artwork, so it stays dark in both themes */}
          <div
            className={cn(
              "dark flex items-center h-11 bg-card text-foreground border rounded-lg transition-[width,border-color] duration-300 ease-out overflow-hidden",
              isExpanded
                ? "w-[calc(100vw-32px)] sm:w-[450px] lg:w-[500px] border-primary ring-2 ring-primary/30"
                : "w-11 border-border hover:border-foreground/30",
            )}
          >
            <button
              onClick={() => {
                if (isExpanded) {
                  closeSearch();
                } else {
                  setIsExpanded(true);
                  setTimeout(() => inputRef.current?.focus(), 0);
                }
              }}
              aria-label={isExpanded ? "Close anime search" : "Search anime"}
              title="Search anime (Ctrl/Cmd + S)"
              className={cn(
                "shrink-0 size-11 -m-px flex items-center justify-center transition-colors rounded-lg cursor-pointer",
                !isExpanded
                  ? "bg-primary text-white hover:bg-blue-700"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Search className="size-5" />
            </button>

            <div
              className={cn(
                "flex-1 flex items-center pr-2 transition-opacity duration-300",
                isExpanded
                  ? "opacity-100 translate-x-0"
                  : "opacity-0 pointer-events-none",
              )}
            >
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleQueryChange}
                onKeyDown={handleKeyDown}
                placeholder="Search anime..."
                aria-label="Search anime"
                className="w-full bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-sm text-foreground placeholder:text-muted-foreground px-2 py-2.5 font-semibold"
              />

              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                  }}
                  aria-label="Clear search"
                  className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Results Dropdown */}
          {debouncedQuery.length > 2 && isExpanded && (
            <div className="absolute top-full right-0 mt-3 w-[calc(100vw-32px)] sm:w-[550px] lg:w-[650px] bg-popover text-popover-foreground border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in duration-200">
              <div
                ref={scrollContainerRef}
                className="p-3 sm:p-4 max-h-[550px] overflow-y-auto custom-scrollbar"
              >
                {isLoading && results.length === 0 ? (
                  <div className="space-y-6">
                    {/* Desktop Skeleton */}
                    <div className="hidden sm:grid sm:grid-cols-4 gap-3 lg:gap-4">
                      {[...Array(8)].map((_, i) => (
                        <PosterCardSkeleton key={i} />
                      ))}
                    </div>
                    {/* Mobile Skeleton */}
                    <div className="flex flex-col gap-2 sm:hidden">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="flex items-center gap-4 p-2.5">
                          <Skeleton className="w-16 aspect-2/3 shrink-0 rounded-md" />
                          <div className="flex-1 min-w-0 flex flex-col gap-1">
                            <div className="h-4 flex items-center">
                              <Skeleton className="h-2.5 w-1/4 rounded" />
                            </div>
                            <div className="h-[17.5px] flex items-center">
                              <Skeleton className="h-3.5 w-3/4 rounded" />
                            </div>
                            <div className="h-4 flex items-center">
                              <Skeleton className="h-2.5 w-1/2 rounded" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : results.length > 0 ? (
                  <div className="space-y-6">
                    {/* Desktop Grid Layout */}
                    <div className="hidden sm:grid sm:grid-cols-4 gap-3 lg:gap-4">
                      {results.map((anime, index) => (
                        <div
                          key={anime.id}
                          data-index={index}
                          className={cn(
                            "rounded-lg ring-offset-2 ring-offset-popover transition-shadow",
                            selectedIndex === index && "ring-2 ring-primary",
                          )}
                          onClick={closeSearch}
                        >
                          <AnimeCard anime={anime} disableHoverCard={true} />
                        </div>
                      ))}
                    </div>

                    {/* Mobile List Layout */}
                    <div className="flex flex-col gap-2 sm:hidden">
                      {results.map((anime, index) => (
                        <div
                          key={anime.id}
                          data-index={index}
                          className={cn(
                            "rounded-xl transition-colors",
                            selectedIndex === index && "ring-2 ring-primary bg-muted",
                          )}
                          onClick={closeSearch}
                        >
                          <AnimeSearchCard anime={anime} />
                        </div>
                      ))}
                    </div>

                    <div
                      ref={observerRef}
                      className="py-6 flex items-center justify-center"
                    >
                      {hasNextPage ? (
                        <div
                          role="status"
                          className="flex items-center gap-3 text-sm font-semibold text-muted-foreground"
                        >
                          <Loader2 className="size-5 text-primary animate-spin" aria-hidden />
                          Loading more anime…
                        </div>
                      ) : (
                        <div className="flex items-center gap-4 w-full">
                          <div className="h-px bg-border flex-1" />
                          <span className="text-sm font-semibold text-muted-foreground">
                            That&apos;s every match
                          </span>
                          <div className="h-px bg-border flex-1" />
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  !isLoading && (
                    <EmptyState
                      size="inline"
                      icon={Search}
                      title="No anime found"
                      description="Check the spelling or try another title."
                    />
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AnimeSearch;
