"use client";

import Link from "next/link";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-background border-t border-border px-6 lg:px-20 pt-8 pb-24 lg:pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="font-black text-lg tracking-tight text-foreground w-fit"
          aria-label="Binge Cloud home"
        >
          BINGE<span className="text-primary">CLOUD</span>
        </Link>

        <p className="text-sm text-muted-foreground">
          &copy; {currentYear} Binge Cloud.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
