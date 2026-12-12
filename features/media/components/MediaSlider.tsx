"use client";

import { type TMDBMovie } from "@/features/media/types/tmdb";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { lazy, Suspense, useSyncExternalStore } from "react";

interface MediaSliderProps {
  movies: TMDBMovie[];
  title: string;
  className?: string;
  media_type?: string;
  seeAllHref?: string | null;
  showRank?: boolean;
}

const emptySubscribe = () => () => {};

// Client-only (Swiper); the placeholder gets the row's real title and Top-10 layout
const MediaSliderSwiper = lazy(() => import("./MediaSliderSwiper"));

const MediaSlider = (props: MediaSliderProps) => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const skeleton = (
    <SliderSkeleton
      title={props.title}
      className={props.className}
      ranked={props.showRank}
    />
  );
  if (!isClient) return skeleton;
  return (
    <Suspense fallback={skeleton}>
      <MediaSliderSwiper {...props} />
    </Suspense>
  );
};

export default MediaSlider;
