"use client";

import { getSimilarMedia } from "@/features/media/services/all.service";
import { type MediaType } from "@/shared/types/common";
import MediaSlider from "@/features/media/components/MediaSlider";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { DETAIL_ROW_CLASS } from "./DetailHero";

interface RelatedMediaProps {
  id: string | number;
  tmdbType: MediaType;
}

const RelatedMedia: React.FC<RelatedMediaProps> = ({ id, tmdbType }) => {
  const { data, isLoading } = useQuery({
    queryKey: ["related-media", id, tmdbType],
    queryFn: () => getSimilarMedia(id, tmdbType),
    enabled: !!id,
  });

  const movies = data?.results || [];
  const title = "More like this";

  if (isLoading) {
    return <SliderSkeleton title={title} className={DETAIL_ROW_CLASS} />;
  }

  if (movies.length === 0) return null;

  return (
    <MediaSlider
      movies={movies}
      title={title}
      media_type={tmdbType}
      seeAllHref={`/${tmdbType}?related_to=${id}`}
      className={DETAIL_ROW_CLASS}
    />
  );
};

export default RelatedMedia;
