"use client";

import { searchAnime } from "@/features/anime/services/anilist.service";
import { type AniListMedia } from "@/features/anime/types/anilist";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { searchMedia } from "@/features/media/services/all.service";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { cn } from "@/shared/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  Clock,
  Film,
  Loader2,
  Play,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Tv,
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

const RECENT_SEARCHES_KEY = "binge-recent-searches";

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
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query.trim(), 280);

  const readRecentSearches = useCallback((): string[] => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 5);
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  }, []);

  const openPalette = useCallback(() => {
    setRecentSearches(readRecentSearches());
    setSelectedIndex(0);
    setOpen(true);
  }, [readRecentSearches]);

  const saveRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      const prev: string[] = saved ? JSON.parse(saved) : [];
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      setRecentSearches(next);
    } catch {
      // Ignore storage errors
    }
  }, []);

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
          subtitle: [type === "tv" ? "TV Series" : "Movie", year]
            .filter(Boolean)
            .join(" • "),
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
          .join(" • "),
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

  const fullSearchUrl = query.trim()
    ? `/search?q=${encodeURIComponent(query.trim())}`
    : "/search";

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

  return (
    <div
      className="fixed inset-0 z-1100 flex items-start justify-center pt-[8vh] sm:pt-[12vh] px-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={closePalette}
    >
      <div
        className="w-full max-w-2xl bg-zinc-950/95 border border-white/15 rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 slide-in-from-top-4 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-4 border-b border-white/10">
          {isFetching ? (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-white/40 shrink-0" />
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
            placeholder="Search movies, series, and anime..."
            className="flex-1 bg-transparent text-white text-sm sm:text-base font-semibold placeholder:text-white/35 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/40">
            ESC
          </kbd>
        </div>

        {/* Category Filter Tabs */}
        {debouncedQuery.length >= 2 && (
          <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 border-b border-white/5 bg-white/[0.02]">
            {(
              [
                { id: "all", label: "All" },
                { id: "movie", label: "Movies" },
                { id: "tv", label: "TV Series" },
                { id: "anime", label: "Anime" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedIndex(0);
                }}
                className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                    : "bg-white/5 text-white/50 hover:text-white hover:bg-white/10",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Results or Quick Actions */}
        <div
          ref={listRef}
          className="max-h-[60vh] overflow-y-auto p-3 sm:p-4 space-y-4"
        >
          {debouncedQuery.length < 2 ? (
            <>
              {recentSearches.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                      Recent Searches
                    </span>
                    <button
                      onClick={() => {
                        localStorage.removeItem(RECENT_SEARCHES_KEY);
                        setRecentSearches([]);
                      }}
                      className="text-[10px] font-bold text-white/30 hover:text-white transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 px-1">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        onClick={() => setQuery(term)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 hover:text-white transition-all cursor-pointer"
                      >
                        <Clock className="w-3 h-3 text-white/40" />
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <span className="block px-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                  Quick Discovery
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      closePalette();
                      openMoodPicker();
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/25 text-left transition-all cursor-pointer group"
                  >
                    <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400 group-hover:scale-110 transition-transform">
                      <Wand2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-white">
                        Mood Picker
                      </p>
                      <p className="text-[11px] text-white/50">
                        Get 3 tailored picks in seconds
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => navigateTo("/trending")}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-left transition-all cursor-pointer group"
                  >
                    <div className="p-2 rounded-lg bg-white/5 text-blue-400">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-white">
                        Trending Now
                      </p>
                      <p className="text-[11px] text-white/50">
                        Top movies & series today
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => navigateTo("/anime")}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-left transition-all cursor-pointer group"
                  >
                    <div className="p-2 rounded-lg bg-white/5 text-blue-400">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-white">
                        Explore Anime
                      </p>
                      <p className="text-[11px] text-white/50">
                        Top-rated & airing series
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => navigateTo("/watch-later")}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-left transition-all cursor-pointer group"
                  >
                    <div className="p-2 rounded-lg bg-white/5 text-blue-400">
                      <Bookmark className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-white">
                        Watch Later
                      </p>
                      <p className="text-[11px] text-white/50">
                        Your saved watchlist
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </>
          ) : isFetching && unifiedResults.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-white/40">
              <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              <p className="text-xs font-bold uppercase tracking-widest">
                Searching Movies, Series & Anime...
              </p>
            </div>
          ) : unifiedResults.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-bold text-white/70">
                No matches for &ldquo;{debouncedQuery}&rdquo;
              </p>
              <p className="text-xs text-white/40">
                Try another title or switch the category tab above.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {unifiedResults.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const TypeIcon =
                  item.mediaType === "anime"
                    ? Sparkles
                    : item.mediaType === "tv"
                      ? Tv
                      : Film;
                return (
                  <div
                    key={item.key}
                    data-index={idx}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => navigateTo(item.detailUrl, query)}
                    className={cn(
                      "flex items-center gap-3.5 p-2.5 rounded-xl border transition-all cursor-pointer",
                      isSelected
                        ? "bg-blue-600/15 border-blue-500/40"
                        : "bg-transparent border-transparent hover:bg-white/5",
                    )}
                  >
                    <div className="relative w-11 h-16 rounded-lg overflow-hidden bg-white/5 shrink-0 border border-white/10">
                      {item.posterUrl && (
                        <Image
                          src={item.posterUrl}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white truncate">
                          {item.title}
                        </h4>
                        <span
                          className={cn(
                            "shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border",
                            item.mediaType === "anime"
                              ? "bg-purple-500/15 border-purple-500/30 text-purple-300"
                              : item.mediaType === "tv"
                                ? "bg-blue-500/15 border-blue-500/30 text-blue-300"
                                : "bg-white/10 border-white/15 text-white/80",
                          )}
                        >
                          <TypeIcon className="w-2.5 h-2.5" />
                          {item.mediaType}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 mt-1 text-xs text-white/45 font-medium">
                        <span>{item.subtitle}</span>
                        {item.rating && (
                          <span className="inline-flex items-center gap-1 text-green-400 font-bold">
                            <Star className="w-3 h-3 fill-green-400" />
                            {item.rating}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateTo(item.watchUrl, query);
                      }}
                      title="Play Now"
                      aria-label={`Play ${item.title}`}
                      className="p-2.5 rounded-full bg-blue-600/90 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 transition-transform active:scale-95 shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-white/5 bg-black/40 flex items-center justify-between text-[10px] font-bold text-white/30 uppercase tracking-wider">
          <span>↑↓ Navigate • Enter Open</span>
          <button
            onClick={() => navigateTo(fullSearchUrl, query)}
            className="text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
          >
            Open Full Advanced Search →
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlobalCommandPalette;
