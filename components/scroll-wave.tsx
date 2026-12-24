"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { calm, clamp, stops } from "@/lib/motion";

/**
 * The scroll bar: one strand of the current. It ripples harder the faster you
 * scroll, and a dot rides down it. Drag it, or press near a mark to jump there. It
 * replaces the native bar only for a mouse; keys, wheel and touch scroll as
 * always, so assistive technology skips it.
 */
export function ScrollWave() {
  const path = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<{ name: string; at: number }[]>([]);
  const max = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

  useEffect(() => {
    const el = bar.current!;
    // Hidden without a mouse (see .wave), so there is nothing to draw.
    if (getComputedStyle(el).display === "none") return;
    const [rest, done] = el.querySelectorAll("path");
    const dot = el.querySelector<HTMLElement>(".wave-dot")!;
    document.documentElement.classList.add("waved");
    let raf = 0;
    let last = scrollY;
    let swell = 0;
    let H = el.clientHeight;
    const quiet = calm();
    const x = (y: number, t: number) => 20 + Math.sin(y * 0.045 + t) * (1.5 + swell * 9) * Math.sin((y / Math.max(1, H)) * Math.PI);
    const run = (ms: number) => {
      raf = requestAnimationFrame(run);
      const now = scrollY;
      swell += (Math.min(1, Math.abs(now - last) / 45) - swell) * 0.09;
      last = now;
      const t = quiet ? 0 : -ms / 420;
      if (quiet) swell = 0;
      const at = clamp(now / max()) * H;
      let a = "";
      let b = "";
      for (let y = 0; y <= H; y += 6) {
        const p = `${a ? "L" : "M"}${x(y, t).toFixed(1)} ${y}`;
        a += p;
        if (y <= at) b += p;
      }
      rest.setAttribute("d", a);
      done.setAttribute("d", b);
      dot.style.transform = `translate(${x(at, t).toFixed(1)}px, ${at.toFixed(1)}px)`;
    };
    raf = requestAnimationFrame(run);
    const grow = new ResizeObserver(() => {
      H = el.clientHeight || H;
      el.hidden = max() < 200;
      setMarks(stops().map((s) => ({ name: s.name, at: clamp((s.top - 8) / max()) })));
    });
    grow.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      grow.disconnect();
      document.documentElement.classList.remove("waved");
    };
  }, [path]);

  function drag(e: React.PointerEvent<HTMLDivElement>) {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = bar.current!.getBoundingClientRect();
    const at = clamp((e.clientY - box.top) / box.height);
    const mark = e.type === "pointerdown" && marks.find((m) => Math.abs(m.at - at) * box.height < 9 && Math.abs(scrollY / max() - at) * box.height > 14);
    if (mark) window.scrollTo({ top: mark.at * max() + 8, behavior: calm() ? "instant" : "smooth" });
    else window.scrollTo({ top: at * max(), behavior: "instant" });
  }

  return (
    <div ref={bar} aria-hidden="true" className="wave no-print">
      <svg>
        <path />
        <path className="wave-done" />
      </svg>
      <div className="wave-hit" onPointerDown={drag} onPointerMove={drag} />
      {marks.map((m, i) => (
        <div key={`${m.name}${i}`} className="mark" style={{ top: `${m.at * 100}%` }}>
          <span>{m.name}</span>
        </div>
      ))}
      <div className="wave-dot" />
    </div>
  );
}
