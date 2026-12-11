import MediaListSkeleton, {
  MEDIA_FILTER_LABELS,
} from "@/features/media/components/MediaListSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <MediaListSkeleton
        className="pt-10 min-h-screen bg-background"
        title="Bollywood Movies"
        description="Explore the latest Bollywood hits and Hindi movies from India. Filter by genres, release year, streaming platforms, or sort by release date and popularity."
        filterLabels={MEDIA_FILTER_LABELS}
        mobileGapX="gap-x-4"
      />
    </>
  );
}
