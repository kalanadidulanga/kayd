"use client";

import Link from "next/link";
import { useState } from "react";

export type Need = { id: string; title: string; blurb: string; proof: { id: string; name: string }[] };

/** Tick what you need; the ticket carries it to the contact form. */
export function OrderPad({ needs }: { needs: Need[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const chosen = picked.map((id) => needs.find((n) => n.id === id)!);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-20">
      <ul>
        {needs.map((n) => (
          <li key={n.id}>
            <label className="need">
              <input type="checkbox" className="sr-only" checked={picked.includes(n.id)} onChange={() => toggle(n.id)} />
              <span aria-hidden="true" className="box">
                <svg viewBox="0 0 28 24">
                  <path d="M3 12 L11 20 L26 2" />
                </svg>
              </span>
              <div>
                <span className="name d d-md block">{n.title}</span>
                <span className="mt-1.5 block max-w-[60ch]">{n.blurb}</span>
              </div>
            </label>
            {n.proof.length ? (
              <p className="-mt-2 pb-4 pl-[3.4rem] text-[0.95rem]">
                Built before:{" "}
                {n.proof.map((p, i) => (
                  <span key={p.id}>
                    {i ? ", " : ""}
                    <Link href={`/work/${p.id}`} className="link">
                      {p.name}
                    </Link>
                  </span>
                ))}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <aside aria-label="Your ticket" className="lg:sticky lg:top-24 lg:self-start">
        <div className="ticket print [--tk:var(--pink)]">
          <div className="ticket-body">
            <p className="d text-[1.7rem]" style={{ "--w": 130 } as React.CSSProperties}>
              Your ticket
            </p>
            <div aria-live="polite" className="rule mt-4 min-h-28 pt-3">
              {chosen.length ? (
                <ul>
                  {chosen.map((n) => (
                    <li key={n.id} className="line-in flex justify-between gap-4">
                      <span>{n.title}</span>
                      <span>1</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Tick a line and it prints here. Not sure yet? Send it blank and describe the problem.</p>
              )}
            </div>
            <p className="rule mt-3 flex justify-between pt-3 text-[1.05rem] font-bold">
              <span>Items</span>
              <span>{chosen.length}</span>
            </p>
            <Link href={chosen.length ? `/contact?need=${picked.join(",")}` : "/contact"} className="key on-pink key-hi mt-5 w-full font-sans text-base">
              Take it to Kalana
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
