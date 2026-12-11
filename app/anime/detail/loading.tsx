import AnimeDetailSkeleton from "@/features/anime/components/AnimeDetailSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <AnimeDetailSkeleton />
    </>
  );
}
