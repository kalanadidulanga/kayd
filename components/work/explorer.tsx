"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { DOMAINS, PLATFORMS, type Platform, type ProjectSummary } from "@/lib/work";
import type { Domain } from "@/config/experience";

type Filters = { q: string; domain: string; platform: string; tech: string };
const NONE: Filters = { q: "", domain: "", platform: "", tech: "" };

const fromAddress = (search: string): Filters => {
  const q = new URLSearchParams(search);
  return { q: q.get("q") ?? "", domain: q.get("domain") ?? "", platform: q.get("platform") ?? "", tech: q.get("tech") ?? "" };
};

/**
 * Every project, by year. The filters start from the address, so
 * /work?tech=React opens already filtered. The server sends the whole list and
 * the browser keeps those same elements, so an early click is never lost.
 */
export function Explorer({ projects }: { projects: ProjectSummary[] }) {
  const search = useSyncExternalStore<string | null>(
    () => () => {},
    () => window.location.search,
    () => null
  );
  const ready = search !== null;
  const [own, setF] = useState<Filters>();
  const f = own ?? (search ? fromAddress(search) : NONE);
  const [peek, setPeek] = useState(() => projects.filter((p) => p.cover).slice(0, 1));

  function set(patch: Partial<Filters>) {
    const next = { ...f, ...patch };
    setF(next);
    const q = new URLSearchParams(Object.entries(next).filter(([, v]) => v));
    // Not a navigation: it only keeps the address shareable.
    window.history.replaceState(null, "", q.size ? `?${q}` : window.location.pathname);
  }

  const words = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = projects.filter((p) => {
    const text = [p.title, p.summary, p.role, ...p.stack].join(" ").toLowerCase();
    return (
      words.every((w) => text.includes(w)) &&
      (!f.domain || p.domain === f.domain) &&
      (!f.platform || p.platform === f.platform) &&
      (!f.tech || p.stack.some((s) => s.toLowerCase() === f.tech.toLowerCase()))
    );
  });

  const years = [...new Set(shown.map((p) => p.year))];
  // The picture before stays underneath while the next one wipes across it.
  const show = (p: ProjectSummary) => p.id !== peek.at(-1)?.id && setPeek([...peek.slice(-1), p]);

  return (
    <div>
      {/* Off until the page can answer, so nothing typed early is lost. */}
      <fieldset disabled={!ready} aria-label="Filter projects" data-rock="10" className="grid min-w-0 gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-end">
        <div>
          <label htmlFor="q" className="block font-semibold">
            Search
          </label>
          <input id="q" type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="hotel, Go, payments" className="field d !text-[1.5rem]" />
        </div>
        <div className="flex flex-wrap gap-2.5">
          {(Object.keys(DOMAINS) as Domain[]).map((d) => (
            <button key={d} type="button" className="chip" aria-pressed={f.domain === d} onClick={() => set({ domain: f.domain === d ? "" : d })}>
              {DOMAINS[d]}
            </button>
          ))}
          {(["mobile", "desktop"] as Platform[]).map((p) => (
            <button key={p} type="button" className="chip" aria-pressed={f.platform === p} onClick={() => set({ platform: f.platform === p ? "" : p })}>
              {PLATFORMS[p]}
            </button>
          ))}
        </div>
      </fieldset>
      <div data-rock="6" className="mt-5 flex min-h-11 w-fit flex-wrap items-center gap-x-6">
        <p role="status">
          {shown.length === projects.length ? `All ${projects.length} projects` : `${shown.length} of ${projects.length} projects`}
          {f.tech ? ` using ${f.tech}` : ""}
        </p>
        {f.q || f.domain || f.platform || f.tech ? (
          <button type="button" className="link min-h-11 font-semibold" onClick={() => set(NONE)}>
            Clear filters
          </button>
        ) : null}
      </div>
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,38rem)]">
        {shown.length ? (
          <div data-testid="work-index">
            {years.map((y) => (
              <section key={y} className="year" aria-labelledby={`y${y}`}>
                <h2 id={`y${y}`} className="d d-md tabular-nums" data-rock="8">
                  {y}
                </h2>
                <ul>
                  {shown
                    .filter((p) => p.year === y)
                    .map((p) => (
                      <li key={p.id}>
                        <Link href={`/work/${p.id}`} className="row" onMouseEnter={() => show(p)} onFocus={() => show(p)}>
                          <span className="row-in" data-rock="8">
                            <span className="d d-md">{p.title}</span>
                            <span className="mt-1.5 block">{p.summary}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="py-20">
            <div data-rock="12" className="w-fit">
              <p className="d d-md">No project matches that.</p>
              <p className="mt-3">Try a technology such as React, or clear the filters to see everything.</p>
            </div>
          </div>
        )}
        <div aria-hidden="true" className="hidden pt-16 lg:block">
          <div className="sticky top-[max(6rem,calc(50svh-15rem))]">
            <div className="peek" data-rock="10">
              {peek.map((p) => (
                <div key={p.id}>
                  {p.cover ? (
                    <Image src={p.cover} alt="" fill sizes="38rem" className="object-cover object-top" />
                  ) : (
                    <div className="grid h-full content-between p-8">
                      <p className="d d-md">{p.title}</p>
                      <p>No public screenshot. The project page explains what it does.</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p data-rock="8" className="mt-5 w-fit">
              {peek.at(-1)?.stack.join(", ")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
