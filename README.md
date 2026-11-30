# Datum Collective website

The website for [Datum Collective](https://github.com/Datum-Collective), a group of technically curious people building across software, robotics and research. Its first product is [RIFT](https://github.com/Datum-Collective/RIFT-coding-agent), a coding agent that runs your tests instead of telling you they passed.

This repository is a redesign of the site. The work runs in three phases:

1. **Design system**: tokens, type, motion and shared components. *(done)*
2. **Information architecture**: page structure, section order and content. *(done)*
3. **Fixes and polish**: real data, accessibility, performance and final QA. *(done)*

## Project Leads

- **Pranav Mesta**
- **Rishikesh Yadav**

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4 (design tokens in `@theme`)
- IBM Plex Sans and IBM Plex Mono, self-hosted via Fontsource (SIL OFL)
- Vitest and Testing Library
- Deployed on Netlify

## Getting started

Requires Node 22 or later and pnpm 10.

```bash
pnpm install
pnpm dev
```

The site runs at http://localhost:3000. The design system style guide is at http://localhost:3000/system.html.

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm test` | Run the test suite once |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm lint` | Type-check with `tsc` |
| `pnpm build` | Build for production into `dist/` |

## Design system

Everything visual comes from a small set of tokens and components:

- `src/styles/tokens.css`: colours, type families and motion timing. A test checks every text and control colour against WCAG AA contrast whenever a value changes.
- `src/styles/typography.css`: the nine type styles (`type-display` to `type-code`).
- `src/components/ui`: buttons, links, tags, code blocks, tabs, disclosures and cards.
- `src/components/layout`: container, sections, navigation, skip link and footer.
- `src/components/ascii`: the ASCII field and the hover text scramble.
- `src/context/MotionContext.tsx`: one switch for all motion. It follows the visitor's reduced-motion setting and can be overridden from the footer.

The same tokens and components are mirrored in the Figma library "Datum design system".

Design decisions and the build plan for each phase live in `docs/design/`.

## Principles

- One focal point per section, one primary action at most.
- Dark only, square corners, no shadows or glows.
- Status colours appear only for real states, never as decoration.
- WCAG 2.2 AA, fully keyboard-operable, reduced motion respected.

## Launch checklist

When the site is ready to go public:

1. In Netlify, turn off visitor protection: **Project configuration → Access & security → Visitor access → Site protection: none**.
2. Check each share preview with [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/), by posting a link in an X draft, and by sending a link in WhatsApp. Check `/`, `/rift` and `/contact`. Each should show its own image, title and description.
3. Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
4. Make the GitHub repository public, if you want the code visible.
5. Optional: connect a custom domain in Netlify. Canonical URLs, the sitemap and share previews pick it up automatically on the next deploy.

## Licence

MIT, matching the licence stated on the site. A `LICENSE` file still needs to be added by the Datum Collective maintainers.
