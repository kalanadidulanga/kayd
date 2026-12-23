import type { Metadata } from "next";
import { Suspense } from "react";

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
    <div className="wrap pb-28 pt-28 md:pt-36">
      <h1 className="d d-xl" style={{ "--w": 140 } as React.CSSProperties}>
        Work
      </h1>
      <p className="lead mb-12 mt-6 max-w-[40ch]">
        {projects.length} projects since {firstYear}: client platforms, products of my own, and work I lead.
      </p>
      <Suspense fallback={<ExplorerView projects={projects} />}>
        <Explorer projects={projects} />
      </Suspense>
    </div>
  );
}
