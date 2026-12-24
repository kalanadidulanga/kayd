# Design direction: The current

Chosen 2026-12-24, by Kalana, from 23 drawn options. Replaces The crew, Triplicate and every earlier direction.

## Idea

An order, a booking, a visa application: each runs through a lot of software before anyone sees a result. Kalana builds that software. So the whole site stands in one moving field of fine lines, and the lines behave like the thing being described: work floats past on a river, an order falls through the layers of a system, a job runs along the years.

## Three colours

| Name | Hex | Use |
|---|---|---|
| Ink | `#23102F` | The page, and text on the other two |
| Cream | `#FFF0DC` | Text on ink, and the calmer sections |
| Coral | `#FF6F61` | The lines, the main action, the footer |

Text is cream on ink, ink on cream, or ink on coral. Never cream on coral. The only other colours are inside photographs and project screenshots. Tints are mixed from these three with `color-mix`.

## Type

- **Unbounded**, weight 300, for display. Never larger than a headline: no giant letters.
- **Onest** for reading.

Both are open source (SIL OFL).

## How a section uses the current

`components/flow/flow.tsx` draws one fixed WebGL canvas behind every page. Sections have no background of their own; they ask for one:

| Attribute | Values | Meaning |
|---|---|---|
| `data-flow` | `drift` `river` `fall` `swirl` `whirl` `face` `calm` | What the lines do while the section is in view. `calm` is for reading. |
| `data-tone` | `ink` `cream` `coral` | The page and text colours. |
| `data-rock` | padding in px | The lines part around this element. **Everything with text needs one.** Size it to the words (`w-fit`), or the lines have nowhere to go. |
| `data-whirl` | | The round thing the lines circle in a `whirl` section. |
| `data-stop` | a short name | Names the section in the folded header and on the scroll bar. |

`<Top>` opens an inner page; its headings, paragraphs, lists and forms are rocks already.

## Moments

1. Home: the name in the swirl, the sentence that lights up, the river of work, one order falling through, the service list, and Kalana drawn in level lines (hover shows the photo).
2. Work: every project by year; the screenshot beside the list wipes to the one you point at.
3. A project: the layers of the system hang in a waterfall.
4. About: each role is a strand along the years, and each skill has one stroke per project that uses it.
5. Lab: the lines circle a donut you can spin.
6. Contact: a sent message rings out through the lines. So does any click, anywhere.
7. The header folds into a pill naming the section. The scroll bar is one strand that ripples; drag it, or press near a mark. Mouse only; touch keeps the native bar.
8. The logo: "KayD" in the heaviest Unbounded, made only of wavy cream and coral lines that keep running through the letters. Point at it and they run faster. The icon is the K cut from the same lines, fewer and thicker so it holds at tab size.
9. The footer: everything turns around "Say hello".

## Rules

- Nothing invented. Facts and numbers come from `config/`.
- Photos of Kalana appear on Home and About only, one each. No cartoons.
- Reduced motion gives one still picture and the complete page. No JavaScript gives the complete page on ink.
- Lines are 1.5px. Sentence case. No eyebrow labels, no gradients, no arrows on links.
- Check at 1920 and 2400 wide, not only on a laptop.

## Known test quirk

Playwright's WebKit build on Windows draws every variable font at its default weight, on any page, so headings look wrong in its screenshots. Judge type in real Safari, not there.

## Speed

The current must stay smooth on a cheap phone. What keeps it so (`components/flow/flow.tsx`):

- A piece of a trail is sent to the graphics chip once, then only fades. The portrait's lines are sent once.
- `STEPS` lists how much to draw. A device whose frames run long moves down a step by itself, and remembers it for the visit.
- Phones start lower, read positions a few times a second instead of every frame, and never download the smooth wheel scrolling.
- Check changes with the CPU slowed 6x and software graphics (`--use-angle=swiftshader`). In December 2026 that gave about 55 frames a second on Home and 38 at the portrait, from 10 and 5 before.

## Being found

- `lib/seo.ts` gives each page its title, address, share picture and structured data. New pages use `pageMeta`.
- `/llms.txt` and `/llms-full.txt` are the site as plain text for AI assistants, built from `config/` by `lib/llms.ts`.
- `public/og.jpg` keeps the name inside the middle square, because chat apps crop to it.
