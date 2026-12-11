"use client";

import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { isEpisodeWatched, useHistoryStore } from "@/features/history/store/useHistoryStore";
import {
  type AniListNextAiringEpisode,
  type AniListStreamingEpisode,
} from "@/features/anime/types/anilist";
import { getHistoryProgress } from "@/features/media/components/DetailHero";
import {
  EPISODE_CARD_CLASS,
  EPISODE_GRID_CLASS,
  EPISODE_SECTION_CLASS,
  EPISODE_THUMB_CLASS,
  EpisodeThumbOverlay,
  NextEpisodeNotice,
  SEASON_CHIP_ROW_CLASS,
  seasonChipClass,
} from "@/features/media/components/EpisodeSection";
import { cn } from "@/shared/lib/utils";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

interface AnimeEpisodeSectionContentProps {
  animeId: number;
  totalEpisodes: number | null;
  streamingEpisodes: AniListStreamingEpisode[];
  nextAiringEpisode: AniListNextAiringEpisode | null;
  /** Minutes per episode, shown in each card's meta line */
  duration?: number | null;
}

/** Episodes per range tab on the detail page (the watch page switcher uses its own size). */
const CHUNK_SIZE = 50;

export function parseEpisodeNumber(title: string | null): number | null {
  if (!title) return null;
  const match = title.match(/Episode\s+(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
}

export function buildEpisodeMap(
  streamingEpisodes: AniListStreamingEpisode[],
): Map<number, AniListStreamingEpisode> {
  const map = new Map<number, AniListStreamingEpisode>();
  for (const ep of streamingEpisodes) {
    const num = parseEpisodeNumber(ep.title);
    if (num !== null && !map.has(num)) {
      map.set(num, ep);
    }
  }
  return map;
}

export function resolveEpisodeCount(
  totalEpisodes: number | null,
  nextAiringEpisode: AniListNextAiringEpisode | null,
  streamingEpisodesLength: number,
): number {
  return (
    (nextAiringEpisode ? nextAiringEpisode.episode - 1 : null) ??
    totalEpisodes ??
    streamingEpisodesLength
  );
}

const formatAiringDate = (airingAt: number) => {
  const date = new Date(airingAt * 1000);
  return (
    date.toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    }) + " IST"
  );
};

const AnimeEpisodeSectionContent: React.FC<AnimeEpisodeSectionContentProps> = ({
  animeId,
  totalEpisodes,
  streamingEpisodes,
  nextAiringEpisode,
  duration,
}) => {
  const { handleWatchClick } = useWatchNavigation();
  const { history } = useHistoryStore();

  const historyItem = history.find(
    (h) => h.id === animeId && h.media_type === "anime",
  );

  const totalCount = resolveEpisodeCount(
    totalEpisodes,
    nextAiringEpisode,
    streamingEpisodes.length,
  );

  const initialChunk = historyItem?.episode
    ? Math.floor((Number(historyItem.episode) - 1) / CHUNK_SIZE)
    : 0;
  const [activeChunk, setActiveChunk] = useState(initialChunk);

  if (totalCount <= 0) {
    return nextAiringEpisode ? (
      <section className={EPISODE_SECTION_CLASS}>
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground mb-4">
          Episodes
        </h2>
        <NextEpisodeNotice>
          Episode{" "}
          <span className="font-semibold text-foreground">{nextAiringEpisode.episode}</span>{" "}
          airs{" "}
          <span className="font-semibold text-foreground">
            {formatAiringDate(nextAiringEpisode.airingAt)}
          </span>
        </NextEpisodeNotice>
      </section>
    ) : null;
  }

  const episodeMap = buildEpisodeMap(streamingEpisodes);
  const chunkCount = Math.ceil(totalCount / CHUNK_SIZE);
  const safeChunk = Math.min(activeChunk, chunkCount - 1);

  const chunkStart = safeChunk * CHUNK_SIZE + 1;
  const chunkEnd = Math.min(chunkStart + CHUNK_SIZE - 1, totalCount);
  const episodes = Array.from(
    { length: chunkEnd - chunkStart + 1 },
    (_, i) => chunkStart + i,
  );
  const currentProgress = getHistoryProgress(historyItem);

  return (
    <section className={EPISODE_SECTION_CLASS}>
      <div className="flex items-end justify-between gap-4 mb-4">
        <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
          Episodes
        </h2>
        <span className="text-sm font-semibold text-muted-foreground shrink-0">
          {totalCount} {totalCount === 1 ? "episode" : "episodes"}
        </span>
      </div>

      {/* Episode range tabs */}
      {chunkCount > 1 && (
        <div role="tablist" aria-label="Episode ranges" className={SEASON_CHIP_ROW_CLASS}>
          {Array.from({ length: chunkCount }, (_, i) => {
            const start = i * CHUNK_SIZE + 1;
            const end = Math.min(start + CHUNK_SIZE - 1, totalCount);
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={safeChunk === i}
                onClick={() => setActiveChunk(i)}
                className={seasonChipClass(safeChunk === i)}
              >
                {start}–{end}
              </button>
            );
          })}
        </div>
      )}

      {nextAiringEpisode && (
        <NextEpisodeNotice>
          Episode{" "}
          <span className="font-semibold text-foreground">{nextAiringEpisode.episode}</span>{" "}
          airs{" "}
          <span className="font-semibold text-foreground">
            {formatAiringDate(nextAiringEpisode.airingAt)}
          </span>
        </NextEpisodeNotice>
      )}

      <div className={EPISODE_GRID_CLASS}>
        {episodes.map((epNum) => {
          const epData = episodeMap.get(epNum);
          const rawTitle = epData?.title ?? null;
          const cleanTitle = rawTitle
            ? rawTitle.replace(/^Episode\s+\d+\s*[-–—]\s*/i, "").trim() || null
            : null;

          const isCurrentlyWatching = historyItem?.episode === epNum;
          const isWatched = isEpisodeWatched(historyItem, epNum);
          const progress = isWatched ? 100 : isCurrentlyWatching ? currentProgress : 0;

          return (
            <Link
              key={epNum}
              href={`/anime/watch?id=${animeId}&ep=${epNum}`}
              onClick={handleWatchClick}
              className={EPISODE_CARD_CLASS}
            >
              <div className={cn(EPISODE_THUMB_CLASS, isCurrentlyWatching && "ring-2")}>
                {epData?.thumbnail ? (
                  <Image
                    src={epData.thumbnail}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 144px, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-3xl sm:text-5xl font-black text-muted-foreground tabular-nums">
                    {epNum}
                  </span>
                )}
                <EpisodeThumbOverlay
                  label={`E${epNum}`}
                  isCurrent={isCurrentlyWatching}
                  isWatched={isWatched}
                  progress={progress}
                />
              </div>

              <div className="flex-1 min-w-0 px-0.5">
                <h3
                  className={cn(
                    "text-sm font-semibold line-clamp-2 sm:line-clamp-1 transition-colors group-hover:text-primary",
                    isCurrentlyWatching ? "text-primary" : "text-foreground",
                  )}
                >
                  {cleanTitle ?? `Episode ${epNum}`}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  E{epNum}
                  {duration ? ` · ${duration}m` : ""}
                  {isCurrentlyWatching && !isWatched ? " · In progress" : ""}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default AnimeEpisodeSectionContent;
