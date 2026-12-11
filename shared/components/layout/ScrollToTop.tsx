"use client";

import { useLayoutEffect } from "react";

/**
 * Jumps to the top of the page instantly whenever `scrollKey` changes.
 * Next.js keeps the scroll position when the new page still overlaps the viewport,
 * so detail pages opened from far down a list would otherwise open mid-page.
 */
export default function ScrollToTop({ scrollKey }: { scrollKey?: string }) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [scrollKey]);

  return null;
}
