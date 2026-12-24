import { useEffect, type RefObject } from "react";

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

/** Runs once now, then once per frame while the page scrolls or resizes. */
export function onScroll(run: () => void): () => void {
  let raf = 0;
  const ask = () => {
    raf ||= requestAnimationFrame(() => {
      raf = 0;
      run();
    });
  };
  ask();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("scroll", ask);
    window.removeEventListener("resize", ask);
  };
}

/** Calls back with the element's box on every scrolled frame. Never under reduced motion. */
export function useScrollFrame(ref: RefObject<HTMLElement | null>, onFrame: (el: HTMLElement, box: DOMRect) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    return onScroll(() => onFrame(el, el.getBoundingClientRect()));
  }, [ref, onFrame]);
}

/** The parts of the page marked data-stop="Name", in order. */
export const stops = () => [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => ({ el, name: el.dataset.stop!, top: el.getBoundingClientRect().top + window.scrollY }));

/** Sends one ring through the current, from the middle of the screen. */
export const splash = () => window.dispatchEvent(new Event("splash"));
