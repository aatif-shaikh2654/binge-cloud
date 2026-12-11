import { PersonFilmographySkeleton } from "@/features/media/components/PersonFilmography";
import { Skeleton } from "@/shared/components/ui/skeleton";
import React from "react";

const INFO_LABELS = ["Known For", "Born", "Birth Place", "Popularity"];

/** Matches PersonDetails: avatar, name, biography, personal info and filmography. */
const PersonDetailsSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-white relative pb-20">
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 pt-20 md:pt-36 space-y-16">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-16 items-start">
          {/* Avatar */}
          <div className="w-full md:w-[300px] shrink-0 flex flex-col items-start gap-6">
            <Skeleton className="aspect-3/4 w-64 md:w-full rounded-2xl border-2 border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)]" />
          </div>

          <div className="flex-1 space-y-8 w-full">
            {/* PersonBio */}
            <div className="space-y-6">
              <div className="h-[47px] md:h-[78px] lg:h-[94px] flex items-center">
                <Skeleton className="h-9 md:h-14 lg:h-16 w-3/4 max-w-xl rounded-xl" />
              </div>

              <div className="border-t border-white/10 pt-6 space-y-4">
                <h2 className="text-xl font-extrabold tracking-tight">
                  Biography
                </h2>
                <div className="space-y-[9px] md:space-y-[10px] py-1">
                  {["w-full", "w-full", "w-11/12", "w-full", "w-3/5"].map(
                    (width, i) => (
                      <Skeleton
                        key={i}
                        className={`h-3.5 md:h-4 rounded ${width}`}
                      />
                    ),
                  )}
                </div>
              </div>
            </div>

            {/* PersonalInfo */}
            <div className="border-t border-white/10 pt-8 space-y-4">
              <h2 className="text-xl font-extrabold tracking-tight">
                Personal Info
              </h2>
              <div className="flex flex-wrap gap-x-12 gap-y-6 pt-2">
                {INFO_LABELS.map((label) => (
                  <div key={label} className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-blue-500">
                      {label}
                    </span>
                    <Skeleton className="h-4 w-24 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <PersonFilmographySkeleton />
      </div>
    </div>
  );
};

export default PersonDetailsSkeleton;
