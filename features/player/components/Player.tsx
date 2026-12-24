"use client";

import { type PlayerServer } from "@/features/player/constants/player";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import {
  type HistoryItem,
  useHistoryStore,
} from "@/features/history/store/useHistoryStore";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import {
  flushHistoryBeacon,
  type TvEpisodeTarget,
} from "@/features/player/utils/episodeNavigation";
import { type MediaType } from "@/shared/types/common";
import { type TMDBMovie, type TMDBSeason } from "@/features/media/types/tmdb";
import { cn } from "@/shared/lib/utils";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import SlowStreamPrompt from "./SlowStreamPrompt";
import UpNextOverlay from "./UpNextOverlay";
import { EmbedmasterServer } from "./EmbedmasterServer";
import { VidboltServer } from "./VidboltServer";
import { VidfastServer } from "./VidfastServer";
import { VidnestServer } from "./VidnestServer";
import { VidqueenServer } from "./VidqueenServer";
import { VidsrcServer } from "./VidsrcServer";
import { VidstuckServer } from "./VidstuckServer";

const TRACKING_COMPONENTS = {
  vidnest: VidnestServer,
  vidsrc: VidsrcServer,
  vidfast: VidfastServer,
  vidbolt: VidboltServer,
  vidstuck: VidstuckServer,
  vidqueen: VidqueenServer,
  embedmaster: EmbedmasterServer,
} as const;

const LOCAL_SAVE_INTERVAL_MS = 15 * 1000;
const SERVER_SYNC_INTERVAL_MS = 60 * 1000;

interface PlayerProps {
  id: string;
  tmdbType: MediaType;
  currentServer: PlayerServer;
  nextServer: PlayerServer;
  onSwitchNextServer: () => void;
  season: number;
  episode: number;
  nextEpisode: TvEpisodeTarget | null;
  details: TMDBMovie;
  seasons?: TMDBSeason[];
  onEpisodeChange: (s: number, e: number) => void;
}

const Player: React.FC<PlayerProps> = ({
  id,
  tmdbType,
  currentServer,
  nextServer,
  onSwitchNextServer,
  season,
  episode,
  nextEpisode,
  details,
  seasons,
  onEpisodeChange,
}) => {
  const addToHistory = useHistoryStore((state) => state.addToHistory);
  const history = useHistoryStore((state) => state.history);
  const autoPlayNext = usePlayerStore((state) => state.autoPlayNext);

  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [showUpNext, setShowUpNext] = useState(false);
  const [upNextDismissed, setUpNextDismissed] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const latestProgressRef = useRef({ currentTime: 0, duration: 0 });
  const lastLocalSaveRef = useRef(0);
  const lastServerSyncRef = useRef(0);

  // Sync props to ref to avoid race conditions inside postMessage & unload listeners
  const propsRef = useRef({
    id,
    tmdbType,
    currentServer,
    season,
    episode,
    nextEpisode,
    details,
    seasons,
    onEpisodeChange,
    addToHistory,
    autoPlayNext,
    upNextDismissed,
  });
  useEffect(() => {
    propsRef.current = {
      id,
      tmdbType,
      currentServer,
      season,
      episode,
      nextEpisode,
      details,
      seasons,
      onEpisodeChange,
      addToHistory,
      autoPlayNext,
      upNextDismissed,
    };
  });

  const [initialStartTime, setInitialStartTime] = useState<number | null>(null);

  // Reset tracking refs and Up Next state when navigating
  useEffect(() => {
    latestProgressRef.current = { currentTime: 0, duration: 0 };
    lastLocalSaveRef.current = Date.now();
    lastServerSyncRef.current = Date.now();
    setInitialStartTime(null); // eslint-disable-line react-hooks/set-state-in-effect
    setShowUpNext(false);
    setUpNextDismissed(false);
  }, [id, tmdbType, season, episode, currentServer.id]);

  // Resolve start time from history once per navigation
  useEffect(() => {
    if (initialStartTime !== null) return;

    const savedItem = history.find(
      (h) =>
        h.id === Number(id) &&
        h.media_type === tmdbType &&
        (tmdbType === "tv"
          ? h.season === season && h.episode === episode
          : true),
    );

    if (savedItem || history.length > 0) {
      const time =
        savedItem?.currentTime && savedItem.currentTime > 10
          ? Math.floor(savedItem.currentTime)
          : 0;
      setInitialStartTime(time); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [id, tmdbType, season, episode, currentServer.id, history, initialStartTime]);

  const imdbId = details?.external_ids?.imdb_id || details?.imdb_id;
  const showTitle = details?.name || details?.title || undefined;

  const videoUrl =
    tmdbType === "tv"
      ? currentServer.tvUrl(
          id,
          season,
          episode,
          initialStartTime || undefined,
          imdbId,
          showTitle,
        )
      : currentServer.movieUrl(id, initialStartTime || undefined, imdbId);

  // Reset video loaded state when URL changes
  const [prevUrl, setPrevUrl] = useState(videoUrl);
  if (videoUrl !== prevUrl) {
    setPrevUrl(videoUrl);
    setIsVideoLoaded(false);
  }

  const buildHistoryPayload = useCallback(
    (currentTime?: number, duration?: number): HistoryItem => {
      const currentProps = propsRef.current;
      return {
        id: Number(currentProps.id),
        media_type: currentProps.tmdbType,
        title:
          currentProps.details?.title ||
          currentProps.details?.name ||
          "Unknown",
        poster_path: currentProps.details?.poster_path || "",
        backdrop_path: currentProps.details?.backdrop_path || "",
        server: currentProps.currentServer.id,
        season:
          currentProps.tmdbType === "tv" ? currentProps.season : undefined,
        episode:
          currentProps.tmdbType === "tv" ? currentProps.episode : undefined,
        watchedAt: Date.now(),
        ...(currentTime !== undefined ? { currentTime } : {}),
        ...(duration !== undefined ? { duration } : {}),
      };
    },
    [],
  );

  const trackProgress = useCallback(
    (currentTime: number, duration: number, force = false) => {
      const currentProps = propsRef.current;
      if (!currentProps.details) return;
      latestProgressRef.current = { currentTime, duration };
      const now = Date.now();

      // Trigger Up Next countdown near the end of TV episodes
      if (
        currentProps.tmdbType === "tv" &&
        currentProps.autoPlayNext &&
        currentProps.nextEpisode &&
        !currentProps.upNextDismissed &&
        duration > 60 &&
        duration - currentTime <= 15 &&
        currentTime < duration - 1
      ) {
        setShowUpNext(true);
      }

      const shouldSyncServer =
        force || now - lastServerSyncRef.current >= SERVER_SYNC_INTERVAL_MS;
      const shouldSaveLocal =
        force || now - lastLocalSaveRef.current >= LOCAL_SAVE_INTERVAL_MS;

      if (shouldSaveLocal || shouldSyncServer) {
        lastLocalSaveRef.current = now;
        if (shouldSyncServer) {
          lastServerSyncRef.current = now;
        }
        currentProps.addToHistory(buildHistoryPayload(currentTime, duration), {
          syncServer: shouldSyncServer,
        });
      }
    },
    [buildHistoryPayload],
  );

  // Save previous episode progress locally before propsRef updates (server sync could race with new episode).
  useEffect(() => {
    return () => {
      const { currentTime, duration } = latestProgressRef.current;
      if (currentTime > 0 && duration > 0 && propsRef.current.details) {
        propsRef.current.addToHistory(
          buildHistoryPayload(currentTime, duration),
          { syncServer: false },
        );
      }
    };
  }, [id, tmdbType, season, episode, currentServer.id, buildHistoryPayload]);

  // Flush progress on tab hide / page unload / component unmount
  useEffect(() => {
    const flush = () => {
      const { currentTime, duration } = latestProgressRef.current;
      if (currentTime > 0 && duration > 0 && propsRef.current.details) {
        flushHistoryBeacon(buildHistoryPayload(currentTime, duration));
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    };

    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      const { currentTime, duration } = latestProgressRef.current;
      if (currentTime > 0 && duration > 0) {
        trackProgress(currentTime, duration, true);
      }
    };
  }, [buildHistoryPayload, trackProgress]);

  // Initial history entry
  useEffect(() => {
    if (!details) return;

    addToHistory({
      id: Number(id),
      media_type: tmdbType,
      title: details.title || details.name || "Unknown",
      poster_path: details.poster_path || "",
      backdrop_path: details.backdrop_path || "",
      server: currentServer.id,
      season: tmdbType === "tv" ? season : undefined,
      episode: tmdbType === "tv" ? episode : undefined,
      watchedAt: Date.now(),
    });
  }, [id, tmdbType, details, currentServer.id, season, episode, addToHistory]);

  const handlePlayNext = useCallback(() => {
    if (!nextEpisode) return;
    setShowUpNext(false);
    onEpisodeChange(nextEpisode.season, nextEpisode.episode);
  }, [nextEpisode, onEpisodeChange]);

  const handleDismissUpNext = useCallback(() => {
    setShowUpNext(false);
    setUpNextDismissed(true);
  }, []);

  // End-of-episode auto-advance from the tracking servers; honours "Cancel" and the autoplay setting
  const handleAutoAdvance = useCallback((s: number, e: number) => {
    const { autoPlayNext: enabled, upNextDismissed: dismissed } =
      propsRef.current;
    if (!enabled || dismissed) return;
    propsRef.current.onEpisodeChange(s, e);
  }, []);

  const TrackingComponent = currentServer.trackingType
    ? TRACKING_COMPONENTS[currentServer.trackingType]
    : null;

  return (
    <div className="absolute inset-0 z-0 bg-black overflow-hidden">
      {/* Backdrop / Loader Layer */}
      {!isVideoLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background">
          <Image
            src={`${TMDB_IMAGE_BASE_URL}/original${details.backdrop_path || details.poster_path}`}
            alt="Backdrop"
            fill
            sizes="100vw"
            className="object-cover opacity-20"
            priority
          />
          <div className="relative z-20 flex flex-col items-center gap-4">
            <Loader2 className="size-10 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground font-medium">
              Initializing {currentServer.name}...
            </p>
          </div>
        </div>
      )}

      {TrackingComponent && (
        <TrackingComponent
          id={id}
          tmdbType={tmdbType}
          season={season}
          episode={episode}
          seasons={seasons}
          startAt={initialStartTime || undefined}
          onEpisodeChange={handleAutoAdvance}
          trackProgress={trackProgress}
          iframeRef={iframeRef}
        />
      )}

      <iframe
        id={
          currentServer.trackingType === "vidbolt"
            ? "vidbolt-player"
            : undefined
        }
        key={videoUrl}
        ref={iframeRef}
        src={videoUrl}
        className={cn(
          "w-full h-full border-none transition-opacity duration-1000",
          isVideoLoaded
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}
        allowFullScreen
        allow="autoplay; encrypted-media; picture-in-picture"
        onLoad={() => setIsVideoLoaded(true)}
        title="BingeCloud Video Player"
      />

      <SlowStreamPrompt
        isLoaded={isVideoLoaded}
        serverKey={`${videoUrl}-${currentServer.id}`}
        nextServerName={nextServer.name}
        onSwitchNextServer={onSwitchNextServer}
      />

      {nextEpisode && (
        <UpNextOverlay
          visible={showUpNext && !upNextDismissed}
          label={`Season ${nextEpisode.season} · Episode ${nextEpisode.episode}`}
          title={details?.name || details?.title}
          onPlayNow={handlePlayNext}
          onDismiss={handleDismissUpNext}
        />
      )}
    </div>
  );
};

export default Player;
