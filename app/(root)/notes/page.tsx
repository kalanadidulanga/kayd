import type { Metadata } from "next";
import Link from "next/link";

import { Top } from "@/components/flow/top";
import { publishedNotes } from "@/config/notes";
import { pageMeta } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  ...pageMeta({ title: "Engineering notes", description: "Engineering notes: the reasoning behind decisions in systems I have built.", path: "/notes" }),
  robots: publishedNotes.length ? undefined : { index: false },
};

export default function NotesPage() {
  return (
    <>
      <Top>
        <h1 className="d d-xl">Notes</h1>
        <p className="lead mt-6 max-w-[34ch]">Why I built things the way I did, one decision at a time.</p>
      </Top>
      <section aria-label="All notes" className="band" data-flow="calm" data-tone="cream" data-stop="Notes">
        <div className="wrap">
          <ul data-testid="notes-index" className="grid gap-[clamp(4rem,9vw,8rem)]">
            {publishedNotes.map((n) => (
              <li key={n.slug} className="md:even:justify-self-end">
                <Link href={`/notes/${n.slug}`} className="row !p-0">
                  <span className="row-in" data-rock="16">
                    <span className="d d-lg max-w-[17ch]">{n.title}</span>
                    <span className="lead mt-5 block max-w-[50ch]">{n.summary}</span>
                    <time dateTime={n.published} className="mt-3 block">
                      {formatDate(n.published)}
                    </time>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
