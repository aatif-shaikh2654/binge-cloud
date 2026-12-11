"use client";

import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

const NotFound = () => {
  return (
    <div className="flex min-h-[80vh] w-full flex-1 items-center justify-center bg-background px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-muted text-primary">
          <Compass className="size-7" aria-hidden />
        </span>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-muted-foreground">Error 404</p>
          <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl">
            Page not found
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-foreground px-6 text-sm font-bold text-background transition-colors hover:bg-foreground/85"
          >
            Go home
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-muted px-5 text-sm font-semibold text-foreground transition-colors hover:bg-foreground/10 cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            Go back
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
