"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

interface WatchSkeletonProps {
  variant?: "media" | "anime";
}

/**
 * Matches Watch / AnimeWatch: back button + now-playing pill top-left,
 * episode / autoplay / server controls top-right, and the player's own
 * "Initializing" state in the middle. Always dark, like the player.
 */
export default function WatchSkeleton({ variant = "media" }: WatchSkeletonProps) {
  const router = useRouter();
  const params = useParams<{ media_type?: string }>();
  const isAnime = variant === "anime";
  const hasEpisodes = isAnime || params.media_type === "tv";
  const control = "h-11 rounded-lg border border-border";

  return (
    <div className="dark fixed inset-0 z-1000 bg-background text-foreground">
      {/* Back + now playing */}
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-100 flex items-center gap-2.5">
        <button
          onClick={() => router.back()}
          aria-label="Go back"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted cursor-pointer"
        >
          <ArrowLeft className="size-5" />
        </button>
        <Skeleton className={cn("hidden sm:block w-56", control)} />
      </div>

      {/* Episode, autoplay and server controls */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-100 flex items-center gap-2">
        {hasEpisodes && (
          <div className="flex items-center gap-1.5">
            <Skeleton className={cn("hidden sm:block w-11", control)} />
            <Skeleton className={cn(isAnime ? "w-[92px]" : "w-[108px]", control)} />
            <Skeleton className={cn("hidden sm:block w-11", control)} />
          </div>
        )}
        {hasEpisodes && <Skeleton className={cn("w-11 md:w-[130px]", control)} />}
        <Skeleton
          className={cn("w-11", isAnime ? "sm:w-[150px]" : "sm:w-[108px]", control)}
        />
        <Skeleton className={cn("w-11 md:w-[128px]", control)} />
      </div>

      {/* Player loading state */}
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-background">
        <div className="relative z-20 flex flex-col items-center gap-4">
          <Loader2 className="size-10 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">
            Initializing player...
          </p>
        </div>
      </div>
    </div>
  );
}
