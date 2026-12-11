"use client";

import { cn } from "@/shared/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface PersonBioProps {
  name: string;
  biographyParagraphs: string[];
}

export default function PersonBio({
  name,
  biographyParagraphs,
}: PersonBioProps) {
  const [isBioExpanded, setIsBioExpanded] = useState(false);
  const [needsReadMore, setNeedsReadMore] = useState(false);
  const bioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isBioExpanded) return;

    const checkOverflow = () => {
      if (bioRef.current) {
        setNeedsReadMore(
          bioRef.current.scrollHeight > bioRef.current.clientHeight,
        );
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [isBioExpanded, biographyParagraphs]);

  return (
    <section className="flex flex-col gap-4 max-w-4xl">
      <h2 className="text-xl md:text-2xl font-black tracking-tight text-foreground">
        Biography
      </h2>
      {biographyParagraphs.length > 0 ? (
        <div className="flex flex-col items-start gap-3">
          <div
            ref={bioRef}
            className={cn(
              "text-sm md:text-base text-muted-foreground font-medium leading-relaxed space-y-4",
              !isBioExpanded && "line-clamp-5 overflow-hidden",
            )}
          >
            {biographyParagraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {needsReadMore && (
            <button
              type="button"
              onClick={() => setIsBioExpanded(!isBioExpanded)}
              aria-expanded={isBioExpanded}
              className="h-9 px-3 -ml-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              {isBioExpanded ? (
                <>
                  Show less <ChevronUp className="size-4" />
                </>
              ) : (
                <>
                  Read more <ChevronDown className="size-4" />
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        <p className="text-sm md:text-base text-muted-foreground">
          We don&apos;t have a biography for {name} yet.
        </p>
      )}
    </section>
  );
}
