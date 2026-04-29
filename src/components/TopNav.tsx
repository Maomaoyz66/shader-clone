"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useScrollStore } from "@/stores/scroll-store";

const LINKS = [
  { label: "Home", href: "#hero" },
  { label: "Selected Work", href: "#selected-work" },
  { label: "About Us", href: "#about-us" },
  { label: "Contact", href: "#contact" },
];

const LIGHT = "#FCF9F3";
const DARK = "#1a0d0d";

function lerpHex(a: string, b: string, t: number): string {
  const ax = parseInt(a.slice(1), 16);
  const bx = parseInt(b.slice(1), 16);
  const ar = (ax >> 16) & 0xff,
    ag = (ax >> 8) & 0xff,
    ab = ax & 0xff;
  const br = (bx >> 16) & 0xff,
    bg = (bx >> 8) & 0xff,
    bb = bx & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function navColor(p: number): string {
  if (p < 0.1) return LIGHT;
  if (p < 0.18) return lerpHex(LIGHT, DARK, (p - 0.1) / 0.08);
  if (p < 0.4) return DARK;
  if (p < 0.46) return lerpHex(DARK, LIGHT, (p - 0.4) / 0.06);
  return LIGHT;
}

function darkness(p: number): number {
  // 0 = full light, 1 = full dark
  if (p < 0.1) return 0;
  if (p < 0.18) return (p - 0.1) / 0.08;
  if (p < 0.4) return 1;
  if (p < 0.46) return 1 - (p - 0.4) / 0.06;
  return 0;
}

export default function TopNav() {
  const [color, setColor] = useState<string>(LIGHT);
  const [iconDark, setIconDark] = useState<boolean>(false);

  useEffect(() => {
    const apply = (p: number) => {
      setColor(navColor(p));
      setIconDark(darkness(p) > 0.5);
    };
    const unsubscribe = useScrollStore.subscribe((state, prev) => {
      if (state.scrollProgress === prev.scrollProgress) return;
      apply(state.scrollProgress);
    });
    apply(useScrollStore.getState().scrollProgress);
    return unsubscribe;
  }, []);

  return (
    <nav
      aria-label="Primary"
      className="fixed top-0 left-0 right-0 z-[55] pointer-events-none"
      style={{ color }}
    >
      <div
        className={`pointer-events-auto flex items-center justify-between px-8 py-5 font-serif backdrop-blur-md transition-colors ${
          iconDark ? "bg-white/10" : "bg-black/10"
        }`}
      >
        <a
          href="#"
          aria-label="Shader — Home"
          className="font-semibold italic text-[1.4rem] tracking-tight"
        >
          SHADER
        </a>

        <ul className="flex items-center gap-9 font-medium text-[0.95rem]">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="underline underline-offset-[6px] decoration-[1px] hover:opacity-80 transition-opacity"
                style={{ textDecorationColor: "currentColor" }}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="https://cal.com/simon-hedlund-kglzne"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 font-medium text-[0.95rem] hover:opacity-80 transition-opacity"
        >
          <Image
            src={iconDark ? "/textures/icons/old_phone_dark.svg" : "/textures/icons/old_phone.svg"}
            alt=""
            width={22}
            height={22}
          />
          <span
            className="underline underline-offset-[6px] decoration-[1px]"
            style={{ textDecorationColor: "currentColor" }}
          >
            Book a call
          </span>
        </a>
      </div>
    </nav>
  );
}
