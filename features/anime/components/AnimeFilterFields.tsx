"use client";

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
import React from "react";
import { ANILIST_GENRES } from "@/features/anime/constants/anilist";
import {
  filterChipClass,
  filterChipRemoveClass,
  filterFieldClass,
  filterLabelClass,
  filterTriggerActiveClass,
  filterTriggerClass,
} from "@/features/search/components/FilterBarContainer";

interface AnimeFilterFieldsProps {
  selectedGenres: string[];
  setSelectedGenres: (genres: string[]) => void;
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedFormat: string;
  setSelectedFormat: (format: string) => void;
  selectedSort: string;
  setSelectedSort: (sort: string) => void;
  defaultSort?: string;
  defaultFormat?: string;
}

export const AnimeFilterFields: React.FC<AnimeFilterFieldsProps> = ({
  selectedGenres,
  setSelectedGenres,
  selectedYear,
  setSelectedYear,
  selectedFormat,
  setSelectedFormat,
  selectedSort,
  setSelectedSort,
  defaultSort = "POPULARITY_DESC",
  defaultFormat = "all",
}) => {
  const years = Array.from({ length: 17 }, (_, i) => (2026 - i).toString());

  const handleToggleGenre = (genre: string) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter((g) => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  const getGenresLabel = (values: string[]) => {
    if (values.length === 0) return "All Genres";
    if (values.length === 1) return values[0];
    return `${values.length} Genres selected`;
  };

  const getYearLabel = (value: string) => {
    return value === "all" ? "All Years" : value;
  };

  const getFormatLabel = (value: string) => {
    if (value === "all") return "All Formats";
    if (value === "TV") return "TV Shows";
    if (value === "MOVIE") return "Movies";
    if (value === "SPECIAL") return "Special";
    return value;
  };

  const getSortLabel = (value: string) => {
    if (value === "POPULARITY_DESC") return "Popularity";
    if (value === "SCORE_DESC") return "Top Rated";
    if (value === "TRENDING_DESC") return "Trending Now";
    if (value === "START_DATE_DESC") return "Release Date";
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
            {ANILIST_GENRES.map((g) => (
              <DropdownMenuCheckboxItem
                key={g}
                checked={selectedGenres.includes(g)}
                onCheckedChange={() => handleToggleGenre(g)}
                closeOnClick={false}
                className="cursor-pointer py-2 pr-8 pl-3 text-sm font-medium rounded-md hover:bg-muted focus:bg-muted focus:text-foreground"
              >
                {g}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {selectedGenres.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedGenres.map((genre) => (
              <span key={genre} className={filterChipClass}>
                {genre}
                <button
                  type="button"
                  aria-label={`Remove ${genre}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleGenre(genre);
                  }}
                  className={filterChipRemoveClass}
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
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

      {/* Format */}
      <div className={filterFieldClass}>
        <span className={filterLabelClass}>Format</span>
        <Select
          value={selectedFormat}
          onValueChange={(val) => setSelectedFormat(val || "all")}
        >
          <SelectTrigger
            className={cn(
              filterTriggerClass,
              selectedFormat !== defaultFormat && filterTriggerActiveClass,
            )}
          >
            <SelectValue placeholder="All Formats">
              {getFormatLabel(selectedFormat)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Formats</SelectItem>
            <SelectItem value="TV">TV Shows</SelectItem>
            <SelectItem value="MOVIE">Movies</SelectItem>
            <SelectItem value="OVA">OVA</SelectItem>
            <SelectItem value="ONA">ONA</SelectItem>
            <SelectItem value="SPECIAL">Special</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sort */}
      <div className={filterFieldClass}>
        <span className={filterLabelClass}>Sort By</span>
        <Select
          value={selectedSort}
          onValueChange={(val) => setSelectedSort(val || "POPULARITY_DESC")}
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
            <SelectItem value="POPULARITY_DESC">Popularity</SelectItem>
            <SelectItem value="SCORE_DESC">Top Rated</SelectItem>
            <SelectItem value="TRENDING_DESC">Trending Now</SelectItem>
            <SelectItem value="START_DATE_DESC">Release Date</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
};

export default AnimeFilterFields;
