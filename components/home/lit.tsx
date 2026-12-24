"use client";

import { useRef } from "react";

import { clamp, useScrollFrame } from "@/lib/motion";

const frame = (el: HTMLElement, box: DOMRect) => el.style.setProperty("--p", clamp((innerHeight * 0.82 - box.top) / (box.height + innerHeight * 0.34)).toFixed(3));

/** A paragraph whose words light up one after another as you scroll. */
export function Lit({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useScrollFrame(ref, frame);
  const words = text.split(" ");
  return (
    <p ref={ref} data-rock="14" className={`lit ${className}`} style={{ "--n": words.length } as React.CSSProperties}>
      {words.map((w, i) => (
        <span key={i} style={{ "--i": i } as React.CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
