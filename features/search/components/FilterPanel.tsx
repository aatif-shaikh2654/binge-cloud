"use client";

import { ANILIST_GENRES } from "@/features/anime/constants/anilist";
import { TMDB_GENRES } from "@/features/media/constants/tmdb";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/utils";
import { FilterX, Sparkles } from "lucide-react";
import React from "react";
import { type SearchFilters } from "./Search";

interface FilterPanelProps {
  filters: SearchFilters;
  updateFilter: <K extends keyof SearchFilters>(
    key: K,
    value: SearchFilters[K],
  ) => void;
  toggleGenre: (id: number) => void;
  toggleAnimeGenre: (genre: string) => void;
  applyPreset: (preset: Partial<SearchFilters>) => void;
  clearFilters: () => void;
  totalResults: number;
  resultsCount: number;
  contentTypes: { id: string; label: string }[];
  sortOptions: { id: string; label: string }[];
  ratingPresets: { id: string; label: string; min: number }[];
  runtimePresets: { id: string; label: string }[];
  languages: { id: string; label: string }[];
  years: string[];
}

const QUICK_PRESETS: { label: string; filters: Partial<SearchFilters> }[] = [
  {
    label: "Quick Watch (<95m)",
    filters: { contentType: "movie", runtime: "short", sortBy: "popularity.desc" },
  },
  {
    label: "Bollywood Hits",
    filters: { contentType: "movie", language: "hi", sortBy: "popularity.desc" },
  },
  {
    label: "K-Drama",
    filters: { contentType: "tv", language: "ko", sortBy: "popularity.desc" },
  },
  {
    label: "Top Anime",
    filters: { contentType: "anime", sortBy: "SCORE_DESC" },
  },
  {
    label: "Masterpieces 8+",
    filters: {
      contentType: "all",
      minRating: "8",
      ratingPreset: "8",
      sortBy: "vote_average.desc",
    },
  },
];

const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  updateFilter,
  toggleGenre,
  toggleAnimeGenre,
  applyPreset,
  clearFilters,
  totalResults,
  resultsCount,
  contentTypes,
  sortOptions,
  ratingPresets,
  runtimePresets,
  languages,
  years,
}) => {
  const {
    contentType,
    selectedGenres,
    animeGenres,
    fromYear,
    toYear,
    minRating,
    sortBy,
    ratingPreset,
    runtime,
    language,
  } = filters;

  const isAnime = contentType === "anime";

  const hasActiveFilters =
    selectedGenres.length > 0 ||
    animeGenres.length > 0 ||
    fromYear !== "Any" ||
    toYear !== "Any" ||
    minRating !== "Any Rating" ||
    runtime !== "any" ||
    language !== "all" ||
    contentType !== "all";

  return (
    <div className="bg-card border border-white/5 rounded-xl p-6 space-y-7">
      {/* Quick Presets */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-blue-400" />
          Quick Vibes & Regions
        </h4>
        <div className="flex flex-wrap gap-2">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset.filters)}
              className="px-3.5 py-1.5 rounded-full text-[10px] font-bold bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/40 text-white/70 hover:text-white transition-all cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Type */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30">
          Content Type
        </h4>
        <div className="flex flex-wrap gap-2">
          {contentTypes.map((type) => (
            <button
              key={type.id}
              onClick={() =>
                updateFilter(
                  "contentType",
                  type.id as SearchFilters["contentType"],
                )
              }
              className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer",
                contentType === type.id
                  ? "bg-blue-600 text-white"
                  : "bg-muted text-white/40 hover:text-white",
              )}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Genres */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30">
          {isAnime ? "Anime Genre" : "Genre"}
        </h4>
        {isAnime ? (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateFilter("animeGenres", [])}
              className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer",
                animeGenres.length === 0
                  ? "bg-blue-600 text-white"
                  : "bg-muted text-white/40 hover:text-white",
              )}
            >
              All Genres
            </button>
            {ANILIST_GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => toggleAnimeGenre(genre)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer",
                  animeGenres.includes(genre)
                    ? "bg-white/10 text-blue-400 border border-blue-500/30"
                    : "bg-muted text-white/40 hover:text-white",
                )}
              >
                {genre}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateFilter("selectedGenres", [])}
              className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer",
                selectedGenres.length === 0
                  ? "bg-blue-600 text-white"
                  : "bg-muted text-white/40 hover:text-white",
              )}
            >
              All Genres
            </button>
            {Object.entries(TMDB_GENRES).map(([id, label]) => (
              <button
                key={id}
                onClick={() => toggleGenre(parseInt(id))}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer",
                  selectedGenres.includes(parseInt(id))
                    ? "bg-white/10 text-blue-400 border border-blue-500/30"
                    : "bg-muted text-white/40 hover:text-white",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* From Year */}
        <div className="space-y-2 relative">
          <div className="absolute -top-2 left-3 px-1 bg-card z-10 text-[9px] font-bold uppercase tracking-widest text-white/30">
            {isAnime ? "Year" : "From Year"}
          </div>
          <Select
            value={fromYear}
            onValueChange={(val) => updateFilter("fromYear", val as string)}
          >
            <SelectTrigger className="w-full bg-transparent border-white/10 text-white/80 h-10 text-[11px] font-bold">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-white/10">
              <SelectItem value="Any">Any</SelectItem>
              {years.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* To Year */}
        {!isAnime && (
          <div className="space-y-2 relative">
            <div className="absolute -top-2 left-3 px-1 bg-card z-10 text-[9px] font-bold uppercase tracking-widest text-white/30">
              To Year
            </div>
            <Select
              value={toYear}
              onValueChange={(val) => updateFilter("toYear", val as string)}
            >
              <SelectTrigger className="w-full bg-transparent border-white/10 text-white/80 h-10 text-[11px] font-bold">
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10">
                <SelectItem value="Any">Any</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Language */}
        {!isAnime && (
          <div className="space-y-2 relative">
            <div className="absolute -top-2 left-3 px-1 bg-card z-10 text-[9px] font-bold uppercase tracking-widest text-white/30">
              Language
            </div>
            <Select
              value={language}
              onValueChange={(val) => updateFilter("language", val as string)}
            >
              <SelectTrigger className="w-full bg-transparent border-white/10 text-white/80 h-10 text-[11px] font-bold">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10">
                {languages.map((lang) => (
                  <SelectItem key={lang.id} value={lang.id}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Runtime (movie lengths only) */}
        {!isAnime && contentType !== "tv" && (
          <div className="space-y-2 relative">
            <div className="absolute -top-2 left-3 px-1 bg-card z-10 text-[9px] font-bold uppercase tracking-widest text-white/30">
              Runtime
            </div>
            <Select
              value={runtime}
              onValueChange={(val) => updateFilter("runtime", val as string)}
            >
              <SelectTrigger className="w-full bg-transparent border-white/10 text-white/80 h-10 text-[11px] font-bold">
                <SelectValue placeholder="Any Length" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10">
                {runtimePresets.map((rp) => (
                  <SelectItem key={rp.id} value={rp.id}>
                    {rp.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Min Rating */}
        {!isAnime && (
          <div className="space-y-2 relative">
            <div className="absolute -top-2 left-3 px-1 bg-card z-10 text-[9px] font-bold uppercase tracking-widest text-white/30">
              Min Rating
            </div>
            <Select
              value={minRating}
              onValueChange={(val) => updateFilter("minRating", val as string)}
            >
              <SelectTrigger className="w-full bg-transparent border-white/10 text-white/80 h-10 text-[11px] font-bold">
                <SelectValue placeholder="Any Rating" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-white/10">
                <SelectItem value="Any Rating">Any Rating</SelectItem>
                {["5", "6", "7", "8", "9"].map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}+
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Sort By */}
        <div className="space-y-2 relative">
          <div className="absolute -top-2 left-3 px-1 bg-card z-10 text-[9px] font-bold uppercase tracking-widest text-white/30">
            Sort By
          </div>
          <Select
            value={sortBy}
            onValueChange={(val) => updateFilter("sortBy", val as string)}
          >
            <SelectTrigger className="w-full bg-transparent border-white/10 text-white/80 h-10 text-[11px] font-bold">
              <SelectValue placeholder="Most Popular" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-white/10">
              {sortOptions.map((opt) => (
                <SelectItem key={opt.id} value={opt.id}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Rating Preset */}
      {!isAnime && (
        <div className="space-y-3">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30">
            Rating Preset
          </h4>
          <div className="flex flex-wrap gap-2">
            {ratingPresets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  updateFilter("ratingPreset", preset.id);
                  updateFilter(
                    "minRating",
                    preset.min === 0 ? "Any Rating" : preset.min.toString(),
                  );
                }}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer",
                  ratingPreset === preset.id
                    ? "bg-blue-600 text-white"
                    : "bg-muted text-white/40 hover:text-white",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Filters Summary */}
      <div className="pt-4 border-t border-white/5 flex items-center justify-between">
        <p className="text-[10px] font-medium text-white/20">
          {!hasActiveFilters
            ? "No filters active — showing trending"
            : `${resultsCount > 0 ? totalResults.toLocaleString() : "0"} results matching your criteria`}
        </p>
        <button
          onClick={clearFilters}
          className="text-[9px] font-bold uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <FilterX className="w-3 h-3" />
          Reset
        </button>
      </div>
    </div>
  );
};

export default FilterPanel;
