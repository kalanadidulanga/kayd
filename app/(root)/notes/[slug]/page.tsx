import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Top } from "@/components/flow/top";
import { Experiences } from "@/config/experience";
import { publishedNotes, type NoteBlock } from "@/config/notes";
import { profile } from "@/config/profile";
import { formatDate } from "@/lib/utils";
import { projectCover } from "@/lib/work";
import { PERSON, abs, crumbs, jsonLd, pageMeta } from "@/lib/seo";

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
  return pageMeta({ title: note.title, description: note.summary, path: `/notes/${note.slug}`, type: "article", published: note.published, updated: note.updated });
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
        <pre tabIndex={0} className="on-ink mt-6 overflow-x-auto rounded-[0.6rem] p-6 font-mono text-[0.95rem]">
          <code>{block.code}</code>
        </pre>
      );
    case "figure":
      return (
        <figure className="mt-8">
          <Image src={block.src} alt={block.alt} width={block.width} height={block.height} className="shot" />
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
  const url = abs(`/notes/${note.slug}`);
  const ld = jsonLd(
    {
      "@type": "BlogPosting",
      headline: note.title,
      description: note.summary,
      keywords: note.topics.join(", "),
      datePublished: note.published,
      dateModified: note.updated ?? note.published,
      url,
      mainEntityOfPage: url,
      image: abs("/og.jpg"),
      author: { "@type": "Person", ...PERSON, name: profile.name, url: abs("") },
    },
    crumbs(["Notes", "/notes"], [note.title, `/notes/${note.slug}`])
  );
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={ld} />
      <Top>
        <p>
          <Link href="/notes" className="link font-semibold">
            All notes
          </Link>
        </p>
        <h1 className="d d-xl mt-8 max-w-[16ch]">{note.title}</h1>
        <p className="lead mt-8 max-w-[52ch]">{note.summary}</p>
        <p className="mt-6">
          <time dateTime={note.published}>{formatDate(note.published)}</time>
        </p>
      </Top>
      {/* The lines slow down here, and keep to the margins. */}
      <div data-flow="calm" data-tone="cream" className="band">
        <div className="wrap">
          <div data-rock="24" className="prose mx-auto max-w-[42rem] text-[1.1875rem] leading-[1.7]">
            {note.body.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </div>
        </div>
      </div>
      {related.length ? (
        <aside aria-label="Related work" data-flow="river" data-tone="ink" data-stop="The project" className="band">
          <ul className="wrap grid gap-24">
            {related.map((e) => {
              const pic = projectCover(e);
              return (
                <li key={e.id} className={pic ? "toy" : undefined}>
                  {pic ? (
                    <div className="raft-pic" data-rock="8">
                      <Image src={pic} alt={`${e.companyName} screenshot`} fill sizes="(min-width: 900px) 50vw, 100vw" className="object-cover object-top" />
                    </div>
                  ) : null}
                  <div data-rock="14" className="w-fit">
                    <h2 className="d d-lg max-w-[16ch]">{e.companyName}</h2>
                    <p className="lead mt-5 max-w-[44ch]">{e.shortDescription}</p>
                    <Link href={`/work/${e.id}`} className="key mt-8">
                      See the project
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
