import type { Metadata } from "next";

import { SocialLinks } from "@/config/socials";
import { profile } from "@/config/profile";
import { siteConfig } from "@/config/site";

const abs = (path: string) => (path.startsWith("http") ? path : `${siteConfig.url}${path}`);

export const PERSON = { "@id": `${siteConfig.url}/#person` };
export const CONTACT_EMAIL = SocialLinks.find((s) => s.link.startsWith("mailto:"))!.link.replace("mailto:", "");

const CARD = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: `${profile.displayName}, full stack engineer. Fine coral lines flow around the name on dark purple.`,
};

/**
 * Everything a page tells search engines and share previews. Setting
 * `openGraph` on a page replaces the layout's whole object, so each page
 * states its own title, address and picture here rather than losing them.
 */
export function pageMeta({ title, description, path, image, ...rest }: {
  title: string;
  description: string;
  path: string;
  /** A project's real screenshot, shown in place of the site card. */
  image?: { src: string; alt: string };
  type?: "website" | "article" | "profile";
  published?: string;
  updated?: string;
}): Metadata {
  // Through the image service, so previews that cannot read WebP get a JPEG.
  const images = [image ? { url: `/_next/image?url=${encodeURIComponent(image.src)}&w=1200&q=75`, alt: image.alt } : CARD];
  const shared = path === "/" ? title : `${title} | ${profile.displayName}`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: siteConfig.name,
      locale: "en_US",
      url: path,
      title: shared,
      description,
      images,
      ...(rest.type === "article"
        ? { type: "article" as const, publishedTime: rest.published, modifiedTime: rest.updated ?? rest.published, authors: [siteConfig.url] }
        : { type: rest.type ?? ("website" as const) }),
    },
    twitter: { card: "summary_large_image", title: shared, description, images },
  };
}

/** Where a page sits in the site, for search results. */
export const crumbs = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as const, ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path === "/" ? "" : path) })),
});

/** Escaped, so no value can close the script tag. */
export const jsonLd = (...graph: object[]) => ({ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") });

export { abs };
