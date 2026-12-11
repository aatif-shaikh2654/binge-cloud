import { HistoryGridSkeleton } from "@/features/history/components/HistoryGrid";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export default function Loading() {
  return (
    <main className="min-h-screen pt-8 md:pt-10 pb-16 px-6 lg:px-20 bg-background">
      <ScrollToTop />
      <HistoryGridSkeleton />
    </main>
  );
}
