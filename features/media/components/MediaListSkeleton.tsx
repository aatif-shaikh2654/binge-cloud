import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import React from "react";

export const MEDIA_FILTER_LABELS = ["Genres", "Release Year", "Platform", "Sort By"];
export const ANIME_FILTER_LABELS = ["Genres", "Release Year", "Format", "Sort By"];

/** Matches the base (non-hover) layout of MovieCard and AnimeCard. */
export const PosterCardSkeleton = () => (
  <div className="flex flex-col gap-3">
    <Skeleton className="aspect-2/3 w-full rounded-xl border border-white/5" />
    <div className="flex flex-col gap-0.5 px-1">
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
    <div className="flex items-center gap-4 mb-2">
      <div className="w-1.5 h-8 bg-blue-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.5)] shrink-0" />
      {title ? (
        <h1 className="md:text-3xl text-xl font-black tracking-tight text-white">
          {title}
        </h1>
      ) : (
        <div className="h-7 md:h-9 flex items-center">
          <Skeleton className="h-5 md:h-7 w-52 md:w-80 rounded-md" />
        </div>
      )}
    </div>
    {description ? (
      <p className="text-white/40 text-xs md:text-sm font-medium max-w-3xl tracking-tight leading-relaxed">
        {description}
      </p>
    ) : (
      <div className="max-w-3xl flex flex-col gap-1.5 py-1">
        <Skeleton className="h-3 md:h-3.5 w-full rounded" />
        <Skeleton className="h-3 md:h-3.5 w-2/3 rounded md:hidden" />
      </div>
    )}
  </div>
);

/** Matches FilterBarContainer with its four filter fields. */
export const FilterBarSkeleton = ({ labels }: { labels: string[] }) => (
  <div className="flex flex-col gap-4 w-full bg-card/25 backdrop-blur-md rounded-xl border border-white/5 shadow-2xl p-4">
    <div className="flex justify-between items-center px-0.5">
      <span className="text-[10px] font-black uppercase tracking-widest text-white/40 font-sans">
        Filters
      </span>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {labels.map((label) => (
        <div key={label} className="flex flex-col gap-1.5 w-full">
          <span className="text-[10px] font-black uppercase tracking-widest text-white/20 font-sans">
            {label}
          </span>
          <Skeleton className="h-10 w-full rounded-lg border border-white/10" />
        </div>
      ))}
    </div>
  </div>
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
