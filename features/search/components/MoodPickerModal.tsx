"use client";

import { getFilteredAnime } from "@/features/anime/services/anilist.service";
import { type AniListMedia } from "@/features/anime/types/anilist";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { discoverMedia } from "@/features/media/services/all.service";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { type MediaType } from "@/shared/types/common";
import {
  Bookmark,
  Brain,
  Flame,
  Heart,
  Loader2,
  Moon,
  Play,
  Plus,
  RefreshCw,
  Smile,
  Sparkles,
  Star,
  Wand2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type MoodId = "mind-bending" | "cozy" | "action" | "emotional" | "dark";
type FormatId = "quick-movie" | "movie" | "tv" | "anime";
type RegionId = "any" | "en" | "hi" | "ko" | "es";

interface CuratedPick {
  id: number;
  mediaType: MediaType;
  title: string;
  year: string;
  rating: string;
  overview: string;
  posterUrl: string;
  detailUrl: string;
  watchUrl: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rawItem: any;
}

const MOODS: {
  id: MoodId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  tmdbMovieGenres: string;
  tmdbTvGenres: string;
  animeGenres: string[];
}[] = [
  {
    id: "mind-bending",
    label: "Mind-Bending",
    subtitle: "Sci-fi, twists & mysteries",
    icon: Brain,
    tmdbMovieGenres: "878,9648,53",
    tmdbTvGenres: "10765,9648",
    animeGenres: ["Psychological", "Mystery", "Sci-Fi"],
  },
  {
    id: "cozy",
    label: "Feel-Good & Cozy",
    subtitle: "Lighthearted, warm & fun",
    icon: Smile,
    tmdbMovieGenres: "35,10749,10751",
    tmdbTvGenres: "35,10751",
    animeGenres: ["Slice of Life", "Comedy"],
  },
  {
    id: "action",
    label: "High-Octane Action",
    subtitle: "Adrenaline, stunts & adventure",
    icon: Flame,
    tmdbMovieGenres: "28,12",
    tmdbTvGenres: "10759",
    animeGenres: ["Action", "Adventure"],
  },
  {
    id: "emotional",
    label: "Deep & Emotional",
    subtitle: "Character-driven drama",
    icon: Heart,
    tmdbMovieGenres: "18,10749",
    tmdbTvGenres: "18",
    animeGenres: ["Drama", "Romance"],
  },
  {
    id: "dark",
    label: "Dark & Gritty",
    subtitle: "Crime, horror & tension",
    icon: Moon,
    tmdbMovieGenres: "80,53,27",
    tmdbTvGenres: "80,9648",
    animeGenres: ["Thriller", "Horror", "Supernatural"],
  },
];

const FORMATS: { id: FormatId; label: string; subtitle: string }[] = [
  { id: "quick-movie", label: "Quick Movie", subtitle: "Under 105 mins" },
  { id: "movie", label: "Feature Film", subtitle: "Full movie night" },
  { id: "tv", label: "Binge Series", subtitle: "Multi-episode show" },
  { id: "anime", label: "Anime", subtitle: "Sub & Dub series" },
];

const REGIONS: { id: RegionId; label: string }[] = [
  { id: "any", label: "Anywhere" },
  { id: "en", label: "Hollywood (English)" },
  { id: "hi", label: "Bollywood (Hindi)" },
  { id: "ko", label: "K-Drama / Korean" },
  { id: "es", label: "Spanish" },
];

/**
 * Interactive 3-step Mood Picker modal to help indecisive users find 3 tailored picks.
 */
const MoodPickerModal: React.FC = () => {
  const router = useRouter();
  const { toggleWatchlist, isInWatchlist } = useWatchlistStore();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mood, setMood] = useState<MoodId>("mind-bending");
  const [format, setFormat] = useState<FormatId>("movie");
  const [region, setRegion] = useState<RegionId>("any");
  const [picks, setPicks] = useState<CuratedPick[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageCursor, setPageCursor] = useState(1);
  // Ignores responses from earlier requests when the user shuffles quickly
  const requestIdRef = useRef(0);

  useEffect(() => {
    const handleOpen = () => {
      setOpen(true);
      setStep(1);
      setPicks([]);
      setPageCursor(1);
    };
    window.addEventListener("open-mood-picker", handleOpen);
    return () => window.removeEventListener("open-mood-picker", handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const fetchPicks = useCallback(
    async (
      selectedMood: MoodId,
      selectedFormat: FormatId,
      selectedRegion: RegionId,
      page: number,
    ) => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setStep(4);
      const moodConfig = MOODS.find((m) => m.id === selectedMood) || MOODS[0];

      try {
        if (selectedFormat === "anime") {
          const res = await getFilteredAnime({
            sort: ["SCORE_DESC", "POPULARITY_DESC"],
            page,
            perPage: 15,
            genre_in: moodConfig.animeGenres,
          });
          if (requestId !== requestIdRef.current) return;

          const list: AniListMedia[] = (res.media || []).filter(
            (a) => a.coverImage.large || a.coverImage.extraLarge,
          );
          const shuffled = [...list].sort(() => Math.random() - 0.5).slice(0, 3);

          setPicks(
            shuffled.map((anime) => {
              const title =
                anime.title.english ||
                anime.title.romaji ||
                anime.title.native ||
                "Unknown";
              return {
                id: anime.id,
                mediaType: "anime",
                title,
                year: anime.seasonYear ? String(anime.seasonYear) : "Anime",
                rating:
                  anime.averageScore != null
                    ? (anime.averageScore / 10).toFixed(1)
                    : "N/A",
                overview: (anime.description || "").replace(/<[^>]*>/g, ""),
                posterUrl:
                  anime.coverImage.extraLarge || anime.coverImage.large || "",
                detailUrl: `/anime/detail?id=${anime.id}`,
                watchUrl: `/anime/watch?id=${anime.id}`,
                rawItem: { ...anime, media_type: "anime", title },
              };
            }),
          );
        } else {
          const mediaType: "movie" | "tv" =
            selectedFormat === "tv" ? "tv" : "movie";
          const params: Record<string, string | number> = {
            page,
            sort_by: "popularity.desc",
            "vote_average.gte": 6.8,
            "vote_count.gte": 120,
            with_genres: (mediaType === "tv"
              ? moodConfig.tmdbTvGenres
              : moodConfig.tmdbMovieGenres
            ).replaceAll(",", "|"),
          };

          if (selectedFormat === "quick-movie") {
            params["with_runtime.lte"] = 105;
            params["with_runtime.gte"] = 60;
          }
          if (selectedRegion !== "any") {
            params.with_original_language = selectedRegion;
            params["vote_count.gte"] = 30;
          }

          const res = await discoverMedia(mediaType, params);
          if (requestId !== requestIdRef.current) return;
          const list: TMDBMovie[] = (res.results || []).filter(
            (m) => m.poster_path,
          );
          const shuffled = [...list].sort(() => Math.random() - 0.5).slice(0, 3);

          setPicks(
            shuffled.map((item) => {
              const title = item.title || item.name || "Unknown";
              const date = item.release_date || item.first_air_date || "";
              return {
                id: item.id,
                mediaType,
                title,
                year: date ? date.slice(0, 4) : mediaType.toUpperCase(),
                rating: item.vote_average ? item.vote_average.toFixed(1) : "N/A",
                overview: item.overview || "Highly rated match for your mood.",
                posterUrl: `${TMDB_IMAGE_BASE_URL}/w500${item.poster_path}`,
                detailUrl: `/${mediaType}/detail?id=${item.id}`,
                watchUrl: `/${mediaType}/watch?id=${item.id}`,
                rawItem: { ...item, media_type: mediaType },
              };
            }),
          );
        }
      } catch {
        if (requestId !== requestIdRef.current) return;
        toast.error("Could not fetch mood picks. Please try again.");
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [],
  );

  const handleReroll = () => {
    const nextPage = (pageCursor % 4) + 1;
    setPageCursor(nextPage);
    fetchPicks(mood, format, region, nextPage);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-1100 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-3xl bg-zinc-950/95 border border-white/15 rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/15 border border-blue-500/30">
              <Wand2 className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white">
                What Should I Watch?
              </h2>
              <p className="text-[11px] font-medium text-white/40">
                {step < 4
                  ? `Step ${step} of ${format === "anime" ? 2 : 3}`
                  : "Curated picks for your vibe"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-2 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close Mood Picker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-xl font-black tracking-tight text-white">
                What&apos;s your vibe tonight?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MOODS.map((m) => {
                  const Icon = m.icon;
                  const active = mood === m.id;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setMood(m.id);
                        setStep(2);
                      }}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border text-left transition-all cursor-pointer group",
                        active
                          ? "bg-blue-600/15 border-blue-500/50 text-white"
                          : "bg-white/[0.03] border-white/10 text-white/80 hover:bg-white/[0.07] hover:border-white/20",
                      )}
                    >
                      <div className="p-3 rounded-xl bg-blue-600/15 text-blue-400 group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-white">
                          {m.label}
                        </p>
                        <p className="text-xs text-white/50 mt-0.5">
                          {m.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black tracking-tight text-white">
                  Pick your format
                </h3>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-white/40 hover:text-white cursor-pointer"
                >
                  ← Back
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setFormat(f.id);
                      if (f.id === "anime") {
                        fetchPicks(mood, f.id, "any", 1);
                      } else {
                        setStep(3);
                      }
                    }}
                    className={cn(
                      "p-4 rounded-xl border text-left transition-all cursor-pointer",
                      format === f.id
                        ? "bg-blue-600/15 border-blue-500/50"
                        : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/20",
                    )}
                  >
                    <p className="text-sm font-black text-white">{f.label}</p>
                    <p className="text-xs text-white/50 mt-1">{f.subtitle}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black tracking-tight text-white">
                  Any language preference?
                </h3>
                <button
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-white/40 hover:text-white cursor-pointer"
                >
                  ← Back
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setRegion(r.id);
                      fetchPicks(mood, format, r.id, 1);
                    }}
                    className={cn(
                      "px-5 py-3 rounded-xl border text-xs font-black uppercase tracking-wider transition-all cursor-pointer",
                      region === r.id
                        ? "bg-blue-600 border-blue-400 text-white"
                        : "bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              {loading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                  <p className="text-xs font-black uppercase tracking-widest text-white/40">
                    Finding your best matches...
                  </p>
                </div>
              ) : picks.length === 0 ? (
                <div className="py-14 text-center space-y-4">
                  <Sparkles className="w-10 h-10 text-white/20 mx-auto" />
                  <p className="text-sm font-bold text-white/70">
                    No exact matches found for that combination.
                  </p>
                  <Button variant="premiumBlue" onClick={() => setStep(1)}>
                    Try Different Mood
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {picks.map((pick) => {
                      const saved = isInWatchlist(pick.id, pick.mediaType);
                      return (
                        <div
                          key={`${pick.mediaType}-${pick.id}`}
                          className="bg-card border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between group"
                        >
                          <div>
                            <div
                              onClick={() => {
                                setOpen(false);
                                router.push(pick.detailUrl);
                              }}
                              className="relative aspect-[2/3] w-full overflow-hidden cursor-pointer bg-white/5"
                            >
                              {pick.posterUrl && (
                                <Image
                                  src={pick.posterUrl}
                                  alt={pick.title}
                                  fill
                                  sizes="260px"
                                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              )}
                              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-transparent to-transparent" />
                              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 border border-white/10 flex items-center gap-1">
                                <Star className="w-3 h-3 text-green-400 fill-green-400" />
                                <span className="text-[10px] font-black text-green-400">
                                  {pick.rating}
                                </span>
                              </div>
                              <div className="absolute bottom-2.5 left-3 right-3">
                                <p className="text-sm font-black text-white line-clamp-1">
                                  {pick.title}
                                </p>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                                  {pick.mediaType} • {pick.year}
                                </p>
                              </div>
                            </div>

                            <p className="p-3 text-xs text-white/55 line-clamp-3 leading-relaxed">
                              {pick.overview}
                            </p>
                          </div>

                          <div className="p-3 pt-0 flex items-center gap-2">
                            <Button
                              variant="premiumBlue"
                              size="sm"
                              className="flex-1 h-9 gap-1.5 text-xs font-black"
                              onClick={() => {
                                setOpen(false);
                                router.push(pick.watchUrl);
                              }}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              Watch
                            </Button>
                            <Button
                              variant={saved ? "premium" : "glass"}
                              size="icon-sm"
                              className="size-9"
                              onClick={() => {
                                toggleWatchlist(pick.rawItem);
                                toast[saved ? "error" : "success"](
                                  saved
                                    ? "Removed from Watchlist"
                                    : "Added to Watchlist",
                                );
                              }}
                              title={
                                saved
                                  ? "Remove from Watchlist"
                                  : "Add to Watchlist"
                              }
                            >
                              {saved ? (
                                <Bookmark className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <Plus className="w-3.5 h-3.5" />
                              )}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <button
                      onClick={() => setStep(1)}
                      className="text-xs font-bold text-white/50 hover:text-white transition-colors cursor-pointer"
                    >
                      Change Mood
                    </button>
                    <Button
                      variant="glass"
                      size="sm"
                      onClick={handleReroll}
                      className="gap-2 h-9 px-4 text-xs font-black uppercase tracking-wider"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
                      Shuffle 3 New Picks
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MoodPickerModal;
