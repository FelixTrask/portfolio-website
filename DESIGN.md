# Design notes

The direction for this site, written down so future changes don't drift back to
the generic look that AI site builders default to.

## Idea

One signature thing, done properly: the hero is a live genetic algorithm (the
same idea as my Genetic Pathfinding project). Dots evolve until they spell my
name, and visitors can draw walls to make them find another way. Everything
else on the page stays quiet so that one thing gets the attention.

## Palette: "Potomac"

| Role    | Dark (default)        | Light                  |
|---------|-----------------------|------------------------|
| bg      | `#12352E` river green | `#E2EADC` sea-foam     |
| surface | `#1A4239`             | `#D3DDCB`              |
| fg      | `#DCE8D5`             | `#12352E`              |
| muted   | `#8FAE9F`             | `#3F5F53`              |
| accent  | `#FF6A3D` buoy orange | `#E2501F` / `#B23A12`  |

Orange is used only for walls in the simulation, link underlines, the active
nav marker and the focus ring. It is never a fill, a glow or a gradient.
Body text and muted text pass WCAG AA (4.5:1) on bg and surface in both themes.

## Type

- **Big Shoulders Display 800**: the name, section titles, project titles. Uppercase.
- **Atkinson Hyperlegible Next**: everything you read.
- **JetBrains Mono**: only for real data (the sim readout, repo metadata).

## Rules

Do not add:

- gradients of any kind, glows, coloured shadows, glass/backdrop blur
- eyebrow labels, numbered section markers ("01 / About"), subtitles under headings
- fade-up-on-scroll reveals, count-up numbers, tilt cards, cursor spotlights, marquees
- pulsing "live" dots, emoji used as icons, icons in tinted squares
- big uniform corner radii (`rounded-2xl` and up); corners stay between 0 and 4px
- em dashes or filler words (seamless, elevate, leverage, crafting) in the copy

Motion should answer what the visitor does (hover, drag, click). The hero is the
only thing that moves on its own, and it stops once the name has formed.

## Copy

Plain first person. Say what the thing is and what it does. If a project gets a
`notes` field in `src/data/content.js`, use it for what I actually did or learned.
