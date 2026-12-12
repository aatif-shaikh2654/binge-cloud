import type { AniListMedia } from "@/features/anime/types/anilist";
import type { TMDBMovie } from "@/features/media/types/tmdb";

export type RecKind = "movie" | "tv" | "anime";

export type AiRecommendations =
  | { kind: "movie" | "tv"; theme: string; items: TMDBMovie[] }
  | { kind: "anime"; theme: string; items: AniListMedia[] };
