"use client";

import React, { useEffect, useRef } from "react";
import { type TMDBSeason } from "@/features/media/types/tmdb";
import { type MediaType } from "@/shared/types/common";

interface VidstuckServerProps {
  id: string;
  tmdbType: MediaType;
  season: number;
  episode: number;
  seasons?: TMDBSeason[];
  onEpisodeChange: (s: number, e: number) => void;
  trackProgress: (currentTime: number, duration: number, force?: boolean) => void;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
}

export const VidstuckServer: React.FC<VidstuckServerProps> = ({
  id,
  tmdbType,
  season,
  episode,
  seasons,
  onEpisodeChange,
  trackProgress,
  iframeRef,
}) => {
  const propsRef = useRef({
    tmdbType,
    season,
    episode,
    seasons,
    onEpisodeChange,
    trackProgress,
  });
  const endedRef = useRef(false);

  useEffect(() => {
    propsRef.current = {
      tmdbType,
      season,
      episode,
      seasons,
      onEpisodeChange,
      trackProgress,
    };
  });

  useEffect(() => {
    endedRef.current = false;
  }, [id, season, episode]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.origin !== "https://vidstuck.cc") return;

      const data = event.data;
      if (data?.type !== "VIDEO_PROGRESS") return;

      const { currentTime, duration } = data.payload || {};
      if (typeof currentTime !== "number" || typeof duration !== "number") {
        return;
      }

      const currentProps = propsRef.current;
      currentProps.trackProgress(currentTime, duration);

      if (
        currentProps.tmdbType !== "tv" ||
        endedRef.current ||
        duration <= 0 ||
        currentTime < duration - 1
      ) {
        return;
      }
      endedRef.current = true;

      const currentSeasonData = currentProps.seasons?.find(
        (s) => s.season_number === currentProps.season,
      );
      if (!currentSeasonData) return;

      if (currentProps.episode < currentSeasonData.episode_count) {
        currentProps.onEpisodeChange(currentProps.season, currentProps.episode + 1);
      } else if (
        currentProps.seasons?.some(
          (s) => s.season_number === currentProps.season + 1,
        )
      ) {
        currentProps.onEpisodeChange(currentProps.season + 1, 1);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [iframeRef]);

  return null;
};
