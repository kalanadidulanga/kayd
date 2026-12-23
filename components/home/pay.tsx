"use client";

import { useCallback, useRef, useState } from "react";

import { useScrollFrame } from "@/lib/motion";

export type PayStep = { title: string; text: string };

/**
 * One press of Pay, as the pharmacy project documents it. The word strains
 * wider with every check, and only the last one flips the page to the pink copy.
 */
export function Pay({ title, steps, children }: { title: string; steps: PayStep[]; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [now, setNow] = useState(0);
  const last = steps.length - 1;
  const frame = useCallback(
    (el: HTMLElement, box: DOMRect) => {
      const p = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
      const i = Math.min(last, Math.floor(p * steps.length));
      setNow(i);
      word.current?.style.setProperty("--w", String(i === last ? 150 : 50 + (p / (last / steps.length)) * 62));
    },
    [last, steps.length]
  );
  useScrollFrame(ref, frame);
  const paid = now === last;

  return (
    <section ref={ref} id="pay" aria-labelledby="pay-title" className="pay">
      <div className={`pay-in ${paid ? "on-pink" : "on-ink"}`}>
        <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 id="pay-title" className="d d-md max-w-[18ch]">
            {title}
          </h2>
          {children}
        </div>
        <p ref={word} aria-hidden="true" className="pay-word d" style={{ "--w": 50, fontSize: paid ? "min(25vw, 62svh)" : undefined } as React.CSSProperties}>
          {paid ? "Paid" : "Unpaid"}
        </p>
        <ol className="pay-steps wrap">
          {steps.map((s, i) => (
            <li key={s.title} data-on={i <= now ? "" : undefined} data-now={i === now ? "" : undefined}>
              <h3 className="font-bold">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-1 text-[0.975rem] leading-snug">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
