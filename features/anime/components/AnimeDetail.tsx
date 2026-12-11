"use client";

import {
  type AniListMedia,
  type AniListMediaDetail,
} from "@/features/anime/types/anilist";
import { FORMAT_LABEL, STATUS_LABEL } from "@/features/anime/constants/anilist";
import AnimeSlider from "@/features/anime/components/AnimeSlider";
import {
  DetailAbout,
  type DetailFact,
  DetailSectionNav,
  type DetailSectionNavItem,
  SECTION_ANCHOR_CLASS,
} from "@/features/media/components/Detail";
import { DETAIL_ROW_CLASS } from "@/features/media/components/DetailHero";
import GenreBadge from "@/features/media/components/GenreBadge";
import React from "react";
import AnimeCharactersSlider from "./AnimeCharactersSlider";
import AnimeDetailHero, { getAnimeTitle } from "./AnimeDetailHero";
import AnimeEpisodeSectionContent, {
  resolveEpisodeCount,
} from "./AnimeEpisodeSectionContent";
import AnimeRelations from "./AnimeRelations";
import { useQuery } from "@tanstack/react-query";
import { getAnimeByGenre } from "@/features/anime/services/anilist.service";

interface AnimeDetailProps {
  details: AniListMediaDetail;
  similarAnime?: AniListMedia[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatFuzzyDate = (d: AniListMediaDetail["startDate"]) => {
  if (!d?.year) return null;
  if (d.month && d.day) return `${MONTHS[d.month - 1]} ${d.day}, ${d.year}`;
  if (d.month) return `${MONTHS[d.month - 1]} ${d.year}`;
  return `${d.year}`;
};

const capitalize = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const AnimeDetail: React.FC<AnimeDetailProps> = ({
  details,
  similarAnime: initialSimilarAnime,
}) => {
  const { data: similarAnimeData } = useQuery({
    queryKey: ["similarAnime", details?.id, details?.genres],
    queryFn: async () => {
      if (details?.genres && details.genres.length > 0) {
        const response = await getAnimeByGenre(details.genres, details.id);
        return response.media || [];
      }
      return [];
    },
    initialData: initialSimilarAnime,
    enabled: !!details?.id && !!details?.genres && details.genres.length > 0,
  });

  const similarAnime = similarAnimeData || [];

  if (!details) return null;

  const characters = details.characters?.edges ?? [];
  const relations = details.relations?.edges ?? [];
  const animeRelations = relations.filter((r) => r.node.type === "ANIME");
  const streamingEpisodes = details.streamingEpisodes ?? [];
  const hasEpisodes =
    resolveEpisodeCount(
      details.episodes,
      details.nextAiringEpisode,
      streamingEpisodes.length,
    ) > 0 || details.nextAiringEpisode != null;

  const title = getAnimeTitle(details);
  const poster = details.coverImage.extraLarge || details.coverImage.large;
  const started = formatFuzzyDate(details.startDate);
  const ended = formatFuzzyDate(details.endDate);
  const season =
    details.season && details.seasonYear
      ? `${capitalize(details.season)} ${details.seasonYear}`
      : null;

  const navItems: DetailSectionNavItem[] = [
    ...(hasEpisodes ? [{ id: "episodes", label: "Episodes" }] : []),
    ...(characters.length > 0 ? [{ id: "characters", label: "Characters" }] : []),
    ...(animeRelations.length > 0 ? [{ id: "relations", label: "Related" }] : []),
    ...(similarAnime.length > 0 ? [{ id: "recommended", label: "More like this" }] : []),
    { id: "details", label: "Details" },
  ];

  const facts: DetailFact[] = [
    {
      label: "Format",
      value: details.format ? (FORMAT_LABEL[details.format] ?? details.format) : null,
    },
    {
      label: "Status",
      value: details.status ? (STATUS_LABEL[details.status] ?? details.status) : null,
    },
    { label: "Episodes", value: details.episodes },
    {
      label: "Episode length",
      value: details.duration != null ? `${details.duration}m` : null,
    },
    {
      label: "Aired",
      value: started ? (ended && ended !== started ? `${started} – ${ended}` : started) : null,
    },
    { label: "Season", value: season },
    { label: "Studio", value: details.studios?.nodes[0]?.name },
    {
      label: "Source",
      value: details.source
        ? capitalize(details.source.replace(/_/g, " "))
        : null,
    },
    { label: "Country", value: details.countryOfOrigin },
    {
      label: "Score",
      value:
        details.averageScore != null ? (
          <span className="text-good">{(details.averageScore / 10).toFixed(1)} / 10</span>
        ) : null,
    },
    {
      label: "Popularity",
      value: details.popularity != null ? details.popularity.toLocaleString() : null,
    },
    { label: "Native title", value: details.title.native },
  ];

  const tags = (details.tags ?? []).filter((t) => !t.isMediaSpoiler).slice(0, 12);

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground pb-24 lg:pb-16">
      <AnimeDetailHero details={details} />

      <DetailSectionNav items={navItems} />

      <div className="pt-2 md:pt-4">
        {hasEpisodes && (
          <div id="episodes" className={SECTION_ANCHOR_CLASS}>
            <AnimeEpisodeSectionContent
              animeId={details.id}
              totalEpisodes={details.episodes}
              streamingEpisodes={streamingEpisodes}
              nextAiringEpisode={details.nextAiringEpisode}
              duration={details.duration}
            />
          </div>
        )}

        {characters.length > 0 && (
          <div id="characters" className={SECTION_ANCHOR_CLASS}>
            <AnimeCharactersSlider characters={characters} />
          </div>
        )}

        {animeRelations.length > 0 && (
          <div id="relations" className={SECTION_ANCHOR_CLASS}>
            <AnimeRelations relations={relations} />
          </div>
        )}

        {similarAnime.length > 0 && (
          <div id="recommended" className={SECTION_ANCHOR_CLASS}>
            <AnimeSlider anime={similarAnime} title="More like this" className={DETAIL_ROW_CLASS} />
          </div>
        )}

        <DetailAbout title={title} posterSrc={poster} facts={facts}>
          {tags.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <GenreBadge key={t.name} name={t.name} />
                ))}
              </div>
            </div>
          )}
        </DetailAbout>
      </div>
    </div>
  );
};

export default AnimeDetail;
