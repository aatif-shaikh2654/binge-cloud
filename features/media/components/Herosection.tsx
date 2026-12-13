"use client";

import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import GenreBadge from "@/features/media/components/GenreBadge";
import { TMDB_GENRES, TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { type TMDBMovie } from "@/features/media/types/tmdb";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import { useWatchlistStore } from "@/features/watchlist/store/useWatchlistStore";
import { Button } from "@/shared/components/ui/button";
import {
    getSavedSwiperIndex,
    useSwiperPosition,
} from "@/shared/hooks/useSwiperPosition";
import { cn } from "@/shared/lib/utils";
import { Bookmark, Play, Plus, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { FaPlay } from "react-icons/fa";
import { FiAlertCircle } from "react-icons/fi";
import { toast } from "sonner";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

// Import Swiper styles
import { MediaType } from "@/shared/types/common";
import "swiper/css";
import "swiper/css/effect-fade";

interface HerosectionProps {
  movies: TMDBMovie[];
}

const Herosection: React.FC<HerosectionProps> = ({ movies }) => {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(() =>
    getSavedSwiperIndex("hero"),
  );
  const heroPositionHandlers = useSwiperPosition("hero", "slide");
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const { toggleWatchlist, isInWatchlist } = useWatchlistStore();
  const { handleWatchClick } = useWatchNavigation();
  const history = useHistoryStore((state) => state.history);

  const displayMovies = movies ? movies.slice(0, 6) : [];

  const detailUrl = (movie: TMDBMovie) =>
    `/${movie.media_type}/detail?id=${movie.id}`;

  useEffect(() => {
    const heroMovies = movies ? movies.slice(0, 6) : [];
    heroMovies.forEach((movie) => {
      if (movie.media_type) {
        router.prefetch(`/${movie.media_type}/detail?id=${movie.id}`);
      }
    });
  }, [movies, router]);

  if (displayMovies.length === 0) return null;

  const handleWatchlistToggle = (movie: TMDBMovie) => {
    const isAdded = isInWatchlist(movie.id, movie.media_type as MediaType);
    toggleWatchlist({ ...movie, media_type: movie.media_type as MediaType });
    if (isAdded) {
      toast.error(`Removed from Watchlist`);
    } else {
      toast.success(`Added to Watchlist`);
    }
  };

  return (
    <section className="relative -mt-16 w-full h-[calc(82dvh+4rem)] min-h-[664px] lg:min-h-[584px] lg:h-screen lg:max-h-[924px] overflow-hidden bg-background">
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={800}
        autoplay={{
          delay: 8000,
          disableOnInteraction: false,
        }}
        onSwiper={setSwiperInstance}
        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
        className="h-full w-full hero-slider"
        {...heroPositionHandlers}
      >
        {displayMovies.map((movie, index) => {
          const inWatchlist = isInWatchlist(
            movie.id,
            movie.media_type as MediaType,
          );

          const historyItem = history.find(
            (h) => h.id === movie.id && h.media_type === movie.media_type,
          );

          const isResumable = !!historyItem;

          const movieWatchUrl = isResumable
            ? `/${movie.media_type}/watch?id=${movie.id}${
                historyItem.server ? `&server=${historyItem.server}` : ""
              }${historyItem.season ? `&season=${historyItem.season}` : ""}${
                historyItem.episode ? `&episode=${historyItem.episode}` : ""
              }`
            : `/${movie.media_type}/watch?id=${movie.id}`;

          const resumeText = isResumable
            ? movie.media_type === "movie"
              ? "Resume"
              : `Resume S${historyItem.season} E${historyItem.episode}`
            : "Play";

          const year =
            new Date(movie.release_date || movie.first_air_date || "").getFullYear() || null;

          return (
            <SwiperSlide key={movie.id} className="relative w-full h-full bg-background">
              {/* Mobile: full-bleed poster with the details over its lower half */}
              <div className="absolute inset-0 lg:hidden">
                {movie.poster_path && (
                  <Image
                    src={`${TMDB_IMAGE_BASE_URL}/w780${movie.poster_path}`}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover object-top"
                    priority={index === 0}
                  />
                )}
                <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/60 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-background from-15% via-background/70 to-transparent" />
              </div>
              <div className="relative z-10 h-full flex flex-col justify-end gap-3 px-5 pb-14 lg:hidden">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-foreground/80">
                  <span className="bg-primary text-white px-1.5 py-0.5 rounded font-black">
                    TOP {index + 1}
                  </span>
                  Trending today
                </div>

                {movie.logo_path && (
                  <div className="relative w-[230px] aspect-3/1 hidden dark:block">
                    <Image
                      src={`${TMDB_IMAGE_BASE_URL}/w500${movie.logo_path}`}
                      alt={movie.title || movie.name || "Title logo"}
                      fill
                      sizes="230px"
                      className="object-contain object-left-bottom"
                    />
                  </div>
                )}
                <h2
                  className={cn(
                    "text-4xl font-black tracking-tight text-foreground leading-[0.95] line-clamp-2",
                    movie.logo_path && "dark:hidden",
                  )}
                >
                  {movie.title || movie.name}
                </h2>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-foreground/80">
                  <span className="flex items-center gap-1 text-good font-black">
                    <Star className="size-3.5 fill-current" />
                    {movie.vote_average?.toFixed(1)}
                  </span>
                  {year && (
                    <>
                      <span className="size-1 rounded-full bg-foreground/40" />
                      <span>{year}</span>
                    </>
                  )}
                  <span className="size-1 rounded-full bg-foreground/40" />
                  <span>{movie.media_type === "tv" ? "Series" : "Movie"}</span>
                  {movie.genre_ids
                    ?.slice(0, 2)
                    .map((id) => TMDB_GENRES[id])
                    .filter(Boolean)
                    .map((name) => (
                      <React.Fragment key={name}>
                        <span className="size-1 rounded-full bg-foreground/40" />
                        <span>{name}</span>
                      </React.Fragment>
                    ))}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    href={movieWatchUrl}
                    onClick={handleWatchClick}
                    className="h-11 px-7 rounded-full bg-primary text-white font-bold text-[15px] flex items-center gap-2.5 shadow-lg shadow-primary/30 active:scale-[0.97] transition-transform"
                  >
                    {isResumable ? (
                      <Play className="size-4 fill-current" />
                    ) : (
                      <FaPlay className="size-3.5" />
                    )}
                    <span className="truncate">{resumeText}</span>
                  </Link>
                  <Link
                    href={detailUrl(movie)}
                    aria-label="More info"
                    className="size-11 shrink-0 rounded-full ring-1 ring-foreground/15 flex items-center justify-center backdrop-blur-md active:scale-95 transition-transform bg-foreground/10 text-foreground"
                  >
                    <FiAlertCircle className="size-5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleWatchlistToggle(movie)}
                    aria-label={inWatchlist ? "Remove from My List" : "Add to My List"}
                    className={cn(
                      "size-11 shrink-0 rounded-full ring-1 ring-foreground/15 flex items-center justify-center backdrop-blur-md active:scale-95 transition-transform cursor-pointer",
                      inWatchlist ? "bg-primary text-white" : "bg-foreground/10 text-foreground",
                    )}
                  >
                    {inWatchlist ? (
                      <Bookmark className="size-5 fill-current" />
                    ) : (
                      <Plus className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Artwork: right side on desktop */}
              <div className="absolute inset-y-0 right-0 hidden lg:block lg:w-[72%] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgb(0_0_0/0.15)_12%,rgb(0_0_0/0.45)_25%,rgb(0_0_0/0.8)_38%,black_50%)]">
                <Image
                  src={`${TMDB_IMAGE_BASE_URL}/original${movie.backdrop_path}`}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 72vw"
                  className="object-cover"
                  priority={index === 0}
                />
                <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent lg:via-transparent" />
                {/* Soft fade at the top so the see-through header stays readable */}
                <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/60 to-transparent" />
              </div>

              {/* Info panel (desktop) */}
              <div className="relative z-10 h-full hidden lg:flex flex-col justify-center gap-4 px-20 max-w-2xl">
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <span className="bg-primary text-white px-2 py-0.5 rounded font-black tracking-wide">
                    TOP {index + 1}
                  </span>
                  <span className="text-foreground/80">Trending today</span>
                </div>

                <div className="min-h-[64px] lg:min-h-[110px] flex items-end">
                  {/* Logos are usually white, so show them only on the dark theme */}
                  {movie.logo_path && (
                    <div className="relative w-[220px] lg:w-[340px] aspect-3/1 hidden dark:block">
                      <Image
                        src={`${TMDB_IMAGE_BASE_URL}/original${movie.logo_path}`}
                        alt={movie.title || movie.name || "Title logo"}
                        fill
                        sizes="(max-width: 768px) 220px, 340px"
                        className="object-contain object-left-bottom"
                      />
                    </div>
                  )}
                  <h1
                    className={cn(
                      "text-4xl lg:text-6xl font-black text-foreground tracking-tight leading-[0.95] line-clamp-2",
                      movie.logo_path && "dark:hidden",
                    )}
                  >
                    {movie.title || movie.name}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-muted-foreground">
                  <span className="flex items-center gap-1.5 text-good font-black">
                    <Star className="size-4 fill-current" />
                    {movie.vote_average?.toFixed(1)}
                  </span>
                  {year && <span>{year}</span>}
                  <span className="uppercase text-xs border border-border rounded px-1.5 py-0.5">
                    {movie.media_type === "tv" ? "Series" : "Movie"}
                  </span>
                  <div className="flex items-center gap-2">
                    {movie.genre_ids?.slice(0, 2).map((id) => {
                      const genreName = TMDB_GENRES[id];
                      if (!genreName) return null;
                      const genreSlug = genreName.toLowerCase().replace(/\s+/g, "-");
                      const pathType = movie.media_type === "movie" ? "movie" : "series";
                      return (
                        <GenreBadge
                          key={id}
                          name={genreName}
                          href={`/${pathType}/${genreSlug}`}
                        />
                      );
                    })}
                  </div>
                </div>

                <p className="text-sm lg:text-base text-muted-foreground line-clamp-3 max-w-xl font-medium leading-relaxed">
                  {movie.overview}
                </p>

                <div className="flex items-center gap-3 pt-1">
                  <Link
                    href={movieWatchUrl}
                    onClick={handleWatchClick}
                    className="h-12 px-8 rounded-full bg-primary text-white font-bold text-base flex items-center gap-2.5 shadow-lg shadow-primary/30 hover:bg-blue-700 active:scale-[0.97] transition-all"
                  >
                    {isResumable ? (
                      <Play className="size-5 fill-current" />
                    ) : (
                      <FaPlay className="size-4" />
                    )}
                    {resumeText}
                  </Link>
                  <Link
                    href={detailUrl(movie)}
                    className="h-12 px-6 rounded-full bg-foreground/10 ring-1 ring-foreground/15 backdrop-blur-md text-foreground font-semibold text-base flex items-center gap-2.5 hover:bg-foreground/20 active:scale-[0.97] transition-all"
                  >
                    <FiAlertCircle className="size-5" />
                    More info
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={() => handleWatchlistToggle(movie)}
                    aria-label={inWatchlist ? "Remove from My List" : "Add to My List"}
                    className={cn(
                      "size-12 rounded-full! ring-1 ring-foreground/15 backdrop-blur-md active:scale-95 transition-all",
                      inWatchlist
                        ? "bg-primary text-white hover:bg-blue-700"
                        : "bg-foreground/10 text-foreground hover:bg-foreground/20",
                    )}
                  >
                    {inWatchlist ? (
                      <Bookmark className="size-5 fill-current" />
                    ) : (
                      <Plus className="size-5" />
                    )}
                  </Button>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Progress dots */}
      <div className="absolute bottom-6 left-5 lg:bottom-8 lg:left-20 z-50 flex items-center gap-2">
        {displayMovies.map((movie, index) => (
          <button
            key={movie.id}
            type="button"
            aria-label={`Show slide ${index + 1}`}
            onClick={() => swiperInstance?.slideTo(index)}
            className={cn(
              "h-1.5 rounded-full cursor-pointer transition-all duration-300 relative overflow-hidden bg-foreground/20",
              activeIndex === index ? "w-10" : "w-4 hover:bg-foreground/40",
            )}
          >
            {activeIndex === index && (
              <span
                className="absolute top-0 left-0 h-full bg-foreground"
                style={{ animation: `progress-timer 8s linear forwards` }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Thumbnails */}
      <div className="absolute bottom-8 right-20 z-50 hidden lg:flex items-center gap-3">
        {displayMovies.map((movie, index) => (
          <button
            key={movie.id}
            type="button"
            aria-label={`Show ${movie.title || movie.name}`}
            onClick={() => swiperInstance?.slideTo(index)}
            className={cn(
              "relative w-24 aspect-video rounded-md overflow-hidden cursor-pointer transition-all duration-300 border-2",
              activeIndex === index
                ? "border-primary"
                : "border-transparent opacity-60 hover:opacity-100",
            )}
          >
            <Image
              src={`${TMDB_IMAGE_BASE_URL}/w300${movie.backdrop_path}`}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </section>
  );
};

export default Herosection;
