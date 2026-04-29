"use client";

import { useEffect, useState } from "react";
import { useBootStore } from "@/stores/boot-store";

export default function BootScreen() {
  const ready = useBootStore((s) => s.ready);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setHidden(true), 800);
    return () => window.clearTimeout(t);
  }, [ready]);

  if (hidden) return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[100] bg-black transition-opacity duration-[800ms] ease-out"
      style={{ opacity: ready ? 0 : 1 }}
    >
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet="/textures/boot_screen_mobile.png"
        />
        <img
          src="/textures/boot_screen.png"
          alt=""
          className="w-full h-full object-cover"
          draggable={false}
        />
      </picture>
    </div>
  );
}
