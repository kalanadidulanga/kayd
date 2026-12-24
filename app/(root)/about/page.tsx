import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Top } from "@/components/flow/top";
import { Lanes } from "@/components/lanes";
import { contributionsUnsorted } from "@/config/contributions";
import { educations } from "@/config/educations";
import { profile } from "@/config/profile";
import { skillId, skillLabel, skillUsage } from "@/lib/skills";
import { PERSON, abs, crumbs, jsonLd, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About, roles and skills",
  description: `${profile.name}: full stack engineer. Roles, skills with the projects behind them, and education.`,
  path: "/about",
  type: "profile",
});

/** One stroke for each project. */
const Tally = ({ n }: { n: number }) => (
  <svg aria-hidden="true" className="tally" width={n * 5} height="17">
    <path d={Array.from({ length: n }, (_, i) => `M${i * 5 + 3} 1l-2 15`).join("")} />
  </svg>
);

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@type": "ProfilePage", url: abs("/about"), mainEntity: { "@type": "Person", ...PERSON, name: profile.name } }, crumbs(["About", "/about"]))} />
      <Top>
        <div className="grid gap-12 lg:grid-cols-[7fr_4fr] lg:items-center lg:gap-20">
          <div>
            <h1 className="d d-lg max-w-[12ch]">{profile.name}</h1>
            <div className="lead mt-8 max-w-[48ch] space-y-4">
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link href="/contact" className="key">
                Contact me
              </Link>
              <Link href="/resume" className="link font-semibold">
                Read the resume
              </Link>
            </div>
          </div>
          <Image src="/photos/suit.webp" alt={`${profile.displayName}, smiling in a navy suit`} width={1200} height={1500} preload sizes="(min-width: 1024px) 34vw, 100vw" className="photo max-w-md" />
        </div>
      </Top>

      <section id="roles" aria-labelledby="roles-title" className="band" data-flow="calm" data-tone="cream" data-stop="Roles">
        <div className="wrap grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_2.4fr]">
          <h2 id="roles-title" className="d d-lg w-fit self-start lg:sticky lg:top-28" data-rock="12">
            Roles
          </h2>
          <Lanes />
        </div>
      </section>

      <section id="skills" aria-labelledby="skills-title" className="band" data-flow="fall" data-tone="ink" data-stop="Skills">
        <div className="wrap">
          <div data-rock="14" className="w-fit">
            <h2 id="skills-title" className="d d-lg">
              Skills, counted
            </h2>
            <p className="lead mt-6 max-w-[56ch]">
              One stroke for every project on this site that uses it. A skill without strokes comes from company work that is not listed here.
            </p>
          </div>
          <div className="mt-20 columns-1 gap-[clamp(3rem,8vw,8rem)] md:columns-2 xl:columns-3">
            {skillUsage().map((g) => (
              <div key={g.title} data-rock="16" className="mb-20 break-inside-avoid">
                <h3 className="d d-sm mb-4">{g.title}</h3>
                <ul>
                  {g.skills.map((s) => (
                    <li key={s.name} id={skillId(s.name)}>
                      <Link href={`/work?tech=${encodeURIComponent(skillLabel(s.name))}`} className="skill">
                        <span className="mr-auto">{skillLabel(s.name)}</span>
                        <Tally n={s.projects.length} />
                        <span data-count className="w-6 text-right tabular-nums">
                          {s.projects.length}
                        </span>
                      </Link>
                    </li>
                  ))}
                  {g.stated.map((s) => (
                    <li key={s} id={skillId(s)} data-stated className="skill">
                      {skillLabel(s)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" data-flow="drift" data-tone="cream" data-stop="Education">
        <div className="wrap grid gap-x-24 gap-y-20 lg:grid-cols-[3fr_2fr]">
          <div id="education" data-rock="14">
            <h2 className="d d-lg mb-10">Education</h2>
            <ul className="lined">
              {educations.map((e) => (
                <li key={e.title}>
                  <h3 className="text-lg font-semibold">{e.title}</h3>
                  <p>{e.where}</p>
                </li>
              ))}
            </ul>
          </div>
          <div id="contributions" data-rock="14" className="self-start">
            <h2 className="d d-lg mb-10">Contributions</h2>
            <ul className="lined">
              {contributionsUnsorted.map((c) => (
                <li key={c.repo}>
                  <h3 className="text-lg font-semibold">{c.repo}</h3>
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
