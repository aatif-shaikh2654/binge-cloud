"use client";

import { type AniListMedia } from "@/features/anime/types/anilist";
import { Clock, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface AnimeSearchCardProps {
  anime: AniListMedia;
}

const AnimeSearchCard: React.FC<AnimeSearchCardProps> = ({ anime }) => {
  const title =
    anime.title.english ||
    anime.title.romaji ||
    anime.title.native ||
    "Unknown";

  const score = anime.averageScore != null ? `${anime.averageScore}%` : "N/A";
  const year = anime.seasonYear;
  const episodes = anime.episodes;
  const coverSrc = anime.coverImage.large || anime.coverImage.extraLarge;

  return (
    <Link
      href={`/anime/detail?id=${anime.id}`}
      className="group relative flex items-center gap-4 p-2.5 rounded-lg hover:bg-muted transition-colors"
    >
      {/* Thumbnail */}
      <div className="dark relative w-16 aspect-2/3 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image
          src={coverSrc || ""}
          alt={title}
          fill
          sizes="80px"
          className="object-cover"
        />
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 min-w-0 gap-1">
        <div className="flex items-center gap-2">
          {score !== "N/A" && (
            <div className="flex items-center gap-1 text-xs font-bold text-good">
              <Star className="w-3 h-3 fill-current" />
              <span>{score}</span>
            </div>
          )}
          {year && (
            <span className="text-xs font-semibold text-muted-foreground">
              {year}
            </span>
          )}
        </div>

        <h3 className="text-sm font-bold text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors">
          {title}
        </h3>

        <div className="flex items-center gap-3">
          {episodes && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{episodes} Episodes</span>
            </div>
          )}
          {anime.format && (
            <span className="text-[11px] font-bold text-muted-foreground border border-border px-1.5 py-px rounded uppercase">
              {anime.format}
            </span>
          )}
        </div>
      </div>

    </Link>
  );
};

export default AnimeSearchCard;
