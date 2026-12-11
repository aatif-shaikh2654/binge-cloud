"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

interface StreamingPlatformsSkeletonProps {
  className?: string;
}

/**
 * Matches StreamingPlatformsSwiper: BaseSwiperSlider header and 16:9 logo tiles.
 * Tile widths mirror its breakpoints (2.2 → 5.2 per view, 16px then 20px gaps).
 */
export default function StreamingPlatformsSkeleton({ className }: StreamingPlatformsSkeletonProps) {
  return (
    <section
      className={cn(
        "ps-6! lg:ps-20! py-4 md:py-6 relative z-10 overflow-hidden",
        className,
      )}
    >
      <div className="flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!">
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground truncate">
          Streaming Platforms
        </h2>
        <div className="hidden md:flex items-center gap-1.5">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="size-9 rounded-lg" />
        </div>
      </div>

      <div className="lg:pe-20 pe-6">
        <div className="flex gap-4 lg:gap-5 overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="shrink-0 pb-4 w-[calc((100%-19.2px)/2.2)] md:w-[calc((100%-35.2px)/3.2)] lg:w-[calc((100%-84px)/4.2)] xl:w-[calc((100%-104px)/5.2)]"
            >
              <Skeleton className="aspect-video w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
