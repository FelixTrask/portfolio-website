Just a simple portfolio website :) — the dark, lime-accented look of the 2026 site mixed with Dial-Up
Delight (blackletter, label-tape type, chrome buttons, grit) and a Frutiger Aero sky.

A draggable pile of real project captures, a Vista-style taskbar with a start orb, poppable bubbles, a
day / night sky, live GitHub stats with a language-filtered repo list, live NoVa weather, a pretend
terminal for saying hi, and a fish tank where every fish is a programming language.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173/portfolio-website/
npm run build    # outputs to dist/
npm run deploy   # builds and publishes dist/ to GitHub Pages
```

## Where things live

- `src/data.js` — all the content: bio, hobbies, toolbox, projects, faq, 88×31 buttons, achievements
- `src/sections/` — the page sections (hero, aquarium, about, marquee, projects, github stats, terminal, faq, footer)
- `src/components/` — boot screen, sky, bubbles, taskbar, start menu, draggable, windows, toasts
- `src/hooks/` — GitHub + Open-Meteo fetching (cached in localStorage), clock, scroll helpers
- `src/styles/` — plain CSS; theme tokens are at the top of `base.css`
- `public/img/` — project images: chip layouts captured from the Tiny Tapeout GDS viewer, screenshots of
  ClearChat and Future Coders Camp, and Diminished's tileset

## To do

- Add a real photo of Felix to the About section (the GitHub avatar dinghy stands in for now).
- Add images for the Apothecary AR project, Genetic Pathfinding, Aircraft Simulator and Game Simulation;
  they show as text-only entries until they have an `image` in `src/data.js`.

Live data comes from the public GitHub API (no token, cached for 30 minutes to stay under the
60-requests-an-hour limit) and Open-Meteo (no key needed).
