import PersonDetailsSkeleton from "@/features/media/components/PersonDetailsSkeleton";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <>
      <ScrollToTop />
      <PersonDetailsSkeleton />
    </>
  );
}
