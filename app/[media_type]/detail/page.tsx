import { getMediaDetails } from "@/features/media/services/all.service";
import { type MediaType } from "@/shared/types/common";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Detail } from "@/features/media";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ media_type: string }>;
  searchParams: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const [{ media_type }, { id }] = await Promise.all([params, searchParams]);

  const typeMap: Record<string, "movie" | "tv"> = { movie: "movie", tv: "tv" };
  const tmdbType = typeMap[media_type] || (media_type as "movie" | "tv");

  try {
    const details = await getMediaDetails(id, tmdbType);
    if (!details) return { title: "Detail" };
    return {
      title: details.title || details.name,
      description: details.overview,
      openGraph: {
        images: [
          `https://image.tmdb.org/t/p/w1280${details.backdrop_path || details.poster_path}`,
        ],
      },
    };
  } catch {
    return { title: "Detail" };
  }
}

export default async function DetailPage({ params, searchParams }: PageProps) {
  const [{ media_type }, { id }] = await Promise.all([params, searchParams]);

  if (!id) notFound();

  // Map route names to TMDB types
  const typeMap: Record<string, MediaType> = {
    movie: "movie",
    tv: "tv",
    trending: "movie",
  };

  const tmdbType = typeMap[media_type] || (media_type as MediaType);

  let details;
  try {
    details = await getMediaDetails(id, tmdbType);
  } catch (error) {
    console.error("Error loading detail page:", error);
    notFound();
  }

  return (
    <>
      <ScrollToTop scrollKey={`${tmdbType}:${id}`} />
      <Detail key={`${tmdbType}:${id}`} details={details} tmdbType={tmdbType} />
    </>
  );
}
