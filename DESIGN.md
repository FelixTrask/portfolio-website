# Design notes

The direction for this site, written down so future changes don't drift back to
the generic look that AI site builders default to.

## Idea

One signature thing, done properly: the hero is a live genetic algorithm (the
same idea as my Genetic Pathfinding project). The page loads showing my name as
plain type. Click or tap it and the letters burst into a population of dots that
evolve, generation by generation, until they spell the name again. Visitors can
drag to draw walls and watch the dots find another way. Everything else stays
quiet so that one thing gets the attention.

The feel borrows from Apple's Human Interface Guidelines (I read through
[dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill), MIT,
for the principles), not from Apple's look:

- **Direct manipulation.** You move things by touching them: drag the AR cube,
  click to drop a goal, press Send in the chat.
- **Nothing autoplays.** Every animation on the page starts because the visitor
  did something, and every long one can be skipped or stopped.
- **Feedback in place.** A button confirms its own action (Copy email turns into
  Copied) instead of a toast somewhere else.
- **Depth from layers, not effects.** White tiles on a light grey page. No
  shadows, blur or gradients doing the work.

## Palette: "Aluminum + Pacific"

| Role    | Light (default)           | Dark                      |
|---------|---------------------------|---------------------------|
| bg      | `#F5F5F7`                 | `#1C1C1E`                 |
| surface | `#FFFFFF`                 | `#2C2C2E`                 |
| fg      | `#1D1D1F`                 | `#F5F5F7`                 |
| muted   | `#6E6E73`                 | `#A1A1A6`                 |
| accent  | `#0B7A66` Pacific green   | `#3CC9AE`                 |

Neutral greys with one green taken from the Potomac palette this replaced. The
accent is for links, the primary button, switches, the active nav marker and
the focus ring. It is never a glow or a gradient. Every text pairing passes
WCAG AA (lowest is muted on bg at 4.66:1).

## Type

- **Mona Sans** (variable width and weight) for everything. Big type is
  extrabold and condensed (`font-stretch: 75%`), which gives the name its shape.
  Section titles sit at 87.5% width. Project titles widen to 100% on hover.
- **JetBrains Mono** only for real data (the sim readout, repo metadata).

## Shape

- Tiles: `rounded-[28px]` (`.tile`). Buttons: full pill (`.btn`).
- Lists are inset grouped: a tile with hairline dividers between rows.
- Nothing else gets rounded corners.

## Rules

Do not add:

- gradients of any kind, glows, coloured shadows, glass, backdrop blur (this
  includes "Liquid Glass")
- eyebrow labels, numbered section markers ("01 / About"), subtitles under headings
- fade-up-on-scroll reveals, count-up numbers, tilt cards, cursor spotlights, marquees
- pulsing "live" dots, emoji used as icons, icons in tinted squares
- toasts, anything that animates without being asked
- em dashes or filler words (seamless, elevate, leverage, crafting) in the copy

Motion is a spring that settles quickly, and it always answers something the
visitor did. `prefers-reduced-motion` gets the end state immediately.

## Copy

Plain first person. Say what the thing is and what it does. If a project gets a
`notes` field in `src/data/content.js`, use it for what I actually did or learned.
