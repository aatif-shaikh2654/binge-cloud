"use client";

import React, { useEffect, useRef } from "react";
import { type TMDBSeason } from "@/features/media/types/tmdb";
import { type MediaType } from "@/shared/types/common";

const VIDQUEEN_ORIGIN = "https://vidqueen.st";

interface VidqueenServerProps {
  id: string;
  tmdbType: MediaType;
  season: number;
  episode: number;
  seasons?: TMDBSeason[];
  startAt?: number;
  onEpisodeChange: (s: number, e: number) => void;
  trackProgress: (currentTime: number, duration: number, force?: boolean) => void;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
}

export const VidqueenServer: React.FC<VidqueenServerProps> = ({
  id,
  tmdbType,
  season,
  episode,
  seasons,
  startAt,
  onEpisodeChange,
  trackProgress,
  iframeRef,
}) => {
  const propsRef = useRef({
    tmdbType,
    season,
    episode,
    seasons,
    startAt,
    onEpisodeChange,
    trackProgress,
  });
  const resumedRef = useRef(false);

  useEffect(() => {
    propsRef.current = {
      tmdbType,
      season,
      episode,
      seasons,
      startAt,
      onEpisodeChange,
      trackProgress,
    };
  });

  useEffect(() => {
    resumedRef.current = false;
  }, [id, season, episode]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.origin !== VIDQUEEN_ORIGIN) return;

      const msg = event.data;
      if (msg?.type !== "PLAYER_EVENT" || !msg.data) return;

      const { event: playerEvent, currentTime, duration } = msg.data;
      const currentProps = propsRef.current;

      if (typeof currentTime === "number" && typeof duration === "number") {
        currentProps.trackProgress(currentTime, duration);

        // The player has no start-time URL option, so seek once playback begins
        const target = currentProps.startAt;
        if (!resumedRef.current && duration > 0) {
          resumedRef.current = true;
          if (target && target < duration - 30 && currentTime < target - 5) {
            iframeRef.current?.contentWindow?.postMessage(
              { type: "SET_TIME", time: target },
              VIDQUEEN_ORIGIN,
            );
          }
        }
      }

      if (playerEvent !== "ended" || currentProps.tmdbType !== "tv") return;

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
