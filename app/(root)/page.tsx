import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { OrderPad } from "@/components/home/order-pad";
import { Pay, type PayStep } from "@/components/home/pay";
import { Receipt, type Roll } from "@/components/home/receipt";
import { Sheet } from "@/components/home/sheets";
import { Experiences, type ExperienceInterface } from "@/config/experience";
import { profile } from "@/config/profile";
import { services } from "@/config/services";
import { siteConfig } from "@/config/site";
import { SocialLinks } from "@/config/socials";
import { currentRoles, formatRange } from "@/config/work-history";
import { skillLabel, skillUsage } from "@/lib/skills";
import { siteStats } from "@/lib/stats";
import { projectCover, projectYears } from "@/lib/work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search engines who the site is about, from the same config the
// page renders. Escaped so no value can close the script tag.
const jobs = currentRoles.filter((r) => r.title && r.company !== "Freelance");
const structuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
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
      jobTitle: jobs[0]?.title,
      worksFor: jobs.map((r) => ({ "@type": "Organization", name: r.company })),
      sameAs: SocialLinks.filter((s) => !s.link.startsWith("mailto:")).map((s) => s.link),
      knowsAbout: skillUsage()
        .flatMap((g) => g.skills)
        .sort((a, b) => b.projects.length - a.projects.length)
        .slice(0, 15)
        .map((s) => skillLabel(s.name)),
    },
    { "@type": "WebSite", "@id": `${siteConfig.url}/#website`, url: siteConfig.url, name: siteConfig.name, author: { "@id": `${siteConfig.url}/#person` } },
  ],
}).replace(/</g, "\\u003c");

const project = (id: string): ExperienceInterface => {
  const found = Experiences.find((e) => e.id === id);
  if (!found) throw new Error(`No project "${id}"`);
  return found;
};

const roll = (key: string, label: string, ids: string[]): Roll => ({
  key,
  label,
  items: ids.map(project).map((e) => ({ id: e.id, name: e.companyName, year: String(e.startDate?.getUTCFullYear() ?? "") })),
});
const rolls = [
  roll("shops", "Shops", ["cloud-erp-pos", "headless-shopify-store", "zeropos", "pos-inventory-system", "online-pharmacy"]),
  roll("hotels", "Hotels and travel", ["salubrious-resort", "hotel-management-system", "kings-town-hotel", "slpersonalchauffeurs", "bestbirdersl"]),
  roll("education", "Education", ["student-partner-mobile-app", "operations-crm-platform", "college-lms", "consultancy-website-v2", "uniguru"]),
  roll("own", "Myself", ["kendara", "project-mouse", "snake-game", "kayd-invoice-studio", "2048-game", "ascii-donut-animation"]),
];

const totals: [string, number][] = [
  ["All projects", siteStats.projects],
  ["Clients", siteStats.clients],
  ["Technologies", siteStats.technologies],
  ["Working since", profile.experienceSince],
];

// Widths measured so the three lines set as one block.
const HEADLINE = [
  { text: "I build the", w: 150 },
  { text: "software behind", w: 87.5 },
  { text: "the counter.", w: 118 },
];

const SHEETS = [
  { id: "operations-crm-platform", name: "Uniguru Ops", tone: "on-paper", to: 104 },
  { id: "headless-shopify-store", name: "YANA23", tone: "on-pink", to: 150 },
  { id: "kings-town-hotel", name: "Kings Town", tone: "on-ink", to: 112 },
  { id: "kendara", name: "Kendara", tone: "on-paper", to: 146 },
];

// Every line here is documented on the project itself (config/experience.ts, "online-pharmacy").
const PAY: PayStep[] = [
  { title: "The customer presses Pay", text: "The order is for delivery, or pickup at a branch." },
  { title: "The API makes a checksum", text: "It goes with the payment form to iPay." },
  { title: "iPay takes the card", text: "The payment happens on their side." },
  { title: "A webhook gets the news", text: "It verifies the notification before it believes it." },
  { title: "Now the order is paid", text: "Not one step earlier." },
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />

      <section className="hero on-ink">
        <Receipt rolls={rolls} totals={totals} name={profile.displayName} job="Full stack engineer">
          <h1 className="d">
            {HEADLINE.map((l, i) => (
              <span key={l.text} className="hero-line" style={{ "--w": l.w, "--i": i } as React.CSSProperties}>
                {l.text}{" "}
              </span>
            ))}
          </h1>
          <p className="lead mt-8 max-w-[38ch]">
            Tills, hotel systems, online stores and the platforms a whole office works in. On the web, on phones and on Windows.
          </p>
        </Receipt>
      </section>

      <section id="work" aria-labelledby="work-title">
        <div className="wrap flex flex-wrap items-end justify-between gap-6 pb-10 pt-20 md:pt-28">
          <h2 id="work-title" className="d d-lg max-w-[16ch]" style={{ "--w": 90 } as React.CSSProperties}>
            {SHEETS.length} of the {siteStats.projects} projects in the book
          </h2>
          <Link href="/work" className="link lead">
            See all {siteStats.projects}
          </Link>
        </div>
        {SHEETS.map((s) => {
          const e = project(s.id);
          const cover = projectCover(e)!;
          return (
            <Sheet key={s.id} tone={s.tone}>
              <div className="sheet-in wrap" style={{ "--to": s.to } as React.CSSProperties}>
                <h3 className="sheet-title d">{s.name}</h3>
                <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
                  <Link href={`/work/${e.id}`} aria-label={`${e.companyName}, project page`} className="shot aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:h-[52svh]">
                    <Image src={cover} alt={`${e.companyName} screenshot`} width={1440} height={900} sizes="(min-width: 1024px) 58vw, 100vw" />
                  </Link>
                  <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                    <p className="lead max-w-[36ch]">{e.shortDescription}</p>
                    <div>
                      <dl className="print grid grid-cols-[6rem_1fr] gap-y-1">
                        <dt>Year</dt>
                        <dd>{projectYears(e)}</dd>
                        {e.role ? (
                          <>
                            <dt>My part</dt>
                            <dd>{e.role}</dd>
                          </>
                        ) : null}
                        <dt>Built with</dt>
                        <dd>{e.techStack.slice(0, 5).map(skillLabel).join(", ")}</dd>
                      </dl>
                      <div className="mt-7 flex flex-wrap items-center gap-6">
                        <Link href={`/work/${e.id}`} className="key">
                          Read how it works
                        </Link>
                        {e.websiteLink ? (
                          <a href={e.websiteLink} target="_blank" rel="noreferrer" className="link">
                            Open the live site
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Sheet>
          );
        })}
      </section>

      <Pay title="What happens when someone presses Pay" steps={PAY}>
        <p className="max-w-[34ch]">
          From the{" "}
          <Link href="/work/online-pharmacy" className="link">
            PNM Online Pharmacy
          </Link>
          , which I built alone, end to end.
        </p>
      </Pay>

      <section id="services" aria-labelledby="services-title" className="on-paper band">
        <div className="wrap">
          <h2 id="services-title" className="d d-lg mb-12 max-w-[14ch] md:mb-16" style={{ "--w": 100 } as React.CSSProperties}>
            What do you need built?
          </h2>
          <OrderPad needs={needs} />
        </div>
      </section>

      <section id="kalana" aria-labelledby="kalana-title" className="on-pink">
        <div className="grid lg:grid-cols-2">
          <div className="duo aspect-square lg:aspect-auto lg:min-h-[46rem]">
            <Image src="/Avatar.png" alt={`Portrait of ${profile.displayName}`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_20%]" />
          </div>
          <div className="flex flex-col justify-center gap-8 px-[var(--pad)] py-16 lg:py-24">
            <h2 id="kalana-title" className="d d-lg" style={{ "--w": 88 } as React.CSSProperties}>
              Hi, I&apos;m Kalana.
            </h2>
            <div className="lead max-w-[46ch] space-y-4">
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="max-w-xl">
              {currentRoles.map((r) => (
                <li key={r.company} className="grid gap-x-6 border-t-2 border-[var(--line)] py-3 sm:grid-cols-[1fr_auto]">
                  <span>
                    <strong>{r.title ?? r.company}</strong>
                    {r.title ? <span className="block">{r.company}</span> : null}
                  </span>
                  <span>{formatRange(r)}</span>
                </li>
              ))}
            </ul>
            <Link href="/about" className="key self-start">
              More about me
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
