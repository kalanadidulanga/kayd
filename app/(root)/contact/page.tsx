import type { Metadata } from "next";

import { Top } from "@/components/flow/top";
import { ContactForm } from "@/components/forms/contact-form";
import { SocialLinks } from "@/config/socials";
import { CONTACT_EMAIL as email, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: "Write to Kalana D. Koralegedara, full stack engineer, about a project, a role, a collaboration or anything else. The message goes straight to my inbox.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Top>
      <div className="grid gap-16 lg:grid-cols-[5fr_6fr] lg:gap-28">
        <div>
          <h1 className="d d-lg max-w-[13ch]">Tell me what needs to work better</h1>
          <p className="lead mt-8 max-w-[34ch]">A product idea, a process that wastes your day, an engineering role, or simply hello.</p>
          <ul className="mt-10 w-fit">
            {SocialLinks.map((item) => {
              const mail = item.link.startsWith("mailto:");
              return (
                <li key={item.name}>
                  <a href={item.link} {...(mail ? {} : { target: "_blank", rel: "noreferrer" })} className="inline-flex min-h-11 items-center gap-2 hover:text-coral">
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="underline underline-offset-4">{mail ? email : item.name}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <ContactForm email={email} />
      </div>
    </Top>
  );
}
