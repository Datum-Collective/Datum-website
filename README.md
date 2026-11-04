# Datum Collective Website

The official public website for Datum Collective, presenting the collective, its projects, research, engineering work, members, and development across epochs.

## Status

**In development.** A working prototype is built and deployed to Netlify (see [Development](#development)).

## Project Leads

- **Pranav Mesta**
- **Rishikesh Yadav**

## Objective

Build a minimal, technically focused public website that represents Datum Collective and provides a central place to present its projects, research, engineering work, and development.

The website should communicate what Datum is and what we build without presenting the collective as a conventional startup or commercial organisation.

## Design Direction

The website should follow Datum's established **ASCII, minimalist, technical aesthetic**.

The visual language should favour:

- Monospaced typography
- ASCII and text-based visual elements
- Minimal colour
- High contrast
- Generous whitespace
- Simple geometric layouts
- Restrained, information-focused interfaces
- Minimal decorative UI

The site should feel technical and deliberate rather than polished in a conventional corporate or startup style.

### Reference

Our current primary visual reference is:

https://ertdfgcvb.xyz/

The reference is intended to communicate the visual language and interaction philosophy, not to be reproduced directly.

The final design should remain distinctly **Datum**.

## Scope

The initial website is expected to include:

- **Home** — Introduction to Datum Collective
- **About** — Purpose, philosophy, and structure
- **Projects** — Current and completed projects
- **Research** — Research work and technical outputs
- **Members** — Current members and their roles
- **Epochs** — Historical record of Datum's development
- **Contact** — Appropriate channels for reaching Datum

The information architecture may change during development.

## Collaboration

**Slack** is used for day-to-day coordination, discussion, and task assignment.

**GitHub Issues** are used to record defined pieces of work.

**GitHub Pull Requests** are used to review and merge changes into the project.

Slack discussions should be converted into GitHub Issues when they result in work that needs to be tracked.

## Current Priorities

The initial development work is tracked through the following issues:

1. [Define information architecture](../../issues/1)
2. [Establish visual direction](../../issues/2)
3. [Select technology stack](../../issues/3)
4. [Build initial website prototype](../../issues/4)

## Development

### Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4 (design tokens in `@theme`)
- IBM Plex Sans and IBM Plex Mono, self-hosted via Fontsource (SIL OFL)
- Vitest and Testing Library
- Deployed on Netlify

### Getting started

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

### Design system

Everything visual comes from a small set of tokens and components:

- `src/styles/tokens.css`: colours, type families and motion timing. A test checks every text and control colour against WCAG AA contrast whenever a value changes.
- `src/styles/typography.css`: the nine type styles (`type-display` to `type-code`).
- `src/components/ui`: buttons, links, tags, code blocks, tabs, disclosures and cards.
- `src/components/layout`: container, sections, navigation, skip link and footer.
- `src/components/ascii`: the ASCII field and the hover text scramble.
- `src/context/MotionContext.tsx`: one switch for all motion. It follows the visitor's reduced-motion setting and can be overridden from the footer.

The same tokens and components are mirrored in the Figma library "Datum design system".

Design decisions and the build plan for each phase live in `docs/design/`.

### Principles

- One focal point per section, one primary action at most.
- Dark only, square corners, no shadows or glows.
- Status colours appear only for real states, never as decoration.
- WCAG 2.2 AA, fully keyboard-operable, reduced motion respected.

### Launch checklist

When the site is ready to go public:

1. In Netlify, turn off visitor protection: **Project configuration → Access & security → Visitor access → Site protection: none**.
2. Check each share preview with [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/), by posting a link in an X draft, and by sending a link in WhatsApp. Check `/`, `/rift`, `/collective` and `/contact`. Each should show its own image, title and description.
3. Add the site to [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
4. Make the GitHub repository public, if you want the code visible.
5. Optional: connect a custom domain in Netlify. Canonical URLs, the sitemap and share previews pick it up automatically on the next deploy.

## Licence

MIT, matching the licence stated on the site. A `LICENSE` file still needs to be added by the Datum Collective maintainers.
