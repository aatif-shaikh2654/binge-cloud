"use client";

import React, { useEffect, useState } from "react";
import {
  type TMDBMovie,
  type TMDBCreditsResponse,
} from "@/features/media/types/tmdb";
import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { type MediaType } from "@/shared/types/common";
import ZoomableImage from "@/shared/components/feedback/ZoomableImage";
import { cn } from "@/shared/lib/utils";
import EpisodeSection from "./EpisodeSection";
import DetailHero, { formatRuntime, scrollToSection } from "./DetailHero";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import {
  getMediaCredits,
  getSimilarMedia,
} from "@/features/media/services/all.service";

const CastSlider = dynamic(() => import("./CastSlider"), {
  ssr: false,
});

const RelatedMedia = dynamic(() => import("./RelatedMedia"), {
  ssr: false,
});

/* ------------------------------------------------------------------ */
/* Shared detail-page building blocks (also used by AnimeDetail)        */
/* ------------------------------------------------------------------ */

/** Anchor offset: top nav (64px) + section nav (56px) + a little air. */
export const SECTION_ANCHOR_CLASS = "scroll-mt-32";

export interface DetailSectionNavItem {
  id: string;
  label: string;
}

/** Sticky tab row under the hero that jumps to each section. */
export const DetailSectionNav: React.FC<{ items: DetailSectionNavItem[] }> = ({
  items,
}) => {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const itemsKey = items.map((i) => i.id).join("|");

  // Scroll-spy: the active tab is the last section whose top has passed the sticky bars.
  useEffect(() => {
    const ids = itemsKey.split("|").filter(Boolean);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = ids[ids.length - 1];
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [itemsKey]);

  if (items.length < 2) return null;

  return (
    <nav
      aria-label="Page sections"
      className="sticky top-16 z-60 bg-background border-b border-border"
    >
      <div className="h-14 px-6 lg:px-20 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveId(item.id);
              scrollToSection(item.id);
            }}
            aria-current={activeId === item.id ? "true" : undefined}
            className={cn(
              "h-9 px-4 rounded-lg text-sm font-semibold shrink-0 transition-colors cursor-pointer",
              activeId === item.id
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export interface DetailFact {
  label: string;
  value: React.ReactNode;
}

/** "Details" section: poster (zoomable) beside a grid of facts. */
export const DetailAbout: React.FC<{
  id?: string;
  posterSrc?: string | null;
  posterOriginalSrc?: string;
  title: string;
  facts: DetailFact[];
  children?: React.ReactNode;
}> = ({ id = "details", posterSrc, posterOriginalSrc, title, facts, children }) => {
  const shownFacts = facts.filter(
    (f) => f.value !== null && f.value !== undefined && f.value !== "",
  );
  if (!posterSrc && shownFacts.length === 0) return null;

  return (
    <section id={id} className={cn(SECTION_ANCHOR_CLASS, "px-6 lg:px-20 py-6 md:py-8")}>
      <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground mb-5">
        Details
      </h2>
      <div className="flex flex-col sm:flex-row gap-6 lg:gap-10">
        {posterSrc && (
          <div className="relative w-32 sm:w-40 lg:w-48 aspect-2/3 shrink-0 rounded-lg overflow-hidden bg-muted shadow-sm group">
            <ZoomableImage
              src={posterSrc}
              originalImageSrc={posterOriginalSrc}
              alt={title}
              fill
              sizes="192px"
              imageClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        )}
        <div className="flex-1 min-w-0 flex flex-col gap-6">
          <dl className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-5">
            {shownFacts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="text-xs font-semibold text-muted-foreground">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground wrap-break-word">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
          {children}
        </div>
      </div>
    </section>
  );
};

export const formatFullDate = (date?: string | null) => {
  if (!date) return null;
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

/* ------------------------------------------------------------------ */

interface DetailProps {
  details: TMDBMovie;
  credits?: TMDBCreditsResponse;
  tmdbType: MediaType;
}

const Detail: React.FC<DetailProps> = ({ details, credits: initialCredits, tmdbType }) => {
  const { data: credits } = useQuery({
    queryKey: ["credits", tmdbType, details?.id],
    queryFn: () => getMediaCredits(details.id, tmdbType),
    initialData: initialCredits,
    enabled: !!details?.id,
  });

  // Same query RelatedMedia uses (deduped), so the nav knows whether the row exists.
  const { data: related, isPending: isRelatedPending } = useQuery({
    queryKey: ["related-media", details?.id, tmdbType],
    queryFn: () => getSimilarMedia(details.id, tmdbType),
    enabled: !!details?.id,
  });

  if (!details) return null;

  const isTv = tmdbType === "tv";
  const hasEpisodes = isTv && !!details.seasons && details.seasons.length > 0;
  const hasCast = !!credits?.cast && credits.cast.length > 0;
  const hasRelated = isRelatedPending || (related?.results?.length ?? 0) > 0;
  const title = details.title || details.name || "";
  const imdbId = details.imdb_id || details.external_ids?.imdb_id;

  const navItems: DetailSectionNavItem[] = [
    ...(hasEpisodes ? [{ id: "episodes", label: "Episodes" }] : []),
    ...(hasCast ? [{ id: "cast", label: "Cast" }] : []),
    ...(hasRelated ? [{ id: "related", label: "More like this" }] : []),
    { id: "details", label: "Details" },
  ];

  const facts: DetailFact[] = [
    { label: "Status", value: details.status },
    {
      label: isTv ? "First aired" : "Released",
      value: formatFullDate(details.release_date || details.first_air_date),
    },
    ...(isTv
      ? [
          { label: "Seasons", value: details.number_of_seasons },
          { label: "Episodes", value: details.number_of_episodes },
          {
            label: "Episode length",
            value: formatRuntime(details.episode_run_time?.[0] || 0),
          },
        ]
      : [{ label: "Runtime", value: formatRuntime(details.runtime || 0) }]),
    {
      label: "Rating",
      value: details.vote_average ? (
        <span className="text-good">{details.vote_average.toFixed(1)} / 10</span>
      ) : null,
    },
    {
      label: "Genres",
      value: details.genres?.map((g) => g.name).join(", "),
    },
    {
      label: "IMDb",
      value: imdbId ? (
        <a
          href={`https://www.imdb.com/title/${imdbId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          {imdbId}
        </a>
      ) : null,
    },
  ];

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground pb-24 lg:pb-16">
      <DetailHero details={details} tmdbType={tmdbType} />

      <DetailSectionNav items={navItems} />

      <div className="pt-2 md:pt-4">
        {hasEpisodes && (
          <div id="episodes" className={SECTION_ANCHOR_CLASS}>
            <EpisodeSection
              tvId={details.id}
              seasons={details.seasons!}
              nextEpisodeToAir={details.next_episode_to_air}
            />
          </div>
        )}

        {hasCast && (
          <div id="cast" className={SECTION_ANCHOR_CLASS}>
            <CastSlider cast={credits!.cast} />
          </div>
        )}

        <div id="related" className={SECTION_ANCHOR_CLASS}>
          <RelatedMedia id={details.id} tmdbType={tmdbType} />
        </div>

        <DetailAbout
          title={title}
          posterSrc={
            details.poster_path ? `${TMDB_IMAGE_BASE_URL}/w500${details.poster_path}` : null
          }
          posterOriginalSrc={
            details.poster_path
              ? `${TMDB_IMAGE_BASE_URL}/original${details.poster_path}`
              : undefined
          }
          facts={facts}
        />
      </div>
    </div>
  );
};

export default Detail;
