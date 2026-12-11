"use client";

import { useMediaCardMetadata } from "@/features/media/hooks/useMediaCardMetadata";
import { TMDBMovie } from "@/features/media/types/tmdb";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { MediaType, UnifiedMediaItem } from "@/shared/types/common";
import {
  Bookmark,
  BookmarkMinus,
  Play,
  Plus,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { FaPlay } from "react-icons/fa";

interface MovieCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  movie: TMDBMovie | UnifiedMediaItem | any;
  mediaType?: MediaType;
  isWatchLaterPage?: boolean;
  /** Renders the title over the bottom of the poster instead of below it (no year/type line) */
  titleInside?: boolean;
}

const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  mediaType,
  isWatchLaterPage,
  titleInside,
}) => {
  const router = useRouter();

  const {
    currentMediaType,
    latestAiredEp,
    hasNoEpisodes,
    rating,
    releaseYear,
    isResumable,
    historyItem,
    progressPercent,
    watchUrl,
    resumeText,
    posterUrl,
    previewUrl,
    detailUrl,
    inWatchlist,
    isHovered,
    showHoverCard,
    videoKey,
    isVideoLoaded,
    isMuted,
    setIsMuted,
    setIsVideoLoaded,
    iframeRef,
    handleWatchlistToggle,
    handleMouseEnter,
    handleMouseLeave,
    handleWatchClick,
  } = useMediaCardMetadata({ movie, mediaType, isWatchLaterPage });

  return (
    <div
      className={cn(
        "relative w-full transition-all duration-300",
        isHovered || showHoverCard ? "z-500" : "z-10",
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Base Card Wrapper */}
      <div className="group flex flex-col gap-2.5 relative">
        <div className="dark relative aspect-2/3 w-full overflow-hidden rounded-lg bg-muted ring-0 ring-primary transition-shadow duration-300 group-hover:ring-2">
          {/* Poster Image Link */}
          <Link
            href={detailUrl}
            className="absolute inset-0 z-10 cursor-pointer"
          >
            <Image
              src={posterUrl}
              alt={movie.title || movie.name || "Movie Poster"}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Play Button Overlay (Desktop only when on Watch Later page) */}
          <div
            className={cn(
              "absolute inset-0 items-center justify-center gap-3 transition-all duration-500 z-20 pointer-events-none",
              isWatchLaterPage
                ? "hidden md:flex md:opacity-0 md:group-hover:opacity-100 bg-black/40"
                : "flex opacity-0 group-hover:opacity-100 bg-black/40",
            )}
          >
            {!hasNoEpisodes && (
              <div
                className="size-12 bg-primary hover:bg-blue-700 rounded-full flex items-center justify-center transition-colors cursor-pointer pointer-events-auto"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleWatchClick();
                  router.push(watchUrl);
                }}
              >
                <FaPlay className="text-white text-base ml-0.5" />
              </div>
            )}
            {isWatchLaterPage && (
              <div
                className="size-12 bg-black/70 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors cursor-pointer pointer-events-auto"
                onClick={handleWatchlistToggle}
                title="Remove from Watch Later"
              >
                <BookmarkMinus className="text-white text-2xl" />
              </div>
            )}
          </div>

          {/* Mobile Play Button overlay (Bottom Right) */}
          {isWatchLaterPage && !hasNoEpisodes && (
            <div className="absolute bottom-3 right-3 flex md:hidden items-center z-20">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleWatchClick();
                  router.push(watchUrl);
                }}
                className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <FaPlay className="text-white text-[10px] ml-0.5" />
              </button>
            </div>
          )}

          {isWatchLaterPage && latestAiredEp && (
            <div className="absolute bottom-3 right-3 md:right-3 max-md:right-13 z-20 pointer-events-none">
              <span className="bg-green-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                {latestAiredEp}
              </span>
            </div>
          )}

          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-20 pointer-events-none">
            <span className="bg-primary text-white text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
              {currentMediaType}
            </span>
            {!isWatchLaterPage && inWatchlist && (
              <span
                title="Saved in Watch Later"
                className="bg-black/70 border border-foreground/15 text-blue-400 p-1 rounded"
              >
                <Bookmark className="w-2.5 h-2.5 fill-blue-400" />
              </span>
            )}
          </div>
          {!isWatchLaterPage && isResumable && (
            <div className="absolute bottom-2.5 left-2.5 z-20 pointer-events-none">
              <span className="bg-black/75 text-emerald-400 text-[11px] font-bold px-1.5 py-0.5 rounded uppercase">
                {currentMediaType === "tv" &&
                historyItem?.season &&
                historyItem?.episode
                  ? `S${historyItem.season} E${historyItem.episode}`
                  : currentMediaType === "anime" && historyItem?.episode
                    ? `EP ${historyItem.episode}`
                    : "Watched"}
              </span>
            </div>
          )}
          {progressPercent > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-foreground/15 z-20 pointer-events-none">
              <div
                className="h-full bg-primary"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
          {titleInside && (
            <div className="absolute inset-x-0 bottom-0 z-20 pointer-events-none bg-linear-to-t from-black/90 via-black/50 to-transparent px-3 pb-3 pt-12">
              <h3 className="truncate text-sm md:text-base font-bold text-white leading-tight group-hover:text-primary transition-colors">
                {movie.title || movie.name}
              </h3>
            </div>
          )}
          <div className="absolute top-3 right-3 flex items-center z-20">
            {isWatchLaterPage ? (
              <>
                {/* Desktop: Rating Badge */}
                <div className="hidden md:flex bg-black/70 rounded px-1.5 py-0.5 items-center gap-1 pointer-events-none">
                  <Star className="size-3 text-good fill-current" />
                  <span className="text-[11px] font-bold text-good">
                    {rating}
                  </span>
                </div>
                {/* Mobile: Remove Button */}
                <button
                  onClick={handleWatchlistToggle}
                  className="flex md:hidden bg-red-500 border border-foreground/15 rounded-md p-1.5 items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  title="Remove from Watch Later"
                >
                  <BookmarkMinus className="w-3.5 h-3.5 text-white" />
                </button>
              </>
            ) : (
              <div className="bg-black/70 rounded px-1.5 py-0.5 flex items-center gap-1 pointer-events-none">
                <Star className="size-3 text-good fill-current" />
                <span className="text-[11px] font-bold text-good">
                  {rating}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Title and metadata block wrapped in its own Link */}
        {!titleInside && (
          <Link
            href={detailUrl}
            className="flex flex-col gap-0.5 px-0.5 z-10 cursor-pointer"
          >
            <h3 className="text-sm font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {movie.title || movie.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {[
                releaseYear,
                currentMediaType === "tv"
                  ? "Series"
                  : currentMediaType === "anime"
                    ? "Anime"
                    : "Movie",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </Link>
        )}
      </div>

      {/* Hover Card Overlay */}
      {showHoverCard && (
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] bg-popover text-popover-foreground rounded-xl overflow-hidden shadow-2xl z-550 animate-in zoom-in-95 duration-200 border border-border"
          style={{ transformOrigin: "center" }}
        >
          {/* Video Section */}
          <Link
            href={detailUrl}
            className="dark relative aspect-video overflow-hidden flex items-center justify-center w-full bg-black"
          >
            {videoKey ? (
              <>
                {!isVideoLoaded && (
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    sizes="380px"
                    className="object-cover blur-md scale-110 transition-opacity duration-500"
                  />
                )}
                <iframe
                  ref={iframeRef}
                  src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&mute=1&controls=0&modestbranding=1&rel=0&showinfo=0&loop=1&playlist=${videoKey}&enablejsapi=1`}
                  className={cn(
                    "w-full h-full scale-[1.35] transition-opacity duration-500 pointer-events-none",
                    isVideoLoaded ? "opacity-100" : "opacity-0",
                  )}
                  onLoad={() => setIsVideoLoaded(true)}
                  allow="autoplay"
                />
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsMuted(!isMuted);
                  }}
                  className="absolute bottom-4 right-4 z-30 p-2 bg-black/60 rounded-full text-white hover:bg-foreground hover:text-background transition-all"
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </>
            ) : (
              <Image
                src={previewUrl}
                alt="Preview"
                fill
                sizes="380px"
                className="object-cover"
              />
            )}
          </Link>

          {/* Content Section */}
          <div className="p-4 flex flex-col gap-3">
            <Link href={detailUrl} className="flex flex-col gap-1">
              <h3 className="text-base font-black text-foreground leading-tight truncate">
                {movie.title || movie.name}
              </h3>
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1 text-good font-bold">
                  <Star className="size-3 fill-current" />
                  {rating}
                </span>
                {releaseYear && <span>{releaseYear}</span>}
                <span className="uppercase border border-border rounded px-1.5 py-px">
                  {currentMediaType === "tv" ? "Series" : currentMediaType}
                </span>
              </div>
            </Link>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {hasNoEpisodes ? (
                  <Button
                    variant="glass"
                    size="sm"
                    className="gap-2 px-3 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    Upcoming
                  </Button>
                ) : (
                  <Link href={watchUrl} onClick={handleWatchClick}>
                    <Button
                      variant={isResumable ? "premiumBlue" : "premium"}
                      size="sm"
                      className="gap-2 px-3"
                    >
                      {isResumable ? (
                        <Play className="w-3! h-3! fill-current" />
                      ) : (
                        <FaPlay className="w-3! h-3!" />
                      )}
                      {resumeText}
                    </Button>
                  </Link>
                )}
                <Button
                  variant={inWatchlist ? "premium" : "glass"}
                  size="icon-sm"
                  className={cn(
                    "size-9",
                    inWatchlist &&
                      "bg-foreground text-background hover:bg-foreground/90",
                  )}
                  onClick={handleWatchlistToggle}
                >
                  {inWatchlist ? (
                    <Bookmark className="w-3! h-3! fill-black" />
                  ) : (
                    <Plus className="w-3! h-3!" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieCard;
