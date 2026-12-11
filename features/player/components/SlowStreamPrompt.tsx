"use client";

import { RefreshCw, X } from "lucide-react";
import React, { useEffect, useState } from "react";

interface SlowStreamPromptProps {
  isLoaded: boolean;
  serverKey: string;
  nextServerName: string;
  onSwitchNextServer: () => void;
  delayMs?: number;
}

/**
 * Displays a 1-click fallback prompt if an embed server takes too long to initialize.
 */
const SlowStreamPrompt: React.FC<SlowStreamPromptProps> = ({
  isLoaded,
  serverKey,
  nextServerName,
  onSwitchNextServer,
  delayMs = 9000,
}) => {
  const [timedOutKey, setTimedOutKey] = useState<string | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded) return;

    const timer = setTimeout(() => {
      setTimedOutKey(serverKey);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [isLoaded, serverKey, delayMs]);

  if (isLoaded || timedOutKey !== serverKey || dismissedKey === serverKey) {
    return null;
  }

  return (
    <div
      role="status"
      className="dark fixed bottom-20 left-1/2 -translate-x-1/2 z-150 flex w-max max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-border bg-popover py-2 pr-2 pl-4 text-popover-foreground shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-300"
    >
      <span className="text-sm font-medium text-muted-foreground">
        Stream taking a while?
      </span>
      <button
        type="button"
        onClick={onSwitchNextServer}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 cursor-pointer"
      >
        <RefreshCw className="size-4" />
        Try {nextServerName}
      </button>
      <button
        type="button"
        onClick={() => setDismissedKey(serverKey)}
        aria-label="Dismiss slow stream notice"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
      >
        <X className="size-4" />
      </button>
    </div>
  );
};

export default SlowStreamPrompt;
