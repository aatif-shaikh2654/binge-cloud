"use client";

import { resolveEpisodeCount } from "@/features/anime/components/AnimeEpisodeSectionContent";
import AnimeEpisodeSwitcher from "@/features/anime/components/AnimeEpisodeSwitcher";
import {
  ANIME_SERVERS,
  type AnimeServer,
} from "@/features/anime/constants/anime";
import { type AniListMediaDetail } from "@/features/anime/types/anilist";
import AnimePlayer from "@/features/player/components/AnimePlayer";
import AnimeServerSwitcher from "@/features/player/components/AnimeServerSwitcher";
import AutoplayToggle from "@/features/player/components/AutoplayToggle";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Settings,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState } from "react";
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
    toast.info(
      `Switched to ${nextServer.name} (${nextServer.lang.toUpperCase()})`,
    );
  }, [navigate, nextServer]);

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

  const animeTitle =
    initialDetails.title.english ||
    initialDetails.title.romaji ||
    initialDetails.title.native ||
    "Anime";

  return (
    <div className="dark fixed inset-0 z-1000 bg-black text-foreground">
      {/* Notch: glass bubble floating over the video (back, title, settings) */}
      <div
        className={`fixed left-1/2 top-3 z-100 -translate-x-1/2 overflow-hidden rounded-[22px] bg-muted shadow-[0_8px_32px_-8px_rgba(0,0,0,0.6)] transition-all duration-300 ease-out ${
          isNotchOpen
            ? "w-[min(620px,calc(100vw-16px))]"
            : "w-fit max-w-[min(360px,calc(100vw-24px))]"
        }`}
      >
        <div className="flex h-11 items-center gap-2 px-1.5">
          <button
            type="button"
            onClick={() => handleBack(`/anime/detail?id=${id}`)}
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
            {animeTitle}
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
              <div className="flex items-center gap-0.5 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
                <button
                  onClick={() => hasPrev && navigate(ep - 1)}
                  disabled={!hasPrev}
                  title="Previous Episode (P)"
                  aria-label="Previous Episode"
                  className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-white/10 cursor-pointer disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronLeft className="size-5" />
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
                  className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-white/10 cursor-pointer disabled:pointer-events-none disabled:opacity-30"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>

              <span
                aria-hidden
                className="mx-1 hidden h-6 w-px bg-white/10 sm:block"
              />

              {totalCount > 1 && <AutoplayToggle />}

              <AnimeServerSwitcher
                currentServer={currentServer}
                onServerChange={handleServerChange}
              />

              <button
                onClick={handleSwitchNextServer}
                title={`Switch to ${nextServer.name} (${nextServer.lang.toUpperCase()}) (S)`}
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
        )}
      </div>

      {/* Video fills the screen; the notch floats on top */}
      <div className="absolute inset-0">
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
    </div>
  );
};

export default AnimeWatch;
