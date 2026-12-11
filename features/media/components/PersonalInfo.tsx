import { type TMDBPerson } from "@/features/media/types/tmdb";
import React from "react";

interface PersonalInfoProps {
  person: TMDBPerson;
  age: number | null;
  formatDate: (dateStr: string | null) => string;
}

/** Key facts shown in the person header band. */
export default function PersonalInfo({ person, age, formatDate }: PersonalInfoProps) {
  const facts: { label: string; value: React.ReactNode }[] = [
    { label: "Known For", value: person.known_for_department || "Acting" },
  ];

  if (person.birthday) {
    facts.push({
      label: "Born",
      value: `${formatDate(person.birthday)}${age && !person.deathday ? ` (age ${age})` : ""}`,
    });
  }
  if (person.place_of_birth) {
    facts.push({ label: "Birth Place", value: person.place_of_birth });
  }
  if (person.deathday) {
    facts.push({
      label: "Died",
      value: `${formatDate(person.deathday)}${age ? ` (age ${age})` : ""}`,
    });
  }
  if (person.popularity !== undefined) {
    facts.push({ label: "Popularity", value: person.popularity.toFixed(1) });
  }

  return (
    <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 border-t border-border pt-5">
      {facts.map((fact) => (
        <div key={fact.label} className="min-w-0">
          <dt className="text-xs font-semibold text-muted-foreground">{fact.label}</dt>
          <dd className="mt-1 text-sm md:text-base font-bold text-foreground leading-snug break-words">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
