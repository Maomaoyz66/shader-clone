"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { useScrollStore } from "@/stores/scroll-store";

type Props = { children: ReactNode };

function hashForProgress(p: number): string {
  if (p >= 0.44) return "#contact";
  if (p >= 0.08) return "#about-us";
  if (p >= 0.04) return "#selected-work";
  return "";
}

export default function SmoothScroll({ children }: Props) {
  const setLenis = useScrollStore((s) => s.setLenis);
  const setProgress = useScrollStore((s) => s.setProgress);
  const setVelocity = useScrollStore((s) => s.setVelocity);

  useEffect(() => {
    const wrapper = document.getElementById("scroll-container");
    if (!wrapper) return;

    const lenis = new Lenis({
      autoRaf: false,
      wrapper,
      content: wrapper.firstElementChild as HTMLElement,
      syncTouch: true,
      syncTouchLerp: 0.05,
      touchMultiplier: 1,
    });

    setLenis(lenis);

    const onScroll = (e: { scroll: number; velocity: number }) => {
      const max = wrapper.scrollHeight - wrapper.clientHeight;
      const progress = max > 0 ? e.scroll / max : 0;
      setProgress(progress);
      setVelocity(e.velocity);
    };
    lenis.on("scroll", onScroll);

    let rafId = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      setLenis(null);
    };
  }, [setLenis, setProgress, setVelocity]);

  // batch11 11.2: URL-hash sync — write `#hero / #selected-work / #about-us /
  // #contact` from scrollProgress via history.replaceState (no jump, no Lenis
  // conflict).
  useEffect(() => {
    const apply = (p: number) => {
      const target = hashForProgress(p);
      const current = window.location.hash;
      if (current === target) return;
      const path = window.location.pathname + window.location.search;
      window.history.replaceState(null, "", target ? path + target : path);
    };
    apply(useScrollStore.getState().scrollProgress);
    const unsubscribe = useScrollStore.subscribe((state, prev) => {
      if (state.scrollProgress === prev.scrollProgress) return;
      apply(state.scrollProgress);
    });
    return unsubscribe;
  }, []);

  return <>{children}</>;
}
