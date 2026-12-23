"use client";

import Lenis from "lenis";
import { useEffect } from "react";

import { calm } from "@/lib/motion";

export function SmoothScroll() {
  useEffect(() => {
    if (calm()) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.14, anchors: { offset: -72 } });
    return () => lenis.destroy();
  }, []);
  return null;
}
