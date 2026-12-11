"use client";

import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { type TMDBCast } from "@/features/media/types/tmdb";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import { UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

/* Shared by cast (TMDB) and character (AniList) rows and their skeletons. */
export const AVATAR_CARD_CLASS = "group flex flex-col items-center gap-3 text-center";
export const AVATAR_IMAGE_CLASS =
  "relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-muted ring-0 ring-primary ring-offset-2 ring-offset-background transition-shadow duration-300 group-hover:ring-2";

/** Avatar slide breakpoints for cast / character rows. */
export const AVATAR_BREAKPOINTS = {
  480: { slidesPerView: 2.8, spaceBetween: 16 },
  640: { slidesPerView: 3.6, spaceBetween: 20 },
  768: { slidesPerView: 4.4, spaceBetween: 20 },
  1024: { slidesPerView: 5.4, spaceBetween: 24 },
  1280: { slidesPerView: 6.4, spaceBetween: 24 },
  1536: { slidesPerView: 7.4, spaceBetween: 24 },
  1920: { slidesPerView: 8.4, spaceBetween: 24 },
};
export const AVATAR_SLIDES_PER_VIEW = 2.2;

/**
 * Skeleton for a cast / character row, shaped like BaseSwiperSlider + AvatarCard.
 * Slide widths follow AVATAR_BREAKPOINTS: (row width - gaps) / slidesPerView.
 */
export const AvatarRowSkeleton: React.FC<{ title: string; className?: string }> = ({
  title,
  className,
}) => (
  <section
    className={cn("ps-6! lg:ps-20! py-4 md:py-6 relative z-10 overflow-hidden", className)}
  >
    <div className="flex items-end justify-between gap-4 mb-4 pe-6! lg:pe-20!">
      <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">{title}</h2>
      <div className="hidden md:flex items-center gap-1.5">
        <Skeleton className="size-9 rounded-lg" />
        <Skeleton className="size-9 rounded-lg" />
      </div>
    </div>
    <div className="pe-6 lg:pe-20">
      <div className="flex gap-4 sm:gap-5 lg:gap-6 overflow-hidden">
        {[...Array(11)].map((_, i) => (
          <div
            key={i}
            className="w-[calc((100%-19.2px)/2.2)] min-[480px]:w-[calc((100%-28.8px)/2.8)] sm:w-[calc((100%-52px)/3.6)] md:w-[calc((100%-68px)/4.4)] lg:w-[calc((100%-105.6px)/5.4)] xl:w-[calc((100%-129.6px)/6.4)] 2xl:w-[calc((100%-153.6px)/7.4)] min-[1920px]:w-[calc((100%-177.6px)/8.4)] shrink-0 pt-1 pb-2 flex flex-col items-center gap-3"
          >
            <Skeleton className="w-full aspect-[3/4] rounded-2xl" />
            {/* Name (text-sm), then character (text-xs) */}
            <div className="w-full flex flex-col items-center px-0.5">
              <div className="h-5 w-full flex items-center justify-center">
                <Skeleton className="h-3.5 w-3/4 rounded" />
              </div>
              <div className="mt-0.5 h-4 w-full flex items-center justify-center">
                <Skeleton className="h-2.5 w-1/2 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

interface AvatarCardProps {
  href?: string;
  image: string | null;
  name: string;
  subtitle?: React.ReactNode;
  /** Small circular image overlapping the avatar (e.g. a voice actor) */
  insetImage?: string | null;
  insetAlt?: string;
}

export const AvatarCard: React.FC<AvatarCardProps> = ({
  href,
  image,
  name,
  subtitle,
  insetImage,
  insetAlt,
}) => {
  const content = (
    <>
      <div className="relative w-full">
        <div className={AVATAR_IMAGE_CLASS}>
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              sizes="(max-width: 640px) 42vw, (max-width: 1024px) 24vw, 16vw"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <UserRound className="size-1/3 text-muted-foreground" />
            </div>
          )}
        </div>
        {insetImage && (
          <div className="absolute bottom-2 right-2 size-[34%] rounded-full overflow-hidden bg-muted border-[3px] border-background">
            <Image src={insetImage} alt={insetAlt ?? ""} fill sizes="64px" className="object-cover object-top" />
          </div>
        )}
      </div>
      <div className="w-full min-w-0 px-0.5">
        <p className="text-sm font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {name}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{subtitle}</p>
        )}
      </div>
    </>
  );

  return href ? (
    <Link href={href} className={AVATAR_CARD_CLASS}>
      {content}
    </Link>
  ) : (
    <div className={AVATAR_CARD_CLASS}>{content}</div>
  );
};

interface CastCardProps {
  person: TMDBCast;
  /** Position in the row (kept for API compatibility) */
  index: number;
}

const CastCard: React.FC<CastCardProps> = ({ person }) => (
  <AvatarCard
    href={`/person/${person.id}`}
    image={person.profile_path ? `${TMDB_IMAGE_BASE_URL}/h632${person.profile_path}` : null}
    name={person.name}
    subtitle={person.character}
  />
);

export default CastCard;
