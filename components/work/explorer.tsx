"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { DOMAINS, PLATFORMS, type Platform, type ProjectSummary } from "@/lib/work";
import type { Domain } from "@/config/experience";

type Filters = { q: string; domain: string; platform: string; tech: string };
const NONE: Filters = { q: "", domain: "", platform: "", tech: "" };

/** Reads the filters from the address, so /work?tech=React opens already filtered. */
export function Explorer({ projects }: { projects: ProjectSummary[] }) {
  const params = useSearchParams();
  const initial = { q: params.get("q") ?? "", domain: params.get("domain") ?? "", platform: params.get("platform") ?? "", tech: params.get("tech") ?? "" };
  return <ExplorerView projects={projects} initial={initial} ready />;
}

export function ExplorerView({ projects, initial = NONE, ready = false }: { projects: ProjectSummary[]; initial?: Filters; ready?: boolean }) {
  const [f, setF] = useState(initial);
  const [peek, setPeek] = useState<ProjectSummary | undefined>(() => projects.find((p) => p.cover));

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

  return (
    <div>
      {/* Off until the page can answer, so nothing typed early is lost. */}
      <fieldset disabled={!ready} aria-label="Filter projects" className="grid gap-6 border-y-4 border-ink py-6 lg:grid-cols-[16rem_1fr] lg:items-end">
        <div>
          <label htmlFor="q" className="mb-2 block font-semibold">
            Search
          </label>
          <input id="q" type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="hotel, Go, payments" className="field placeholder:text-ink/75" />
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-4">
          {(Object.keys(DOMAINS) as Domain[]).map((d) => (
            <button key={d} type="button" className="key !px-4" aria-pressed={f.domain === d} onClick={() => set({ domain: f.domain === d ? "" : d })}>
              {DOMAINS[d]}
            </button>
          ))}
          {(["mobile", "desktop"] as Platform[]).map((p) => (
            <button key={p} type="button" className="key !px-4" aria-pressed={f.platform === p} onClick={() => set({ platform: f.platform === p ? "" : p })}>
              {PLATFORMS[p]}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex min-h-16 flex-wrap items-center gap-x-6 py-3">
        <p role="status">
          {shown.length === projects.length ? `All ${projects.length} projects` : `${shown.length} of ${projects.length} projects`}
          {f.tech ? ` using ${f.tech}` : ""}
        </p>
        {f.q || f.domain || f.platform || f.tech ? (
          <button type="button" className="link min-h-11" onClick={() => set(NONE)}>
            Clear filters
          </button>
        ) : null}
      </div>
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,36rem)]">
        {shown.length ? (
          <ul data-testid="work-index" className="border-b-2 border-[var(--line)]">
            {shown.map((p) => (
              <li key={p.id}>
                <Link href={`/work/${p.id}`} className="row" onMouseEnter={() => setPeek(p)} onFocus={() => setPeek(p)}>
                  <span className="name d d-md">{p.title}</span>
                  <span className="pt-1 tabular-nums">{p.years}</span>
                  <span className="col-span-2 max-w-[62ch]">{p.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-16">
            <p className="d d-md">Nothing in the book matches that.</p>
            <p className="mt-3">Try a technology such as React, or clear the filters to see everything.</p>
          </div>
        )}
        <div aria-hidden="true" className="hidden lg:block">
          {peek ? (
            <div className="sticky top-24">
              {peek.cover ? (
                <div key={peek.id} className="feed relative aspect-[16/11] border-[3px] border-ink">
                  <Image src={peek.cover} alt="" fill sizes="36rem" className="object-cover object-top" />
                </div>
              ) : (
                <div key={peek.id} className="on-pink feed grid aspect-[16/11] content-between border-[3px] border-ink p-8">
                  <p className="d d-md">{peek.title}</p>
                  <p>No public screenshot. The project page explains what it does.</p>
                </div>
              )}
              <p className="print mt-4">{peek.stack.join(", ")}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
