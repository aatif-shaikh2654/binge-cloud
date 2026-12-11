"use client";

import EmptyState from "@/shared/components/feedback/EmptyState";

import { getAnimeDetails } from "@/features/anime/services/anilist.service";
import { isEpisodeWatched, useHistoryStore } from "@/features/history/store/useHistoryStore";
import { type AniListMediaDetail } from "@/features/anime/types/anilist";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { cn } from "@/shared/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Check, List, Play } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import {
  buildEpisodeMap,
  resolveEpisodeCount,
} from "./AnimeEpisodeSectionContent";

const CHUNK_SIZE = 100;

interface AnimeEpisodeSwitcherProps {
  animeId: string;
  currentEp: number;
  onEpisodeChange: (ep: number) => void;
  initialDetails?: AniListMediaDetail;
}

const EpisodeSkeleton = () => (
  <li className="flex items-center gap-3 p-2">
    <Skeleton className="size-11 shrink-0 rounded-lg" />
    <div className="flex flex-1 flex-col gap-2">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  </li>
);

const AnimeEpisodeSwitcher: React.FC<AnimeEpisodeSwitcherProps> = ({
  animeId,
  currentEp,
  onEpisodeChange,
  initialDetails,
}) => {
  const [open, setOpen] = useState(false);
  const history = useHistoryStore((state) => state.history);
  const historyItem = history.find(
    (h) => h.id === Number(animeId) && h.media_type === "anime",
  );

  const { data: details, isLoading } = useQuery({
    queryKey: ["animeDetails", animeId],
    queryFn: () => getAnimeDetails(animeId),
    initialData: initialDetails,
    staleTime: 5 * 60 * 1000,
  });

  const streamingEpisodes = details?.streamingEpisodes ?? [];
  const totalCount = details
    ? resolveEpisodeCount(
        details.episodes,
        details.nextAiringEpisode,
        streamingEpisodes.length,
      )
    : 0;

  const episodeMap = buildEpisodeMap(streamingEpisodes);
  const chunkCount = Math.ceil(totalCount / CHUNK_SIZE);

  const initialChunk = Math.floor((currentEp - 1) / CHUNK_SIZE);
  const [activeChunk, setActiveChunk] = useState(initialChunk);

  const chunkStart = activeChunk * CHUNK_SIZE + 1;
  const chunkEnd = Math.min(chunkStart + CHUNK_SIZE - 1, totalCount);
  const episodes =
    totalCount > 0
      ? Array.from(
          { length: chunkEnd - chunkStart + 1 },
          (_, i) => chunkStart + i,
        )
      : [];

  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && !isLoading) {
      const timer = setTimeout(() => {
        if (activeRef.current) {
          activeRef.current.scrollIntoView({
            behavior: "instant",
            block: "center",
          });
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [open, isLoading, activeChunk, currentEp]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        title="Episodes"
        className="flex h-8 items-center gap-2 rounded-full px-3 text-foreground transition-colors hover:bg-white/10 cursor-pointer"
      >
        <List className="size-4 text-muted-foreground" />
        <span className="text-sm font-bold tabular-nums">Ep {currentEp}</span>
      </PopoverTrigger>

      <PopoverContent className="dark h-[min(70vh,560px)] w-[min(420px,calc(100vw-24px))]">
        <div className="flex shrink-0 flex-col gap-3 border-b border-white/10 p-4">
          <div className="flex flex-col gap-1">
            <PopoverTitle>Episodes</PopoverTitle>
            <PopoverDescription>
              {totalCount > 0
                ? `${totalCount} episode${totalCount === 1 ? "" : "s"}`
                : "Loading episodes…"}
            </PopoverDescription>
          </div>

          {chunkCount > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]">
              {Array.from({ length: chunkCount }, (_, i) => {
                const start = i * CHUNK_SIZE + 1;
                const end = Math.min(start + CHUNK_SIZE - 1, totalCount);
                const isActiveChunk = activeChunk === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveChunk(i)}
                    aria-pressed={isActiveChunk}
                    className={cn(
                      "h-9 shrink-0 rounded-lg px-4 text-sm font-semibold tabular-nums transition-colors cursor-pointer",
                      isActiveChunk
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {start}–{end}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <ul className="flex flex-col gap-1 p-3">
            {isLoading && !details ? (
              Array.from({ length: 12 }).map((_, i) => (
                <EpisodeSkeleton key={i} />
              ))
            ) : episodes.length > 0 ? (
              episodes.map((epNum) => {
                const epData = episodeMap.get(epNum);
                const rawTitle = epData?.title ?? null;
                const cleanTitle = rawTitle
                  ? rawTitle.replace(/^Episode\s+\d+\s*[-–—]\s*/i, "").trim() ||
                    null
                  : null;
                const isActive = currentEp === epNum;
                const watched = !isActive && isEpisodeWatched(historyItem, epNum);

                return (
                  <li key={epNum}>
                    <button
                      type="button"
                      onClick={() => {
                        onEpisodeChange(epNum);
                        setOpen(false);
                      }}
                      ref={isActive ? activeRef : null}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors cursor-pointer",
                        isActive ? "bg-muted" : "hover:bg-muted",
                      )}
                    >
                      {isActive && (
                        <span
                          aria-hidden
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-primary"
                        />
                      )}
                      <span
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center rounded-lg text-sm font-bold tabular-nums",
                          isActive
                            ? "bg-primary text-white"
                            : "bg-muted text-foreground",
                        )}
                      >
                        {isActive ? (
                          <Play className="size-4 fill-current" />
                        ) : (
                          epNum
                        )}
                      </span>

                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span
                          className={cn(
                            "flex items-center gap-1.5 text-xs font-semibold",
                            isActive ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {isActive ? "Now playing · " : ""}Episode {epNum}
                          {watched && (
                            <span className="inline-flex items-center gap-0.5 text-good">
                              <Check className="size-3.5" />
                              Watched
                            </span>
                          )}
                        </span>
                        <span className="line-clamp-1 text-sm font-semibold text-foreground">
                          {cleanTitle ?? `Episode ${epNum}`}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })
            ) : (
              <li>
                <EmptyState
                  size="inline"
                  icon={List}
                  title="No episodes found"
                  description="Episodes for this title aren't available yet."
                />
              </li>
            )}
          </ul>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default AnimeEpisodeSwitcher;
