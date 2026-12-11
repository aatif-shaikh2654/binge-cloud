"use client";

import { ANIME_SERVERS, type AnimeServer } from "@/features/anime/constants/anime";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { cn } from "@/shared/lib/utils";
import { Check, Server } from "lucide-react";
import React, { useState } from "react";

interface AnimeServerSwitcherProps {
  currentServer: AnimeServer;
  onServerChange: (server: AnimeServer) => void;
}

const AnimeServerSwitcher: React.FC<AnimeServerSwitcherProps> = ({
  currentServer,
  onServerChange,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        title="Change server"
        className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3.5 transition-colors hover:bg-white/10 cursor-pointer text-foreground"
      >
        <Server className="size-4 text-muted-foreground" />
        <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold">
          {currentServer.name}
          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold uppercase text-muted-foreground">
            {currentServer.lang}
          </span>
        </span>
      </PopoverTrigger>
      <PopoverContent className="dark max-h-[min(70vh,520px)] w-[min(360px,calc(100vw-24px))]">
        <div className="flex shrink-0 flex-col gap-1 border-b border-white/10 p-4">
          <PopoverTitle>Servers</PopoverTitle>
          <PopoverDescription>
            Pick a server and language. If a stream won&apos;t load, try another one.
          </PopoverDescription>
        </div>

        <ScrollArea className="flex min-h-0 flex-1 flex-col">
          <ul className="flex flex-col gap-2 p-3">
            {ANIME_SERVERS.map((server) => {
              const isActive = currentServer.id === server.id;
              return (
                <li key={server.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onServerChange(server);
                      setOpen(false);
                    }}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer",
                      isActive
                        ? "border-primary bg-muted"
                        : "border-border bg-card hover:bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg",
                        isActive ? "bg-primary text-white" : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Server className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">
                          {server.name}
                        </span>
                          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-bold uppercase text-muted-foreground">
                            {server.lang}
                          </span>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {isActive ? "Now playing" : "Switch to this server"}
                      </span>
                    </span>
                    {isActive && <Check className="size-5 shrink-0 text-primary" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default AnimeServerSwitcher;
