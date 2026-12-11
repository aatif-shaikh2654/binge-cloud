import SearchSkeleton from "@/features/search/components/SearchSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <SearchSkeleton />
    </>
  );
}
