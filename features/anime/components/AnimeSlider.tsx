"use client";

import { type AniListMedia } from "@/features/anime/types/anilist";
import SliderSkeleton from "@/shared/components/sliders/SliderSkeleton";
import { lazy, Suspense, useSyncExternalStore } from "react";

interface AnimeSliderProps {
  anime: AniListMedia[];
  title: string;
  className?: string;
  seeAllHref?: string;
}

const emptySubscribe = () => () => {};

// Client-only (Swiper); the placeholder gets the row's real title
const AnimeSliderSwiper = lazy(() => import("./AnimeSliderSwiper"));

const AnimeSlider = (props: AnimeSliderProps) => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const skeleton = <SliderSkeleton title={props.title} className={props.className} />;
  if (!isClient) return skeleton;
  return (
    <Suspense fallback={skeleton}>
      <AnimeSliderSwiper {...props} />
    </Suspense>
  );
};

export default AnimeSlider;
