"use client";

import { cn } from "@/shared/lib/utils";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

const BravePrompt = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isBrave, setIsBrave] = useState(true);

  useEffect(() => {
    const checkBrave = async () => {
      // Check if already dismissed
      const isDismissed = localStorage.getItem("brave-prompt-dismissed");
      if (isDismissed) return;

      const isBraveBrowser =
        (navigator.brave && (await navigator.brave.isBrave())) || false;

      setIsBrave(isBraveBrowser);

      if (!isBraveBrowser) {
        // Show after 1 seconds
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 1000);
        return () => clearTimeout(timer);
      }
    };

    checkBrave();
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("brave-prompt-dismissed", "true");
  };

  if (isBrave) return null;

  return (
    <div
      className={cn(
        "fixed bottom-20 lg:bottom-6 left-4 sm:left-6 z-300 w-[calc(100vw-2rem)] max-w-[360px] transition-all duration-500 ease-out",
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-6 opacity-0 pointer-events-none",
      )}
    >
      <div
        role="dialog"
        aria-labelledby="brave-prompt-title"
        className="flex flex-col gap-4 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-white p-2">
            <Image
              src="/brave-logo.png"
              alt=""
              width={28}
              height={28}
              className="object-contain"
            />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h4 id="brave-prompt-title" className="text-sm font-bold text-foreground">
              Watching works best in Brave
            </h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Its built-in blocker stops pop-up ads and redirects from video
              servers.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss"
            className="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleDismiss}
            className="h-9 rounded-lg bg-muted px-3 text-sm font-semibold text-foreground transition-colors hover:bg-foreground/10 cursor-pointer"
          >
            Not now
          </button>
          <a
            href="https://brave.com/download/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleDismiss}
            className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-bold text-white transition-colors hover:bg-blue-700"
          >
            Get Brave
          </a>
        </div>
      </div>
    </div>
  );
};

export default BravePrompt;
