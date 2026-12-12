"use client";

import { searchAnime } from "@/features/anime/services/anilist.service";
import { type AniListMedia } from "@/features/anime/types/anilist";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { searchMedia } from "@/features/media/services/all.service";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { useRecentSearchStore } from "@/features/search/store/useRecentSearchStore";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { cn } from "@/shared/lib/utils";
import { useQuery } from "@tanstack/react-query";
import EmptyState from "@/shared/components/feedback/EmptyState";
import {
  ArrowRight,
  Bookmark,
  Clock,
  Loader2,
  Play,
  Search,
  SearchX,
  Sparkles,
  Star,
  TrendingUp,
  Wand2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

type PaletteTab = "all" | "movie" | "tv" | "anime";

interface UnifiedPaletteItem {
  key: string;
  id: number;
  mediaType: "movie" | "tv" | "anime";
  title: string;
  subtitle: string;
  rating: string | null;
  posterUrl: string;
  detailUrl: string;
  watchUrl: string;
}

export function openGlobalSearch() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-global-search"));
  }
}

export function openMoodPicker() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-mood-picker"));
  }
}

/**
 * Unified Cmd/Ctrl+K search overlay across TMDB (movies & TV) and AniList (anime).
 */
const GlobalCommandPalette: React.FC = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<PaletteTab>("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const recentSearches = useRecentSearchStore((state) => state.terms);
  const hydrateRecent = useRecentSearchStore((state) => state.hydrate);
  const saveRecentSearch = useRecentSearchStore((state) => state.add);
  const removeRecentSearch = useRecentSearchStore((state) => state.remove);
  const clearRecentSearches = useRecentSearchStore((state) => state.clear);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query.trim(), 280);

  const openPalette = useCallback(() => {
    hydrateRecent();
    setSelectedIndex(0);
    setOpen(true);
  }, [hydrateRecent]);

  const closePalette = useCallback(() => {
    setOpen(false);
    setSelectedIndex(0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          closePalette();
        } else {
          openPalette();
        }
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        closePalette();
      }
    };

    const handleCustomOpen = () => {
      openPalette();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-global-search", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-global-search", handleCustomOpen);
    };
  }, [open, closePalette, openPalette]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
    document.body.style.overflow = "";
  }, [open]);

  const { data, isFetching } = useQuery({
    queryKey: ["global-palette-search", debouncedQuery],
    queryFn: async () => {
      const [tmdbRes, animeRes] = await Promise.allSettled([
        searchMedia(debouncedQuery, 1),
        searchAnime(debouncedQuery, 1, 8),
      ]);

      const tmdbItems: TMDBMovie[] =
        tmdbRes.status === "fulfilled"
          ? (tmdbRes.value.results || []).filter(
              (m) =>
                (m.media_type === "movie" || m.media_type === "tv") &&
                m.poster_path,
            )
          : [];

      const animeItems: AniListMedia[] =
        animeRes.status === "fulfilled" ? animeRes.value.media || [] : [];

      return { tmdbItems, animeItems };
    },
    enabled: open && debouncedQuery.length >= 2,
    staleTime: 60 * 1000,
  });

  const unifiedResults = useMemo<UnifiedPaletteItem[]>(() => {
    if (!data) return [];

    const mappedTmdb: UnifiedPaletteItem[] = data.tmdbItems
      .slice(0, 12)
      .map((item) => {
        const type = item.media_type === "tv" ? "tv" : "movie";
        const year = (item.release_date || item.first_air_date || "").slice(
          0,
          4,
        );
        return {
          key: `${type}-${item.id}`,
          id: item.id,
          mediaType: type,
          title: item.title || item.name || "Unknown",
          subtitle: [type === "tv" ? "Series" : "Movie", year]
            .filter(Boolean)
            .join(" · "),
          rating: item.vote_average ? item.vote_average.toFixed(1) : null,
          posterUrl: item.poster_path
            ? `${TMDB_IMAGE_BASE_URL}/w185${item.poster_path}`
            : "",
          detailUrl: `/${type}/detail?id=${item.id}`,
          watchUrl: `/${type}/watch?id=${item.id}`,
        };
      });

    const mappedAnime: UnifiedPaletteItem[] = data.animeItems.map((anime) => {
      const title =
        anime.title.english || anime.title.romaji || anime.title.native || "Unknown";
      const epText = anime.episodes ? `${anime.episodes} eps` : null;
      return {
        key: `anime-${anime.id}`,
        id: anime.id,
        mediaType: "anime",
        title,
        subtitle: ["Anime", anime.seasonYear, epText]
          .filter(Boolean)
          .join(" · "),
        rating:
          anime.averageScore != null
            ? (anime.averageScore / 10).toFixed(1)
            : null,
        posterUrl: anime.coverImage.large || anime.coverImage.extraLarge || "",
        detailUrl: `/anime/detail?id=${anime.id}`,
        watchUrl: `/anime/watch?id=${anime.id}`,
      };
    });

    const combined =
      activeTab === "all"
        ? [...mappedTmdb, ...mappedAnime]
        : activeTab === "anime"
          ? mappedAnime
          : mappedTmdb.filter((item) => item.mediaType === activeTab);

    return combined;
  }, [data, activeTab]);

  const navigateTo = useCallback(
    (url: string, saveTerm?: string) => {
      if (saveTerm) saveRecentSearch(saveTerm);
      closePalette();
      router.push(url);
    },
    [closePalette, router, saveRecentSearch],
  );

  const fullSearchUrl = (() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeTab !== "all") params.set("type", activeTab);
    const qs = params.toString();
    return qs ? `/search?${qs}` : "/search";
  })();

  // Prefetch the highlighted result (arrow keys or hover) so opening it shows its
  // loading skeleton instantly; debounced so fast arrowing doesn't fire every row
  const highlightedUrl = unifiedResults[selectedIndex]?.detailUrl;
  useEffect(() => {
    if (!highlightedUrl) return;
    const t = setTimeout(() => router.prefetch(highlightedUrl), 150);
    return () => clearTimeout(t);
  }, [highlightedUrl, router]);

  // Keep the keyboard-selected row visible inside the scrolling list
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (unifiedResults.length === 0) {
      if (e.key === "Enter" && query.trim().length >= 2) {
        e.preventDefault();
        navigateTo(fullSearchUrl, query);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % unifiedResults.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + unifiedResults.length) % unifiedResults.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = unifiedResults[selectedIndex];
      if (chosen) {
        navigateTo(chosen.detailUrl, query);
      }
    }
  };

  if (!open) return null;

  const quickLinks = [
    {
      icon: TrendingUp,
      title: "New & Hot",
      description: "What everyone is watching today",
      onSelect: () => navigateTo("/trending"),
    },
    {
      icon: Sparkles,
      title: "Explore anime",
      description: "Top rated and currently airing",
      onSelect: () => navigateTo("/anime"),
    },
    {
      icon: Bookmark,
      title: "My List",
      description: "Titles you saved for later",
      onSelect: () => navigateTo("/watch-later"),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-1100 flex items-start justify-center bg-black/60 px-4 pt-[8vh] sm:pt-[12vh] animate-in fade-in duration-150"
      onClick={closePalette}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl animate-in fade-in zoom-in-[0.98] duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search field */}
        <div className="flex h-16 items-center gap-3 border-b border-border px-4 sm:px-5">
          {isFetching ? (
            <Loader2 className="size-5 shrink-0 animate-spin text-primary" />
          ) : (
            <Search className="size-5 shrink-0 text-muted-foreground" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search movies, series and anime"
            aria-label="Search movies, series and anime"
            className="min-w-0 flex-1 bg-transparent text-base font-semibold text-foreground placeholder:font-medium placeholder:text-muted-foreground focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="shrink-0 rounded-md px-2 py-1 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={closePalette}
            aria-label="Close search"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Category tabs */}
        {debouncedQuery.length >= 2 && (
          <div className="flex items-center gap-2 overflow-x-auto border-b border-border px-4 py-3 [scrollbar-width:none] sm:px-5">
            {(
              [
                { id: "all", label: "All" },
                { id: "movie", label: "Movies" },
                { id: "tv", label: "Series" },
                { id: "anime", label: "Anime" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedIndex(0);
                }}
                aria-pressed={activeTab === tab.id}
                className={cn(
                  "h-9 shrink-0 rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer",
                  activeTab === tab.id
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Results or quick actions */}
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2 sm:p-3">
          {debouncedQuery.length < 2 ? (
            <div className="flex flex-col gap-5 p-2">
              {recentSearches.length > 0 && (
                <section className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-muted-foreground">
                      Recent searches
                    </h3>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        className="inline-flex h-9 items-center rounded-lg bg-muted text-sm font-medium text-foreground transition-colors hover:bg-foreground/10"
                      >
                        <button
                          type="button"
                          onClick={() => setQuery(term)}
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
                  </div>
                </section>
              )}

              <section className="flex flex-col gap-2.5">
                <h3 className="text-xs font-semibold text-muted-foreground">
                  Jump to
                </h3>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      closePalette();
                      openMoodPicker();
                    }}
                    className="flex items-center gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-muted cursor-pointer"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                      <Wand2 className="size-4.5" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-foreground">
                        Mood picker
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        Three picks for how you feel
                      </span>
                    </span>
                  </button>
                  {quickLinks.map((link) => (
                    <button
                      key={link.title}
                      type="button"
                      onClick={link.onSelect}
                      className="flex items-center gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-muted cursor-pointer"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                        <link.icon className="size-4.5" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-sm font-semibold text-foreground">
                          {link.title}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {link.description}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          ) : isFetching && unifiedResults.length === 0 ? (
            <div className="flex items-center justify-center gap-2.5 py-14 text-sm font-medium text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              Searching movies, series and anime…
            </div>
          ) : unifiedResults.length === 0 ? (
            <EmptyState
              size="inline"
              icon={SearchX}
              title={`No matches for “${debouncedQuery}”`}
              description="Try another title, or switch the category above."
              action={{
                label: "Open full search",
                onClick: () => navigateTo(fullSearchUrl, query),
              }}
            />
          ) : (
            <ul className="flex flex-col gap-0.5" role="listbox" aria-label="Search results">
              {unifiedResults.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li
                    key={item.key}
                    data-index={idx}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => navigateTo(item.detailUrl, query)}
                    className={cn(
                      "group relative flex items-center gap-4 rounded-lg p-2.5 pl-3.5 transition-colors cursor-pointer",
                      isSelected ? "bg-muted" : "hover:bg-muted",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-0 top-2 bottom-2 w-1 rounded-full bg-primary transition-opacity",
                        isSelected ? "opacity-100" : "opacity-0",
                      )}
                    />
                    <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                      {item.posterUrl && (
                        <Image
                          src={item.posterUrl}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <p className="truncate text-base font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <span className="truncate">{item.subtitle}</span>
                        {item.rating && (
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-good">
                            <Star className="size-3.5 fill-current" />
                            {item.rating}
                          </span>
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateTo(item.watchUrl, query);
                      }}
                      aria-label={`Play ${item.title}`}
                      className={cn(
                        "flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-bold text-white shadow-md shadow-primary/30 transition-all hover:bg-blue-700 active:scale-[0.97] cursor-pointer",
                        isSelected ? "opacity-100" : "opacity-100 sm:opacity-0",
                      )}
                    >
                      <Play className="size-3.5 fill-current" />
                      Play
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3 sm:px-5">
          <div className="hidden items-center gap-4 text-xs font-medium text-muted-foreground sm:flex">
            <span className="flex items-center gap-1.5">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              to move
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>↵</Kbd>
              to open
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd>esc</Kbd>
              to close
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigateTo(fullSearchUrl, query)}
            className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline cursor-pointer"
          >
            Open full search
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1 font-sans text-[11px] font-semibold text-muted-foreground">
      {children}
    </kbd>
  );
}

export default GlobalCommandPalette;
