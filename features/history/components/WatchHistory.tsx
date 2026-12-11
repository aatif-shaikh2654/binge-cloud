"use client";

import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import { Skeleton } from "@/shared/components/ui/skeleton";
import dynamic from "next/dynamic";

export const WatchHistorySkeleton = () => (
  <section className="ps-6! lg:ps-20! md:pt-8 md:pb-4 py-4 overflow-hidden">
    <div className="flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!">
      <Skeleton className="h-7 md:h-8 w-52 rounded-md" />
      <div className="hidden md:flex items-center gap-1.5">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="size-9 rounded-lg" />
      </div>
    </div>
    <div className="flex gap-4 md:gap-5 overflow-hidden">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="w-[240px] md:w-[300px] lg:w-[360px] shrink-0 flex flex-col gap-2.5">
          <Skeleton className="w-full aspect-video rounded-lg" />
          <div className="flex flex-col gap-1.5 px-0.5">
            <Skeleton className="h-3.5 w-2/3 rounded" />
            <Skeleton className="h-3 w-1/3 rounded" />
          </div>
        </div>
      ))}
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

  const filteredHistory = filterType
    ? history.filter((item) => item.media_type === filterType)
    : history;

  if (filteredHistory.length === 0) return null;

  return <WatchHistorySwiper filterType={filterType} />;
};

export default WatchHistory;
