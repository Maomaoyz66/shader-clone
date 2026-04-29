"use client";

import Image from "next/image";
import { useScrollStore } from "@/stores/scroll-store";
import { useCarouselStore } from "@/stores/carousel-store";
import { PROJECTS } from "@/config/projects";

export default function CarouselControls() {
  const progress = useScrollStore((s) => s.scrollProgress);
  const next = useCarouselStore((s) => s.next);
  const prev = useCarouselStore((s) => s.prev);
  const index = useCarouselStore((s) => s.index);

  const inZone = progress >= 0.04 && progress < 0.08;
  const opacity = inZone ? 1 : 0;
  const pointerEvents = inZone ? "auto" : "none";

  const current = PROJECTS[index];

  return (
    <div
      style={{ opacity, pointerEvents }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-6 transition-opacity duration-300"
      aria-hidden={!inZone}
    >
      <button
        type="button"
        onClick={prev}
        aria-label="Previous project"
        className="size-10 grid place-items-center hover:scale-110 transition-transform"
      >
        <Image
          src="/textures/icons/arrow_right_white.svg"
          alt=""
          width={32}
          height={32}
          className="-scale-x-100"
        />
      </button>
      <span className="text-foreground text-sm tabular-nums min-w-[120px] text-center">
        {String(index + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
        <br />
        <span className="opacity-70 text-xs">{current.title}</span>
      </span>
      <button
        type="button"
        onClick={next}
        aria-label="Next project"
        className="size-10 grid place-items-center hover:scale-110 transition-transform"
      >
        <Image
          src="/textures/icons/arrow_right_white.svg"
          alt=""
          width={32}
          height={32}
        />
      </button>
    </div>
  );
}
