import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { contributionsUnsorted } from "@/config/contributions";
import { educations } from "@/config/educations";
import { profile } from "@/config/profile";
import { formatRange, roles } from "@/config/work-history";
import { skillId, skillLabel, skillUsage } from "@/lib/skills";

export const metadata: Metadata = {
  title: "About",
  description: `${profile.name}: full stack engineer. Roles, skills with the projects behind them, and education.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <header className="on-pink grid pt-[var(--head)] lg:grid-cols-[7fr_5fr]">
        <div className="flex flex-col justify-center gap-10 px-[var(--pad)] py-16 lg:py-24">
          <h1 className="d d-lg" style={{ "--w": 84 } as React.CSSProperties}>
            {profile.name}
          </h1>
          <div className="lead max-w-[50ch] space-y-4">
            {profile.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/contact" className="key key-hi">
              Contact me
            </Link>
            <Link href="/resume" className="link">
              Read the resume
            </Link>
          </div>
        </div>
        <div className="duo aspect-square lg:aspect-auto lg:min-h-[44rem]">
          <Image src="/Avatar.png" alt={`Portrait of ${profile.displayName}`} fill priority sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover object-[50%_20%]" />
        </div>
      </header>

      <section id="roles" aria-labelledby="roles-title" className="band">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 id="roles-title" className="d d-lg">
            Roles
          </h2>
          <ol>
            {roles.map((r) => (
              <li key={r.company} className="grid gap-x-8 gap-y-1 border-t-2 border-[var(--line)] py-6 sm:grid-cols-[1fr_auto]">
                <h3 className="d d-md" style={{ "--w": 82 } as React.CSSProperties}>
                  {r.title ?? r.company}
                </h3>
                <p className="tabular-nums">{formatRange(r)}</p>
                {r.title ? <p className="font-semibold">{r.company}</p> : null}
                {r.note ? <p className="col-start-1 max-w-[60ch]">{r.note}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="skills" aria-labelledby="skills-title" className="on-ink band">
        <div className="wrap">
          <h2 id="skills-title" className="d d-lg">
            Skills, counted
          </h2>
          <p className="lead mb-14 mt-6 max-w-[56ch]">
            The number is how many projects on this site use it. A skill without a number comes from company work that is not listed here.
          </p>
          <div className="columns-1 gap-14 md:columns-2 xl:columns-3">
            {skillUsage().map((g) => (
              <div key={g.title} className="mb-12 break-inside-avoid">
                <h3 className="d d-sm mb-3">{g.title}</h3>
                <ul>
                  {g.skills.map((s) => (
                    <li key={s.name} id={skillId(s.name)} className="border-t-2 border-[var(--line)]">
                      <Link href={`/work?tech=${encodeURIComponent(skillLabel(s.name))}`} className="flex min-h-11 items-center justify-between hover:bg-pink hover:px-3 hover:text-ink">
                        <span>{skillLabel(s.name)}</span>
                        <span data-count className="tabular-nums">
                          {s.projects.length}
                        </span>
                      </Link>
                    </li>
                  ))}
                  {g.stated.map((s) => (
                    <li key={s} id={skillId(s)} data-stated className="flex min-h-11 items-center border-t-2 border-[var(--line)]">
                      {skillLabel(s)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid gap-16 lg:grid-cols-[2fr_1fr]">
          <div id="education">
            <h2 className="d d-md mb-6">Education</h2>
            <ul>
              {educations.map((e) => (
                <li key={e.title} className="border-t-2 border-[var(--line)] py-5">
                  <h3 className="text-lg font-bold">{e.title}</h3>
                  <p>{e.where}</p>
                </li>
              ))}
            </ul>
          </div>
          <div id="contributions">
            <h2 className="d d-md mb-6">Contributions</h2>
            <ul>
              {contributionsUnsorted.map((c) => (
                <li key={c.repo} className="border-t-2 border-[var(--line)] py-5">
                  <h3 className="text-lg font-bold">{c.repo}</h3>
                  <p>{c.repoOwner}</p>
                  <p className="mt-2">{c.contibutionDescription}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
