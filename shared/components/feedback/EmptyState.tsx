import { cn } from "@/shared/lib/utils";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

type EmptyStateAction =
  | { label: string; href: string; onClick?: never }
  | { label: string; onClick: () => void; href?: never };

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: EmptyStateAction;
  /** "page" for a whole empty screen, "inline" for an empty section or panel */
  size?: "page" | "inline";
  className?: string;
}

const actionClass =
  "inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer";

/** Solid, readable empty state used across lists, search, history and modals. */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  size = "page",
  className,
}: EmptyStateProps) {
  const isPage = size === "page";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        isPage ? "py-24 gap-5" : "py-14 gap-4",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl bg-muted text-primary",
          isPage ? "size-16" : "size-12",
        )}
      >
        <Icon className={isPage ? "size-7" : "size-5"} aria-hidden />
      </div>
      <div className="flex flex-col gap-1.5 max-w-md">
        <h2
          className={cn(
            "font-black tracking-tight text-foreground",
            isPage ? "text-2xl md:text-3xl" : "text-lg",
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm md:text-base text-muted-foreground font-medium leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action &&
        (action.href ? (
          <Link href={action.href} className={cn(actionClass, "mt-1")}>
            {action.label}
          </Link>
        ) : (
          <button type="button" onClick={action.onClick} className={cn(actionClass, "mt-1")}>
            {action.label}
          </button>
        ))}
    </div>
  );
}
