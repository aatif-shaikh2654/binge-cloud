import type { Metadata } from "next";
import { Search } from "@/features/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search for your favorite movies and TV shows on Binge Cloud.",
};

const page = async ({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string | string[];
    type?: string | string[];
    genres?: string | string[];
  }>;
}) => {
  const { q, type, genres } = await searchParams;
  const initialQuery = typeof q === "string" ? q : "";
  const initialType =
    type === "movie" || type === "tv" || type === "anime" ? type : "all";
  const initialGenres =
    typeof genres === "string" ? genres.split(",").filter(Boolean) : [];
  // Keyed so opening /search?q=...&type=... from the command palette resets the input and tab
  return (
    <Search
      key={`${initialType}:${initialQuery}:${initialGenres.join(",")}`}
      initialQuery={initialQuery}
      initialType={initialType}
      initialGenres={initialGenres}
    />
  );
};

export default page;
