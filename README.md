# kalanadidulanga.com

Portfolio site for Kalana Didulanga. Next.js App Router, statically generated,
deployed on Vercel.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19**
- **Tailwind CSS 4** for layout, one stylesheet of tokens and parts (`app/globals.css`)
- **TypeScript 6**, ESLint 9 (flat config)
- pnpm

All content lives in [`config/`](config/) as plain TypeScript. There is no
database and no CMS. Editing a page means editing the config file for it.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in what you need; all vars are optional
pnpm dev
```

Open <http://localhost:3000>.

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm build` | Production build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |

## Environment variables

Every variable is optional: the site builds and runs without a `.env` file.
Features degrade individually rather than failing the build.

| Variable | Used by | If unset |
| --- | --- | --- |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO` | `/api/contact` | Contact form returns 500 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Contact form bot check | The other spam checks stand alone |
| `GITHUB_TOKEN` | Reading Project Mouse releases (no scopes needed) | GitHub's lower anonymous rate limit applies |
| `NEXT_PUBLIC_RESUME_LINK` | "Download PDF" on `/resume` and `/about` | Only "Print or save as PDF" is offered |

## Design

The design is "The current": one field of moving lines behind every page, in exactly three colours.
Read [`docs/design-direction.md`](docs/design-direction.md) before changing how
anything looks. `docs/portfolio-vision/` and `docs/superpowers/` describe
earlier versions of the site.

Tests run in Chromium, Firefox and WebKit: `pnpm exec playwright install`, then
`pnpm test`. Add `--project=chromium` for one browser.

## Credits

Originally based on
[namanbarkiya/minimal-next-portfolio](https://github.com/namanbarkiya/minimal-next-portfolio).
