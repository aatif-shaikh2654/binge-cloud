import {
  getRecentSearches,
  saveRecentSearches,
} from "@/features/search/services/recentSearch.service";
import {
  normalizeRecentSearches,
  RECENT_SEARCHES_KEY,
} from "@/features/search/utils/recentSearches";
import { create } from "zustand";

const isLoggedIn = () =>
  typeof document !== "undefined" && document.cookie.includes("token=");

// Stored as a plain JSON array so lists saved before this store existed still load.
function readLocal(): string[] {
  try {
    const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? normalizeRecentSearches(parsed) : [];
  } catch {
    return [];
  }
}

function writeLocal(terms: string[]) {
  try {
    if (terms.length > 0) {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(terms));
    } else {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    }
  } catch {
    // Storage blocked (private mode, quota): keep the in-memory list only
  }
}

interface RecentSearchState {
  terms: string[];
  /** Reload from localStorage (picks up changes made in other tabs). */
  hydrate: () => void;
  add: (term: string) => void;
  remove: (term: string) => void;
  clear: () => void;
  /** Merge the account's list with this device's list after login. */
  syncWithAccount: () => Promise<void>;
  /** Forget this device's list without touching the account (logout). */
  reset: () => void;
}

export const useRecentSearchStore = create<RecentSearchState>()((set, get) => {
  const commit = (terms: string[], syncServer = true) => {
    set({ terms });
    writeLocal(terms);
    if (syncServer && isLoggedIn()) {
      saveRecentSearches(terms).catch(() => {
        /* the local list stays correct; the next login sync catches up */
      });
    }
  };

  return {
    terms: [],
    hydrate: () => set({ terms: readLocal() }),
    add: (term) => {
      const next = normalizeRecentSearches([term, ...get().terms]);
      if (next.join("\n") !== get().terms.join("\n")) commit(next);
    },
    remove: (term) =>
      commit(get().terms.filter((t) => t.toLowerCase() !== term.toLowerCase())),
    clear: () => commit([]),
    syncWithAccount: async () => {
      const local = readLocal();
      const account = await getRecentSearches();
      // This device's searches go first: they are the ones made just before logging in
      const merged = normalizeRecentSearches([...local, ...account]);
      commit(merged, merged.join("\n") !== account.join("\n"));
    },
    reset: () => commit([], false),
  };
});
