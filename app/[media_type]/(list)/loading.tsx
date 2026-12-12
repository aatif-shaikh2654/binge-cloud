"use client";

import MediaListSkeleton, {
  MEDIA_FILTER_LABELS,
} from "@/features/media/components/MediaListSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

/** "Related to" lists have no filter bar, so the skeleton hides it too. */
function ListSkeleton() {
  const isRelated = useSearchParams().has("related_to");
  return (
    <MediaListSkeleton
      filterLabels={isRelated ? undefined : MEDIA_FILTER_LABELS}
      mobileGapX="gap-x-4"
    />
  );
}

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <Suspense
        fallback={
          <MediaListSkeleton filterLabels={MEDIA_FILTER_LABELS} mobileGapX="gap-x-4" />
        }
      >
        <ListSkeleton />
      </Suspense>
    </>
  );
}
