"use client";

import {
  isContinueWatching,
  useHistoryStore,
} from "@/features/history/store/useHistoryStore";
import { Skeleton } from "@/shared/components/ui/skeleton";
import dynamic from "next/dynamic";

// Matches WatchHistorySwiper + BaseSwiperSlider + HistoryCard (1.2 -> 4.8 per view, 16px/24px gaps).
export const WatchHistorySkeleton = () => (
  <section className="ps-6! lg:ps-20! pt-4 pb-4 md:pt-8 md:pb-4 relative z-10 overflow-hidden">
    <div className="flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!">
      <div className="flex flex-col gap-1 min-w-0">
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5 min-w-0">
          <span className="line-clamp-2 md:line-clamp-1 break-words">
            Continue Watching
          </span>
          <span className="size-2 rounded-full bg-primary shrink-0" aria-hidden />
        </h2>
      </div>
      <div className="flex items-center gap-4 shrink-0">
        <div className="hidden md:flex items-center gap-1.5">
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="size-9 rounded-lg" />
        </div>
      </div>
    </div>
    <div className="lg:pe-20 pe-6">
      <div className="flex gap-4 md:gap-6">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="shrink-0 pb-4 flex flex-col gap-2.5 w-[calc((100%-3.2px)/1.2)] min-[480px]:w-[calc((100%-8px)/1.5)] sm:w-[calc((100%-12.8px)/1.8)] md:w-[calc((100%-43.2px)/2.8)] lg:w-[calc((100%-67.2px)/3.8)] min-[120rem]:w-[calc((100%-91.2px)/4.8)]"
          >
            <Skeleton className="w-full aspect-video rounded-lg" />
            {/* Title (text-sm) + type/episode line (text-xs) + progress %, as in HistoryCard */}
            <div className="flex items-start justify-between gap-3 px-0.5">
              <div className="flex-1 min-w-0">
                <div className="h-5 flex items-center">
                  <Skeleton className="h-3.5 w-2/3 rounded" />
                </div>
                <div className="h-4 flex items-center">
                  <Skeleton className="h-2.5 w-1/3 rounded" />
                </div>
              </div>
              <div className="h-4 flex items-center shrink-0">
                <Skeleton className="h-2.5 w-7 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

import { useAuth } from "@/shared/providers/AuthProvider";
import { getHistory } from "@/features/history/services/history.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const WatchHistorySwiper = dynamic(() => import("./WatchHistorySwiper"), {
  ssr: false,
  loading: () => <WatchHistorySkeleton />,
});

interface WatchHistoryProps {
  filterType?: "anime" | "movie" | "tv";
  initialHistory?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const WatchHistory = ({ filterType, initialHistory }: WatchHistoryProps) => {
  const { history } = useHistoryStore();
  const [isClient, setIsClient] = useState(false);
  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  // Seed React Query cache and Zustand store with server-side fetched data on initial render
  if (
    isClient &&
    user &&
    initialHistory &&
    !queryClient.getQueryData(["history", user.id])
  ) {
    queryClient.setQueryData(["history", user.id], initialHistory);
    useHistoryStore.getState().setHistory(initialHistory);
  }

  useEffect(() => {
    setIsClient(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const { isLoading: isHistoryLoading } = useQuery({
    queryKey: ["history", user?.id],
    queryFn: getHistory,
    enabled: !!user,
  });

  if (!isClient) return null;

  const showSkeleton = isAuthLoading || (!!user && isHistoryLoading);

  if (showSkeleton) {
    return <WatchHistorySkeleton />;
  }

  const filteredHistory = history.filter(
    (item) =>
      isContinueWatching(item) && (!filterType || item.media_type === filterType),
  );

  if (filteredHistory.length === 0) return null;

  return <WatchHistorySwiper filterType={filterType} />;
};

export default WatchHistory;
