import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Donut } from "@/components/lab/donut";
import { Experiences } from "@/config/experience";
import { lab, type LabEntry } from "@/config/lab";
import { skillLabel } from "@/lib/skills";
import { projectCover } from "@/lib/work";

export const metadata: Metadata = {
  title: "Lab",
  description: "Games, animations and small tools, built to learn and to play.",
  alternates: { canonical: "/lab" },
};

const entries = lab.flatMap((l) => Experiences.filter((e) => e.id === l.project).map((e) => ({ ...l, e })));

const SECTIONS: { kind: LabEntry["kind"]; title: string; tone: string }[] = [
  { kind: "experiment", title: "To play with", tone: "on-paper" },
  { kind: "tool", title: "To use", tone: "on-pink" },
  { kind: "archive", title: "Kept from earlier", tone: "on-paper" },
];

export default function LabPage() {
  return (
    <>
      <header className="on-ink pt-[var(--head)]">
        <div className="wrap grid min-h-[calc(100svh-var(--head))] items-center gap-10 py-12 lg:grid-cols-2">
          <div>
            <h1 className="d d-xl" style={{ "--w": 150 } as React.CSSProperties}>
              Lab
            </h1>
            <p className="lead mt-6 max-w-[36ch]">Small things I build to learn and to play. Start with the donut: grab it and give it a spin.</p>
          </div>
          <div className="flex justify-center">
            <Donut />
          </div>
        </div>
      </header>
      {SECTIONS.map((s) => (
        <section key={s.kind} id={s.kind} aria-labelledby={`${s.kind}-title`} className={`${s.tone} band`}>
          <div className="wrap">
            <h2 id={`${s.kind}-title`} className="d d-lg mb-10">
              {s.title}
            </h2>
            <ul>
              {entries
                .filter((x) => x.kind === s.kind)
                .map(({ e, input, why }) => {
                  const cover = projectCover(e);
                  return (
                    <li key={e.id} className="grid gap-x-12 gap-y-6 border-t-2 border-[var(--line)] py-8 md:grid-cols-[1fr_20rem]">
                      <div>
                        <h3 className="d d-md">{e.companyName}</h3>
                        <p className="mt-3 max-w-[60ch]">{e.shortDescription}</p>
                        {why ? <p className="mt-2 max-w-[60ch]">{why}</p> : null}
                        <p className="print mt-4">
                          {input ? `${input}. ` : ""}Built with {e.techStack.map(skillLabel).join(", ")}.
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-6">
                          {e.websiteLink ? (
                            <a href={e.websiteLink} target="_blank" rel="noreferrer" className="key">
                              Open it
                            </a>
                          ) : null}
                          <Link href={`/work/${e.id}`} className="link">
                            Project page
                          </Link>
                          {e.githubLink ? (
                            <a href={e.githubLink} target="_blank" rel="noreferrer" className="link">
                              Source code
                            </a>
                          ) : null}
                        </div>
                      </div>
                      {cover ? (
                        <div className="relative aspect-[16/10] border-[3px] border-ink">
                          <Image src={cover} alt={`${e.companyName} screenshot`} fill sizes="20rem" className="object-cover object-top" />
                        </div>
                      ) : null}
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
