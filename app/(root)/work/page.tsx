import type { Metadata } from "next";
import { Suspense } from "react";

import { Top } from "@/components/flow/top";
import { Explorer, ExplorerView } from "@/components/work/explorer";
import { Experiences } from "@/config/experience";
import { summarize } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description: "Client platforms, products of my own, and work I lead: every project, searchable by technology, domain and platform.",
  alternates: { canonical: "/work" },
};

const projects = Experiences.map(summarize);
const firstYear = Math.min(...Experiences.map((e) => e.startDate?.getUTCFullYear() ?? Infinity));

export default function WorkPage() {
  return (
    <>
      <Top>
        <h1 className="d d-xl">Work</h1>
        <p className="lead mt-6 max-w-[40ch]">
          {projects.length} projects since {firstYear}: client platforms, products of my own, and work I lead.
        </p>
      </Top>
      <section aria-label="Projects" data-flow="drift" data-tone="cream" data-stop="Projects" className="pb-40 pt-20">
        <div className="wrap">
          <Suspense fallback={<ExplorerView projects={projects} />}>
            <Explorer projects={projects} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
