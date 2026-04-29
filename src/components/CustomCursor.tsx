"use client";

import { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  // Lazy initializer runs once on the client-side first render — does NOT
  // trigger a setState-in-effect lint error.
  const [enabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !window.matchMedia("(hover: none)").matches;
  });

  useEffect(() => {
    if (!enabled) return;

    let x = 0;
    let y = 0;
    let raf = 0;
    let dirty = false;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      dirty = true;
    };

    const tick = () => {
      if (dirty && ref.current) {
        ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        dirty = false;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="fixed top-0 left-0 z-[70] pointer-events-none -translate-x-1/2 -translate-y-1/2 will-change-transform"
      style={{ width: 32, height: 32 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/textures/icons/pointing_hand_light.svg"
        alt=""
        width={32}
        height={32}
        draggable={false}
      />
    </div>
  );
}
