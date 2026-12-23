"use client";

import { useRef } from "react";

/** KayD across the page. The letter you touch goes double width and the others make room. */
export function BigName() {
  const ref = useRef<HTMLDivElement>(null);
  function stretch(index: number | null) {
    [...ref.current!.children].forEach((el, i) =>
      (el as HTMLElement).style.setProperty("--w", index === null ? "100" : i === index ? "150" : "80")
    );
  }
  return (
    <div ref={ref} aria-hidden="true" className="big-name d wrap" onPointerLeave={() => stretch(null)}>
      {[..."KayD"].map((c, i) => (
        <span key={i} onPointerEnter={() => stretch(i)}>
          {c}
        </span>
      ))}
    </div>
  );
}
