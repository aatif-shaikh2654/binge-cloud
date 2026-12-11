import { cn } from "@/shared/lib/utils";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import React from "react";

/** Shared classes so every filter field (lists, search) looks the same. */
export const filterFieldClass = "flex flex-col gap-1.5 w-full min-w-0";
export const filterLabelClass = "text-xs font-semibold text-muted-foreground";
export const filterTriggerClass =
  "w-full data-[size=default]:h-11 h-11 rounded-lg bg-card border border-border text-sm font-semibold text-foreground shadow-none transition-colors hover:bg-card hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20";
/** Added to a trigger whose value differs from the page default. */
export const filterTriggerActiveClass = "border-primary hover:border-primary";
/** Removable chip for a selected multi-select value. */
export const filterChipClass =
  "inline-flex items-center gap-1 h-7 pl-2.5 pr-1 rounded-lg bg-muted text-xs font-semibold text-foreground";
export const filterChipRemoveClass =
  "size-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors cursor-pointer";

interface FilterBarContainerProps {
  hasActiveFilters: boolean;
  onClear: () => void;
  children: React.ReactNode;
}

/** Solid filter bar used above the browse grids (movies, series, anime, genres, platforms). */
export const FilterBarContainer: React.FC<FilterBarContainerProps> = ({
  hasActiveFilters,
  onClear,
  children,
}) => {
  return (
    <section
      aria-label="Filters"
      className="flex flex-col gap-4 w-full rounded-xl border border-border bg-card shadow-sm p-4 md:p-5"
    >
      <div className="flex h-9 items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
          <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden />
          Filters
        </h2>
        <button
          type="button"
          onClick={onClear}
          disabled={!hasActiveFilters}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors",
            hasActiveFilters
              ? "text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              : "invisible",
          )}
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-4 md:gap-x-4 w-full items-start">
        {children}
      </div>
    </section>
  );
};

export default FilterBarContainer;
