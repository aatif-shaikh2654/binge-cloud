import DetailSkeleton from "@/features/media/components/DetailSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <DetailSkeleton />
    </>
  );
}
