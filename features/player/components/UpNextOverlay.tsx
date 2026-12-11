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
    <div
      role="status"
      className="dark fixed bottom-20 right-4 sm:right-6 z-150 w-[calc(100vw-2rem)] max-w-[340px] overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-xs font-semibold text-muted-foreground">
              Up next · playing in{" "}
              <span className="tabular-nums text-foreground">{secondsLeft}s</span>
            </p>
            <p className="truncate text-base font-black tracking-tight text-foreground">
              {label}
            </p>
            {title && (
              <p className="truncate text-sm text-muted-foreground">{title}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cancel auto-play"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            variant="playSecondary"
            onClick={onDismiss}
            className="h-10 px-4 text-sm"
          >
            Cancel
          </Button>
          <Button
            variant="play"
            onClick={onPlayNow}
            className="h-10 gap-1.5 px-4 text-sm"
          >
            <Play className="size-4 fill-current" />
            Play now
          </Button>
        </div>
      </div>

      {/* Countdown progress bar */}
      <div className="h-1 w-full bg-muted">
        <div
          className="h-full bg-primary transition-[width] duration-1000 ease-linear"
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
