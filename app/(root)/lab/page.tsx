import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Top } from "@/components/flow/top";
import { Donut } from "@/components/lab/donut";
import { Experiences } from "@/config/experience";
import { lab, type LabEntry } from "@/config/lab";
import { skillLabel } from "@/lib/skills";
import { projectCover } from "@/lib/work";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Lab: games, animations and tools",
  description: "Browser games, animations and small tools by Kalana D. Koralegedara, built to learn and to play.",
  path: "/lab",
});

const entries = lab.flatMap((l) => Experiences.filter((e) => e.id === l.project).map((e) => ({ ...l, e })));

const SECTIONS: { kind: LabEntry["kind"]; title: string; short?: string; flow: string; tone: string }[] = [
  { kind: "experiment", title: "To play with", flow: "drift", tone: "cream" },
  { kind: "tool", title: "To use", flow: "fall", tone: "coral" },
  { kind: "archive", title: "Kept from earlier", short: "Earlier", flow: "river", tone: "ink" },
];

export default function LabPage() {
  return (
    <>
      <Top flow="whirl">
        <div className="grid min-h-[calc(100svh-var(--head)-10rem)] items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="d d-xl">Lab</h1>
            <p className="lead mt-6 max-w-[36ch]">Small things I build to learn and to play. Start with the donut: grab it and give it a spin.</p>
          </div>
          <div className="donut justify-self-center" data-whirl="" data-rock="0">
            <Donut />
          </div>
        </div>
      </Top>
      {SECTIONS.map((s) => (
        <section key={s.kind} id={s.kind} aria-labelledby={`${s.kind}-title`} className="band" data-flow={s.flow} data-tone={s.tone} data-stop={s.short ?? s.title}>
          <div className="wrap">
            <h2 id={`${s.kind}-title`} className="d d-lg mb-16 w-fit" data-rock="12">
              {s.title}
            </h2>
            <ul className="grid gap-[clamp(4.5rem,10vw,9rem)]">
              {entries
                .filter((x) => x.kind === s.kind)
                .map(({ e, input, why }) => {
                  const cover = projectCover(e);
                  return (
                    <li key={e.id} className="toy">
                      {cover ? (
                        <div className="raft-pic" data-rock="8">
                          <Image src={cover} alt={`${e.companyName} screenshot`} fill sizes="(min-width: 900px) 50vw, 100vw" className="object-cover object-top" />
                        </div>
                      ) : null}
                      <div data-rock="14">
                        <h3 className="d d-md">{e.companyName}</h3>
                        <p className="lead mt-4 max-w-[48ch]">{e.shortDescription}</p>
                        {why ? <p className="mt-3 max-w-[60ch]">{why}</p> : null}
                        <p className="mt-3 max-w-[60ch]">
                          {input ? `${input}. ` : ""}Built with {e.techStack.map(skillLabel).join(", ")}.
                        </p>
                        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                          {e.websiteLink ? (
                            <a href={e.websiteLink} target="_blank" rel="noreferrer" className="key">
                              Open it
                            </a>
                          ) : null}
                          <Link href={`/work/${e.id}`} className="link font-semibold">
                            Project page
                          </Link>
                          {e.githubLink ? (
                            <a href={e.githubLink} target="_blank" rel="noreferrer" className="link font-semibold">
                              Source code
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
