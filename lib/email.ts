import { siteConfig } from "@/config/site";
import { profile } from "@/config/profile";
import { SocialLinks } from "@/config/socials";
import type { INTENTS } from "@/lib/contact";

/**
 * The two emails a contact message sends: the notice to Kalana and the copy
 * to the visitor. Table layout and inline styles, because that is what mail
 * clients render; every value a visitor typed is escaped before it is
 * placed in the HTML.
 */
export type ContactMessage = { name: string; email: string; message: string; intent?: (typeof INTENTS)[number] | "" };

const INTENT_LABELS: Record<(typeof INTENTS)[number], string> = {
  project: "A project",
  role: "A role",
  collaboration: "A collaboration",
  question: "A question",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const C = { ink: "#23102f", paper: "#fff0dc", coral: "#ff6f61", field: "#f6e3cc", line: "#dcc6b4", muted: "#5a4561" };
const FONT = "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif";
const site = siteConfig.url.replace("https://", "");
const text = (size: number, colour: string, more = "") => `margin:0;font:400 ${size}px/1.6 ${FONT};color:${colour};${more}`;
const link = (href: string, label: string, colour: string) => `<a href="${href}" style="color:${colour};text-decoration:underline;">${label}</a>`;

/** The picture on top is the site's own current, with the logo in it. */
function layout({ preheader, title, paragraphs, quoteTitle, quote, facts, after, button }: {
  preheader: string;
  title: string;
  paragraphs: string[];
  quoteTitle: string;
  quote?: string;
  facts: [string, string][];
  after?: string;
  button: { href: string; label: string };
}) {
  const social = SocialLinks.filter((s) => ["GitHub", "LinkedIn"].includes(s.name));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:${C.field};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.field};">
  <tr><td align="center" style="padding:32px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:14px;overflow:hidden;">
      <tr><td style="background:${C.ink};font:700 28px/1 ${FONT};color:${C.paper};text-align:center;">
        <a href="${siteConfig.url}" style="color:${C.paper};text-decoration:none;"><img src="${siteConfig.url}/email/current.jpg" width="600" alt="KayD" style="display:block;width:100%;height:auto;border:0;"></a>
      </td></tr>
      <tr><td style="background:${C.paper};padding:40px 32px 44px;">
        <h1 style="margin:0;font:400 32px/1.2 ${FONT};letter-spacing:-.03em;color:${C.ink};">${title}</h1>
        ${paragraphs.map((p) => `<p style="${text(17, C.ink, "margin-top:16px;")}">${p}</p>`).join("")}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:32px;"><tr>
          <td style="background:${C.field};border-radius:10px;padding:22px 24px;">
            <p style="${text(14, C.muted)}">${quoteTitle}</p>
            ${quote ? `<p style="${text(16, C.ink, "margin-top:8px;white-space:pre-wrap;word-break:break-word;")}">${quote}</p>` : ""}
            ${facts.map(([label, value], i) => `<p style="${text(14, C.ink, `margin-top:${i ? 2 : 16}px;word-break:break-word;`)}"><span style="color:${C.muted};">${label}:</span> ${value}</p>`).join("")}
          </td>
        </tr></table>
        ${after ? `<p style="${text(17, C.ink, "margin-top:28px;")}">${after}</p>` : ""}
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;"><tr>
          <td style="background:${C.coral};border-radius:99px;">
            <a href="${button.href}" style="display:inline-block;padding:15px 28px;font:700 16px/1 ${FONT};color:${C.ink};text-decoration:none;">${button.label}</a>
          </td>
        </tr></table>
      </td></tr>
      <tr><td style="background:${C.ink};padding:26px 32px;">
        <p style="${text(15, C.paper, "font-weight:700;")}">${profile.displayName}</p>
        <p style="${text(14, C.paper, "margin-top:2px;")}">${profile.headline}</p>
        <p style="${text(14, C.coral, "margin-top:12px;")}">${[link(siteConfig.url, site, C.coral), ...social.map((s) => link(s.link, s.name, C.coral))].join("&nbsp;&nbsp;&nbsp; ")}</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

const factsOf = (m: ContactMessage, email: string): [string, string][] => [
  ...(m.intent ? ([["About", INTENT_LABELS[m.intent]]] as [string, string][]) : []),
  ["From", `${escapeHtml(m.name)}, <a href="mailto:${email}" style="color:${C.ink};">${email}</a>`],
];

function textOf(m: ContactMessage) {
  return [`Name: ${m.name}`, `Email: ${m.email}`, ...(m.intent ? [`About: ${INTENT_LABELS[m.intent]}`] : []), "", m.message].join("\n");
}

/** The notice to Kalana. Replying goes to the visitor. */
export function ownerEmail(m: ContactMessage) {
  const name = escapeHtml(m.name);
  const email = escapeHtml(m.email);
  return {
    subject: `[KayD] ${m.intent ? INTENT_LABELS[m.intent] : "New message"} from ${m.name}`,
    text: textOf(m),
    html: layout({
      preheader: escapeHtml(m.message.slice(0, 120)),
      title: `${name} wrote to you`,
      paragraphs: ["Reply to this email and it goes straight to them."],
      quoteTitle: "Their message",
      quote: escapeHtml(m.message),
      facts: factsOf(m, email),
      button: { href: `mailto:${email}?subject=${encodeURIComponent("Re: your message")}`, label: `Reply to ${name.split(" ")[0]}` },
    }),
  };
}

const LINK = /https?:|www\.|[^\s@]\.(?!js\b)[a-z]{2,}\b/i;

/**
 * The confirmation to the visitor. Replying reaches Kalana. Anyone can type
 * someone else's address into the form, so text with a link in it is not
 * repeated here: that would let strangers send their links in his name.
 */
export function visitorEmail(m: ContactMessage) {
  const email = escapeHtml(m.email);
  const first = LINK.test(m.name) ? "" : m.name.split(" ")[0].slice(0, 30);
  const quoted = !LINK.test(m.message);
  const facts = factsOf({ ...m, name: first ? m.name : "You" }, email);
  return {
    subject: `Your message to ${profile.displayName}`,
    text: [
      first ? `Thanks, ${first}.` : "Thanks for writing.",
      "",
      "Your message is in my inbox. My reply will come to this address.",
      "",
      ...(quoted ? ["What you sent:", "", m.message, ""] : []),
      "Forgot something? Just reply to this email.",
      "",
      `Kalana`,
      siteConfig.url,
    ].join("\n"),
    html: layout({
      preheader: "Your message is in my inbox. My reply will come to this address.",
      title: first ? `Thanks, ${escapeHtml(first)}` : "Thanks for writing",
      paragraphs: ["Your message is in my inbox. My reply will come to this address."],
      quoteTitle: quoted ? "What you sent" : "Sent through my contact form",
      quote: quoted ? escapeHtml(m.message) : undefined,
      facts,
      after: "Forgot something? Just reply to this email.<br><br>Kalana",
      button: { href: `${siteConfig.url}/work`, label: "See my work" },
    }),
  };
}
