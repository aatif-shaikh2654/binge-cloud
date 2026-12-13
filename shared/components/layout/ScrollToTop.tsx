"use client";

import { useLayoutEffect } from "react";

// Jumps to top on scrollKey change so new detail pages don't inherit mid-page scroll.
export default function ScrollToTop({ scrollKey }: { scrollKey?: string }) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [scrollKey]);

  return null;
}
