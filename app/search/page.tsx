import type { Metadata } from "next";
import { Search } from "@/features/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search for your favorite movies and TV shows on Binge Cloud.",
};

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) => {
  const { q } = await searchParams;
  const initialQuery = typeof q === "string" ? q : "";
  // Keyed so opening /search?q=... from the command palette resets the input
  return <Search key={initialQuery} initialQuery={initialQuery} />;
};

export default page;
