import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Top } from "@/components/flow/top";
import { Download } from "@/components/work/download";
import { Experiences } from "@/config/experience";
import { profile } from "@/config/profile";
import { PERSON, abs, crumbs, jsonLd, pageMeta } from "@/lib/seo";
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
  return pageMeta({
    title: exp.companyName,
    description: exp.shortDescription,
    path: `/work/${exp.id}`,
    type: "article",
    image: exp.coverImg ? { src: exp.coverImg, alt: `A screen from ${exp.companyName}` } : undefined,
  });
}

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="part">
      <h2 id={`${id}-title`} className="d d-md" data-rock="10">
        {title}
      </h2>
      <div data-rock="14">{children}</div>
    </section>
  );
}

const Paper = ({ children }: { children: React.ReactNode }) => (
  <div data-flow="drift" data-tone="cream" className="band">
    <div className="wrap">{children}</div>
  </div>
);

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

  const ld = jsonLd(
    {
      "@type": exp.release ? "SoftwareApplication" : "CreativeWork",
      name: exp.companyName,
      description: exp.shortDescription,
      url: abs(`/work/${exp.id}`),
      ...(cover && { image: abs(cover) }),
      ...(exp.startDate && { dateCreated: String(exp.startDate.getUTCFullYear()) }),
      ...(exp.release && { operatingSystem: "Windows", applicationCategory: "UtilitiesApplication" }),
      // His own work names him as its maker; work with a team, as one of them.
      [exp.team ? "contributor" : "creator"]: { "@type": "Person", ...PERSON, name: profile.name },
      keywords: exp.techStack.map(skillLabel).join(", "),
      ...(exp.websiteLink && { sameAs: exp.websiteLink }),
    },
    crumbs(["Work", "/work"], [exp.companyName, `/work/${exp.id}`])
  );

  const facts = (
    [
      ["Year", projectYears(exp)],
      ["Runs on", PLATFORMS[projectPlatform(exp)]],
      ["For", DOMAINS[exp.domain]],
      ["Kind", OWNERSHIP[projectOwnership(exp)] + (exp.team ? ", team built" : "")],
      ["My part", exp.role],
    ] as [string, string | undefined][]
  ).filter(([, v]) => v);

  const links = [
    exp.release && { href: "#download", label: "Download" },
    exp.websiteLink && { href: exp.websiteLink, label: "Open the live site", out: true },
    exp.githubLink && { href: exp.githubLink, label: "Source code", out: true },
  ].filter((l) => !!l) as { href: string; label: string; out?: boolean }[];

  const story = (
    <>
      {exp.caseStudy ? (
        <Part id="challenge" title="The problem">
          <p className="lead">{exp.caseStudy.problem}</p>
        </Part>
      ) : null}
      {paragraphs.length ? (
        <Part id="context" title="What it is">
          <div className="prose text-[1.1875rem] leading-[1.65]">
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Part>
      ) : null}
    </>
  );

  const detail = (
    <>
      {exp.decisions?.length || exp.caseStudy ? (
        <Part id="decisions" title="Decisions that shaped it">
          {exp.decisions?.length ? (
            <ul className="lined text-[1.1875rem]">
              {exp.decisions.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[1.1875rem]">{exp.caseStudy!.approach}</p>
          )}
        </Part>
      ) : null}
      {bullets.length ? (
        <Part id="focus" title={exp.focusTitle ?? "What it covers"}>
          <ul className="lined">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </Part>
      ) : null}
      {exp.contribution ? (
        <Part id="contribution" title="My part">
          <p className="lead">{exp.contribution}</p>
        </Part>
      ) : null}
    </>
  );

  return (
    <article data-depth={depth}>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld} />
      <Top>
        <p>
          <Link href="/work" className="link font-semibold">
            All work
          </Link>
        </p>
        <div className="mt-8 grid gap-x-20 gap-y-12 lg:grid-cols-[7fr_4fr] lg:items-end">
          <div>
            <h1 className="d d-xl max-w-[15ch] [overflow-wrap:anywhere]">{exp.companyName}</h1>
            <p className="lead mt-8 max-w-[52ch]">{exp.shortDescription}</p>
            {links.length ? (
              <div className="mt-9 flex flex-wrap items-center gap-4">
                {links.map((l) => (
                  <a key={l.label} href={l.href} {...(l.out ? { target: "_blank", rel: "noreferrer" } : {})} className="key">
                    {l.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <dl className="facts" aria-label="Project facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div>
              <dt>Built with</dt>
              <dd>
                {exp.techStack.map((s, i) => (
                  <span key={s}>
                    {i ? ", " : ""}
                    <Link href={`/work?tech=${encodeURIComponent(skillLabel(s))}`} className="underline decoration-1 underline-offset-4 hover:bg-coral hover:text-ink">
                      {skillLabel(s)}
                    </Link>
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
        {cover && !exp.release ? (
          // Natural proportions, capped: full-page captures stay a screen tall.
          <Image src={cover} alt={`${exp.companyName} screenshot`} width={1440} height={900} sizes="(min-width: 1400px) 1280px, 100vw" preload data-rock="10" className="shot ml-auto mt-16 max-w-[80rem]" />
        ) : null}
      </Top>

      {exp.release ? <Download exp={exp} /> : null}

      {exp.systemMap?.length ? (
        <>
          <Paper>{story}</Paper>
          <section id="system-map" aria-labelledby="system-map-title" className="falls short" data-flow="fall" data-tone="ink" data-stop="How it fits">
            <div className="wrap">
              <h2 id="system-map-title" className="d d-lg w-fit" data-rock="12">
                How it fits together
              </h2>
              <ol>
                {exp.systemMap.map((lane) => (
                  <li key={lane.layer}>
                    <div data-rock="16">
                      <h3 className="d d-md">{lane.layer}</h3>
                      <ul className="lead mt-4 space-y-1.5">
                        {lane.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <Paper>{detail}</Paper>
        </>
      ) : (
        <Paper>
          {story}
          {detail}
        </Paper>
      )}

      {screens.length ? (
        <section id="screens" aria-labelledby="screens-title" className="band" data-flow="river" data-tone="ink" data-stop="Screens">
          <div className="wrap">
            <h2 id="screens-title" className="d d-lg mb-14 w-fit" data-rock="12">
              Screens
            </h2>
            <div className="shots">
              {screens.map((s) => (
                <figure key={s.src}>
                  <Image src={s.src} alt={`${exp.companyName}: ${s.title}`} width={1440} height={900} sizes="(min-width: 900px) 72rem, 100vw" className="shot" data-rock="8" />
                  <figcaption className="mt-5 w-fit max-w-[40rem]" data-rock="8">
                    <strong>{s.title}.</strong> {s.description}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {exp.caseStudy?.outcome ? (
        <section id="outcome" aria-label="Outcome" data-flow="swirl" data-tone="coral" data-stop="Outcome" className="grid min-h-[70svh] place-items-center py-32">
          <div className="wrap">
            <p className="d d-lg mx-auto w-fit max-w-[24ch] text-center" data-rock="16">
              {exp.caseStudy.outcome}
            </p>
          </div>
        </section>
      ) : null}

      {related.length ? (
        <nav aria-labelledby="related-title" className="band" data-flow="river" data-tone="ink" data-stop="Related work">
          <div className="wrap">
            <h2 id="related-title" className="d d-lg mb-14 w-fit" data-rock="12">
              Related work
            </h2>
            <ul className="rafts">
              {related.map((r) => {
                const pic = projectCover(r);
                return (
                  <li key={r.id} className="raft">
                    <Link href={`/work/${r.id}`}>
                      <span className="raft-pic" data-rock="6">
                        {pic ? <Image src={pic} alt="" fill sizes="(min-width: 900px) 30vw, 100vw" className="object-cover object-top" /> : <span className="raft-none">No public screenshot</span>}
                      </span>
                      <span className="raft-words" data-rock="8">
                        <span className="d d-sm block">{r.companyName}</span>
                        <span className="mt-2 block">{r.shortDescription}</span>
                        <span className="mt-1 block opacity-75">{projectYears(r)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      ) : null}
    </article>
  );
}
