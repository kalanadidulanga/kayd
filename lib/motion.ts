import { useEffect, type RefObject } from "react";

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls back with the element's box on every scrolled frame. Never under reduced motion. */
export function useScrollFrame(ref: RefObject<HTMLElement | null>, onFrame: (el: HTMLElement, box: DOMRect) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      onFrame(el, el.getBoundingClientRect());
    };
    const ask = () => {
      raf ||= requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [ref, onFrame]);
}
