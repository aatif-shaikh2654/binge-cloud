"use client";

import { TMDB_IMAGE_BASE_URL } from "@/features/media/constants/tmdb";
import { type TMDBPerson, type TMDBPersonCredits } from "@/features/media/types/tmdb";
import { User } from "lucide-react";
import Image from "next/image";
import { useMemo } from "react";
import PersonBio from "./PersonBio";
import PersonFilmography from "./PersonFilmography";
import PersonalInfo from "./PersonalInfo";
import { useQuery } from "@tanstack/react-query";
import { getPersonCredits } from "@/features/media/services/all.service";

interface PersonDetailsProps {
  person: TMDBPerson;
  credits?: TMDBPersonCredits;
}

export default function PersonDetails({ person, credits: initialCredits }: PersonDetailsProps) {
  const { data: credits, isLoading } = useQuery({
    queryKey: ["personCredits", person?.id],
    queryFn: () => getPersonCredits(person.id),
    initialData: initialCredits,
    enabled: !!person?.id,
  });
  // Compute Age
  const age = useMemo(() => {
    if (!person.birthday) return null;
    const birth = new Date(person.birthday);
    const end = person.deathday ? new Date(person.deathday) : new Date();
    let ageVal = end.getFullYear() - birth.getFullYear();
    const monthDiff = end.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && end.getDate() < birth.getDate())) {
      ageVal--;
    }
    return ageVal;
  }, [person.birthday, person.deathday]);

  // Format Date
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Format biography text with paragraph breaks
  const biographyParagraphs = useMemo(() => {
    if (!person.biography) return [];
    return person.biography
      .split("\n\n")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
  }, [person.biography]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* Profile band: photo, name and key facts */}
      <section className="border-b border-border bg-card">
        <div className="px-6 lg:px-20 py-8 md:py-12 flex flex-col sm:flex-row sm:items-end gap-6 md:gap-10">
          <div className="dark relative w-32 sm:w-40 md:w-52 aspect-2/3 shrink-0 rounded-xl overflow-hidden bg-muted shadow-sm">
            {person.profile_path ? (
              <Image
                src={`${TMDB_IMAGE_BASE_URL}/h632${person.profile_path}`}
                alt={person.name}
                fill
                sizes="(max-width: 640px) 128px, (max-width: 768px) 160px, 208px"
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="size-12 text-muted-foreground" aria-hidden />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-6">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-foreground">
              {person.name}
            </h1>
            <PersonalInfo person={person} age={age} formatDate={formatDate} />
          </div>
        </div>
      </section>

      <div className="px-6 lg:px-20 pt-10 flex flex-col gap-14">
        <PersonBio name={person.name} biographyParagraphs={biographyParagraphs} />
        <PersonFilmography credits={credits} isLoading={isLoading} />
      </div>
    </div>
  );
}
