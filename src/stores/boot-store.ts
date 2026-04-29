import { create } from "zustand";

type BootState = {
  ready: boolean;
  setReady: (ready: boolean) => void;
};

export const useBootStore = create<BootState>((set) => ({
  ready: false,
  setReady: (ready) => set({ ready }),
}));
