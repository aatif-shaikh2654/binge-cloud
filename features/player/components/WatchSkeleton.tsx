"use client";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

interface WatchSkeletonProps {
  variant?: "media" | "anime";
}

/**
 * Matches Watch / AnimeWatch: back button top-left, episode + server switchers
 * top-right, and the player's own "Initializing Player..." state in the middle.
 */
export default function WatchSkeleton({ variant = "media" }: WatchSkeletonProps) {
  const router = useRouter();
  const params = useParams<{ media_type?: string }>();
  const isAnime = variant === "anime";
  const showEpisodeSwitcher = isAnime || params.media_type === "tv";

  return (
    <div className="fixed inset-0 z-1000 bg-background">
      <button
        onClick={() => router.back()}
        className="absolute top-6 left-6 z-100 p-3 bg-zinc-900 border border-white/10 rounded-full text-white hover:bg-zinc-800 transition-all group shadow-2xl"
      >
        <ArrowLeft className="w-6 h-6 transition-transform group-hover:-translate-x-1" />
      </button>

      <div
        className={
          isAnime
            ? "absolute top-6 right-6 z-100 flex items-center gap-2"
            : "absolute top-6 right-6 z-100 flex items-center gap-3"
        }
      >
        {showEpisodeSwitcher && (
          <Skeleton
            className={
              isAnime
                ? "h-11 w-[104px] rounded-lg border border-white/10"
                : "h-12 w-[110px] rounded-lg border border-white/10"
            }
          />
        )}
        <Skeleton
          className={
            isAnime
              ? "h-11 w-11 sm:w-36 rounded-lg border border-white/10"
              : "h-12 w-12 sm:w-[104px] rounded-lg border border-white/10"
          }
        />
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-center bg-background">
        <div className="relative z-20 flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          <p className="text-white/60 font-medium animate-pulse">
            Initializing Player...
          </p>
        </div>
      </div>
    </div>
  );
}
