import type { Metadata } from "next";

import { ContactForm } from "@/components/forms/contact-form";
import { SocialLinks } from "@/config/socials";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch about a project, a role, a collaboration, or anything else.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const email = SocialLinks.find((s) => s.link.startsWith("mailto:"))!.link.replace("mailto:", "");
  return (
    <div className="on-pink">
      <div className="wrap grid gap-14 pb-28 pt-28 lg:grid-cols-[5fr_6fr] lg:gap-20 md:pt-36">
        <div>
          <h1 className="d d-lg" style={{ "--w": 92 } as React.CSSProperties}>
            Tell me what needs to work better.
          </h1>
          <p className="lead mt-8 max-w-[34ch]">A product idea, a process that wastes your day, an engineering role, or simply hello.</p>
          <ul className="mt-10 space-y-1">
            {SocialLinks.map((item) => {
              const mail = item.link.startsWith("mailto:");
              return (
                <li key={item.name}>
                  <a href={item.link} {...(mail ? {} : { target: "_blank", rel: "noreferrer" })} className="inline-flex min-h-11 items-center gap-3 hover:bg-ink hover:text-paper">
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="underline underline-offset-4">{mail ? email : item.name}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="ticket self-start">
          <div className="ticket-body sm:!p-10">
            <ContactForm email={email} />
          </div>
        </div>
      </div>
    </div>
  );
}
