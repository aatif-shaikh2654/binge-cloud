"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

interface SliderSkeletonProps {
  title?: string;
  className?: string;
  /** Top-10 style: big outlined numbers beside the posters */
  ranked?: boolean;
}

/** Matches BaseSwiperSlider (row header + arrows) holding poster cards. */
export const SliderSkeleton = ({
  title,
  className,
  ranked,
}: SliderSkeletonProps) => (
  <section
    className={cn(
      "ps-6! lg:ps-20! py-4 md:py-6 relative z-10 overflow-hidden",
      className,
    )}
  >
    <div className="flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!">
      {title ? (
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
          {title}
        </h2>
      ) : (
        <Skeleton className="h-7 md:h-8 w-48 rounded-md" />
      )}
      <div className="hidden md:flex items-center gap-1.5">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="size-9 rounded-lg" />
      </div>
    </div>
    {ranked ? (
      <div className="flex gap-6 md:gap-7 overflow-hidden!">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="relative shrink-0 pl-[78px] md:pl-[100px]">
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 flex w-[78px] md:w-[100px] items-end justify-end"
            >
              <span
                className="select-none font-black leading-[0.75] tracking-[-0.06em] text-[160px] md:text-[210px] text-transparent translate-y-[0.36em]"
                style={{
                  WebkitTextStroke:
                    "3px color-mix(in srgb, var(--muted-foreground) 30%, transparent)",
                }}
              >
                {i + 1}
              </span>
            </div>
            <div className="relative w-[147px] sm:w-[190px] md:w-[200px] lg:w-[205px] xl:w-[220px]">
              <Skeleton className="aspect-2/3 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div className="flex gap-4 md:gap-5 overflow-hidden!">
        {[...Array(9)].map((_, i) => (
          <div
            key={i}
            className="w-[135px] sm:w-[150px] md:w-[160px] lg:w-[165px] xl:w-[175px] 2xl:w-[185px] shrink-0 flex flex-col gap-2.5"
          >
            <Skeleton className="aspect-2/3 w-full rounded-lg" />
            <div className="flex flex-col gap-1.5 px-0.5">
              <Skeleton className="h-3.5 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
);

export default SliderSkeleton;
