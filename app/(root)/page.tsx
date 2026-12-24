import type { Metadata } from "next";
import Link from "next/link";

import { Builder } from "@/components/home/builder";
import { Lit } from "@/components/home/lit";
import { Portrait } from "@/components/home/portrait";
import { River } from "@/components/home/river";
import { Experiences, type ExperienceInterface } from "@/config/experience";
import { profile } from "@/config/profile";
import { services } from "@/config/services";
import { siteConfig } from "@/config/site";
import { SocialLinks } from "@/config/socials";
import { currentRoles, formatRange } from "@/config/work-history";
import { CONTACT_EMAIL, jsonLd, pageMeta } from "@/lib/seo";
import { skillLabel, skillUsage } from "@/lib/skills";
import { siteStats } from "@/lib/stats";
import { projectYears } from "@/lib/work";

export const metadata: Metadata = pageMeta({ title: `${profile.name} | ${siteConfig.name}`, description: siteConfig.description, path: "/" });

// Tells search engines who the site is about, from the same config the
// page renders.
const jobs = currentRoles.filter((r) => r.title && r.company !== "Freelance");
const structuredData = jsonLd(
    {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: profile.name,
      alternateName: profile.alternateNames,
      givenName: "Kalana",
      additionalName: "Didulanga",
      familyName: "Koralegedara",
      url: siteConfig.url,
      image: `${siteConfig.url}/Avatar.png`,
      description: siteConfig.description,
      email: `mailto:${CONTACT_EMAIL}`,
      jobTitle: jobs[0]?.title,
      makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.blurb } })),
      worksFor: jobs.map((r) => ({ "@type": "Organization", name: r.company })),
      sameAs: SocialLinks.filter((s) => !s.link.startsWith("mailto:")).map((s) => s.link),
      knowsAbout: skillUsage()
        .flatMap((g) => g.skills)
        .sort((a, b) => b.projects.length - a.projects.length)
        .slice(0, 15)
        .map((s) => skillLabel(s.name)),
    },
    { "@type": "WebSite", "@id": `${siteConfig.url}/#website`, url: siteConfig.url, name: siteConfig.name, author: { "@id": `${siteConfig.url}/#person` } },
);

const project = (id: string): ExperienceInterface => {
  const found = Experiences.find((e) => e.id === id);
  if (!found) throw new Error(`No project "${id}"`);
  return found;
};

const RAFTS = ["kings-town-hotel", "operations-crm-platform", "online-pharmacy", "headless-shopify-store", "kendara", "salubrious-resort", "kayd-invoice-studio"].map((id) => {
  const e = project(id);
  if (!e.coverImg) throw new Error(`No cover for "${id}"`);
  return { id, name: e.companyName, line: e.shortDescription, meta: `${projectYears(e)}. ${e.techStack.slice(0, 3).map(skillLabel).join(", ")}`, cover: e.coverImg };
});

/** What one order passes through, top to bottom, each with the project that shows it. */
const FALLS = [
  { title: "The screen", text: "Web apps, Android and iOS apps, and Windows software. The only part anyone sees, so it gets the most care.", href: "/work/student-partner-mobile-app", label: "Uniguru Mobile App" },
  { title: "The rules", text: "APIs in Node.js and Go. In the pharmacy store, an order is paid only once iPay's message has been verified.", href: "/work/online-pharmacy", label: "How the pharmacy takes payment" },
  { title: "The records", text: "Postgres, MySQL or SQLite. On the Uniguru platform the database itself checks who may see each row.", href: "/work/operations-crm-platform", label: "Inside the Uniguru platform" },
  { title: "The ground", text: "Hosting, scheduled jobs, and releases that test and build themselves.", href: "/work/project-mouse", label: "How Project Mouse ships" },
];

const needs = services.map((s) => ({
  id: s.icon,
  title: s.title,
  blurb: s.blurb,
  proof: (s.proof ?? []).map(project).map((e) => ({ id: e.id, name: e.companyName })),
}));

export default function IndexPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={structuredData} />

      <div className="home">
        <section className="hero" data-flow="swirl" data-tone="ink" data-stop="Hello" aria-labelledby="name">
          <div data-rock="14" className="hero-words">
            <h1 id="name" className="d">
              {profile.displayName}
            </h1>
            <p className="lead">Full stack engineer. Web, mobile and desktop.</p>
          </div>
        </section>

        <section className="say" data-flow="drift" data-tone="ink">
          <div className="wrap">
            <Lit
              className="d"
              text="An order, a booking, a visa application. Each one runs through a lot of software before anyone sees a result. I build that software, from the screen to the server."
            />
          </div>
        </section>

        <River
          rafts={RAFTS}
          end={
            <div data-rock="12">
              <p className="d d-lg">{siteStats.projects} projects so far</p>
              <Link href="/work" className="key mt-8">
                See all of them
              </Link>
            </div>
          }
        >
          <h2 id="work-title" className="d d-lg" data-rock="12">
            Work that is out there
          </h2>
        </River>

        <section className="falls" data-flow="fall" data-tone="ink" data-stop="How it runs" aria-labelledby="falls-title">
          <div className="wrap">
            <h2 id="falls-title" className="d d-lg" data-rock="12">
              Follow one order down
            </h2>
            <ol>
              {FALLS.map((f) => (
                <li key={f.title}>
                  <div data-rock="16">
                    <h3 className="d d-md">{f.title}</h3>
                    <p className="lead mt-4">{f.text}</p>
                    <Link href={f.href} className="link mt-4 inline-block font-semibold">
                      {f.label}
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="services" className="ask" data-flow="drift" data-tone="cream" data-stop="Services" aria-labelledby="services-title">
          <div className="wrap">
            <h2 id="services-title" className="d d-lg" data-rock="12">
              What do you need built?
            </h2>
            <Builder needs={needs} />
          </div>
        </section>

        <section id="kalana" className="me" data-flow="face" data-tone="ink" data-stop="Kalana" aria-labelledby="kalana-title">
          <div className="wrap me-in">
            <Portrait alt={`${profile.displayName}, smiling in a suit`} />
            <div data-rock="18" className="me-words">
              <h2 id="kalana-title" className="d d-lg">
                Hi, I&apos;m Kalana
              </h2>
              <div className="lead mt-8 space-y-4">
                {profile.about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <ul className="mt-8">
                {currentRoles.map((r) => (
                  <li key={r.company} className="role">
                    <span>
                      <strong>{r.title ?? r.company}</strong>
                      {r.title ? <span className="block">{r.company}</span> : null}
                    </span>
                    <span>{formatRange(r)}</span>
                  </li>
                ))}
              </ul>
              <Link href="/about" className="key mt-8">
                More about me
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
