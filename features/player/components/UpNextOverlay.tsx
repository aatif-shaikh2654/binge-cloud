"use client";

import { Button } from "@/shared/components/ui/button";
import { Play, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

interface UpNextOverlayProps {
  visible: boolean;
  label: string;
  title?: string;
  countdownSeconds?: number;
  onPlayNow: () => void;
  onDismiss: () => void;
}

const UpNextOverlayCard: React.FC<Omit<UpNextOverlayProps, "visible">> = ({
  label,
  title,
  countdownSeconds = 10,
  onPlayNow,
  onDismiss,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(countdownSeconds);
  const onPlayNowRef = useRef(onPlayNow);
  useEffect(() => {
    onPlayNowRef.current = onPlayNow;
  });

  // Navigate from an effect, not a state updater: React may run updaters twice
  useEffect(() => {
    if (secondsLeft <= 0) {
      onPlayNowRef.current();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const progress = ((countdownSeconds - secondsLeft) / countdownSeconds) * 100;

  return (
    <div className="fixed bottom-20 right-4 sm:right-6 z-150 w-[calc(100vw-2rem)] max-w-[300px] sm:max-w-none sm:w-[340px] bg-zinc-950/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">
              Up Next in {secondsLeft}s
            </p>
            <p className="text-sm font-black text-white tracking-tight truncate">
              {label}
            </p>
            {title && (
              <p className="text-xs font-medium text-white/50 truncate">
                {title}
              </p>
            )}
          </div>
          <button
            onClick={onDismiss}
            aria-label="Cancel auto-play"
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="premiumBlue"
            size="sm"
            onClick={onPlayNow}
            className="flex-1 h-9 gap-1.5 text-xs uppercase tracking-wider font-black"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Play Now
          </Button>
          <Button
            variant="glass"
            size="sm"
            onClick={onDismiss}
            className="h-9 px-3 text-xs font-bold"
          >
            Cancel
          </Button>
        </div>
      </div>

      {/* Countdown progress bar */}
      <div className="h-1 w-full bg-white/10">
        <div
          className="h-full bg-blue-600 transition-all duration-1000 ease-linear"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
};

/**
 * Floating Up Next countdown card rendered near the end of an episode.
 */
const UpNextOverlay: React.FC<UpNextOverlayProps> = ({
  visible,
  ...rest
}) => {
  if (!visible) return null;
  return <UpNextOverlayCard {...rest} />;
};

export default UpNextOverlay;
