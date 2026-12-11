"use client";

import EmptyState from "@/shared/components/feedback/EmptyState";

import HistoryCard from "@/features/history/components/HistoryCard";
import { getHistory } from "@/features/history/services/history.service";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import { PageHeaderSkeleton } from "@/features/media/components/MediaListSkeleton";
import PageHeader from "@/shared/components/layout/PageHeader";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useAuth } from "@/shared/providers/AuthProvider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

const PAGE_TITLE = "Watch History";
const PAGE_DESCRIPTION = "Pick up where you left off, or tidy up what you've watched.";

const GRID_CLASS =
  "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8";

export const HistoryGridSkeleton = () => (
  <div className="flex flex-col gap-8">
    <PageHeaderSkeleton
      title={PAGE_TITLE}
      description={PAGE_DESCRIPTION}
      className="px-0 lg:px-0"
    />

    {/* Toolbar: count + Clear all */}
    <div className="flex items-center justify-between gap-4 border-b border-border pb-6">
      <div className="h-5 flex items-center">
        <Skeleton className="h-3.5 w-24 rounded" />
      </div>
      <Skeleton className="h-10 w-[116px] rounded-lg" />
    </div>

    <div className={GRID_CLASS}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2.5">
          <Skeleton className="w-full aspect-video rounded-lg" />
          <div className="flex flex-col px-0.5">
            <div className="h-5 flex items-center">
              <Skeleton className="h-3.5 w-2/3 rounded" />
            </div>
            <div className="h-4 flex items-center">
              <Skeleton className="h-2.5 w-1/3 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

interface HistoryGridProps {
  initialHistory?: any[]; // eslint-disable-line @typescript-eslint/no-explicit-any
}

const HistoryGrid = ({ initialHistory }: HistoryGridProps) => {
  const { history, clearHistory } = useHistoryStore();
  const [isClient, setIsClient] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const { user, isLoading: isAuthLoading } = useAuth();
  const queryClient = useQueryClient();

  const { isLoading: isHistoryLoading } = useQuery({
    queryKey: ["history", user?.id],
    queryFn: getHistory,
    enabled: !!user,
  });

  // Seed React Query cache and Zustand store with server-side fetched data on initial render
  if (isClient && user && initialHistory && !queryClient.getQueryData(["history", user.id])) {
    queryClient.setQueryData(["history", user.id], initialHistory);
    useHistoryStore.getState().setHistory(initialHistory);
  }

  useEffect(() => {
    setIsClient(true); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  if (!isClient) return <HistoryGridSkeleton />;

  const showSkeleton = isAuthLoading || (!!user && isHistoryLoading);

  if (showSkeleton) {
    return <HistoryGridSkeleton />;
  }

  if (history.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="No history yet"
        description="Movies, series and anime you watch will show up here so you can pick up where you left off."
        action={{ label: "Explore content", href: "/" }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        className="px-0 lg:px-0"
      />

      {/* Toolbar: count + Clear all (asks to confirm first) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <p className="text-sm font-semibold text-muted-foreground">
          {history.length} {history.length === 1 ? "title" : "titles"}
        </p>

        {confirmClear ? (
          <div className="flex items-center gap-2" role="group" aria-label="Confirm clear history">
            <span className="hidden sm:inline text-sm font-semibold text-foreground mr-1">
              Clear your whole history?
            </span>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="h-10 px-4 rounded-lg bg-muted text-foreground hover:bg-foreground/10 text-sm font-bold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                clearHistory();
                setConfirmClear(false);
              }}
              className="h-10 px-4 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="size-4" />
              Clear all
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="w-[116px] h-10 px-4 rounded-lg bg-muted text-foreground hover:bg-red-600 hover:text-white flex items-center justify-center gap-2 text-sm font-bold transition-colors cursor-pointer"
          >
            <Trash2 className="size-4" />
            Clear all
          </button>
        )}
      </div>

      <div className={GRID_CLASS}>
        {history.map((item) => (
          <HistoryCard key={`${item.media_type}-${item.id}`} item={item} />
        ))}
      </div>
    </div>
  );
};

export default HistoryGrid;
