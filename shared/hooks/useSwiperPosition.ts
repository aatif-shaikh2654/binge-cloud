"use client";

import { useRef } from "react";
import type { Swiper as SwiperClass } from "swiper/types";

interface SavedPosition {
  translate: number;
  index: number;
}

// Lives for the whole browser session (survives client-side navigation, reset on reload).
const positions = new Map<string, SavedPosition>();

/** Last saved slide index for a slider on the current page, for state that must start there. */
export function getSavedSwiperIndex(id: string): number {
  if (typeof window === "undefined") return 0;
  return positions.get(pageKey(id))?.index ?? 0;
}

function pageKey(id: string) {
  return `${window.location.pathname}${window.location.search}|${id}`;
}

/**
 * Remembers where a Swiper was left and restores it when the user comes back to the page
 * (e.g. slider -> detail page -> back). Positions are kept per URL, so the same slider
 * on different pages (e.g. "Related" on two detail pages) is tracked separately.
 *
 * Spread the returned handlers onto <Swiper>.
 */
export function useSwiperPosition(id: string, mode: "free" | "slide" = "free") {
  const keyRef = useRef<string | null>(null);
  const pendingRef = useRef<SavedPosition | null>(null);

  const restore = (swiper: SwiperClass) => {
    const saved = pendingRef.current;
    if (!saved) return;

    if (mode === "slide") {
      if (saved.index >= swiper.slides.length) return; // slides not rendered yet
      swiper.slideTo(saved.index, 0, false);
    } else {
      // Slides may arrive after init (client-fetched rows); wait until there is room to scroll
      if (swiper.maxTranslate() === swiper.minTranslate()) return;
      const translate = Math.min(
        swiper.minTranslate(),
        Math.max(swiper.maxTranslate(), saved.translate),
      );
      swiper.setTranslate(translate);
      // Exists at runtime in every version, but Swiper 12's public typings don't declare it
      (swiper as SwiperClass & { updateActiveIndex(): void }).updateActiveIndex();
      swiper.updateSlidesClasses();
      swiper.updateProgress(); // also refreshes the prev/next button disabled state
    }
    pendingRef.current = null;
  };

  return {
    onAfterInit: (swiper: SwiperClass) => {
      keyRef.current = pageKey(id);
      pendingRef.current = positions.get(keyRef.current) ?? null;
      restore(swiper);
    },
    onSlidesLengthChange: restore,
    onBeforeDestroy: (swiper: SwiperClass) => {
      // Use the key captured at mount: by unmount time the URL already points to the next page
      if (!keyRef.current || pendingRef.current) return;
      positions.set(keyRef.current, {
        translate: swiper.translate,
        index: swiper.activeIndex,
      });
    },
  };
}
