"use client";

import { Button } from "@/shared/components/ui/button";
import { AlertCircle, Home, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string; statusCode?: number; message?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application Error:", error);
  }, [error]);

  let errorMessage = "Something went wrong while fetching the data.";

  try {
    // If the error message is a JSON string from our API service
    if (error.message && error.message.startsWith("{")) {
      const parsed = JSON.parse(error.message);
      if (parsed.message) {
        errorMessage = parsed.message;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e: unknown) {
    if (error.message) {
      errorMessage = error.message;
    }
  }

  // Hide ECONNRESET and timeout errors behind a friendlier message
  if (errorMessage.includes("ECONNRESET") || errorMessage.includes("timeout")) {
    errorMessage =
      "The server took too long to respond or the connection was lost. Please try again.";
  }

  return (
    <div className="flex min-h-[80vh] w-full flex-1 items-center justify-center bg-background px-6 py-16">
      <div className="flex max-w-lg flex-col items-center gap-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-7" aria-hidden />
        </span>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl">
            Something went wrong
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            We couldn&apos;t load this page. It&apos;s usually temporary, so
            try again in a moment.
          </p>
        </div>

        {errorMessage && (
          <p className="w-full rounded-lg border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground break-words">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button
            onClick={() => reset()}
            variant="premium"
            className="h-11 gap-2 px-6 text-sm"
          >
            <RefreshCcw className="size-4" />
            Try again
          </Button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-muted px-6 text-sm font-semibold text-foreground transition-colors hover:bg-foreground/10"
          >
            <Home className="size-4" />
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
