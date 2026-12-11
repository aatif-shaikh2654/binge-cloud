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
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-150 flex items-center gap-3 px-4 py-2.5 bg-zinc-950/95 backdrop-blur-xl border border-white/15 rounded-full shadow-[0_15px_40px_rgba(0,0,0,0.8)] animate-in fade-in slide-in-from-bottom-3 duration-300">
      <span className="text-xs font-semibold text-white/70 whitespace-nowrap">
        Stream taking a while?
      </span>
      <button
        onClick={onSwitchNextServer}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer active:scale-95"
      >
        <RefreshCw className="w-3 h-3" />
        Try {nextServerName}
      </button>
      <button
        onClick={() => setDismissedKey(serverKey)}
        aria-label="Dismiss slow stream notice"
        className="p-1 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default SlowStreamPrompt;
