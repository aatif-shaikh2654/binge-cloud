"use client";

import EpisodeSwitcher from "./EpisodeSwitcher";
import Player from "@/features/player/components/Player";
import ServerSwitcher from "@/features/player/components/ServerSwitcher";
import {
  PLAYER_SERVERS,
  type PlayerServer,
} from "@/features/player/constants/player";
import AutoplayToggle from "@/features/player/components/AutoplayToggle";
import { useAutoHideControls } from "@/features/player/hooks/useAutoHideControls";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import { getAdjacentTvEpisode } from "@/features/player/utils/episodeNavigation";
import { type TMDBMovie, type TMDBSeason } from "@/features/media/types/tmdb";
import { cn } from "@/shared/lib/utils";
import { type MediaType } from "@/shared/types/common";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import React, { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";

interface WatchProps {
  id: string;
  tmdbType: MediaType;
  seasons?: TMDBSeason[];
  details: TMDBMovie;
}

const Watch: React.FC<WatchProps> = ({ id, tmdbType, seasons, details }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const mediaType = params.media_type as string;

  const preferredServerId = usePlayerStore((s) => s.preferredServerId);
  const setPreferredServerId = usePlayerStore((s) => s.setPreferredServerId);

  // Single Source of Truth: URL param first, then remembered preferred server
  const serverId = searchParams.get("server");
  const currentServer = useMemo(() => {
    if (serverId) {
      const fromUrl = PLAYER_SERVERS.find((s) => s.id === serverId);
      if (fromUrl) return fromUrl;
    }
    if (preferredServerId) {
      const fromPref = PLAYER_SERVERS.find((s) => s.id === preferredServerId);
      if (fromPref) return fromPref;
    }
    return PLAYER_SERVERS[0];
  }, [serverId, preferredServerId]);

  const nextServer = useMemo(() => {
    const idx = PLAYER_SERVERS.findIndex((s) => s.id === currentServer.id);
    return PLAYER_SERVERS[(idx + 1) % PLAYER_SERVERS.length];
  }, [currentServer.id]);

  const seasonParam = searchParams.get("season");
  const season = seasonParam !== null ? Number(seasonParam) : 1;
  const episodeParam = searchParams.get("episode");
  const episode = episodeParam !== null ? Number(episodeParam) : 1;

  const prevEpisode = useMemo(
    () =>
      tmdbType === "tv"
        ? getAdjacentTvEpisode(seasons, season, episode, -1)
        : null,
    [tmdbType, seasons, season, episode],
  );

  const nextEpisode = useMemo(
    () =>
      tmdbType === "tv"
        ? getAdjacentTvEpisode(seasons, season, episode, 1)
        : null,
    [tmdbType, seasons, season, episode],
  );

  const handleServerChange = useCallback(
    (server: PlayerServer) => {
      setPreferredServerId(server.id);
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.set("server", server.id);
      router.replace(`${pathname}?${newParams.toString()}`, {
        scroll: false,
      });
    },
    [pathname, router, searchParams, setPreferredServerId],
  );

  const handleSwitchNextServer = useCallback(() => {
    handleServerChange(nextServer);
    toast.info(`Switched to ${nextServer.name}`);
  }, [handleServerChange, nextServer]);

  const handleEpisodeChange = useCallback(
    (s: number, e: number) => {
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.set("season", s.toString());
      newParams.set("episode", e.toString());
      router.replace(`${pathname}?${newParams.toString()}`, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const { handleBack: navigateBack } = useWatchNavigation();

  const handleBack = () => {
    navigateBack(`/${mediaType}/detail?id=${id}`);
  };

  const {
    controlsVisible,
    revealControls,
    onControlsMouseEnter,
    onControlsMouseLeave,
  } = useAutoHideControls(3200);

  // Keyboard shortcuts for quick navigation (N: next ep, P: prev ep, S: next server)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;

      if (e.key === "n" || e.key === "N") {
        if (nextEpisode) {
          e.preventDefault();
          handleEpisodeChange(nextEpisode.season, nextEpisode.episode);
        }
      } else if (e.key === "p" || e.key === "P") {
        if (prevEpisode) {
          e.preventDefault();
          handleEpisodeChange(prevEpisode.season, prevEpisode.episode);
        }
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        handleSwitchNextServer();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nextEpisode, prevEpisode, handleEpisodeChange, handleSwitchNextServer]);

  const mediaTitle = details?.title || details?.name || "Now Playing";

  return (
    <div
      className="fixed inset-0 z-1000 bg-background"
      onMouseMove={revealControls}
      onTouchStart={revealControls}
    >
      {/* The player iframe swallows mouse/touch events, so this strip brings hidden controls back */}
      {!controlsVisible && (
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-24 z-100"
          onMouseMove={revealControls}
          onTouchStart={revealControls}
        />
      )}

      {/* Top-left Back & Now Playing Title Pill */}
      <div
        onMouseEnter={onControlsMouseEnter}
        onMouseLeave={onControlsMouseLeave}
        className={cn(
          "absolute top-4 left-4 sm:top-6 sm:left-6 z-100 flex items-center gap-2.5 max-w-[55vw] transition-all duration-300",
          controlsVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none",
        )}
      >
        <button
          onClick={handleBack}
          aria-label="Go back"
          className="p-3 bg-zinc-900/90 backdrop-blur-md border border-white/10 rounded-full text-white hover:bg-zinc-800 hover:border-blue-500/40 transition-all group shadow-2xl shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:-translate-x-1" />
        </button>

        <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 bg-zinc-900/85 backdrop-blur-md border border-white/10 rounded-full shadow-2xl min-w-0">
          <span className="text-xs font-black tracking-tight text-white truncate">
            {mediaTitle}
          </span>
          {tmdbType === "tv" && (
            <span className="shrink-0 px-2 py-0.5 rounded-full bg-blue-600/20 border border-blue-500/30 text-[10px] font-black uppercase tracking-widest text-blue-400">
              S{season} • E{episode}
            </span>
          )}
        </div>
      </div>

      {/* Top-right Controls */}
      <div
        onMouseEnter={onControlsMouseEnter}
        onMouseLeave={onControlsMouseLeave}
        className={cn(
          "absolute top-4 right-4 sm:top-6 sm:right-6 z-100 flex flex-col items-end gap-2 transition-all duration-300",
          controlsVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none",
        )}
      >
        <div className="flex items-center gap-2">
          {tmdbType === "tv" && seasons && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  prevEpisode &&
                  handleEpisodeChange(prevEpisode.season, prevEpisode.episode)
                }
                disabled={!prevEpisode}
                title="Previous Episode (P)"
                aria-label="Previous Episode"
                className="hidden sm:flex h-12 w-10 items-center justify-center rounded-lg bg-black/90 border border-white/10 text-white hover:bg-zinc-900 hover:border-blue-500/50 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xl cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <EpisodeSwitcher
                tvId={Number(id)}
                seasons={seasons}
                currentSeason={season}
                currentEpisode={episode}
                onEpisodeChange={handleEpisodeChange}
              />
              <button
                onClick={() =>
                  nextEpisode &&
                  handleEpisodeChange(nextEpisode.season, nextEpisode.episode)
                }
                disabled={!nextEpisode}
                title="Next Episode (N)"
                aria-label="Next Episode"
                className="hidden sm:flex h-12 w-10 items-center justify-center rounded-lg bg-black/90 border border-white/10 text-white hover:bg-zinc-900 hover:border-blue-500/50 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xl cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {tmdbType === "tv" && <AutoplayToggle className="h-12" />}

          <ServerSwitcher
            currentServer={currentServer}
            onServerChange={handleServerChange}
          />

          <button
            onClick={handleSwitchNextServer}
            title={`Switch to ${nextServer.name} (S)`}
            aria-label={`Switch to ${nextServer.name}`}
            className="h-12 px-3 rounded-lg bg-black/90 border border-white/10 text-white/80 hover:text-white hover:bg-zinc-900 hover:border-blue-500/50 transition-all shadow-xl flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <RefreshCw className="w-4 h-4 text-blue-400" />
            <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">
              Next
            </span>
          </button>
        </div>
      </div>

      <Player
        id={id}
        tmdbType={tmdbType}
        currentServer={currentServer}
        nextServer={nextServer}
        onSwitchNextServer={handleSwitchNextServer}
        season={season}
        episode={episode}
        nextEpisode={nextEpisode}
        seasons={seasons}
        details={details}
        onEpisodeChange={handleEpisodeChange}
      />
    </div>
  );
};

export default Watch;
