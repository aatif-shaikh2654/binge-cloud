"use client";

import EpisodeSwitcher from "./EpisodeSwitcher";
import Player from "@/features/player/components/Player";
import ServerSwitcher from "@/features/player/components/ServerSwitcher";
import {
  PLAYER_SERVERS,
  type PlayerServer,
} from "@/features/player/constants/player";
import AutoplayToggle from "@/features/player/components/AutoplayToggle";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import { getAdjacentTvEpisode } from "@/features/player/utils/episodeNavigation";
import { type TMDBMovie, type TMDBSeason } from "@/features/media/types/tmdb";
import { type MediaType } from "@/shared/types/common";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Settings,
} from "lucide-react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState } from "react";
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

  // Notch: back, title and a settings toggle that expands the playback controls
  const [isNotchOpen, setIsNotchOpen] = useState(false);
  useEffect(() => {
    if (!isNotchOpen) return;
    const close = () => setIsNotchOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    // Clicking the video focuses the player iframe, which blurs this window
    window.addEventListener("blur", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("blur", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [isNotchOpen]);

  const mediaTitle = details?.title || details?.name || "Now Playing";
  const hasEpisodes = tmdbType === "tv" && !!seasons;

  return (
    <div className="dark fixed inset-0 z-1000 bg-black text-foreground">
      {/* Notch: glass bubble floating over the video (back, title, settings) */}
      <div
        className={`fixed left-1/2 top-3 z-100 -translate-x-1/2 overflow-hidden rounded-[22px] bg-muted shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] transition-all duration-300 ease-out ${
          isNotchOpen
            ? hasEpisodes
              ? "w-[min(620px,calc(100vw-16px))]"
              : "w-[min(360px,calc(100vw-16px))]"
            : "w-fit max-w-[min(360px,calc(100vw-24px))]"
        }`}
      >
        <div className="flex h-11 items-center gap-2 px-1.5">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-foreground/10 cursor-pointer"
          >
            <ArrowLeft className="size-[18px]" />
          </button>
          <span
            className={`min-w-0 truncate text-center text-sm font-semibold text-foreground ${
              isNotchOpen ? "flex-1" : "px-1"
            }`}
          >
            {mediaTitle}
          </span>
          <button
            type="button"
            onClick={() => setIsNotchOpen((open) => !open)}
            aria-label={isNotchOpen ? "Hide settings" : "Show settings"}
            aria-expanded={isNotchOpen}
            className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 hover:bg-foreground/10 cursor-pointer ${
              isNotchOpen
                ? "rotate-90 bg-foreground/10 text-foreground"
                : "text-muted-foreground"
            }`}
          >
            <Settings className="size-[18px]" />
          </button>
        </div>

        {isNotchOpen && (
          <div className="border-t border-foreground/10 px-2 py-2 whitespace-nowrap animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex flex-wrap items-center justify-center gap-1">
              <div className="flex flex-wrap items-center justify-center gap-1">
                {hasEpisodes && (
                  <div className="flex items-center gap-0.5 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
                    <button
                      onClick={() =>
                        prevEpisode &&
                        handleEpisodeChange(
                          prevEpisode.season,
                          prevEpisode.episode,
                        )
                      }
                      disabled={!prevEpisode}
                      title="Previous Episode (P)"
                      aria-label="Previous Episode"
                      className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-white/10 cursor-pointer disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ChevronLeft className="size-5" />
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
                        handleEpisodeChange(
                          nextEpisode.season,
                          nextEpisode.episode,
                        )
                      }
                      disabled={!nextEpisode}
                      title="Next Episode (N)"
                      aria-label="Next Episode"
                      className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-white/10 cursor-pointer disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </div>
                )}

                {hasEpisodes && (
                  <span
                    aria-hidden
                    className="mx-1 hidden h-6 w-px bg-white/10 sm:block"
                  />
                )}

                {tmdbType === "tv" && <AutoplayToggle />}

                <ServerSwitcher
                  currentServer={currentServer}
                  onServerChange={handleServerChange}
                />

                <button
                  onClick={handleSwitchNextServer}
                  title={`Switch to ${nextServer.name} (S)`}
                  aria-label={`Switch to ${nextServer.name}`}
                  className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3.5 transition-colors hover:bg-white/10 cursor-pointer text-foreground"
                >
                  <RefreshCw className="size-4 text-muted-foreground" />
                  <span className="hidden sm:inline text-sm font-semibold">
                    Next server
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Video fills the screen; the notch floats on top */}
      <div className="absolute inset-0">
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
    </div>
  );
};

export default Watch;
