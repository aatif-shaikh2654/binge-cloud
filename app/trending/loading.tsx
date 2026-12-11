import MediaListSkeleton from "@/features/media/components/MediaListSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <MediaListSkeleton
        className="pt-8"
        title="Trending Movies & Shows"
        description="See what the world is watching today. Our daily updated list of most popular content across the globe."
      />
    </>
  );
}
