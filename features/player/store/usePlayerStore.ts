import { create } from "zustand";
import { persist } from "zustand/middleware";

interface PlayerState {
  isMuted: boolean;
  setIsMuted: (isMuted: boolean) => void;
  toggleMuted: () => void;
  preferredServerId: string | null;
  setPreferredServerId: (serverId: string) => void;
  preferredAnimeServerId: string | null;
  setPreferredAnimeServerId: (serverId: string) => void;
  autoPlayNext: boolean;
  setAutoPlayNext: (autoPlayNext: boolean) => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set) => ({
      isMuted: true,
      setIsMuted: (isMuted) => set({ isMuted }),
      toggleMuted: () => set((state) => ({ isMuted: !state.isMuted })),
      preferredServerId: null,
      setPreferredServerId: (preferredServerId) => set({ preferredServerId }),
      preferredAnimeServerId: null,
      setPreferredAnimeServerId: (preferredAnimeServerId) =>
        set({ preferredAnimeServerId }),
      autoPlayNext: true,
      setAutoPlayNext: (autoPlayNext) => set({ autoPlayNext }),
    }),
    {
      name: "player-settings",
    }
  )
);
