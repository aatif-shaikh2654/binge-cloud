import { cn } from "@/shared/lib/utils";
import React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

const PageHeader = ({
  title,
  description,
  children,
  className,
}: PageHeaderProps) => {
  return (
    <div className={cn("px-6 lg:px-20", className)}>
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-2xl md:text-4xl font-black tracking-tight text-foreground">
          {title}
        </h1>
        {children && <div className="shrink-0">{children}</div>}
      </div>
      {description && (
        <p className="mt-2 text-sm md:text-base text-muted-foreground font-medium max-w-3xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

export default PageHeader;
