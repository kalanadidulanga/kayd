"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { calm, clamp, onScroll } from "@/lib/motion";

export type Raft = { id: string; name: string; line: string; meta: string; cover: string };

/**
 * The work, floating past. Scrolling down carries the row sideways while the
 * current parts around each screen. On small screens, with reduced motion or
 * without scripts it is an ordinary list.
 */
export function River({ rafts, children, end }: { rafts: Raft[]; children: React.ReactNode; end: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 560px)");
    const pick = () => setLive(wide.matches && !calm());
    pick();
    wide.addEventListener("change", pick);
    return () => wide.removeEventListener("change", pick);
  }, []);

  useEffect(() => {
    const el = root.current!;
    const track = row.current!;
    if (!live) {
      el.style.height = "";
      track.style.transform = "";
      return;
    }
    const stop = onScroll(() => {
      const far = track.scrollWidth - innerWidth;
      const tall = far + innerHeight;
      if (Math.abs(el.offsetHeight - tall) > 2) el.style.height = `${tall}px`;
      track.style.transform = `translate3d(${-clamp(-el.getBoundingClientRect().top, 0, far)}px, 0, 0)`;
    });
    return stop;
  }, [live]);

  // Tabbing to a screen that is out of view brings the page to it.
  function follow(e: React.FocusEvent<HTMLElement>) {
    if (!live || !e.target.matches(":focus-visible")) return;
    const item = e.target.closest("li");
    if (!item) return;
    const top = root.current!.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + Math.max(0, item.offsetLeft - innerWidth * 0.25), behavior: "instant" });
  }

  return (
    <section ref={root} id="work" className="river" data-flow="river" data-tone="ink" data-stop="Work" data-live={live || undefined} aria-labelledby="work-title">
      <div className="river-in">
        <ul ref={row} className="river-row" onFocus={follow}>
          <li className="river-title">{children}</li>
          {rafts.map((r) => (
            <li key={r.id} className="raft">
              <Link href={`/work/${r.id}`}>
                <span className="raft-pic" data-rock="6">
                  <Image src={r.cover} alt="" fill sizes="(min-width: 1024px) 46vw, 100vw" className="object-cover object-top" />
                </span>
                <span className="raft-words" data-rock="10">
                  <span className="d d-sm block">{r.name}</span>
                  <span className="mt-2 block">{r.line}</span>
                  <span className="mt-1 block opacity-75">{r.meta}</span>
                </span>
              </Link>
            </li>
          ))}
          <li className="river-end">{end}</li>
        </ul>
      </div>
    </section>
  );
}
