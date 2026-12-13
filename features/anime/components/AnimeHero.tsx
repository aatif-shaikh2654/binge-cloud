"use client";

import { FORMAT_LABEL, STATUS_LABEL } from "@/features/anime/constants/anilist";
import { type AniListMedia } from "@/features/anime/types/anilist";
import { useHistoryStore } from "@/features/history/store/useHistoryStore";
import GenreBadge from "@/features/media/components/GenreBadge";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { useWatchNavigation } from "@/features/player/hooks/useWatchNavigation";
import {
    getSavedSwiperIndex,
    useSwiperPosition,
} from "@/shared/hooks/useSwiperPosition";
import { cn } from "@/shared/lib/utils";
import { Play, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { FaPlay } from "react-icons/fa";
import { FiAlertCircle } from "react-icons/fi";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/effect-fade";

interface AnimeHeroProps {
  anime: AniListMedia[];
}

const AnimeHero: React.FC<AnimeHeroProps> = ({ anime }) => {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(() =>
    getSavedSwiperIndex("hero"),
  );
  const heroPositionHandlers = useSwiperPosition("hero", "slide");
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const history = useHistoryStore((state) => state.history);
  const { handleWatchClick } = useWatchNavigation();

  const displayAnime = anime ? anime.slice(0, 6) : [];

  useEffect(() => {
    const heroAnime = anime ? anime.slice(0, 6) : [];
    heroAnime.forEach((item) => {
      router.prefetch(`/anime/detail?id=${item.id}`);
    });
  }, [anime, router]);

  if (displayAnime.length === 0) return null;

  return (
    <section className="relative -mt-16 w-full h-[calc(82dvh+4rem)] min-h-[664px] lg:min-h-[584px] lg:h-screen lg:max-h-[924px] overflow-hidden bg-background">
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={800}
        autoplay={{ delay: 8000, disableOnInteraction: false }}
        onSwiper={setSwiperInstance}
        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
        className="h-full w-full hero-slider"
        {...heroPositionHandlers}
      >
        {displayAnime.map((item, index) => {
          const title =
            item.title.english ||
            item.title.romaji ||
            item.title.native ||
            "Unknown";
          // bannerImage is the high-res wide image; fall back to extraLarge cover
          const bgImage =
            item.bannerImage ||
            item.coverImage.extraLarge ||
            item.coverImage.large;
          // Portrait cover for the mobile card
          const cover = item.coverImage.extraLarge || item.coverImage.large;
          const format = item.format
            ? (FORMAT_LABEL[item.format] ?? item.format)
            : null;
          const status = item.status
            ? (STATUS_LABEL[item.status] ?? item.status)
            : null;
          const cleanDescription = item.description
            ? item.description.replace(/<[^>]*>/g, "")
            : null;

          const historyItem = history.find(
            (h) => h.id === Number(item.id) && h.media_type === "anime",
          );

          const isResumable = !!historyItem;

          const watchUrl = isResumable
            ? `/anime/watch?id=${item.id}${
                historyItem.episode ? `&ep=${historyItem.episode}` : ""
              }${historyItem.server ? `&server=${historyItem.server}` : ""}`
            : `/anime/watch?id=${item.id}`;

          const resumeText = isResumable
            ? `Resume Ep ${historyItem.episode}`
            : "Play";

          return (
            <SwiperSlide key={item.id} className="relative w-full h-full bg-background">
              {/* Mobile: full-bleed cover with the details over its lower half */}
              <div className="absolute inset-0 lg:hidden">
                {cover && (
                  <Image
                    src={cover}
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
                    #{index + 1}
                  </span>
                  Spotlight
                  {status && (
                    <span
                      className={cn(
                        "ml-auto px-1.5 py-0.5 rounded border font-black",
                        item.status === "RELEASING"
                          ? "border-good/40 text-good"
                          : "border-foreground/20",
                      )}
                    >
                      {status}
                    </span>
                  )}
                </div>

                <h2 className="text-4xl font-black tracking-tight text-foreground leading-[0.95] line-clamp-2">
                  {title}
                </h2>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-foreground/80">
                  {item.averageScore != null && (
                    <span className="flex items-center gap-1 text-good font-black">
                      <Star className="size-3.5 fill-current" />
                      {(item.averageScore / 10).toFixed(1)}
                    </span>
                  )}
                  {[item.seasonYear, format, ...item.genres.slice(0, 2)]
                    .filter(Boolean)
                    .map((label, i) => (
                      <React.Fragment key={`${label}-${i}`}>
                        {(i > 0 || item.averageScore != null) && <span className="size-1 rounded-full bg-foreground/40" />}
                        <span>{label}</span>
                      </React.Fragment>
                    ))}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    onClick={handleWatchClick}
                    href={watchUrl}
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
                    href={`/anime/detail?id=${item.id}`}
                    aria-label="More info"
                    className="size-11 shrink-0 rounded-full ring-1 ring-foreground/15 flex items-center justify-center backdrop-blur-md active:scale-95 transition-transform bg-foreground/10 text-foreground"
                  >
                    <FiAlertCircle className="size-5" />
                  </Link>
                </div>
              </div>

              {/* Artwork: right side on desktop */}
              <div className="absolute inset-y-0 right-0 hidden lg:block lg:w-[72%] lg:[mask-image:linear-gradient(to_right,transparent_0%,rgb(0_0_0/0.15)_12%,rgb(0_0_0/0.45)_25%,rgb(0_0_0/0.8)_38%,black_50%)]">
                {bgImage && (
                  <Image
                    src={bgImage}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 72vw"
                    className="object-cover object-top"
                    priority={index === 0}
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-background via-background/60 to-transparent lg:via-transparent" />
                {/* Soft fade at the top so the see-through header stays readable */}
                <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/60 to-transparent" />
              </div>

              {/* Info panel (desktop) */}
              <div className="relative z-10 h-full hidden lg:flex flex-col justify-center gap-4 px-20 max-w-2xl">
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <span className="bg-primary text-white px-2 py-0.5 rounded font-black tracking-wide">
                    #{index + 1}
                  </span>
                  <span className="text-foreground/80">Spotlight</span>
                </div>

                <div className="flex flex-col gap-3">
                  {item.logo_path && (
                    <div className="relative w-[200px] lg:w-[320px] aspect-3/1 hidden dark:block">
                      <Image
                        src={`${TMDB_IMAGE_BASE_URL}/original${item.logo_path}`}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 200px, 320px"
                        className="object-contain object-left"
                      />
                    </div>
                  )}
                  <h1 className="text-3xl lg:text-5xl font-black text-foreground tracking-tight line-clamp-2 leading-[1.05]">
                    {title}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-muted-foreground">
                  {item.averageScore != null && (
                    <span className="flex items-center gap-1.5 text-good font-black">
                      <Star className="size-4 fill-current" />
                      {(item.averageScore / 10).toFixed(1)}
                    </span>
                  )}
                  {item.seasonYear && <span>{item.seasonYear}</span>}
                  {format && (
                    <span className="uppercase text-xs border border-border rounded px-1.5 py-0.5">
                      {format}
                    </span>
                  )}
                  {status && (
                    <span
                      className={cn(
                        "uppercase text-xs border rounded px-1.5 py-0.5 font-black",
                        item.status === "RELEASING"
                          ? "border-good/40 text-good"
                          : "border-border",
                      )}
                    >
                      {status}
                    </span>
                  )}
                  <div className="flex items-center gap-2">
                    {item.genres.slice(0, 2).map((g) => {
                      const genreSlug = g.toLowerCase().replace(/\s+/g, "-");
                      return (
                        <GenreBadge key={g} name={g} href={`/anime/${genreSlug}`} />
                      );
                    })}
                  </div>
                </div>

                {cleanDescription && (
                  <p className="text-sm lg:text-base text-muted-foreground line-clamp-3 max-w-xl font-medium leading-relaxed">
                    {cleanDescription}
                  </p>
                )}

                <div className="flex items-center gap-3 pt-1">
                  <Link
                    onClick={handleWatchClick}
                    href={watchUrl}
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
                    href={`/anime/detail?id=${item.id}`}
                    className="h-12 px-6 rounded-full bg-foreground/10 ring-1 ring-foreground/15 backdrop-blur-md text-foreground font-semibold text-base flex items-center gap-2.5 hover:bg-foreground/20 active:scale-[0.97] transition-all"
                  >
                    <FiAlertCircle className="size-5" />
                    More info
                  </Link>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Progress dots */}
      <div className="absolute bottom-6 left-5 lg:bottom-8 lg:left-20 z-50 flex items-center gap-2">
        {displayAnime.map((item, index) => (
          <button
            key={item.id}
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
                style={{ animation: "progress-timer 8s linear forwards" }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Thumbnails */}
      <div className="absolute bottom-8 right-20 z-50 hidden lg:flex items-center gap-3">
        {displayAnime.map((item, index) => {
          const thumb =
            item.bannerImage ||
            item.coverImage.extraLarge ||
            item.coverImage.large;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              onClick={() => swiperInstance?.slideTo(index)}
              className={cn(
                "relative w-24 aspect-video rounded-md overflow-hidden cursor-pointer transition-all duration-300 border-2 bg-muted",
                activeIndex === index
                  ? "border-primary"
                  : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              {thumb && (
                <Image src={thumb} alt="" fill sizes="96px" className="object-cover" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default AnimeHero;
