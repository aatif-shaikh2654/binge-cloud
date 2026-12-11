"use client";

import { resolveEpisodeCount } from "@/features/anime/components/AnimeEpisodeSectionContent";
import AnimeEpisodeSwitcher from "@/features/anime/components/AnimeEpisodeSwitcher";
import { ANIME_SERVERS, type AnimeServer } from "@/features/anime/constants/anime";
import { type AniListMediaDetail } from "@/features/anime/types/anilist";
import AnimePlayer from "@/features/player/components/AnimePlayer";
import AnimeServerSwitcher from "@/features/player/components/AnimeServerSwitcher";
import AutoplayToggle from "@/features/player/components/AutoplayToggle";
import { useAutoHideControls } from "@/features/player/hooks/useAutoHideControls";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import { cn } from "@/shared/lib/utils";
import { ArrowLeft, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";

interface AnimeWatchProps {
  id: string;
  initialDetails: AniListMediaDetail;
}

const AnimeWatch: React.FC<AnimeWatchProps> = ({ id, initialDetails }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { handleBack } = useWatchNavigation();

  const preferredAnimeServerId = usePlayerStore(
    (s) => s.preferredAnimeServerId,
  );
  const setPreferredAnimeServerId = usePlayerStore(
    (s) => s.setPreferredAnimeServerId,
  );

  const totalCount = resolveEpisodeCount(
    initialDetails.episodes,
    initialDetails.nextAiringEpisode,
    initialDetails.streamingEpisodes.length,
  );

  const epParam = searchParams.get("ep");
  const ep = epParam ? Math.max(1, Number(epParam)) : Math.max(1, totalCount);
  const serverId = searchParams.get("server");

  const currentServer = useMemo(() => {
    if (serverId) {
      const fromUrl = ANIME_SERVERS.find((s) => s.id === serverId);
      if (fromUrl) return fromUrl;
    }
    if (preferredAnimeServerId) {
      const fromPref = ANIME_SERVERS.find(
        (s) => s.id === preferredAnimeServerId,
      );
      if (fromPref) return fromPref;
    }
    return ANIME_SERVERS[0];
  }, [serverId, preferredAnimeServerId]);

  // Cycle within the same audio language (sub/dub) first
  const nextServer = useMemo(() => {
    const sameLangServers = ANIME_SERVERS.filter(
      (s) => s.lang === currentServer.lang,
    );
    const pool = sameLangServers.length > 1 ? sameLangServers : ANIME_SERVERS;
    const idx = pool.findIndex((s) => s.id === currentServer.id);
    return pool[(idx + 1) % pool.length];
  }, [currentServer.id, currentServer.lang]);

  const navigate = useCallback(
    (newEp?: number, newServer?: string) => {
      if (newServer !== undefined) {
        setPreferredAnimeServerId(newServer);
      }
      const params = new URLSearchParams(searchParams.toString());
      if (newEp !== undefined) params.set("ep", newEp.toString());
      if (newServer !== undefined) params.set("server", newServer);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams, setPreferredAnimeServerId],
  );

  const handleServerChange = useCallback(
    (server: AnimeServer) => {
      navigate(undefined, server.id);
    },
    [navigate],
  );

  const handleSwitchNextServer = useCallback(() => {
    navigate(undefined, nextServer.id);
    toast.info(`Switched to ${nextServer.name} (${nextServer.lang.toUpperCase()})`);
  }, [navigate, nextServer]);

  const {
    controlsVisible,
    revealControls,
    onControlsMouseEnter,
    onControlsMouseLeave,
  } = useAutoHideControls(3200);

  const hasPrev = ep > 1;
  const hasNext = totalCount > 0 && ep < totalCount;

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
        if (hasNext) {
          e.preventDefault();
          navigate(ep + 1);
        }
      } else if (e.key === "p" || e.key === "P") {
        if (hasPrev) {
          e.preventDefault();
          navigate(ep - 1);
        }
      } else if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        handleSwitchNextServer();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [ep, hasNext, hasPrev, navigate, handleSwitchNextServer]);

  const animeTitle =
    initialDetails.title.english ||
    initialDetails.title.romaji ||
    initialDetails.title.native ||
    "Anime";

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
          onClick={() => handleBack(`/anime/detail?id=${id}`)}
          aria-label="Go back"
          className="p-3 bg-zinc-900/90 backdrop-blur-md border border-white/10 rounded-full text-white hover:bg-zinc-800 hover:border-blue-500/40 transition-all group shadow-2xl shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:-translate-x-1" />
        </button>

        <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 bg-zinc-900/85 backdrop-blur-md border border-white/10 rounded-full shadow-2xl min-w-0">
          <span className="text-xs font-black tracking-tight text-white truncate">
            {animeTitle}
          </span>
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-blue-600/20 border border-blue-500/30 text-[10px] font-black uppercase tracking-widest text-blue-400">
            EP {ep}
          </span>
        </div>
      </div>

      {/* Controls — top right */}
      <div
        onMouseEnter={onControlsMouseEnter}
        onMouseLeave={onControlsMouseLeave}
        className={cn(
          "absolute top-4 right-4 sm:top-6 sm:right-6 z-100 flex items-center gap-2 transition-all duration-300",
          controlsVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none",
        )}
      >
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => hasPrev && navigate(ep - 1)}
            disabled={!hasPrev}
            title="Previous Episode (P)"
            aria-label="Previous Episode"
            className="hidden sm:flex h-11 w-10 items-center justify-center rounded-lg bg-black/90 border border-white/10 text-white hover:bg-zinc-900 hover:border-blue-500/50 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xl cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <AnimeEpisodeSwitcher
            animeId={id}
            currentEp={ep}
            onEpisodeChange={(newEp) => navigate(newEp)}
            initialDetails={initialDetails}
          />

          <button
            onClick={() => hasNext && navigate(ep + 1)}
            disabled={!hasNext}
            title="Next Episode (N)"
            aria-label="Next Episode"
            className="hidden sm:flex h-11 w-10 items-center justify-center rounded-lg bg-black/90 border border-white/10 text-white hover:bg-zinc-900 hover:border-blue-500/50 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xl cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {totalCount > 1 && <AutoplayToggle className="h-11" />}

        <AnimeServerSwitcher
          currentServer={currentServer}
          onServerChange={handleServerChange}
        />

        <button
          onClick={handleSwitchNextServer}
          title={`Switch to ${nextServer.name} (${nextServer.lang.toUpperCase()}) (S)`}
          aria-label={`Switch to ${nextServer.name}`}
          className="h-11 px-3 rounded-lg bg-black/90 border border-white/10 text-white/80 hover:text-white hover:bg-zinc-900 hover:border-blue-500/50 transition-all shadow-xl flex items-center gap-1.5 cursor-pointer active:scale-95"
        >
          <RefreshCw className="w-4 h-4 text-blue-400" />
          <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">
            Next
          </span>
        </button>
      </div>

      {/* Player Area */}
      <AnimePlayer
        id={id}
        ep={ep}
        currentServer={currentServer}
        nextServer={nextServer}
        onSwitchNextServer={handleSwitchNextServer}
        totalCount={totalCount}
        navigate={navigate}
        initialDetails={initialDetails}
      />
    </div>
  );
};

export default AnimeWatch;
