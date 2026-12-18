import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "@/features/search";
import SearchSkeleton from "@/features/search/components/SearchSkeleton";

export const metadata: Metadata = {
  title: "Search",
  description: "Search for your favorite movies and TV shows on Binge Cloud.",
};

const page = () => {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <Search />
    </Suspense>
  );
};

export default page;
