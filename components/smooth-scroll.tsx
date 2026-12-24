"use client";

import { useEffect } from "react";

import { calm } from "@/lib/motion";

/** Smooth wheel scrolling. Touch screens have their own, so they never download it. */
export function SmoothScroll() {
  useEffect(() => {
    if (calm()) return;
    if (!matchMedia("(pointer: fine)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({ autoRaf: true, lerp: 0.14, anchors: { offset: -72 } });
      stop = () => lenis.destroy();
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return null;
}
