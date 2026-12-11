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
  "relative w-full aspect-square rounded-full overflow-hidden bg-muted ring-0 ring-primary ring-offset-2 ring-offset-background transition-shadow duration-300 group-hover:ring-2";

/** Avatar slide breakpoints for cast / character rows. */
export const AVATAR_BREAKPOINTS = {
  480: { slidesPerView: 3.4, spaceBetween: 16 },
  640: { slidesPerView: 4.4, spaceBetween: 20 },
  768: { slidesPerView: 5.4, spaceBetween: 20 },
  1024: { slidesPerView: 6.4, spaceBetween: 24 },
  1280: { slidesPerView: 8.4, spaceBetween: 24 },
  1536: { slidesPerView: 9.4, spaceBetween: 24 },
  1920: { slidesPerView: 10.4, spaceBetween: 24 },
};
export const AVATAR_SLIDES_PER_VIEW = 2.6;

/**
 * Skeleton for a cast / character row, shaped like BaseSwiperSlider + AvatarCard.
 * Slide widths approximate AVATAR_BREAKPOINTS.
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
    <div className="flex gap-4 sm:gap-5 lg:gap-6 overflow-hidden pt-1 pb-2">
      {[...Array(11)].map((_, i) => (
        <div
          key={i}
          className="w-[35vw] min-[480px]:w-[26vw] sm:w-[20vw] md:w-[16.5vw] lg:w-[13.5vw] xl:w-[10.5vw] 2xl:w-[9.5vw] min-[1920px]:w-[8.6vw] shrink-0 flex flex-col items-center gap-3"
        >
          <Skeleton className="w-full aspect-square rounded-full" />
          <div className="w-full flex flex-col items-center gap-1.5">
            <Skeleton className="h-4 w-3/4 rounded" />
            <Skeleton className="h-3 w-1/2 rounded" />
          </div>
        </div>
      ))}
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
              sizes="(max-width: 640px) 30vw, (max-width: 1024px) 18vw, 12vw"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <UserRound className="size-1/3 text-muted-foreground" />
            </div>
          )}
        </div>
        {insetImage && (
          <div className="absolute bottom-0 right-0 size-[34%] rounded-full overflow-hidden bg-muted border-[3px] border-background">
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
    image={person.profile_path ? `${TMDB_IMAGE_BASE_URL}/w300${person.profile_path}` : null}
    name={person.name}
    subtitle={person.character}
  />
);

export default CastCard;
