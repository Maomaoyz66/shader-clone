import { create } from "zustand";

type CarouselState = {
  index: number;
  count: number;
  setIndex: (i: number) => void;
  next: () => void;
  prev: () => void;
};

export const useCarouselStore = create<CarouselState>((set) => ({
  index: 0,
  count: 11,
  setIndex: (i) => set({ index: ((i % 11) + 11) % 11 }),
  next: () => set((s) => ({ index: (s.index + 1) % s.count })),
  prev: () => set((s) => ({ index: (s.index - 1 + s.count) % s.count })),
}));
