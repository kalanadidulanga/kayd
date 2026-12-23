# Design direction: Triplicate

Chosen 2026-12-23. Replaces every earlier direction.

## Idea

Most of Kalana's work sits behind a counter: tills, hotel front desks, a pharmacy, an invoice app, admissions staff. The site is that counter's bill book. The header is the receipt printer, the pages are its copies.

## Three colours

| Name | Hex | Use |
|---|---|---|
| Carbon ink | `#2222C8` | Text on both papers, and full surfaces |
| White copy | `#F4F5FB` | Reading surfaces, text on ink |
| Pink copy | `#FFA6CF` | The header, the main button, the paid moment, Kalana |

Ink on paper 9.1:1, ink on pink and pink on ink 5.4:1. Never paper on pink. Lines and field backgrounds are mixes of the three. Only project screenshots bring other colours. Use the `on-ink`, `on-paper` and `on-pink` classes; `tests/site.spec.ts` rejects other pairs.

## Type

- **Anybody** for display. Its width axis (`--w`, 50 to 150) is the voice: a till printer emphasises by printing double width, so emphasis here is width, not colour or italics.
- **Instrument Sans** for reading.
- **Martian Mono** only on printed things: receipts, tickets, project facts.

All three are open source (SIL OFL).

## Moments

1. The receipt in the hero: prints, swings, tears, and every row links to a project.
2. Work sheets that stack and tilt like pages in the book.
3. Unpaid to Paid: the pharmacy's real payment flow, driven by scroll.
4. The order ticket that fills in the contact form.

Everything else stays quiet. Printing moves in steps; paper moves with physics.

## Rules

- Nothing invented. Facts and numbers come from `config/`.
- Reduced motion and no JavaScript both give the complete page, still.
- Sentence case. No eyebrow labels, no icon cards, no gradients, no arrows on links.

## Known test quirk

Playwright's WebKit build on Windows draws every variable font at its default weight, on any page, so headings look thin in its screenshots. Judge type in real Safari, not there.
