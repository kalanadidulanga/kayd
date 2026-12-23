import Image from "next/image";

import type { ExperienceInterface } from "@/config/experience";
import { getReleases, megabytes } from "@/lib/releases";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * The download for a project that ships releases on GitHub, refreshed hourly.
 * Without GitHub it still offers the Releases page, so it never dead-ends.
 */
export async function Download({ exp }: { exp: ExperienceInterface }) {
  const release = exp.release!;
  const releases = await getReleases(release.repo, release.asset);
  const latest = releases.find((r) => r.installer);
  const repo = `https://github.com/${release.repo}`;
  return (
    <section id="download" aria-labelledby="download-title" className="on-pink">
      <div className="wrap grid items-center gap-12 py-16 lg:grid-cols-[5fr_7fr]">
        <div>
          <h2 id="download-title" className="d d-md">
            Download {exp.companyName}
          </h2>
          <p className="mt-4">
            {release.platform}.{" "}
            {latest ? `Version ${latest.version}, released ${day(latest.date)}.` : "The latest version is on GitHub."}
          </p>
          <a href={latest?.installer?.url ?? `${repo}/releases/latest`} className="key key-hi mt-7">
            {latest?.installer ? `Download for Windows, ${megabytes(latest.installer.size)}` : "Get it on GitHub"}
          </a>
          <ul className="mt-8 list-disc space-y-2 pl-5">
            {release.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {release.note ? <p className="mt-5">{release.note}</p> : null}
          <p className="mt-5 flex flex-wrap gap-6">
            <a href={`${repo}/releases`} target="_blank" rel="noreferrer" className="link">
              All releases
            </a>
            <a href={`${repo}/blob/main/CHANGELOG.md`} target="_blank" rel="noreferrer" className="link">
              What changed
            </a>
          </p>
        </div>
        <figure>
          <Image src={release.shots.light} alt={`${exp.companyName} running, on its Home tab`} width={1520} height={1080} sizes="(min-width: 1024px) 58vw, 100vw" priority className="h-auto w-full border-[3px] border-ink" />
          <figcaption className="mt-3">A screenshot of the real window.</figcaption>
        </figure>
      </div>
    </section>
  );
}
