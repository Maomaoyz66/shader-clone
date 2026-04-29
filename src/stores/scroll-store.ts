import { create } from "zustand";
import type Lenis from "lenis";

type ScrollState = {
  lenis: Lenis | null;
  scrollProgress: number;
  scrollVelocity: number;
  setLenis: (lenis: Lenis | null) => void;
  setProgress: (progress: number) => void;
  setVelocity: (velocity: number) => void;
};

export const useScrollStore = create<ScrollState>((set) => ({
  lenis: null,
  scrollProgress: 0,
  scrollVelocity: 0,
  setLenis: (lenis) => set({ lenis }),
  setProgress: (scrollProgress) => set({ scrollProgress }),
  setVelocity: (scrollVelocity) => set({ scrollVelocity }),
}));
