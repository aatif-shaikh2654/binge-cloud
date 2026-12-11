"use client";

import { type AnimeServer } from "@/features/anime/constants/anime";
import {
  type HistoryItem,
  useHistoryStore,
} from "@/features/history/store/useHistoryStore";
import { type AniListMediaDetail } from "@/features/anime/types/anilist";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import { flushHistoryBeacon } from "@/features/player/utils/episodeNavigation";
import { cn } from "@/shared/lib/utils";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import SlowStreamPrompt from "./SlowStreamPrompt";
import UpNextOverlay from "./UpNextOverlay";

const LOCAL_SAVE_INTERVAL_MS = 15 * 1000;
const SERVER_SYNC_INTERVAL_MS = 60 * 1000;

interface AnimePlayerProps {
  id: string;
  ep: number;
  currentServer: AnimeServer;
  nextServer: AnimeServer;
  onSwitchNextServer: () => void;
  totalCount: number;
  navigate: (newEp?: number, newServer?: string) => void;
  initialDetails: AniListMediaDetail;
}

const AnimePlayer: React.FC<AnimePlayerProps> = ({
  id,
  ep,
  currentServer,
  nextServer,
  onSwitchNextServer,
  totalCount,
  navigate,
  initialDetails,
}) => {
  const { addToHistory, history } = useHistoryStore();
  const autoPlayNext = usePlayerStore((state) => state.autoPlayNext);

  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [showUpNext, setShowUpNext] = useState(false);
  const [upNextDismissed, setUpNextDismissed] = useState(false);

  const latestProgressRef = useRef({ currentTime: 0, duration: 0 });
  const lastLocalSaveRef = useRef(0);
  const lastServerSyncRef = useRef(0);

  // Sync props to ref to avoid race conditions
  const propsRef = useRef({
    id,
    ep,
    currentServer,
    initialDetails,
    addToHistory,
    totalCount,
    navigate,
    autoPlayNext,
    upNextDismissed,
  });
  useEffect(() => {
    propsRef.current = {
      id,
      ep,
      currentServer,
      initialDetails,
      addToHistory,
      totalCount,
      navigate,
      autoPlayNext,
      upNextDismissed,
    };
  });

  const [initialStartTime, setInitialStartTime] = useState<number | null>(null);

  // Reset progress tracking refs and Up Next state on navigation
  useEffect(() => {
    latestProgressRef.current = { currentTime: 0, duration: 0 };
    lastLocalSaveRef.current = Date.now();
    lastServerSyncRef.current = Date.now();
    setInitialStartTime(null); // eslint-disable-line react-hooks/set-state-in-effect
    setShowUpNext(false);
    setUpNextDismissed(false);
  }, [id, ep, currentServer.id]);

  // Resolve start time from history once per navigation
  useEffect(() => {
    if (initialStartTime !== null) return;

    const savedItem = history.find(
      (h) =>
        h.id === Number(id) && h.media_type === "anime" && h.episode === ep,
    );

    if (savedItem || history.length > 0) {
      const time =
        savedItem?.currentTime && savedItem.currentTime > 10
          ? Math.floor(savedItem.currentTime)
          : 0;
      setInitialStartTime(time); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [id, ep, currentServer.id, history, initialStartTime]);

  const backdropImage =
    initialDetails.bannerImage ||
    initialDetails.coverImage.extraLarge ||
    initialDetails.coverImage.large ||
    "";

  let videoUrl = `${currentServer.baseUrl}/${id}/${ep}/${currentServer.lang}`;

  // Apply Resume / Query Parameters for Server 3, Server 4, and Server 5 (Vidbolt)
  if (currentServer.id.startsWith("server-5")) {
    const params = new URLSearchParams();
    params.set("theme", "2563eb");
    if (initialStartTime !== null && initialStartTime > 0) {
      params.set("startAt", initialStartTime.toString());
    }
    const queryString = params.toString();
    if (queryString) {
      const separator = videoUrl.includes("?") ? "&" : "?";
      videoUrl += `${separator}${queryString}`;
    }
  } else if (
    (currentServer.id.startsWith("server-3") ||
      currentServer.id.startsWith("server-4")) &&
    initialStartTime !== null &&
    initialStartTime > 0
  ) {
    const separator = videoUrl.includes("?") ? "&" : "?";
    videoUrl += `${separator}progress=${initialStartTime}`;
  }

  // Reset loader when URL changes
  const [prevUrl, setPrevUrl] = useState(videoUrl);
  if (videoUrl !== prevUrl) {
    setPrevUrl(videoUrl);
    setIsVideoLoaded(false);
  }

  const buildHistoryPayload = useCallback(
    (currentTime?: number, duration?: number): HistoryItem => {
      const currentProps = propsRef.current;
      const title =
        currentProps.initialDetails.title.english ||
        currentProps.initialDetails.title.romaji ||
        currentProps.initialDetails.title.native ||
        "Unknown Anime";
      const poster =
        currentProps.initialDetails.coverImage.extraLarge ||
        currentProps.initialDetails.coverImage.large ||
        "";
      const backdrop = currentProps.initialDetails.bannerImage || poster;

      return {
        id: Number(currentProps.id),
        media_type: "anime",
        title,
        poster_path: poster,
        backdrop_path: backdrop,
        server: currentProps.currentServer.id,
        episode: currentProps.ep,
        watchedAt: Date.now(),
        ...(currentTime !== undefined ? { currentTime } : {}),
        ...(duration !== undefined ? { duration } : {}),
      };
    },
    [],
  );

  // Save the last known progress of the episode/server being left. Effect cleanups run
  // before propsRef is updated, so the payload still describes the previous episode.
  // Local only: a server write here could land after the new episode's entry.
  useEffect(() => {
    return () => {
      const { currentTime, duration } = latestProgressRef.current;
      if (currentTime > 0 && duration > 0) {
        propsRef.current.addToHistory(
          buildHistoryPayload(currentTime, duration),
          { syncServer: false },
        );
      }
    };
  }, [id, ep, currentServer.id, buildHistoryPayload]);

  // Initial History Tracking
  useEffect(() => {
    const title =
      initialDetails.title.english ||
      initialDetails.title.romaji ||
      initialDetails.title.native ||
      "Unknown Anime";
    const poster =
      initialDetails.coverImage.extraLarge ||
      initialDetails.coverImage.large ||
      "";
    const backdrop = initialDetails.bannerImage || poster;

    addToHistory({
      id: Number(id),
      media_type: "anime",
      title,
      poster_path: poster,
      backdrop_path: backdrop,
      server: currentServer.id,
      episode: ep,
      watchedAt: Date.now(),
    });
  }, [id, ep, currentServer.id, addToHistory, initialDetails]);

  // Player Events Listener + Unload Beacon Flush
  useEffect(() => {
    const trackProgress = (
      currentTime: number,
      duration: number,
      force = false,
    ) => {
      latestProgressRef.current = { currentTime, duration };
      const now = Date.now();
      const currentProps = propsRef.current;

      if (
        currentProps.autoPlayNext &&
        currentProps.ep < currentProps.totalCount &&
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
    };

    // End-of-episode auto-advance; honours "Cancel" on the Up Next card and the autoplay setting
    const autoAdvance = () => {
      const currentProps = propsRef.current;
      if (!currentProps.autoPlayNext || currentProps.upNextDismissed) return;
      if (currentProps.ep < currentProps.totalCount) {
        currentProps.navigate(currentProps.ep + 1);
      }
    };

    const flush = () => {
      const { currentTime, duration } = latestProgressRef.current;
      if (currentTime > 0 && duration > 0) {
        flushHistoryBeacon(buildHistoryPayload(currentTime, duration));
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    };

    const handleMessage = (event: MessageEvent) => {
      let data = event.data;

      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }

      const currentProps = propsRef.current;

      // 1. Handle Vidnest Player Events (PLAYER_EVENT and MEDIA_DATA)
      if (event.origin === "https://vidnest.fun") {
        if (data.type === "PLAYER_EVENT") {
          const { currentTime, duration } = data.data || {};
          if (currentTime !== undefined && duration !== undefined) {
            trackProgress(currentTime, duration);

            // Auto-next on completion
            if (duration > 0 && currentTime >= duration - 1) {
              autoAdvance();
            }
          }
        } else if (data.type === "MEDIA_DATA") {
          const mediaData = data.data;

          try {
            localStorage.setItem("vidNestProgress", JSON.stringify(mediaData));
          } catch (e) {
            console.error("Failed to save vidNestProgress to localStorage", e);
          }

          let currentTime: number | undefined;
          let duration: number | undefined;

          const episodeKey = `s1e${currentProps.ep}`;
          const episodeKeySimple = `e${currentProps.ep}`;
          const episodeKeyNum = `${currentProps.ep}`;

          const animeProgress =
            mediaData?.[currentProps.id]?.show_progress?.[episodeKey]?.progress ||
            mediaData?.[currentProps.id]?.show_progress?.[episodeKeySimple]?.progress ||
            mediaData?.[currentProps.id]?.show_progress?.[episodeKeyNum]?.progress ||
            mediaData?.show_progress?.[episodeKey]?.progress ||
            mediaData?.show_progress?.[episodeKeySimple]?.progress ||
            mediaData?.show_progress?.[episodeKeyNum]?.progress ||
            mediaData?.[currentProps.id]?.progress ||
            mediaData?.progress;

          if (animeProgress) {
            currentTime = animeProgress.watched;
            duration = animeProgress.duration;
          }

          if (currentTime === undefined && duration === undefined && mediaData) {
            currentTime = mediaData.currentTime ?? mediaData.watched;
            duration = mediaData.duration;
          }

          if (currentTime !== undefined && duration !== undefined) {
            trackProgress(currentTime, duration);

            if (duration > 0 && currentTime >= duration - 1) {
              autoAdvance();
            }
          }
        }
        return;
      }

      // 2. Handle VidBolt Player Events
      if (event.origin === "https://vidbolt.xyz") {
        if (data.type === "timeupdate") {
          const currentTime = data.time;
          if (currentTime !== undefined) {
            trackProgress(currentTime, latestProgressRef.current.duration || 0);
          }
        } else if (data.type === "durationchange") {
          const duration = data.duration;
          if (duration !== undefined) {
            latestProgressRef.current.duration = duration;
          }
        } else if (data.type === "ended") {
          autoAdvance();
        }
        return;
      }

      // 3. Handle Tryembed Player Events (PLAYER_EVENT)
      if (data.type === "PLAYER_EVENT") {
        const playerEvent = data.data;
        const eventType = playerEvent.event;
        const currentTime = playerEvent.currentTime;
        const duration = playerEvent.duration;

        if (
          eventType === "complete" ||
          (duration > 0 && currentTime >= duration - 1)
        ) {
          autoAdvance();
        }

        if (currentTime !== undefined && duration !== undefined) {
          trackProgress(currentTime, duration);
        }
        return;
      }

      // 4. Handle Legacy Player Events (Megaplay etc)
      if (data.event === "complete") {
        autoAdvance();
      }

      if (data.type === "watching-log" || data.event === "time") {
        const currentTime = data.currentTime ?? data.time;
        const duration = data.duration;

        if (currentTime !== undefined && duration !== undefined) {
          trackProgress(currentTime, duration);
        }
      }
    };

    window.addEventListener("message", handleMessage);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      const { currentTime, duration } = latestProgressRef.current;
      if (currentTime > 0 && duration > 0) {
        trackProgress(currentTime, duration, true);
      }
    };
  }, [buildHistoryPayload]);

  const handlePlayNext = useCallback(() => {
    if (ep >= totalCount) return;
    setShowUpNext(false);
    navigate(ep + 1);
  }, [ep, totalCount, navigate]);

  const handleDismissUpNext = useCallback(() => {
    setShowUpNext(false);
    setUpNextDismissed(true);
  }, []);

  const animeTitle =
    initialDetails.title.english ||
    initialDetails.title.romaji ||
    initialDetails.title.native ||
    "Anime";

  return (
    <div className="relative w-full h-full">
      {/* Loader overlay */}
      {!isVideoLoaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background">
          {backdropImage && (
            <Image
              src={backdropImage}
              alt="Backdrop"
              fill
              sizes="100vw"
              className="object-cover opacity-20 blur-sm scale-110"
              priority
            />
          )}
          <div className="relative z-20 flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            <p className="text-white/60 font-medium animate-pulse">
              Initializing {currentServer.name} ({currentServer.lang.toUpperCase()})...
            </p>
          </div>
        </div>
      )}

      {/* Player */}
      <iframe
        id={currentServer.id.startsWith("server-5") ? "vidbolt-player" : undefined}
        key={videoUrl}
        src={videoUrl}
        className={cn(
          "absolute inset-0 w-full h-full border-none transition-opacity duration-1000",
          isVideoLoaded ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
        allowFullScreen
        allow="autoplay; encrypted-media; picture-in-picture"
        onLoad={() => setIsVideoLoaded(true)}
        title={`Anime ${id} — Episode ${ep}`}
        scrolling="no"
      />

      <SlowStreamPrompt
        isLoaded={isVideoLoaded}
        serverKey={`${videoUrl}-${currentServer.id}`}
        nextServerName={`${nextServer.name} (${nextServer.lang.toUpperCase()})`}
        onSwitchNextServer={onSwitchNextServer}
      />

      {ep < totalCount && (
        <UpNextOverlay
          visible={showUpNext && !upNextDismissed}
          label={`Episode ${ep + 1}`}
          title={animeTitle}
          onPlayNow={handlePlayNext}
          onDismiss={handleDismissUpNext}
        />
      )}
    </div>
  );
};

export default AnimePlayer;
