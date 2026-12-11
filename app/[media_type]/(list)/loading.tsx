import MediaListSkeleton, {
  MEDIA_FILTER_LABELS,
} from "@/features/media/components/MediaListSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <MediaListSkeleton filterLabels={MEDIA_FILTER_LABELS} mobileGapX="gap-x-4" />
    </>
  );
}
