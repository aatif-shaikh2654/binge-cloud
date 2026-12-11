import {
  PageHeaderSkeleton,
  PosterGridSkeleton,
} from "@/features/media/components/MediaListSkeleton";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Search as SearchIcon, SlidersHorizontal, Wand2 } from "lucide-react";

const CONTENT_TYPES = ["All", "Movies", "TV Shows", "Anime"];

/** Matches a results section header in Search (title left, count right). */
export const SectionHeaderSkeleton = () => (
  <div className="flex items-end justify-between gap-4">
    <div className="h-7 md:h-8 flex items-center">
      <Skeleton className="h-5 md:h-6 w-44 md:w-56 rounded" />
    </div>
    <div className="h-5 flex items-center">
      <Skeleton className="h-3.5 w-20 rounded" />
    </div>
  </div>
);

/** Matches the Search page: header band (title, search field, Filters / Mood Picker, type tabs) and results grid. */
export default function SearchSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      <section className="border-b border-border bg-card">
        <div className="px-6 lg:px-20 pt-8 md:pt-10 pb-5 flex flex-col gap-6">
          <PageHeaderSkeleton
            title="Search"
            description="Find movies, series and anime across the whole library."
            className="px-0 lg:px-0"
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0 h-14 rounded-lg bg-background border border-border flex items-center pl-4">
              <SearchIcon className="size-5 text-muted-foreground" />
            </div>
            <div className="flex gap-3">
              <div className="flex-1 sm:flex-none h-14 px-5 rounded-lg bg-muted text-foreground flex items-center justify-center gap-2 text-sm font-bold">
                <SlidersHorizontal className="size-4" />
                Filters
              </div>
              <div className="flex-1 sm:flex-none h-14 px-5 rounded-lg bg-primary text-white flex items-center justify-center gap-2 text-sm font-bold">
                <Wand2 className="size-4" />
                Mood Picker
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {CONTENT_TYPES.map((label, i) => (
              <span
                key={label}
                className={
                  i === 0
                    ? "h-9 px-4 rounded-lg text-sm font-semibold shrink-0 flex items-center bg-foreground text-background"
                    : "h-9 px-4 rounded-lg text-sm font-semibold shrink-0 flex items-center bg-muted text-muted-foreground"
                }
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="px-6 lg:px-20 pt-8">
        <div className="flex flex-col gap-5">
          <SectionHeaderSkeleton />
          <PosterGridSkeleton count={14} />
        </div>
      </div>
    </div>
  );
}
