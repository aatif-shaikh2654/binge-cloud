"use client";

import { getSeasonDetails } from "@/features/media/services/all.service";
import { isEpisodeWatched, useHistoryStore } from "@/features/history/store/useHistoryStore";
import { type TMDBSeason } from "@/features/media/types/tmdb";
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
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

interface EpisodeSwitcherProps {
  tvId: number;
  seasons: TMDBSeason[];
  currentSeason: number;
  currentEpisode: number;
  onEpisodeChange: (s: number, e: number) => void;
}

const EpisodeSwitcher: React.FC<EpisodeSwitcherProps> = ({
  tvId,
  seasons,
  currentSeason,
  currentEpisode,
  onEpisodeChange,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(currentSeason);
  const history = useHistoryStore((state) => state.history);
  const historyItem = history.find(
    (h) => h.id === tvId && h.media_type === "tv",
  );

  const { data, isLoading } = useQuery({
    queryKey: ["episodes", tvId, selectedSeason],
    queryFn: () => getSeasonDetails(tvId, selectedSeason),
    enabled: !!tvId,
  });

  const episodes = data?.episodes || [];

  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && !isLoading) {
      // Use a slightly longer timeout to ensure the dropdown animation and ScrollArea are ready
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
  }, [open, isLoading, selectedSeason, currentEpisode, currentSeason]);

  const selectedSeasonInfo = seasons.find(
    (season) => season.season_number === selectedSeason,
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        title="Episodes"
        className="flex h-8 items-center gap-2 rounded-full px-3 text-foreground transition-colors hover:bg-white/10 cursor-pointer"
      >
        <List className="size-4 text-muted-foreground" />
        <span className="text-sm font-bold tabular-nums">
          S{currentSeason} · E{currentEpisode}
        </span>
      </PopoverTrigger>
      <PopoverContent className="dark h-[min(70vh,560px)] w-[min(420px,calc(100vw-24px))]">
        <div className="flex shrink-0 flex-col gap-3 border-b border-white/10 p-4">
          <div className="flex flex-col gap-1">
            <PopoverTitle>Episodes</PopoverTitle>
            <PopoverDescription>
              {selectedSeasonInfo?.name ||
                (selectedSeason === 0 ? "Specials" : `Season ${selectedSeason}`)}
              {episodes.length > 0 && ` · ${episodes.length} episodes`}
            </PopoverDescription>
          </div>

          {seasons.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]">
              {seasons.map((season) => (
                <button
                  key={season.id}
                  type="button"
                  onClick={() => setSelectedSeason(season.season_number)}
                  aria-pressed={selectedSeason === season.season_number}
                  className={cn(
                    "h-9 shrink-0 rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer",
                    selectedSeason === season.season_number
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  {season.season_number === 0 ? "Specials" : `Season ${season.season_number}`}
                </button>
              ))}
            </div>
          )}
        </div>

        <ScrollArea className="flex-1 min-h-0">
          <ul className="flex flex-col gap-1 p-3">
            {isLoading
              ? Array.from({ length: 8 }, (_, i) => (
                  <li key={i} className="flex items-center gap-3 p-2">
                    <Skeleton className="aspect-video w-28 shrink-0 rounded-md" />
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-3 w-16" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </li>
                ))
              : episodes.map((episode) => {
                  const isActive =
                    currentSeason === selectedSeason &&
                    currentEpisode === episode.episode_number;
                  const watched =
                    !isActive &&
                    isEpisodeWatched(
                      historyItem,
                      episode.episode_number,
                      selectedSeason,
                    );
                  return (
                    <li key={episode.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onEpisodeChange(selectedSeason, episode.episode_number);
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
                        <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-muted">
                          {episode.still_path ? (
                            <Image
                              src={`https://image.tmdb.org/t/p/w300${episode.still_path}`}
                              alt=""
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-muted-foreground">
                              {episode.episode_number}
                            </span>
                          )}
                          {isActive ? (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                              <Play className="size-5 fill-white text-white" />
                            </span>
                          ) : watched ? (
                            <span className="absolute top-1 left-1 inline-flex items-center gap-0.5 rounded bg-black/70 px-1 py-0.5 text-[11px] font-bold text-white">
                              <Check className="size-3" />
                              Watched
                            </span>
                          ) : null}
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <p
                            className={cn(
                              "text-xs font-semibold",
                              isActive ? "text-foreground" : "text-muted-foreground",
                            )}
                          >
                            {isActive ? "Now playing · " : ""}Episode {episode.episode_number}
                          </p>
                          <p className="line-clamp-2 text-sm font-semibold text-foreground">
                            {episode.name}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
          </ul>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default EpisodeSwitcher;
