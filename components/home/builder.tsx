"use client";

import Link from "next/link";
import { useState } from "react";

export type Need = { id: string; title: string; blurb: string; proof: { id: string; name: string }[] };

/** Tick what you need: each row opens, and the list goes to the contact form. */
export function Builder({ needs }: { needs: Need[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <>
      <ul className="needs" data-rock="4">
        {needs.map((n) => {
          const on = picked.includes(n.id);
          return (
            <li key={n.id} className="need" data-on={on || undefined}>
              <button type="button" aria-pressed={on} onClick={() => toggle(n.id)}>
                <span className="d need-name">{n.title}</span>
                <span aria-hidden="true" className="plus" />
              </button>
              <div className="need-more">
                <div>
                  <p className="max-w-[52ch]">{n.blurb}</p>
                  {n.proof.length ? (
                    <p className="mt-1">
                      Built before:{" "}
                      {n.proof.map((p, i) => (
                        <span key={p.id}>
                          {i ? ", " : ""}
                          <Link href={`/work/${p.id}`} className="link" tabIndex={on ? undefined : -1}>
                            {p.name}
                          </Link>
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="need-go">
        <p aria-live="polite" data-rock="8">{picked.length ? `${picked.length} picked. I'll have the list when you write.` : "Pick what you need, or just tell me about it."}</p>
        <Link href={picked.length ? `/contact?need=${picked.join(",")}` : "/contact"} className="key" data-rock="6">
          {picked.length ? "Send me the list" : "Tell me about it"}
        </Link>
      </div>
    </>
  );
}
