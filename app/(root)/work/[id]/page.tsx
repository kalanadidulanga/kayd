import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Download } from "@/components/work/download";
import { Experiences } from "@/config/experience";
import { skillLabel } from "@/lib/skills";
import { DOMAINS, OWNERSHIP, PLATFORMS, projectCover, projectDepth, projectOwnership, projectPlatform, projectYears, relatedProjects } from "@/lib/work";

interface WorkPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return Experiences.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const { id } = await params;
  const exp = Experiences.find((e) => e.id === id);
  if (!exp) return {};
  return {
    title: exp.companyName,
    description: exp.shortDescription,
    alternates: { canonical: `/work/${exp.id}` },
    openGraph: { type: "article", siteName: "KayD", title: `${exp.companyName} | KayD`, description: exp.shortDescription },
  };
}

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="d d-md">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default async function WorkDetailPage({ params }: WorkPageProps) {
  const { id } = await params;
  const exp = Experiences.find((e) => e.id === id);
  if (!exp) redirect("/work");

  const depth = projectDepth(exp);
  const cover = projectCover(exp);
  const related = relatedProjects(exp);
  const paragraphs = exp.descriptionDetails?.paragraphs ?? [];
  const bullets = exp.descriptionDetails?.bullets ?? [];
  const screens = (exp.pagesInfoArr ?? []).flatMap((p) => (p.imgArr ?? []).filter((src) => src !== cover).map((src) => ({ ...p, src })));
  // A long name needs a narrower cut to hold the same size.
  const width = Math.max(76, Math.min(140, 178 - exp.companyName.length * 4.6));

  const facts = (
    [
      ["Year", projectYears(exp)],
      ["Runs on", PLATFORMS[projectPlatform(exp)]],
      ["For", DOMAINS[exp.domain]],
      ["Kind", OWNERSHIP[projectOwnership(exp)] + (exp.team ? ", team built" : "")],
      ["My part", exp.role],
    ] as [string, string | undefined][]
  ).filter(([, v]) => v);

  return (
    <article data-depth={depth}>
      <header className="on-ink">
        <div className="wrap pb-16 pt-24 md:pb-20 md:pt-32">
          <Link href="/work" className="link">
            All work
          </Link>
          <h1 className="d d-xl mt-8 max-w-[15ch] [overflow-wrap:anywhere]" style={{ "--w": width } as React.CSSProperties}>
            {exp.companyName}
          </h1>
          <p className="lead mt-8 max-w-[52ch]">{exp.shortDescription}</p>
          {exp.websiteLink || exp.githubLink || exp.release ? (
            <div className="mt-9 flex flex-wrap items-center gap-5">
              {exp.release ? (
                <a href="#download" className="key key-hi">
                  Download
                </a>
              ) : null}
              {exp.websiteLink ? (
                <a href={exp.websiteLink} target="_blank" rel="noreferrer" className="key key-hi">
                  Open the live site
                </a>
              ) : null}
              {exp.githubLink ? (
                <a href={exp.githubLink} target="_blank" rel="noreferrer" className="key">
                  Source code
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      {exp.release ? (
        <Download exp={exp} />
      ) : cover ? (
        <div className="bg-[linear-gradient(var(--ink)_30%,var(--paper)_30%)]">
          <div className="wrap">
            {/* Natural proportions, capped: full-page captures stay a screen tall. */}
            <Image src={cover} alt={`${exp.companyName} screenshot`} width={1440} height={900} sizes="(min-width: 1600px) 1472px, 100vw" priority className="h-auto max-h-[80vh] w-full border-[3px] border-ink object-cover object-top" />
          </div>
        </div>
      ) : null}

      <div className="wrap grid gap-16 py-20 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-24 md:py-28">
        <aside aria-label="Project facts" className="lg:sticky lg:top-24 lg:order-2 lg:self-start">
          <div className="ticket print [--tk:var(--pink)]">
            <div className="ticket-body">
              <dl className="space-y-3">
                {facts.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3">
                    <dt>{k}</dt>
                    <dd className="font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="rule mt-5 pt-4">
                <h2>Built with</h2>
                <ul className="mt-2 flex flex-wrap gap-x-5 lg:block">
                  {exp.techStack.map((s) => (
                    <li key={s}>
                      <Link href={`/work?tech=${encodeURIComponent(skillLabel(s))}`} className="inline-block py-0.5 font-bold hover:bg-ink hover:text-paper">
                        {skillLabel(s)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </aside>

        <div className="max-w-[46rem] space-y-20 lg:order-1">
          {exp.caseStudy ? (
            <Part id="challenge" title="The problem">
              <p className="lead">{exp.caseStudy.problem}</p>
            </Part>
          ) : null}
          {paragraphs.length ? (
            <Part id="context" title="What it is">
              <div className="prose text-[1.125rem] leading-[1.65] first:[&>p]:mt-0">
                {paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Part>
          ) : null}
          {exp.systemMap?.length ? (
            <Part id="system-map" title="How it fits together">
              <ol className="border-[3px] border-ink">
                {exp.systemMap.map((lane, i) => (
                  <li key={lane.layer} className={`grid gap-x-8 gap-y-2 p-5 sm:grid-cols-[9rem_1fr] ${["on-paper", "on-pink", "on-ink"][i % 3]}`}>
                    <h3 className="font-bold">{lane.layer}</h3>
                    <ul className="space-y-1">
                      {lane.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </Part>
          ) : null}
          {exp.decisions?.length || exp.caseStudy ? (
            <Part id="decisions" title="Decisions that shaped it">
              {exp.decisions?.length ? (
                <ul className="space-y-5 text-[1.125rem]">
                  {exp.decisions.map((d) => (
                    <li key={d} className="border-t-2 border-[var(--line)] pt-4">
                      {d}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[1.125rem]">{exp.caseStudy!.approach}</p>
              )}
            </Part>
          ) : null}
          {screens.length ? (
            <Part id="screens" title="Screens">
              <div className="space-y-12">
                {screens.map((s) => (
                  <figure key={s.src}>
                    <Image src={s.src} alt={`${exp.companyName}: ${s.title}`} width={1440} height={900} sizes="(min-width: 1024px) 736px, 100vw" className="h-auto max-h-[80vh] w-full border-[3px] border-ink object-cover object-top" />
                    <figcaption className="mt-3">
                      <strong>{s.title}.</strong> {s.description}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Part>
          ) : null}
          {bullets.length ? (
            <Part id="focus" title={exp.focusTitle ?? "What it covers"}>
              <ul className="list-[square] space-y-2.5 pl-5">
                {bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </Part>
          ) : null}
          {exp.contribution ? (
            <Part id="contribution" title="My part">
              <p className="text-[1.125rem]">{exp.contribution}</p>
            </Part>
          ) : null}
          {exp.caseStudy?.outcome ? (
            <section id="outcome" aria-label="Outcome">
              <p className="stamp d d-md bg-pink">{exp.caseStudy.outcome}</p>
            </section>
          ) : null}
        </div>
      </div>

      {related.length ? (
        <nav aria-labelledby="related-title" className="on-pink">
          <div className="wrap py-20">
            <h2 id="related-title" className="d d-md mb-8">
              Related work
            </h2>
            <ul>
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/work/${r.id}`} className="row">
                    <span className="name d d-md">{r.companyName}</span>
                    <span>{projectYears(r)}</span>
                    <span className="col-span-2 max-w-[70ch]">{r.shortDescription}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </article>
  );
}
