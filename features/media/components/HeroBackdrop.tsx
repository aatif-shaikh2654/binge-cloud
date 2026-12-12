"use client";

import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { cn } from "@/shared/lib/utils";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { CiVolume, CiVolumeHigh, CiVolumeMute } from "react-icons/ci";

interface HeroBackdropProps {
  /** TMDB title; its backdrop (or poster) is used when `imageUrl` is not given */
  details?: TMDBMovie;
  /** Absolute artwork URL (e.g. an AniList banner) */
  imageUrl?: string | null;
  alt?: string;
  /** YouTube video ids, played muted in order behind the artwork */
  videoKeys: string[];
  imageClassName?: string;
}

/**
 * Detail hero artwork: sits on the right ~66% on desktop and fades into the page,
 * full-bleed at the top on mobile. Plays trailers muted with a volume control.
 */
const HeroBackdrop: React.FC<HeroBackdropProps> = ({
  details,
  imageUrl,
  alt,
  videoKeys,
  imageClassName,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(80); // 0-100
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const endedRef = useRef(false);

  const videoKey = videoKeys[currentIndex] ?? null;

  // Sync isVideoLoaded reset during render when videoKey changes
  const [prevVideoKey, setPrevVideoKey] = useState(videoKey);
  if (videoKey !== prevVideoKey) {
    setPrevVideoKey(videoKey);
    setIsVideoLoaded(false);
  }

  // --- Post a command to the YT iframe ---
  const postCommand = useCallback((func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "*",
    );
  }, []);

  // Latest volume state, for re-applying it when the next video's player is ready
  const soundRef = useRef({ volume: 80, isMuted: true });
  // --- When the current video ends: play the next one, or replay a lone video ---
  const handleEnded = useCallback(() => {
    if (endedRef.current) return; // "ended" can arrive twice (state change + info update)
    endedRef.current = true;
    if (videoKeys.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % videoKeys.length);
    } else {
      postCommand("seekTo", [0, true]);
      postCommand("playVideo");
    }
  }, [videoKeys.length, postCommand]);

  // --- Listen to this iframe's YouTube player events ---
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      // Ignore other players on the page (e.g. card hover previews)
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        const state =
          data?.event === "onStateChange"
            ? data.info
            : data?.event === "infoDelivery"
              ? data.info?.playerState
              : undefined;
        if (data?.event === "onReady") {
          const { volume: vol, isMuted: muted } = soundRef.current;
          if (!muted) {
            postCommand("unMute");
            postCommand("setVolume", [vol]);
          }
        }
        if (state === 0) handleEnded();
        else if (state === 1) endedRef.current = false; // playing again
      } catch {
        // non-JSON messages — ignore
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [handleEnded, postCommand]);

  // --- The embed only sends events after a "listening" handshake ---
  const startListening = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: "listening", id: videoKey, channel: "widget" }), "*");
    postCommand("addEventListener", ["onStateChange"]);
  }, [postCommand, videoKey]);

  // --- Apply volume to iframe ---
  const applyVolume = useCallback(
    (vol: number, muted: boolean) => {
      if (muted) {
        postCommand("mute");
      } else {
        postCommand("unMute");
        postCommand("setVolume", [vol]);
      }
    },
    [postCommand],
  );

  // --- Toggle mute ---
  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundRef.current = { volume, isMuted: nextMuted };
    applyVolume(volume, nextMuted);
  }, [isMuted, volume, applyVolume]);

  // --- Change volume (also unmutes if muted) ---
  const changeVolume = useCallback(
    (newVol: number) => {
      const clamped = Math.max(0, Math.min(100, newVol));
      setVolume(clamped);
      const nextMuted = clamped === 0;
      setIsMuted(nextMuted);
      soundRef.current = { volume: clamped, isMuted: nextMuted };
      applyVolume(clamped, nextMuted);
    },
    [applyVolume],
  );

  // --- Show slider, auto-hide after 2.5s of inactivity ---
  const revealSlider = useCallback(() => {
    setShowVolumeSlider(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowVolumeSlider(false), 2500);
  }, []);

  // --- Cmd+M / Ctrl+M keybinding ---
  useEffect(() => {
    if (!videoKey) return;
    const handleKey = (e: KeyboardEvent) => {
      const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
      const modifier = isMac ? e.metaKey : e.ctrlKey;
      if (modifier && e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [toggleMute, videoKey]);

  // Cleanup hide timer on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const VolumeIcon =
    isMuted || volume === 0
      ? CiVolumeMute
      : volume < 50
        ? CiVolume
        : CiVolumeHigh;

  const tmdbPath = details?.backdrop_path || details?.poster_path;
  const src = imageUrl || (tmdbPath ? `${TMDB_IMAGE_BASE_URL}/original${tmdbPath}` : null);
  const shownVolume = isMuted ? 0 : volume;

  return (
    <div className="absolute inset-x-0 top-0 h-[calc(56vh+4rem)] md:h-[calc(64vh+4rem)] lg:inset-x-auto lg:right-0 lg:h-full lg:w-[66%]">
      <div className="absolute inset-0 overflow-hidden bg-background">
        {src && (
          <Image
            src={src}
            alt={alt || details?.title || details?.name || ""}
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className={cn("object-cover animate-in fade-in duration-700", imageClassName)}
            priority
          />
        )}

        {/* Trailer */}
        {videoKey && (
          <div className="absolute inset-0 pointer-events-none" aria-hidden>
            <iframe
              key={videoKey}
              ref={iframeRef}
              title="Trailer"
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&showinfo=0&loop=0&enablejsapi=1&disablekb=1&iv_load_policy=3&playsinline=1&fs=0&vq=hd1080`}
              className={cn(
                "w-full h-full scale-[2.5] md:scale-[1.8] lg:scale-[1.6] transition-opacity duration-1000",
                isVideoLoaded ? "opacity-100" : "opacity-0",
              )}
              onLoad={() => {
                setIsVideoLoaded(true);
                endedRef.current = false;
                startListening();
              }}
              allow="autoplay; encrypted-media"
            />
          </div>
        )}
      </div>

      {/* Fades into the page: bottom on all sizes, left edge on desktop */}
      <div className="absolute inset-x-0 top-0 -bottom-1 bg-linear-to-t from-background via-background/60 to-transparent lg:via-transparent pointer-events-none" />
      {/* Starts a few px outside the artwork to hide the anti-aliased image edge */}
      <div className="absolute inset-y-0 -left-1 hidden lg:block w-2/5 bg-linear-to-r from-background via-background/40 to-transparent pointer-events-none" />

      {/* Volume control (sits on the artwork, so always dark) */}
      {videoKey && (
        <div
          className="dark absolute top-20 right-4 lg:top-[88px] lg:right-6 z-20 flex flex-row-reverse items-center gap-2"
          onMouseEnter={revealSlider}
          onMouseLeave={() => {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
            hideTimerRef.current = setTimeout(
              () => setShowVolumeSlider(false),
              800,
            );
          }}
        >
          <button
            type="button"
            onClick={() => {
              toggleMute();
              revealSlider();
            }}
            title={`${isMuted ? "Unmute" : "Mute"} trailer (⌘M)`}
            aria-label={isMuted ? "Unmute trailer" : "Mute trailer"}
            className="size-11 flex items-center justify-center rounded-full bg-black/70 border border-white/25 text-white hover:bg-black/85 transition-colors cursor-pointer"
          >
            <VolumeIcon className="size-5" />
          </button>

          <div
            className={cn(
              "h-11 flex items-center px-4 rounded-full bg-black/70 transition-all duration-300",
              showVolumeSlider
                ? "opacity-100 translate-x-0"
                : "opacity-0 translate-x-2 pointer-events-none",
            )}
          >
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={shownVolume}
              aria-label="Trailer volume"
              onChange={(e) => {
                revealSlider();
                changeVolume(Number(e.target.value));
              }}
              className={cn(
                "w-24 h-1.5 appearance-none cursor-pointer rounded-full outline-none",
                "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-3.5",
                "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white",
                "[&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full",
                "[&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-0",
              )}
              style={{
                background: `linear-gradient(to right, #ffffff ${shownVolume}%, rgba(255,255,255,0.25) ${shownVolume}%)`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default HeroBackdrop;
