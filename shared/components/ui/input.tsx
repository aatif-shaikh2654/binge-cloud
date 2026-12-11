import { cn } from "@/shared/lib/utils";
import * as React from "react";

export interface InputProps extends React.ComponentProps<"input"> {
  icon?: React.ReactNode;
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", icon, label, error, id, rightElement, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={id}
            className="text-xs font-semibold tracking-wide text-muted-foreground"
          >
            {label}
          </label>
        )}
        <div className="group/input relative">
          {icon && (
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within/input:text-primary flex items-center justify-center pointer-events-none">
              {icon}
            </span>
          )}
          <input
            type={type}
            className={cn(
              "h-12 w-full rounded-xl border border-border bg-background/60 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-all",
              "focus-visible:border-primary focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-primary/15",
              "disabled:cursor-not-allowed disabled:opacity-50",
              icon ? "pl-11" : "pl-4",
              rightElement ? "pr-12" : "pr-4",
              error
                ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
                : "hover:border-foreground/30",
              className,
            )}
            id={id}
            ref={ref}
            aria-invalid={error ? true : undefined}
            {...props}
          />
          {rightElement && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center z-10">
              {rightElement}
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export { Input };
