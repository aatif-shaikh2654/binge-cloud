"use client";

import { usePlayerStore } from "@/features/player/store/usePlayerStore";
import { cn } from "@/shared/lib/utils";
import { SkipForward } from "lucide-react";
import React from "react";

/**
 * Turns the Up Next countdown and end-of-episode auto-advance on or off.
 */
const AutoplayToggle: React.FC<{ className?: string }> = ({ className }) => {
  const autoPlayNext = usePlayerStore((s) => s.autoPlayNext);
  const setAutoPlayNext = usePlayerStore((s) => s.setAutoPlayNext);

  return (
    <button
      type="button"
      onClick={() => setAutoPlayNext(!autoPlayNext)}
      aria-pressed={autoPlayNext}
      title={autoPlayNext ? "Autoplay next episode: on" : "Autoplay next episode: off"}
      className={cn(
        "flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3.5 transition-colors hover:bg-white/10 cursor-pointer",
        autoPlayNext ? "text-foreground" : "text-muted-foreground",
        className,
      )}
    >
      <SkipForward
        className={cn("size-4", autoPlayNext ? "text-primary" : "text-muted-foreground")}
      />
      <span className="hidden md:inline text-sm font-semibold">
        Autoplay {autoPlayNext ? "on" : "off"}
      </span>
    </button>
  );
};

export default AutoplayToggle;
