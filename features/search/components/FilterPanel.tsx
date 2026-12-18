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
import { RotateCcw, Sparkles } from "lucide-react";
import {
  filterFieldClass,
  filterLabelClass,
  filterTriggerActiveClass,
  filterTriggerClass,
} from "./FilterBarContainer";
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

const chipClass = (active: boolean) =>
  cn(
    "h-9 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0",
    active
      ? "bg-foreground text-background"
      : "bg-muted text-muted-foreground hover:text-foreground",
  );

const FilterGroup = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-3">
    <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
      {icon}
      {title}
    </h3>
    {children}
  </div>
);

/** Filter panel shown under the Search header: presets, genres, selects and rating. */
const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  updateFilter,
  toggleGenre,
  toggleAnimeGenre,
  applyPreset,
  clearFilters,
  totalResults,
  resultsCount,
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

  const defaultSort = isAnime ? "POPULARITY_DESC" : "popularity.desc";
  const hasActiveFilters =
    selectedGenres.length > 0 ||
    animeGenres.length > 0 ||
    fromYear !== "Any" ||
    toYear !== "Any" ||
    minRating !== "Any Rating" ||
    runtime !== "any" ||
    language !== "all" ||
    sortBy !== defaultSort ||
    contentType !== "all";

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Left: presets + genres */}
        <div className="flex flex-col gap-6 min-w-0">
          <FilterGroup
            title="Quick picks"
            icon={<Sparkles className="size-4 text-primary" aria-hidden />}
          >
            <div className="flex flex-wrap gap-2">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.filters)}
                  className="h-9 px-4 rounded-lg text-sm font-semibold border border-border bg-card text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title={isAnime ? "Anime genres" : "Genres"}>
            <div className="flex flex-wrap gap-2">
              {isAnime ? (
                <>
                  <button
                    type="button"
                    onClick={() => updateFilter("animeGenres", [])}
                    className={chipClass(animeGenres.length === 0)}
                  >
                    All genres
                  </button>
                  {ANILIST_GENRES.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      aria-pressed={animeGenres.includes(genre)}
                      onClick={() => toggleAnimeGenre(genre)}
                      className={chipClass(animeGenres.includes(genre))}
                    >
                      {genre}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => updateFilter("selectedGenres", [])}
                    className={chipClass(selectedGenres.length === 0)}
                  >
                    All genres
                  </button>
                  {Object.entries(TMDB_GENRES).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={selectedGenres.includes(parseInt(id))}
                      onClick={() => toggleGenre(parseInt(id))}
                      className={chipClass(selectedGenres.includes(parseInt(id)))}
                    >
                      {label}
                    </button>
                  ))}
                </>
              )}
            </div>
          </FilterGroup>
        </div>

        {/* Right: selects + rating */}
        <div className="flex flex-col gap-6 min-w-0">
          <FilterGroup title="Refine">
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
              <div className={filterFieldClass}>
                <span className={filterLabelClass}>
                  {isAnime ? "Year" : "From year"}
                </span>
                <Select
                  value={fromYear}
                  onValueChange={(val) => updateFilter("fromYear", val as string)}
                >
                  <SelectTrigger
                    className={cn(
                      filterTriggerClass,
                      fromYear !== "Any" && filterTriggerActiveClass,
                    )}
                  >
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any">Any</SelectItem>
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!isAnime && (
                <div className={filterFieldClass}>
                  <span className={filterLabelClass}>To year</span>
                  <Select
                    value={toYear}
                    onValueChange={(val) => updateFilter("toYear", val as string)}
                  >
                    <SelectTrigger
                      className={cn(
                        filterTriggerClass,
                        toYear !== "Any" && filterTriggerActiveClass,
                      )}
                    >
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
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

              {!isAnime && (
                <div className={filterFieldClass}>
                  <span className={filterLabelClass}>Language</span>
                  <Select
                    value={language}
                    onValueChange={(val) => updateFilter("language", val as string)}
                  >
                    <SelectTrigger
                      className={cn(
                        filterTriggerClass,
                        language !== "all" && filterTriggerActiveClass,
                      )}
                    >
                      <SelectValue placeholder="All Languages">
                        {languages.find((l) => l.id === language)?.label}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          {lang.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Runtime presets are movie lengths only */}
              {!isAnime && contentType !== "tv" && (
                <div className={filterFieldClass}>
                  <span className={filterLabelClass}>Runtime</span>
                  <Select
                    value={runtime}
                    onValueChange={(val) => updateFilter("runtime", val as string)}
                  >
                    <SelectTrigger
                      className={cn(
                        filterTriggerClass,
                        runtime !== "any" && filterTriggerActiveClass,
                      )}
                    >
                      <SelectValue placeholder="Any Length">
                        {runtimePresets.find((rp) => rp.id === runtime)?.label}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {runtimePresets.map((rp) => (
                        <SelectItem key={rp.id} value={rp.id}>
                          {rp.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {!isAnime && (
                <div className={filterFieldClass}>
                  <span className={filterLabelClass}>Minimum rating</span>
                  <Select
                    value={minRating}
                    onValueChange={(val) => updateFilter("minRating", val as string)}
                  >
                    <SelectTrigger
                      className={cn(
                        filterTriggerClass,
                        minRating !== "Any Rating" && filterTriggerActiveClass,
                      )}
                    >
                      <SelectValue placeholder="Any Rating">
                        {minRating === "Any Rating" ? "Any Rating" : `${minRating}+`}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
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

              <div className={filterFieldClass}>
                <span className={filterLabelClass}>Sort by</span>
                <Select
                  value={sortBy}
                  onValueChange={(val) => updateFilter("sortBy", val as string)}
                >
                  <SelectTrigger className={filterTriggerClass}>
                    <SelectValue placeholder="Most Popular">
                      {sortOptions.find((o) => o.id === sortBy)?.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((opt) => (
                      <SelectItem key={opt.id} value={opt.id}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </FilterGroup>

          {!isAnime && (
            <FilterGroup title="Rating">
              <div className="flex flex-wrap gap-2">
                {ratingPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateFilter(
                        "minRating",
                        preset.min === 0 ? "Any Rating" : preset.min.toString(),
                      )
                    }
                    className={chipClass(ratingPreset === preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </FilterGroup>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-muted-foreground">
          {!hasActiveFilters
            ? "No filters applied. Showing what's trending."
            : `${resultsCount > 0 ? totalResults.toLocaleString() : "0"} results match your filters`}
        </p>
        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer disabled:cursor-default disabled:opacity-0"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Reset all
        </button>
      </div>
    </div>
  );
};

export default FilterPanel;
