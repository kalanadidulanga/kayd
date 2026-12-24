import Link from "next/link";

import { profile } from "@/config/profile";
import { SocialLinks } from "@/config/socials";

export function SiteFooter() {
  const mail = SocialLinks.find((s) => s.link.startsWith("mailto:"))!;
  return (
    <footer className="foot" data-flow="whirl" data-tone="coral" data-stop="Say hello">
      <Link href="/contact" className="eye d" data-whirl="" data-rock="4">
        Say hello
      </Link>
      <div className="foot-row">
        <p data-rock="8">
          <span className="block">{profile.name}</span>
          <a href={mail.link} className="link font-semibold">
            {mail.link.replace("mailto:", "")}
          </a>
        </p>
        <ul data-rock="8">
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
    </footer>
  );
}
