"use client";

import { PLATFORMS } from "@/features/media/constants/platforms";
import {
  MOVIE_GENRE_IDS,
  TMDB_GENRES,
  TV_GENRE_IDS,
} from "@/features/media/constants/tmdb";
import { type MediaType } from "@/shared/types/common";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/utils";
import { ChevronDown, X } from "lucide-react";
import {
  filterChipClass,
  filterChipRemoveClass,
  filterFieldClass,
  filterLabelClass,
  filterTriggerActiveClass,
  filterTriggerClass,
} from "./FilterBarContainer";
import React from "react";

interface MediaFilterFieldsProps {
  mediaType: MediaType | "all";
  selectedGenres: string[];
  setSelectedGenres: (genres: string[]) => void;
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedPlatform: string;
  setSelectedPlatform: (platform: string) => void;
  selectedSort: string;
  setSelectedSort: (sort: string) => void;
  filter?: string;
  isBollywood?: boolean;
}

export const MediaFilterFields: React.FC<MediaFilterFieldsProps> = ({
  mediaType,
  selectedGenres,
  setSelectedGenres,
  selectedYear,
  setSelectedYear,
  selectedPlatform,
  setSelectedPlatform,
  selectedSort,
  setSelectedSort,
  filter,
}) => {
  const genreIds = mediaType === "all"
    ? Array.from(new Set([...MOVIE_GENRE_IDS, ...TV_GENRE_IDS]))
    : (mediaType === "movie" ? MOVIE_GENRE_IDS : TV_GENRE_IDS);
  const genres = genreIds
    .map((id) => ({ id, name: TMDB_GENRES[id] }))
    .filter((g) => g.name);
  const years = Array.from({ length: 17 }, (_, i) => (2026 - i).toString());

  const defaultSort = filter === "trending" ? "trending" : "popularity.desc";

  const handleToggleGenre = (genreId: string) => {
    if (selectedGenres.includes(genreId)) {
      setSelectedGenres(selectedGenres.filter((id) => id !== genreId));
    } else {
      setSelectedGenres([...selectedGenres, genreId]);
    }
  };

  const getGenresLabel = (values: string[]) => {
    if (values.length === 0) return "All Genres";
    if (values.length === 1) {
      return TMDB_GENRES[Number(values[0])] || values[0];
    }
    return `${values.length} Genres selected`;
  };

  const getYearLabel = (value: string) => {
    return value === "all" ? "All Years" : value;
  };

  const getPlatformLabel = (value: string) => {
    if (value === "all") return "All Platforms";
    const platform = PLATFORMS.find((p) => p.id === value);
    return platform ? platform.name : value;
  };

  const getSortLabel = (value: string) => {
    if (value === "popularity.desc") return "Popularity";
    if (value === "vote_average.desc") return "Top Rated";
    if (value === "trending") return "Trending Now";
    if (
      value === "primary_release_date.desc" ||
      value === "first_air_date.desc"
    )
      return "Release Date";
    return value;
  };

  return (
    <>
      {/* Genres (multi-select) */}
      <div className={filterFieldClass}>
        <span className={filterLabelClass}>Genres</span>
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "flex items-center justify-between gap-2 px-3 text-left whitespace-nowrap outline-hidden cursor-pointer",
              filterTriggerClass,
              selectedGenres.length > 0 && filterTriggerActiveClass,
            )}
          >
            <span className="truncate">{getGenresLabel(selectedGenres)}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="max-h-[320px] w-(--anchor-width) min-w-[200px] overflow-y-auto bg-popover border border-border text-popover-foreground rounded-lg p-1.5 shadow-xl">
            {genres.map((g) => (
              <DropdownMenuCheckboxItem
                key={g.id}
                checked={selectedGenres.includes(g.id.toString())}
                onCheckedChange={() => handleToggleGenre(g.id.toString())}
                closeOnClick={false}
                className="cursor-pointer py-2 pr-8 pl-3 text-sm font-medium rounded-md hover:bg-muted focus:bg-muted focus:text-foreground"
              >
                {g.name}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {selectedGenres.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedGenres.map((genreId) => {
              const name = TMDB_GENRES[Number(genreId)] || genreId;
              return (
                <span key={genreId} className={filterChipClass}>
                  {name}
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleGenre(genreId);
                    }}
                    className={filterChipRemoveClass}
                  >
                    <X className="size-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Release year */}
      <div className={filterFieldClass}>
        <span className={filterLabelClass}>Release Year</span>
        <Select
          value={selectedYear}
          onValueChange={(val) => setSelectedYear(val || "all")}
        >
          <SelectTrigger
            className={cn(
              filterTriggerClass,
              selectedYear !== "all" && filterTriggerActiveClass,
            )}
          >
            <SelectValue placeholder="All Years">
              {getYearLabel(selectedYear)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {years.map((y) => (
              <SelectItem key={y} value={y}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Streaming platform */}
      <div className={filterFieldClass}>
        <span className={filterLabelClass}>Platform</span>
        <Select
          value={selectedPlatform}
          onValueChange={(val) => setSelectedPlatform(val || "all")}
        >
          <SelectTrigger
            className={cn(
              filterTriggerClass,
              selectedPlatform !== "all" && filterTriggerActiveClass,
            )}
          >
            <SelectValue placeholder="All Platforms">
              {getPlatformLabel(selectedPlatform)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            {PLATFORMS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sort */}
      <div className={filterFieldClass}>
        <span className={filterLabelClass}>Sort By</span>
        <Select
          value={selectedSort}
          onValueChange={(val) => setSelectedSort(val || "popularity.desc")}
        >
          <SelectTrigger
            className={cn(
              filterTriggerClass,
              selectedSort !== defaultSort && filterTriggerActiveClass,
            )}
          >
            <SelectValue placeholder="Sort By">
              {getSortLabel(selectedSort)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popularity.desc">Popularity</SelectItem>
            <SelectItem value="vote_average.desc">Top Rated</SelectItem>
            {filter === "trending" && (
              <SelectItem value="trending">Trending Now</SelectItem>
            )}
            <SelectItem
              value={
                mediaType === "tv"
                  ? "first_air_date.desc"
                  : "primary_release_date.desc"
              }
            >
              Release Date
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
};

export default MediaFilterFields;
