import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import React from "react";

interface GenreBadgeProps {
  name: string;
  href?: string;
  className?: string;
}

export const GenreBadge: React.FC<GenreBadgeProps> = ({
  name,
  href,
  className,
}) => {
  const baseStyle =
    "inline-flex items-center justify-center text-xs font-semibold px-2 py-0.5 rounded-md transition-colors duration-200 select-none";

  const normalStyle =
    "bg-muted text-foreground/80";

  const interactiveStyle =
    "hover:bg-foreground hover:text-background cursor-pointer";

  if (href) {
    return (
      <Link
        href={href}
        className={cn(baseStyle, normalStyle, interactiveStyle, className)}
      >
        {name}
      </Link>
    );
  }

  return (
    <span className={cn(baseStyle, normalStyle, className)}>
      {name}
    </span>
  );
};

export default GenreBadge;
