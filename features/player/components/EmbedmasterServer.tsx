"use client";

import React, { useEffect, useRef } from "react";
import { type TMDBSeason } from "@/features/media/types/tmdb";
import { type MediaType } from "@/shared/types/common";

interface EmbedmasterServerProps {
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

const toSeconds = (info: unknown): number | null => {
  if (typeof info === "number") return info;
  if (typeof info === "string") {
    const n = parseFloat(info);
    return Number.isFinite(n) ? n : null;
  }
  if (info && typeof info === "object") {
    const o = info as Record<string, unknown>;
    return toSeconds(o.time ?? o.currentTime ?? o.duration);
  }
  return null;
};

export const EmbedmasterServer: React.FC<EmbedmasterServerProps> = ({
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
  const durationRef = useRef(0);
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
    durationRef.current = 0;
    resumedRef.current = false;
  }, [id, season, episode]);

  useEffect(() => {
    // The player redirects to a rotating domain, so match the frame instead of the origin
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;

      const data = event.data;
      if (!data || data.source !== "embedmaster_player") return;

      const currentProps = propsRef.current;

      if (data.event === "duration") {
        const duration = toSeconds(data.info);
        if (duration) durationRef.current = duration;
        return;
      }

      if (data.event === "time") {
        const currentTime = toSeconds(data.info);
        const duration = durationRef.current;
        if (currentTime === null || duration <= 0) return;

        currentProps.trackProgress(currentTime, duration);

        const target = currentProps.startAt;
        if (!resumedRef.current) {
          resumedRef.current = true;
          if (target && target < duration - 30 && currentTime < target - 5) {
            iframeRef.current?.contentWindow?.postMessage(
              { source: "embedmaster_player_command", command: "seek", value: target },
              "*",
            );
          }
        }
        return;
      }

      if (data.event !== "end" || currentProps.tmdbType !== "tv") return;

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
