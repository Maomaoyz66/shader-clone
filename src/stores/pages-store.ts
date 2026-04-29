import { create } from "zustand";

export type PageType = "main" | "project" | "accessibility-statement";

type PagesState = {
  page: PageType;
  initialTransitionDone: boolean;
  setPage: (page: PageType) => void;
  completeInitialTransition: () => void;
};

export const usePagesStore = create<PagesState>((set) => ({
  page: "main",
  initialTransitionDone: false,
  setPage: (page) => set({ page }),
  completeInitialTransition: () => set({ initialTransitionDone: true }),
}));
