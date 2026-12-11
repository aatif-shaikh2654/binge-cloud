"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { ArrowLeft, Loader2, Settings } from "lucide-react";
import { useRouter } from "next/navigation";

interface WatchSkeletonProps {
  variant?: "media" | "anime";
}

/**
 * Matches Watch / AnimeWatch: the collapsed notch bubble (back, title, settings)
 * floating top-center over a full-screen player in its "Initializing" state.
 * Always dark, like the player. Both variants share the same layout.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function WatchSkeleton(_props: WatchSkeletonProps) {
  const router = useRouter();

  return (
    <div className="dark fixed inset-0 z-1000 bg-black text-foreground">
      {/* Notch: same bubble as the real page, title still loading */}
      <div className="fixed left-1/2 top-3 z-100 w-fit -translate-x-1/2 rounded-[22px] bg-muted shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)]">
        <div className="flex h-11 items-center gap-2 px-1.5">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/10 cursor-pointer"
          >
            <ArrowLeft className="size-[18px]" />
          </button>
          <Skeleton className="mx-1 h-3.5 w-28 rounded-full bg-foreground/10 sm:w-40" />
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center text-muted-foreground/50"
          >
            <Settings className="size-[18px]" />
          </span>
        </div>
      </div>

      {/* Player loading state, full screen under the notch */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">
            Initializing player...
          </p>
        </div>
      </div>
    </div>
  );
}
