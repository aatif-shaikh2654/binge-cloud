import { PersonFilmographySkeleton } from "@/features/media/components/PersonFilmography";
import { Skeleton } from "@/shared/components/ui/skeleton";
import React from "react";

const INFO_LABELS = ["Known For", "Born", "Birth Place", "Popularity"];

/** Matches PersonDetails: profile band (photo, name, facts), biography and filmography. */
const PersonDetailsSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <section className="border-b border-border bg-card">
        <div className="px-6 lg:px-20 py-8 md:py-12 flex flex-col sm:flex-row sm:items-end gap-6 md:gap-10">
          <Skeleton className="w-32 sm:w-40 md:w-52 aspect-2/3 shrink-0 rounded-xl" />

          <div className="flex-1 min-w-0 flex flex-col gap-6">
            <div className="h-9 md:h-12 flex items-center">
              <Skeleton className="h-7 md:h-10 w-3/4 max-w-md rounded-md" />
            </div>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4 border-t border-border pt-5">
              {INFO_LABELS.map((label) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
                  <dd className="mt-1 h-5 md:h-6 flex items-center">
                    <Skeleton className="h-3.5 md:h-4 w-28 rounded" />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="px-6 lg:px-20 pt-10 flex flex-col gap-14">
        <section className="flex flex-col gap-4 max-w-4xl">
          <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
            Biography
          </h2>
          <div className="flex flex-col gap-[9px] md:gap-[10px] py-1">
            {["w-full", "w-full", "w-11/12", "w-full", "w-3/5"].map((width, i) => (
              <Skeleton key={i} className={`h-3.5 md:h-4 rounded ${width}`} />
            ))}
          </div>
        </section>

        <PersonFilmographySkeleton />
      </div>
    </div>
  );
};

export default PersonDetailsSkeleton;
