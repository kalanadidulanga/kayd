import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Experiences } from "@/config/experience";
import { publishedNotes, type NoteBlock } from "@/config/notes";
import { profile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/utils";

interface NoteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return publishedNotes.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: NoteProps): Promise<Metadata> {
  const { slug } = await params;
  const note = publishedNotes.find((n) => n.slug === slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.summary,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: { type: "article", siteName: "KayD", title: note.title, description: note.summary, publishedTime: note.published, modifiedTime: note.updated },
  };
}

function Block({ block }: { block: NoteBlock }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;
    case "h2":
      return (
        <h2 id={block.id} className="d d-md mt-14">
          {block.text}
        </h2>
      );
    case "code":
      return (
        <pre tabIndex={0} className="on-ink print mt-6 overflow-x-auto p-5">
          <code>{block.code}</code>
        </pre>
      );
    case "figure":
      return (
        <figure className="mt-8">
          <Image src={block.src} alt={block.alt} width={block.width} height={block.height} className="h-auto w-full border-[3px] border-ink" />
          <figcaption className="mt-3">{block.caption}</figcaption>
        </figure>
      );
  }
}

export default async function NotePage({ params }: NoteProps) {
  const { slug } = await params;
  const note = publishedNotes.find((n) => n.slug === slug);
  if (!note) notFound();
  const related = Experiences.filter((e) => note.related?.includes(e.id));
  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: note.title,
    description: note.summary,
    datePublished: note.published,
    dateModified: note.updated ?? note.published,
    url: `${siteConfig.url}/notes/${note.slug}`,
    author: { "@type": "Person", "@id": `${siteConfig.url}/#person`, name: profile.name },
  }).replace(/</g, "\\u003c");
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <header className="on-pink">
        <div className="wrap pb-14 pt-24 md:pt-32">
          <Link href="/notes" className="link">
            All notes
          </Link>
          <h1 className="d d-lg mt-8 max-w-[18ch]">{note.title}</h1>
          <p className="lead mt-6 max-w-[52ch]">{note.summary}</p>
          <p className="mt-6">
            <time dateTime={note.published}>{formatDate(note.published)}</time>
          </p>
        </div>
      </header>
      <div className="wrap py-16 md:py-24">
        <div className="prose max-w-[42rem] text-[1.1875rem] leading-[1.65] lg:ml-[16.6%]">
          {note.body.map((b, i) => (
            <Block key={i} block={b} />
          ))}
          {related.length ? (
            <aside aria-label="Related work" className="mt-16 border-t-4 border-ink pt-6">
              {related.map((e) => (
                <Link key={e.id} href={`/work/${e.id}`} className="key bg-pink">
                  See the project: {e.companyName}
                </Link>
              ))}
            </aside>
          ) : null}
        </div>
      </div>
    </article>
  );
}
