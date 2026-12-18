"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export type QueryParamUpdates = Record<string, string | null | undefined>;

// Applies key updates to a URLSearchParams copy; null/undefined deletes the key.
export function buildQueryString(
  current: URLSearchParams | Readonly<URLSearchParams>,
  updates: QueryParamUpdates,
): string {
  const params = new URLSearchParams(current.toString());
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }
  return params.toString();
}

// Replaces URL query params via router.replace without scrolling, preserving unrelated params.
export function useQueryParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParams = useCallback(
    (updates: QueryParamUpdates) => {
      const qs = buildQueryString(searchParams, updates);
      const target = qs ? `${pathname}?${qs}` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { searchParams, updateParams };
}
