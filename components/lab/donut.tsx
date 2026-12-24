"use client";

import { useEffect, useRef } from "react";

import { calm } from "@/lib/motion";

const COLS = 62;
const ROWS = 30;
const SHADES = ".,-~:;=!*#$@";

/* Every angle the loops use, worked out once. */
const wave = (step: number) => {
  const n = Math.ceil(6.28 / step);
  return { n, sin: Float64Array.from({ length: n }, (_, k) => Math.sin(k * step)), cos: Float64Array.from({ length: n }, (_, k) => Math.cos(k * step)) };
};
const TUBE = wave(0.07);
const RING = wave(0.025);

/** The classic spinning donut: a torus, projected and shaded into characters. */
function donut(a: number, b: number): string {
  const out = Array<string>(COLS * ROWS).fill(" ");
  const depth = new Float32Array(COLS * ROWS);
  const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
  for (let j = 0; j < TUBE.n; j++) {
    const sj = TUBE.sin[j];
    const cj = TUBE.cos[j];
    for (let i = 0; i < RING.n; i++) {
      const si = RING.sin[i];
      const ci = RING.cos[i];
      const h = 0.75 * cj + 2.1;
      const d = 1 / (si * h * sa + 0.75 * sj * ca + 5);
      const t = si * h * ca - 0.75 * sj * sa;
      const x = Math.floor(COLS / 2 + 38 * d * (ci * h * cb - t * sb));
      const y = Math.floor(ROWS / 2 + 19 * d * (ci * h * sb + t * cb));
      const n = Math.floor(8 * ((sj * sa - si * cj * ca) * cb - si * cj * sa - sj * ca - ci * cj * sb));
      const at = x + COLS * y;
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS && d > depth[at]) {
        depth[at] = d;
        out[at] = SHADES[Math.max(0, n)];
      }
    }
  }
  return Array.from({ length: ROWS }, (_, y) => out.slice(y * COLS, (y + 1) * COLS).join("")).join("\n");
}

const START = { a: 0.9, b: 0.5 };
const FIRST = donut(START.a, START.b);

/** Drag to spin it. It keeps the speed you give it, down to a slow drift. */
export function Donut() {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let { a, b } = START;
    let va = calm() ? 0 : 0.03;
    let vb = calm() ? 0 : 0.014;
    let drag = false;
    let visible = false;
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = visible ? requestAnimationFrame(loop) : 0;
      if (t - last < 32) return;
      last = t;
      if (!drag) {
        a += va;
        b += vb;
        if (Math.abs(va) > 0.03) va *= 0.97;
        if (Math.abs(vb) > 0.014) vb *= 0.97;
      }
      // The text node itself, so nothing else on the page hears about it.
      el.firstChild!.nodeValue = donut(a, b);
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    seen.observe(el);
    const down = (e: PointerEvent) => {
      drag = true;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const da = e.movementY * 0.012;
      const db = -e.movementX * 0.012;
      a += da;
      b += db;
      if (!calm()) [va, vb] = [da, db];
    };
    const up = () => {
      drag = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);
  return (
    <pre ref={ref} role="img" aria-label="A donut drawn in text characters, turning" className="cursor-grab touch-pan-y select-none overflow-hidden font-[family-name:monospace] text-[2.5cqw] font-bold leading-[1.08] active:cursor-grabbing">
      {FIRST}
    </pre>
  );
}
