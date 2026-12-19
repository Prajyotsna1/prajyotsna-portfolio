# Prajyotsna · Portfolio

A one-page pixel-arcade portfolio built with React, TypeScript and Vite.

**Play it live: [prajyotsna-portfolio.vercel.app](https://prajyotsna-portfolio.vercel.app)**

[![Websites you can play](public/og.png)](https://prajyotsna-portfolio.vercel.app)

Walk the character to collect coins, insert cartridges to read about me, work a claw machine to win projects, and play cassette tapes to hear about my experience.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build locally
```

Requires Node 18 or newer.

## Stack

| Concern | Choice |
| --- | --- |
| UI | React 18 + TypeScript |
| Build | Vite 5 |
| Styles | CSS Modules (one `.module.css` per component, so class and keyframe names never clash) |
| Graphics | Inline SVG components |
| Motion | CSS keyframes and transitions, `requestAnimationFrame` where physics is needed |
| Sound | Web Audio API |
| Hosting | Vercel, Netlify or GitHub Pages (static `dist/`) |

## Structure

```
public/
  sky/                      8 time-of-day backgrounds (switch on IST time)
src/
  main.tsx                  entry
  App.tsx                   page order
  styles/global.css         tokens, fonts, reset, reduced motion
  data/
    sections.ts             nav sections and ids
    sky.ts                  sky phases and start times
    sprite.ts               pixel character, built once into SVG paths
  hooks/
    useSky.ts               current sky from IST time
    useScrolled.ts          nav pill state
    useActiveSection.ts     nav underline for the section in view
  game/GameContext.tsx      coins, XP and level shared by Home and the nav
  components/
    Nav/                    fixed nav with LVL, XP bar and coins
    PixelSprite/            the pixel character, reused across sections
  lib/dc.ts                 bridge for canvas-style section logic (state, setState, renderVals)
  sections/
    Home/                   hero, handheld console, walkable world
    About/                  cartridge shelf + retro computer
    Work/                   claw machine that awards projects
    Experience/             cassette deck and tape rack
    Hobbies/                night-field scene: vending machine, quill, boombox, chess, hoop
    Footer/                 contact + footer, from the FooterCrowd1 artboard (contact links: CONTACT in Footer.tsx)
design/                     the canvas artboards (*.dc.html) the generated sections are built from
scripts/
  dc2react.mjs              regenerates a section's *View.tsx + *.module.css from a canvas artboard
```

## How sections map to the design canvas

About, Work, Experience and Hobbies are generated from the canvas artboards, so the markup stays identical to the design:

| File | What it holds |
| --- | --- |
| `XView.tsx` | the artboard markup as JSX (generated, don't hand-edit) |
| `X.module.css` | the artboard's styles (generated) |
| `X.tsx` | the section's state and handlers, ported from the artboard script |

The artboards are kept in `design/`. To rebuild a section after changing its artboard, overrides or patches:

```bash
node scripts/dc2react.mjs design/Experience.dc.html src/sections/Experience Experience sx-exp
```

| Section | Artboard | Root class |
| --- | --- | --- |
| About | `design/AboutCartridge.dc.html` | `sx-about` |
| Work | `design/Claw3dDeep.dc.html` | `sx-work` |
| Experience | `design/Experience.dc.html` | `sx-exp` |
| Hobbies | `design/HobbyNight.dc.html` | `sx-hob` |
| Footer | `design/FooterCrowd1.dc.html` | `sx-foot` |

Desktop layout tweaks (heading beside the main object, Hobbies title placement) live in `X.overrides.css` next to each section; the converter appends them to the generated module, so they survive a regenerate. Changes to the markup itself live in `X.patches.mjs`, which the converter applies to the artboard before converting: either find/replace pairs or functions that rewrite the markup. That is where the content you will most often edit lives:

- **Projects:** `PROJECTS` in `Work/Work.patches.mjs`, plus a capsule spot in its `COLS`/`LOW`. Keep `COLS`, `LOW`, `FILES` and `NAMES` in `Work.tsx` in step (one entry per project). Seven capsules is about the most the machine fits.
- **Experience tapes:** `TAPES` in `Experience/Experience.patches.mjs` (keep `ORG`, `SLUG` and `TRACKS` in `Experience.tsx` in step).
- **Skills, quests, training:** `About/About.patches.mjs`.
- Hobbies songs screen and sizes, Footer links and clickable crowd: their own patches files. On desktop widths each section is also wrapped in `FitToScreen`, which scales it down (to 70% at most) so it fills exactly one screen height.

The last argument is the artboard's root class (`sx-about`, `sx-work`, `sx-exp`, `sx-hob`). Each artboard's own copy of the nav is dropped; the site-wide `Nav` replaces it.

## Books and tab icon

- **Books** in the Hobbies vending machine: `BOOKS` in `Hobbies/Hobbies.patches.mjs` (eight slots, A1 to D2), with `TITLES` and `AUTH` in `Hobbies.tsx` kept in step. Covers are WebP files in `public/covers/` (from Open Library, cropped to 288 × 400).
- **Tab icon:** the pixel character's avatar. `node scripts/favicon.mjs` redraws `public/favicon.svg`, `public/favicon.png` and `public/apple-touch-icon.png`.

## Link preview

When the site's link is shared (WhatsApp, LinkedIn, Slack…), the app shows the title, description and `public/og.png` set in the `og:` and `twitter:` tags in `index.html`. The image is drawn by a script; edit the text in `scripts/og-image.mjs` and run:

```
node scripts/og-image.mjs
```

It needs Microsoft Edge or Google Chrome installed. The tags point at the live address, so previews update only after a deploy, and apps such as WhatsApp keep an old preview cached for a while.

## Deploying

The site is hosted on Vercel (project `prajyotsna-portfolio`, live at https://prajyotsna-portfolio.vercel.app). This folder is already linked to that project (`.vercel/`), so to publish your latest changes run, from this folder:

```
npx vercel@latest deploy --prod
```

Vercel builds it with `npm run build` and serves `dist/`. Run `npx vercel@latest login` first if you are signed out.
