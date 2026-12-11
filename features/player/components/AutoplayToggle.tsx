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
      onClick={() => setAutoPlayNext(!autoPlayNext)}
      aria-pressed={autoPlayNext}
      title={autoPlayNext ? "Autoplay next episode: on" : "Autoplay next episode: off"}
      className={cn(
        "px-3 rounded-lg bg-black/90 border border-white/10 transition-all shadow-xl flex items-center gap-1.5 cursor-pointer active:scale-95 hover:bg-zinc-900 hover:border-blue-500/50",
        autoPlayNext ? "text-white" : "text-white/40",
        className,
      )}
    >
      <SkipForward
        className={cn("w-4 h-4", autoPlayNext ? "text-blue-400" : "text-white/40")}
      />
      <span className="hidden md:inline text-[10px] font-black uppercase tracking-widest">
        Autoplay {autoPlayNext ? "On" : "Off"}
      </span>
    </button>
  );
};

export default AutoplayToggle;
