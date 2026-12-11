import MediaListSkeleton, {
  ANIME_FILTER_LABELS,
} from "@/features/media/components/MediaListSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <MediaListSkeleton filterLabels={ANIME_FILTER_LABELS} />
    </>
  );
}
