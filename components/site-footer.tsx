import Link from "next/link";

import { BigName } from "@/components/big-name";
import { profile } from "@/config/profile";
import { SocialLinks } from "@/config/socials";

export function SiteFooter() {
  const mail = SocialLinks.find((s) => s.link.startsWith("mailto:"))!;
  return (
    <footer className="on-ink overflow-hidden">
      <div className="wrap grid gap-12 pb-14 pt-20 md:grid-cols-[1fr_auto] md:items-end md:pt-28">
        <div>
          <p className="lead">Tell me what needs to work better.</p>
          <a href={mail.link} className="d link mt-4 inline-block text-[clamp(1.05rem,3.6vw,3.4rem)] leading-[1.15]" style={{ "--w": 82 } as React.CSSProperties}>
            {mail.link.replace("mailto:", "")}
          </a>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 md:flex-col md:text-right">
          {SocialLinks.filter((s) => s !== mail).map((s) => (
            <li key={s.name}>
              <a href={s.link} target="_blank" rel="noreferrer" className="link inline-block py-1">
                {s.name}
              </a>
            </li>
          ))}
          <li>
            <Link href="/resume" className="link inline-block py-1">
              Resume
            </Link>
          </li>
        </ul>
      </div>
      <p className="wrap pb-6">{profile.name}</p>
      <BigName />
    </footer>
  );
}
