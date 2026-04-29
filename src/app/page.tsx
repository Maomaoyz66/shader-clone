"use client";

import dynamic from "next/dynamic";
import SmoothScroll from "@/components/SmoothScroll";
import TopNav from "@/components/TopNav";
import ContactFooter from "@/components/ContactFooter";
import A11yOverlay from "@/components/A11yOverlay";
import CarouselControls from "@/components/CarouselControls";
import BootScreen from "@/components/BootScreen";

const SceneCanvas = dynamic(() => import("@/components/three/SceneCanvas"), {
  ssr: false,
});
const CustomCursor = dynamic(() => import("@/components/CustomCursor"), {
  ssr: false,
});

export default function Page() {
  return (
    <>
      <SmoothScroll>
        <div
          id="scroll-container"
          className="lenis touch-pan-y overflow-y-auto overflow-x-hidden overscroll-none fixed inset-0 z-50 w-screen"
          tabIndex={-1}
        >
          <div
            id="main-content"
            className="h-canvas-svh w-screen-svw pointer-events-none"
          />
        </div>
      </SmoothScroll>
      <SceneCanvas />
      <TopNav />
      <ContactFooter />
      <A11yOverlay />
      <CarouselControls />
      <CustomCursor />
      <BootScreen />
    </>
  );
}
