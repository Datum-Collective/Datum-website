# Datum Collective website

The website for [Datum Collective](https://github.com/Datum-Collective), an independent engineering collective building open-source verification tools. Its first project is [RIFT](https://github.com/Datum-Collective/RIFT-coding-agent), a coding agent that runs your tests instead of telling you they passed.

This repository is a redesign of the site. The work runs in three phases:

1. **Design system**: tokens, type, motion and shared components. *(done)*
2. **Information architecture**: page structure, section order and content. *(in progress)*
3. **Fixes and polish**: real data, accessibility, performance and final QA.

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

## Licence

MIT, matching the licence stated on the site. A `LICENSE` file still needs to be added by the Datum Collective maintainers.
