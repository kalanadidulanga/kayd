import type { Metadata } from "next";
import Link from "next/link";

import { publishedNotes } from "@/config/notes";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Notes",
  description: "Engineering notes: the reasoning behind decisions in systems I have built.",
  alternates: { canonical: "/notes" },
  robots: publishedNotes.length ? undefined : { index: false },
};

export default function NotesPage() {
  return (
    <div className="wrap pb-28 pt-28 md:pt-36">
      <h1 className="d d-xl" style={{ "--w": 130 } as React.CSSProperties}>
        Notes
      </h1>
      <p className="lead mb-14 mt-6 max-w-[44ch]">Why I built things the way I did, one decision at a time.</p>
      <ul data-testid="notes-index" className="border-b-2 border-[var(--line)]">
        {publishedNotes.map((n) => (
          <li key={n.slug}>
            <Link href={`/notes/${n.slug}`} className="row !py-8">
              <span className="name d d-lg max-w-[18ch]">{n.title}</span>
              <time dateTime={n.published} className="pt-2">
                {formatDate(n.published)}
              </time>
              <span className="lead col-span-2 mt-2 max-w-[58ch]">{n.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
