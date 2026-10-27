# Datum Collective website: design system (phase 1)

Date: 2026-10-27
Owner: Lead designer, Datum Collective
Status: Approved in conversation, pending written review

## Context

The current site (React 19, Vite, Tailwind v4, Netlify) is a single page in a dark monospace "terminal" style. A review found the identity is distinctive but executed without a system: three monospace families, almost everything at 9–14px in uppercase, around 25 bordered cards, five unrelated accent hues, label colors that fail WCAG AA, three container widths, and six concurrent animations including a demo that loops forever.

The redesign runs in three phases, each with its own spec, plan, and build:

1. **Design system** (this document): tokens, type, spacing, motion, shared components.
2. **Information architecture**: page structure, section order, content.
3. **Fixes and polish**: stale or fake data, accessibility, performance, leftover scaffolding, final QA.

## Decisions already made

| Topic | Decision |
|---|---|
| Identity | Refine the existing dark terminal and ASCII identity. Keep its character and fix its execution. |
| Audience | The collective first, RIFT as project 01. The page reads "who we are, what we've built, who we are, get involved". |
| Color modes | Dark only. Tokens are structured so a light mode can be added later as one override block. |
| Type pairing | IBM Plex Sans for headings, IBM Plex Mono for body text, labels, and code. |
| Accent | Amber, taken from the logo glow. |
| Design tool | Code is the source of truth. Tokens and a core component sheet are mirrored to a Figma library at the end of phase 1. |
| Repository | Work happens in this local folder. The team's GitHub repo is configured as `upstream` with pushing disabled. The lead designer will push to their own new repository and share it once the site is complete. |

## Principles

1. **One focal point per section.** Each section has one headline, one primary action at most, and one visual anchor.
2. **Charm through a few strong moments.** The ASCII field, the terminal demo, mono labels, `>_` prompts and box-drawing ornaments carry the identity. Everything else stays quiet.
3. **Honest signals.** Status colors and indicators reflect real data or nothing at all.
4. **Accessible by default.** WCAG 2.2 AA, keyboard-complete, reduced-motion aware.
5. **Few options.** A short list of tokens and variants, used consistently.

## 1. Color

All values are CSS custom properties defined in Tailwind v4 `@theme`. Contrast ratios were calculated with the WCAG 2.x relative-luminance formula.

### Surfaces

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#080808` | Page |
| `--color-surface-1` | `#111111` | Cards, terminal panes |
| `--color-surface-2` | `#181818` | Hover states, raised panels, code blocks |

### Text

| Token | Value | On bg | On surface-2 |
|---|---|---|---|
| `--color-text-primary` | `#e8e6df` | 16.04 | 14.22 |
| `--color-text-secondary` | `#b5b3ac` | 9.54 | 8.46 |
| `--color-text-muted` | `#8a8a85` | 5.77 | 5.12 |

`text-muted` is the lowest-contrast text color allowed. No text uses opacity to look faded.

### Lines

| Token | Value | Use |
|---|---|---|
| `--color-border` | `#262626` | Decorative dividers only |
| `--color-border-strong` | `#3a3a38` | Card outlines, section rules |
| `--color-border-control` | `#6b6a65` | Edges of interactive controls. Contrast is 3.70 on bg, 3.48 on surface-1 and 3.28 on surface-2, meeting WCAG 1.4.11 (3:1). |

### Meaning

| Token | Value | On bg | Used only for |
|---|---|---|---|
| `--color-accent` | `#f5b544` | 11.04 | Focus rings, link hover, active nav item, eyebrow labels, version tags |
| `--color-success` | `#4ade80` | 11.49 | Real pass, ok, or live states |
| `--color-danger` | `#f87171` | 7.24 | Real fail or error states |
| `--color-primary-fill` | `#f2f0ea` | — | Primary button background |
| `--color-on-primary` | `#080808` | 17.57 on primary-fill | Primary button text |

Removed: cyan, purple, decorative emerald, and blue everywhere except inside the RIFT banner artwork.

Colors will be reviewed on the built page. Changes are made by editing the token values only.

## 2. Typography

Fonts are self-hosted with `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono` (SIL Open Font License). Only weights 400 and 500 are loaded, Latin subset, with `font-display: swap`. The Google Fonts links for IBM Plex Mono, JetBrains Mono, and Space Mono are removed.

| Token | Family and weight | Size / line height | Tracking | Use |
|---|---|---|---|---|
| `display` | Sans 500 | `clamp(2.25rem, 1.6rem + 2.8vw, 3.5rem)` / 1.05 | -0.02em | The single hero headline |
| `h2` | Sans 500 | `clamp(1.75rem, 1.4rem + 1.4vw, 2.25rem)` / 1.15 | -0.015em | Section titles |
| `h3` | Sans 500 | 1.25rem / 1.3 | -0.01em | Project names, epoch titles |
| `h4` | Sans 500 | 1.0625rem / 1.35 | 0 | Card titles, member names |
| `lead` | Mono 400 | 1rem / 1.7 | 0 | Intro paragraph under a heading |
| `body` | Mono 400 | 0.9375rem / 1.7 | 0 | All reading text, max 65ch |
| `small` | Mono 400 | 0.8125rem / 1.6 | 0 | Captions, bios, footnotes |
| `label` | Mono 500, uppercase | 0.75rem / 1.4 | 0.08em | Eyebrows, metadata, section numbers |
| `code` | Mono 400 | 0.875rem / 1.6 | 0 | Terminal panes, install command |

Rules:

- Uppercase appears only in `label`. Headings and buttons use sentence case.
- Minimum rendered size is 12px.
- Text is never justified. Reading text is capped at 65 characters per line.

## 3. Spacing, grid, and shape

- **Spacing scale (px):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Only Tailwind spacing classes that map to these values are used.
- **Container:** one width for the whole site, `max-width: 1200px`. Side padding is 16px below 640px, 24px from 640px, and 32px from 1024px.
- **Grid:** 12 columns with 24px gaps from 1024px, one column below 768px. Allowed layouts: full, 6/6, 8/4, 4/4/4, 3/3/3/3.
- **Vertical rhythm:** 96px between sections (64px below 768px), 48px from section header to content (32px below 768px), 24px between items in a grid.
- **Shape:** 0 border radius everywhere, avatars included. All borders are 1px.
- **Depth:** no shadows or glows. Elevation comes from the step between bg, surface-1 and surface-2, plus a border.
- **Targets:** every interactive element has a hit area of at least 44×44px below 1024px and at least 32px tall above it.
- **Breakpoints:** Tailwind defaults (640, 768, 1024, 1280). Layouts are checked at 360, 768, 1280 and 1440px wide.

## 4. Motion

There is one signature moment, and everything else stays still or is user-triggered.

### Kept

- **AsciiField:** a single generative character field placed behind the hero only, fading out at its bottom edge. It replaces both the full-page `AsciiBackground` and `TerminalHeroVisual`. Capped at 30fps, paused when off screen (IntersectionObserver) or when the tab is hidden (`visibilitychange`). Device pixel ratio is capped at 1.5.
- **ScrambleText:** on nav links and buttons only, triggered once per hover or keyboard focus. The real text is exposed via `aria-label`, and the scrambling glyphs are hidden from assistive technology.
- **RIFT demo:** plays its four steps once when scrolled into view, then rests on the final passed state. Each step is clickable to replay it, and a visible replay button is provided. It never loops.

### Removed

Decorative pings and pulses, scale-on-hover effects on the logo and icons, and scroll-triggered reveals. A status dot may animate only when it represents a real live state.

### Tokens

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 120ms | Hover color changes |
| `--duration-base` | 200ms | State changes such as tabs and disclosures |
| `--duration-slow` | 400ms | Demo line reveal |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | All transitions |

### Reduced motion

A single `MotionProvider` resolves the motion preference.

- **Default:** follows `prefers-reduced-motion`.
- **Override:** a "Motion: on/off" toggle in the footer. Its value persists in `localStorage`, and reads and writes are wrapped in try/catch.
- **When motion is off:**
  - AsciiField draws one still frame.
  - ScrambleText is inert.
  - The demo opens on its final state.
  - CSS transitions drop to 0ms.

This replaces the current hover-only FX toggle.

## 5. Components

Every interactive component has hover, `focus-visible` (2px solid accent outline with 2px offset), and active states. Disabled states are avoided.

### Layout

- `Container`: applies the single container width and side padding.
- `Section`: a semantic `<section>` with an `id` for anchor links, vertical rhythm, and an `aria-labelledby` pointing at its heading.
- `SectionHeader`: label (for example `01 / ABOUT`), `h2`, and an optional lead paragraph.

### Basics

- `Button`
  - Variants: `primary` (off-white fill), `secondary` (border-control outline), and `ghost`.
  - Sizes: `md` and `sm`.
  - Renders as `<a>` when given `href`. ScrambleText is optional.
  - At most one `primary` per section.
- `Link`
  - Variants: `inline` (underlined, accent on hover) and `external`.
  - External links add a ↗ icon, `rel="noreferrer"`, and visually hidden text "(opens in new tab)".
- `Label`: the `label` text style, optionally accent-colored.
- `Tag`: a small bordered mono chip for version, license, and language.
- `StatusDot`: a success or danger dot with a text label. Only rendered from real data.
- `Icon`: Lucide icons at 16 or 20px, `aria-hidden` unless the icon is the only content of a control.

### Composites

- `Nav`
  - Sticky header with the brand and section links.
  - Below 768px it collapses to a menu button that opens a full-width panel. The panel:
    - traps focus while open
    - closes on Escape
    - keeps every section reachable
  - Marks the current section with `aria-current`, tracked by IntersectionObserver.
- `SkipLink`: the first focusable element on the page. Jumps to `#main`.
- `TerminalWindow`
  - Title bar, an optional tab list using the ARIA tabs pattern with arrow-key navigation, and a body using the `code` style on surface-1.
- `CodeBlock`
  - A command with a copy button.
  - On copy, the button changes to "Copied" and a polite `aria-live` region announces it.
  - Copy failures show "Couldn't copy. Select the text instead."
- `Disclosure`: a button with `aria-expanded` and `aria-controls`, and a region that animates height using `--duration-base`.
- `ProjectCard`: an entry in the project index (number, name, one-line description, tags, links). Driven by a data array so new projects need no layout work.
- `MemberCard`: a compact square avatar (grayscale), name, handle, and role. The whole card links to the member's GitHub profile.
- `ChannelList`: contact channels as rows (icon, name, handle, ↗) separated by rules, not cards.
- `Footer`: brand, license, links, and the Motion toggle.
- `AsciiField`, `ScrambleText`: as defined in section 4.

### Card rule

`Card` (surface-1, border-strong, hover to surface-2) is used only for items that link somewhere, such as a ProjectCard or MemberCard. Grouped text such as the About pillars, contact channels, and milestone lists uses columns or rows separated by rules instead.

## Implementation shape

```
src/
  styles/
    tokens.css        @theme tokens (color, type, spacing, motion)
    base.css          element defaults, focus styles, reduced-motion rules
  components/
    ui/               Button, Link, Label, Tag, StatusDot, Icon, CodeBlock, Disclosure, TerminalWindow
    layout/           Container, Section, SectionHeader, Nav, SkipLink, Footer
    ascii/            AsciiField, ScrambleText
  context/
    MotionContext.tsx replaces HoverEffectsContext
system.html           style guide page (second Vite entry)
```

- **Style guide page:** `system.html` is a second Vite entry that renders every token and component in all its states, so the system can be judged on screen before phase 2 applies it to the main page. It is not linked from the site's navigation and is excluded from the sitemap. It may later be removed from production builds.
- **Main page during phase 1:** `index.html` keeps working. Phase 1 adds the system, swaps fonts, and replaces the global CSS base. Rebuilding the page's sections belongs to phase 2.
- **Figma mirror:** at the end of phase 1, color, type, and spacing tokens are published as Figma Variables, plus one sheet showing the core components.

## Verification

Phase 1 is complete when all of the following hold:

1. `npm run build` and `tsc --noEmit` pass with no errors.
2. Every text and control token pair in the style guide meets the contrast ratios listed above. Checked with an automated contrast script against the computed styles.
3. Every component in the style guide is fully keyboard-operable, and focus is always visible.
4. With `prefers-reduced-motion: reduce` emulated, nothing on the style guide animates.
5. The style guide has no horizontal scroll at 360px wide, and all layouts are checked at 360, 768, 1280 and 1440px.
6. The browser console shows no errors.
7. Only the four Plex font files are requested, and no request goes to Google Fonts.

## Out of scope for phase 1

These belong to phases 2 and 3:

- Section order and content
- Project index data
- Member data accuracy
- Stale GitHub fallbacks
- Fake status signals
- Removing unused dependencies (`@google/genai`, `express`, `dotenv`)
- AI Studio leftovers
- The OG image format
- The `package.json` name
