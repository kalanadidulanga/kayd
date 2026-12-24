import { educations } from "@/config/educations";
import { Experiences, type ExperienceInterface } from "@/config/experience";
import { publishedNotes } from "@/config/notes";
import { profile } from "@/config/profile";
import { services } from "@/config/services";
import { siteConfig } from "@/config/site";
import { SocialLinks } from "@/config/socials";
import { formatRange, roles } from "@/config/work-history";
import { CONTACT_EMAIL, abs } from "@/lib/seo";
import { skillLabel } from "@/lib/skills";
import { DOMAINS, OWNERSHIP, PLATFORMS, projectOwnership, projectPlatform, projectYears } from "@/lib/work";

/**
 * The site as plain Markdown for AI assistants (see llmstxt.org), built from
 * the same config as the pages, so the two cannot disagree.
 */
const section = (title: string, lines: string[]) => [`## ${title}`, "", ...lines, ""];

const intro = () => [
  `# ${profile.name}`,
  "",
  `> ${siteConfig.description}`,
  "",
  `Also known as: ${profile.alternateNames.join(", ")}.`,
  "",
  ...profile.about.flatMap((p) => [p, ""]),
  ...section("Contact", [
    `- [Contact form](${abs("/contact")})`,
    `- Email: ${CONTACT_EMAIL}`,
    ...SocialLinks.filter((s) => !s.link.startsWith("mailto:")).map((s) => `- [${s.name}](${s.link})`),
  ]),
  ...section("Roles", roles.map((r) => `- ${r.title ? `${r.title}, ` : ""}${r.company}. ${formatRange(r)}.${r.note ? ` ${r.note}` : ""}`)),
  ...section("Services", services.map((s) => `- ${s.title}: ${s.blurb}`)),
];

const notes = () => section("Notes", publishedNotes.map((n) => `- [${n.title}](${abs(`/notes/${n.slug}`)}): ${n.summary}`));

export function llms() {
  return [
    ...intro(),
    ...section("Pages", [
      `- [Work](${abs("/work")}): every project, searchable`,
      `- [About](${abs("/about")}): roles, skills with the projects behind them, education`,
      `- [Resume](${abs("/resume")}): one printable page`,
      `- [Lab](${abs("/lab")}): games, animations and small tools`,
    ]),
    ...section("Projects", Experiences.map((e) => `- [${e.companyName}](${abs(`/work/${e.id}`)}): ${e.shortDescription}`)),
    ...notes(),
    ...section("Optional", [`- [Everything on one page](${abs("/llms-full.txt")}): full project and note text`]),
  ].join("\n");
}

function project(e: ExperienceInterface) {
  const facts: [string, string | undefined][] = [
    ["Page", abs(`/work/${e.id}`)],
    ["Year", projectYears(e)],
    ["Runs on", PLATFORMS[projectPlatform(e)]],
    ["For", DOMAINS[e.domain]],
    ["Kind", OWNERSHIP[projectOwnership(e)]],
    ["Kalana's part", e.role],
    ["Contribution", e.contribution],
    ["Built with", e.techStack.map(skillLabel).join(", ")],
    ["Live site", e.websiteLink],
    ["Source code", e.githubLink],
  ];
  const { paragraphs = [], bullets = [] } = e.descriptionDetails ?? {};
  return [
    `### ${e.companyName}`,
    "",
    e.shortDescription,
    "",
    ...facts.filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`),
    "",
    ...(e.caseStudy ? [`Problem: ${e.caseStudy.problem}`, "", `Approach: ${e.caseStudy.approach}`, "", ...(e.caseStudy.outcome ? [`Outcome: ${e.caseStudy.outcome}`, ""] : [])] : []),
    ...paragraphs.flatMap((p) => [p, ""]),
    ...(bullets.length ? [...bullets.map((b) => `- ${b}`), ""] : []),
    ...(e.decisions?.length ? ["Decisions:", "", ...e.decisions.map((d) => `- ${d}`), ""] : []),
  ];
}

export function llmsFull() {
  return [
    ...intro(),
    ...section("Education", educations.map((e) => `- ${e.title}, ${e.where}`)),
    "## Projects",
    "",
    ...Experiences.flatMap(project),
    "## Notes",
    "",
    ...publishedNotes.flatMap((n) => [
      `### ${n.title}`,
      "",
      `${abs(`/notes/${n.slug}`)}, ${n.published}`,
      "",
      ...n.body.flatMap((b) => (b.type === "p" ? [b.text, ""] : b.type === "h2" ? [`#### ${b.text}`, ""] : b.type === "code" ? ["```" + b.lang, b.code, "```", ""] : [b.caption, ""])),
    ]),
  ].join("\n");
}
