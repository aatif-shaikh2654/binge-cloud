"use client";

import EmptyState from "@/shared/components/feedback/EmptyState";

import { getFilteredAnime } from "@/features/anime/services/anilist.service";
import { type AniListMedia } from "@/features/anime/types/anilist";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { discoverMedia } from "@/features/media/services/all.service";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { type MediaType } from "@/shared/types/common";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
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

const MEDIA_LABEL: Record<string, string> = {
  movie: "Movie",
  tv: "Series",
  anime: "Anime",
};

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

  // Picks open via router.push (not <Link>), so prefetch their pages explicitly
  useEffect(() => {
    picks.forEach((pick) => {
      router.prefetch(pick.detailUrl);
      router.prefetch(pick.watchUrl);
    });
  }, [picks, router]);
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

  const totalSteps = format === "anime" && step >= 2 ? 2 : 3;
  const stepTitle =
    step === 1
      ? "What's your vibe tonight?"
      : step === 2
        ? "Pick a format"
        : step === 3
          ? "Any language preference?"
          : "Your picks";
  const optionClass = (active: boolean) =>
    cn(
      "group flex items-center gap-4 rounded-lg border p-4 text-left transition-colors cursor-pointer",
      active
        ? "border-primary bg-muted"
        : "border-border bg-card hover:border-foreground/30 hover:bg-muted",
    );

  return (
    <div
      className="fixed inset-0 z-1100 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-150"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mood-picker-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl animate-in fade-in zoom-in-[0.98] duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="flex min-w-0 flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <Wand2 className="size-5 shrink-0 text-primary" />
              <h2
                id="mood-picker-title"
                className="text-lg font-black tracking-tight text-foreground"
              >
                What should I watch?
              </h2>
            </div>
            {step < 4 ? (
              <div className="flex items-center gap-3">
                <div className="flex gap-1" aria-hidden>
                  {Array.from({ length: totalSteps }, (_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1 w-8 rounded-full",
                        i < step ? "bg-primary" : "bg-muted",
                      )}
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  Step {step} of {totalSteps}
                </span>
              </div>
            ) : (
              <p className="text-xs font-semibold text-muted-foreground">
                {MOODS.find((m) => m.id === mood)?.label} ·{" "}
                {FORMATS.find((f) => f.id === format)?.label}
                {format !== "anime" && region !== "any" &&
                  ` · ${REGIONS.find((r) => r.id === region)?.label}`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            aria-label="Close mood picker"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
          <h3 className="text-xl font-black tracking-tight text-foreground">
            {stepTitle}
          </h3>

          {step === 1 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MOODS.map((m) => {
                const Icon = m.icon;
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMood(m.id);
                      setStep(2);
                    }}
                    className={optionClass(active)}
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                        active
                          ? "bg-primary text-white"
                          : "bg-muted text-primary group-hover:bg-background",
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm font-bold text-foreground">
                        {m.label}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {m.subtitle}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFormat(f.id);
                    if (f.id === "anime") {
                      fetchPicks(mood, f.id, "any", 1);
                    } else {
                      setStep(3);
                    }
                  }}
                  className={optionClass(format === f.id)}
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-bold text-foreground">
                      {f.label}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {f.subtitle}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRegion(r.id);
                    fetchPicks(mood, format, r.id, 1);
                  }}
                  className={cn(
                    "h-10 rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer",
                    region === r.id
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          )}

          {step === 4 &&
            (loading ? (
              <div
                className="grid grid-cols-1 gap-5 sm:grid-cols-3"
                aria-label="Finding your picks"
              >
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="flex flex-col gap-3">
                    <Skeleton className="aspect-2/3 w-full rounded-lg" />
                    <div className="flex flex-col gap-1">
                      <div className="h-5 flex items-center">
                        <Skeleton className="h-3.5 w-3/4 rounded" />
                      </div>
                      <div className="h-4 flex items-center">
                        <Skeleton className="h-2.5 w-1/2 rounded" />
                      </div>
                      <div className="mt-1 flex flex-col">
                        {["w-full", "w-full", "w-2/3"].map((width, j) => (
                          <div key={j} className="h-[22.75px] flex items-center">
                            <Skeleton className={cn("h-3.5 rounded", width)} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-auto flex items-center gap-2">
                      <Skeleton className="h-10 flex-1 rounded-full" />
                      <Skeleton className="size-10 shrink-0 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : picks.length === 0 ? (
              <EmptyState
                size="inline"
                icon={Sparkles}
                title="No exact matches"
                description="Nothing fits that combination yet. Try a different mood."
                action={{ label: "Try a different mood", onClick: () => setStep(1) }}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {picks.map((pick) => {
                  const saved = isInWatchlist(pick.id, pick.mediaType);
                  return (
                    <div
                      key={`${pick.mediaType}-${pick.id}`}
                      className="group flex flex-col gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          router.push(pick.detailUrl);
                        }}
                        aria-label={`Open ${pick.title}`}
                        className="relative aspect-2/3 w-full overflow-hidden rounded-lg bg-muted ring-primary transition-shadow group-hover:ring-2 cursor-pointer"
                      >
                        {pick.posterUrl && (
                          <Image
                            src={pick.posterUrl}
                            alt=""
                            fill
                            sizes="(min-width: 640px) 240px, 90vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                        <span className="dark absolute top-2 left-2 inline-flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white">
                          <Star className="size-3 fill-current text-good" />
                          {pick.rating}
                        </span>
                      </button>

                      <div className="flex flex-col gap-1">
                        <p className="line-clamp-1 text-sm font-bold text-foreground">
                          {pick.title}
                        </p>
                        <p className="text-xs font-medium text-muted-foreground">
                          {MEDIA_LABEL[pick.mediaType] ?? pick.mediaType} · {pick.year}
                        </p>
                        <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {pick.overview}
                        </p>
                      </div>

                      <div className="mt-auto flex items-center gap-2">
                        <Button
                          variant="play"
                          className="h-10 flex-1 gap-1.5 text-sm"
                          onClick={() => {
                            setOpen(false);
                            router.push(pick.watchUrl);
                          }}
                        >
                          <Play className="size-4 fill-current" />
                          Watch
                        </Button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleWatchlist(pick.rawItem);
                            toast[saved ? "error" : "success"](
                              saved
                                ? "Removed from Watchlist"
                                : "Added to Watchlist",
                            );
                          }}
                          aria-pressed={saved}
                          title={saved ? "Remove from Watchlist" : "Add to Watchlist"}
                          aria-label={saved ? "Remove from Watchlist" : "Add to Watchlist"}
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-full ring-1 ring-foreground/15 backdrop-blur-md active:scale-95 transition-all cursor-pointer",
                            saved
                              ? "bg-primary text-white hover:bg-blue-700"
                              : "bg-foreground/10 text-foreground hover:bg-foreground/20",
                          )}
                        >
                          {saved ? (
                            <Check className="size-4" />
                          ) : (
                            <Plus className="size-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
        </div>

        {/* Footer */}
        {step > 1 && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
            <Button
              variant="ghost"
              className="h-10 gap-1.5 px-3 text-sm font-semibold text-muted-foreground"
              onClick={() =>
                setStep(step === 4 ? 1 : ((step - 1) as 1 | 2))
              }
            >
              <ChevronLeft className="size-4" />
              {step === 4 ? "Change mood" : "Back"}
            </Button>
            {step === 4 && picks.length > 0 && (
              <Button
                variant="premiumBlue"
                className="h-10 gap-2 px-4 text-sm"
                onClick={handleReroll}
                disabled={loading}
              >
                <RefreshCw className={cn("size-4", loading && "animate-spin")} />
                Shuffle picks
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodPickerModal;
