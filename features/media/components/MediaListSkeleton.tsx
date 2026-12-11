import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  filterFieldClass,
  filterLabelClass,
} from "@/features/search/components/FilterBarContainer";
import { cn } from "@/shared/lib/utils";
import { SlidersHorizontal } from "lucide-react";
import React from "react";

export const MEDIA_FILTER_LABELS = ["Genres", "Release Year", "Platform", "Sort By"];
export const ANIME_FILTER_LABELS = ["Genres", "Release Year", "Format", "Sort By"];

/** Matches the base (non-hover) layout of MovieCard and AnimeCard. */
export const PosterCardSkeleton = () => (
  <div className="flex flex-col gap-2.5">
    <Skeleton className="aspect-2/3 w-full rounded-lg" />
    <div className="flex flex-col gap-0.5 px-0.5">
      <div className="h-5 flex items-center">
        <Skeleton className="h-3.5 w-3/4 rounded" />
      </div>
      <div className="h-4 flex items-center">
        <Skeleton className="h-2.5 w-1/3 rounded" />
      </div>
    </div>
  </div>
);

interface PosterGridSkeletonProps {
  count?: number;
  /** Horizontal gap on mobile: MediaList uses gap-x-4, the other lists use gap-x-3 */
  mobileGapX?: "gap-x-3" | "gap-x-4";
}

/** Matches the poster grid used by MediaList, AnimeList, TrendingList and WatchLater. */
export const PosterGridSkeleton = ({
  count = 21,
  mobileGapX = "gap-x-3",
}: PosterGridSkeletonProps) => (
  <div
    className={cn(
      "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 md:gap-x-6 md:gap-y-10 gap-y-6",
      mobileGapX,
    )}
  >
    {Array.from({ length: count }).map((_, i) => (
      <PosterCardSkeleton key={i} />
    ))}
  </div>
);

interface PageHeaderSkeletonProps {
  title?: string;
  description?: string;
  className?: string;
}

/**
 * Matches PageHeader. Static titles are rendered as real text so the header
 * does not change when the page arrives; dynamic titles become skeleton bars.
 */
export const PageHeaderSkeleton = ({
  title,
  description,
  className,
}: PageHeaderSkeletonProps) => (
  <div className={cn("px-6 lg:px-20", className)}>
    {title ? (
      <h1 className="text-2xl md:text-4xl font-black tracking-tight text-foreground">
        {title}
      </h1>
    ) : (
      <div className="h-8 md:h-10 flex items-center">
        <Skeleton className="h-6 md:h-8 w-56 md:w-80 rounded-md" />
      </div>
    )}
    {description ? (
      <p className="mt-2 text-sm md:text-base text-muted-foreground font-medium max-w-3xl leading-relaxed">
        {description}
      </p>
    ) : (
      <div className="mt-2 max-w-3xl flex flex-col gap-2 py-1">
        <Skeleton className="h-3.5 md:h-4 w-full rounded" />
        <Skeleton className="h-3.5 md:h-4 w-2/3 rounded md:hidden" />
      </div>
    )}
  </div>
);

/** Matches FilterBarContainer with its four filter fields. */
export const FilterBarSkeleton = ({ labels }: { labels: string[] }) => (
  <section
    aria-hidden
    className="flex flex-col gap-4 w-full rounded-xl border border-border bg-card shadow-sm p-4 md:p-5"
  >
    <div className="flex h-9 items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-sm font-bold text-foreground">
        <SlidersHorizontal className="size-4 text-muted-foreground" />
        Filters
      </span>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-4 md:gap-x-4 w-full items-start">
      {labels.map((label) => (
        <div key={label} className={filterFieldClass}>
          <span className={filterLabelClass}>{label}</span>
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      ))}
    </div>
  </section>
);

interface MediaListSkeletonProps {
  title?: string;
  description?: string;
  /** Filter labels to show; omit to hide the filter bar (e.g. Trending, related lists) */
  filterLabels?: string[];
  mobileGapX?: "gap-x-3" | "gap-x-4";
  className?: string;
}

/** Full-page skeleton for listing pages: PageHeader + optional filter bar + poster grid. */
const MediaListSkeleton: React.FC<MediaListSkeletonProps> = ({
  title,
  description,
  filterLabels,
  mobileGapX,
  className = "pt-10",
}) => (
  <div className={cn("flex flex-col gap-8 pb-12", className)}>
    <PageHeaderSkeleton title={title} description={description} />
    <div className="px-6 lg:px-20 flex flex-col gap-10">
      {filterLabels && <FilterBarSkeleton labels={filterLabels} />}
      <PosterGridSkeleton mobileGapX={mobileGapX} />
    </div>
  </div>
);

export default MediaListSkeleton;
