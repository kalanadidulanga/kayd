"use client";

import { useCallback, useRef } from "react";

import { useScrollFrame } from "@/lib/motion";

/** One copy in the book. It widens its title on arrival and tilts away as the next one covers it. */
export function Sheet({ tone, children }: { tone: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const frame = useCallback((el: HTMLElement, box: DOMRect) => {
    if (box.top < window.innerHeight * 0.55) el.dataset.seen = "";
    const after = el.nextElementSibling?.getBoundingClientRect();
    if (after) el.style.setProperty("--p", String(Math.min(1, Math.max(0, 1 - (after.top - 56) / (window.innerHeight - 56)))));
  }, []);
  useScrollFrame(ref, frame);
  return (
    <article ref={ref} className={`sheet ${tone}`}>
      {children}
    </article>
  );
}
