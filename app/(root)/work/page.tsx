import type { Metadata } from "next";

import { Top } from "@/components/flow/top";
import { Explorer } from "@/components/work/explorer";
import { Experiences } from "@/config/experience";
import { summarize } from "@/lib/work";
import { PERSON, abs, crumbs, jsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Work: web, mobile and desktop projects",
  description: "Client platforms, products of my own, and work I lead: every project, searchable by technology, domain and platform.",
  path: "/work",
});

const projects = Experiences.map(summarize);
const firstYear = Math.min(...Experiences.map((e) => e.startDate?.getUTCFullYear() ?? Infinity));

export default function WorkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@type": "CollectionPage", url: abs("/work"), name: "Work", author: PERSON, mainEntity: { "@type": "ItemList", itemListElement: Experiences.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.companyName, url: abs(`/work/${e.id}`) })) } }, crumbs(["Work", "/work"]))} />
      <Top>
        <h1 className="d d-xl">Work</h1>
        <p className="lead mt-6 max-w-[40ch]">
          {projects.length} projects since {firstYear}: client platforms, products of my own, and work I lead.
        </p>
      </Top>
      <section aria-label="Projects" data-flow="drift" data-tone="cream" data-stop="Projects" className="pb-40 pt-20">
        <div className="wrap">
          <Explorer projects={projects} />
        </div>
      </section>
    </>
  );
}
