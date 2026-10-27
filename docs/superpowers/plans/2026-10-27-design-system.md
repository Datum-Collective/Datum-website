# Datum Design System (Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Datum design system in code. This means tokens, fonts, motion control, and the shared component set, all shown on a hidden `system.html` style guide page, while the current `index.html` page keeps working.

**Architecture:** Tokens are CSS custom properties in Tailwind v4 `@theme`. Components are small React function components grouped into `ui/`, `layout/`, and `ascii/`. A `MotionProvider` is the single source of truth for animation. The old `useHoverEffects` hook becomes a thin adapter over it, so the current page keeps compiling until phase 2 rebuilds it. A second Vite entry renders the style guide.

**Tech Stack:**
- React 19, TypeScript 7, Vite 8, Tailwind v4 (`@tailwindcss/vite`)
- `lucide-react` icons
- `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono` 5.3.0
- Testing: Vitest 5, jsdom, Testing Library (`react` 16, `user-event` 14, `jest-dom` 7)

**Spec:** `docs/superpowers/specs/2026-10-27-design-system-design.md`

## Global Constraints

- **Package manager:** pnpm 10.34.3 (`packageManager` field). Run it as `npx -y pnpm@10.34.3 …` because pnpm is not installed globally on this machine. `pnpm-lock.yaml` must be updated with every dependency change.
- **Color modes:** dark only. Every color comes from a `--color-*` token in `src/styles/tokens.css`. No new raw hex values in components.
- **Weights:** only 400 and 500. Fonts are Plex Sans (headings) and Plex Mono (everything else).
- **Text size:** minimum rendered size 12px. Uppercase only in the `label` style. Headings and buttons use sentence case.
- **Shape:** 0 border radius, 1px borders, no `box-shadow`, `drop-shadow`, or glow anywhere in new code.
- **Focus:** on every interactive element, `outline: 2px solid var(--color-accent); outline-offset: 2px` on `:focus-visible`.
- **Targets:** hit area at least 44×44px below 1024px, at least 32px tall at 1024px and up.
- **Motion:** durations are 120/200/400ms, easing `cubic-bezier(0.2, 0, 0, 1)`. Nothing animates when motion is off.
- **Old page:** do not delete or restyle existing components in `src/components/*.tsx` or `src/App.tsx` in this phase. Do not reset Tailwind's default palette, because the old page still uses `neutral-*` classes.
- **Commits:** author is the repo's local git identity. No co-author or tool attribution lines in commit messages.
- **Gates:** `npm run lint` (tsc), `npm test`, and `npm run build` must all pass at the end of every task.

## Review Focus

1. **`localStorage` unavailable** (private window, blocked storage, or a throwing accessor): the Motion toggle must still work for the session, without crashing. Test is in Task 4.
2. **The OS reduced-motion setting changes while the page is open:** motion must follow it live unless the visitor has explicitly overridden it. Test is in Task 4.
3. **The Clipboard API is missing or rejects** (plain HTTP, denied permission): CodeBlock shows "Couldn't copy. Select the text instead." and never claims "Copied". Test is in Task 8.
4. **Escape inside the open mobile menu:** the menu closes and focus returns to the menu button, not the top of the page. Test is in Task 9.
5. **A long unbroken name** (the real handle `Agralookinforsomwthing`) in MemberCard at 360px wide: it truncates with an ellipsis and causes no horizontal scroll. The test (`min-w-0` + `truncate` classes) is in Task 11, and the visual check is in Task 13.

---

### Task 1: Test tooling

**Files:**
- Modify: `package.json` (devDependencies, `"test": "vitest run"`, `"test:watch": "vitest"`)
- Modify: `vite.config.ts` (add `test` block; use `/// <reference types="vitest/config" />`)
- Create: `src/test/setup.ts`
- Test: `src/test/smoke.test.tsx`

**Interfaces:**
- Produces:
  - `npm test`
  - jsdom environment with `@testing-library/jest-dom` matchers
  - Global test mocks every later test relies on:
    - `window.matchMedia(query)` returns a controllable `MediaQueryList`. The helper `setReducedMotion(reduce: boolean)` is exported from `src/test/setup.ts` and fires `change` listeners.
    - `IntersectionObserver` is a class whose instances are recorded in `export const observers: MockIO[]`. Each `MockIO` has `trigger(entries: Partial<IntersectionObserverEntry>[])`.
    - `HTMLCanvasElement.prototype.getContext` returns a stub 2D context with `clearRect`, `fillText`, `scale`, `font`, `fillStyle`, and `textBaseline`.
  - Cleanup after each test: `localStorage.clear()`, `delete document.documentElement.dataset.motion`, `observers.length = 0`, and `setReducedMotion(false)`.

- [ ] **Step 1:** Install dev dependencies.
  Run: `npx -y pnpm@10.34.3 add -D vitest@5.0.5 jsdom@30.1.3 @testing-library/react@16.3.3 @testing-library/dom@10 @testing-library/user-event@14.6.8 @testing-library/jest-dom@7.0.1`
  Expected: the lockfile is updated and the install exits 0.
- [ ] **Step 2:** Write `src/test/smoke.test.tsx`. It renders `<button>Run</button>` and asserts `screen.getByRole('button', { name: 'Run' })` is in the document. It also asserts `window.matchMedia('(prefers-reduced-motion: reduce)').matches === false`.
- [ ] **Step 3:** Run `npm test`.
  Expected: FAIL (no test config, no `matchMedia` in jsdom).
- [ ] **Step 4:** Add `test: { environment: 'jsdom', setupFiles: ['src/test/setup.ts'], css: false }` to `vite.config.ts`, then write `src/test/setup.ts` with the mocks listed above.
- [ ] **Step 5:** Run `npm test && npm run lint && npm run build`.
  Expected: 1 test passes, and tsc and build are clean.
- [ ] **Step 6:** Commit: `git add package.json pnpm-lock.yaml vite.config.ts src/test && git commit -m "Add Vitest and Testing Library setup"`

### Task 2: Color, type and motion tokens with a contrast guard

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/lib/contrast.ts`
- Test: `src/lib/contrast.test.ts`
- Test: `src/styles/tokens.test.ts`

**Interfaces:**
- Produces:
  - `contrastRatio(a: string, b: string): number`: takes `#rrggbb` inputs and returns the WCAG 2.x ratio, unrounded.
  - `readTokens(css: string): Record<string, string>`: maps each `--name` to its raw value.
  - Tailwind utilities generated from the theme, for example `bg-bg`, `bg-surface-1`, `text-text-primary`, `border-border-strong`, `text-accent`, `bg-primary-fill`, `text-on-primary`, `font-sans`, `font-mono`, `ease-out`.
  - CSS variables `--duration-fast|base|slow` and `--ease-out`.

- [ ] **Step 1:** Write `contrast.test.ts`. It asserts `contrastRatio('#e8e6df', '#080808')` is close to `16.04` (2 decimal places), `contrastRatio('#080808', '#f2f0ea')` is close to `17.57`, and argument order does not change the result.
- [ ] **Step 2:** Write `tokens.test.ts`. It reads `src/styles/tokens.css` with `fs`, parses it with `readTokens`, and asserts each of the following:

  | Rule | Foreground tokens | Background tokens | Minimum |
  |---|---|---|---|
  | Text contrast (AA) | text-primary, text-secondary, text-muted, accent, success, danger | bg, surface-1, surface-2 | 4.5 |
  | Control borders (WCAG 1.4.11) | border-control | bg, surface-1, surface-2 | 3 |
  | Primary button | on-primary | primary-fill | 4.5 |

  Each failure message names the pair and the measured ratio. The point of this test is that whenever someone edits a color later, the test immediately says whether contrast still passes.
- [ ] **Step 3:** Run `npm test`.
  Expected: FAIL (modules missing).
- [ ] **Step 4:** Implement `contrast.ts` (relative luminance, sRGB linearization threshold 0.03928) and `readTokens`.
- [ ] **Step 5:** Write `tokens.css` as a single `@theme { … }` block with exactly these entries.
  - **Colors** (values from spec section 1):

    | Token | Value |
    |---|---|
    | `--color-bg` | `#080808` |
    | `--color-surface-1` | `#111111` |
    | `--color-surface-2` | `#181818` |
    | `--color-text-primary` | `#e8e6df` |
    | `--color-text-secondary` | `#b5b3ac` |
    | `--color-text-muted` | `#8a8a85` |
    | `--color-border` | `#262626` |
    | `--color-border-strong` | `#3a3a38` |
    | `--color-border-control` | `#6b6a65` |
    | `--color-accent` | `#f5b544` |
    | `--color-success` | `#4ade80` |
    | `--color-danger` | `#f87171` |
    | `--color-primary-fill` | `#f2f0ea` |
    | `--color-on-primary` | `#080808` |

  - **Fonts:**
    - `--font-sans: 'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif`
    - `--font-mono: 'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace`
  - **Motion:**
    - `--duration-fast: 120ms`, `--duration-base: 200ms`, `--duration-slow: 400ms`
    - `--ease-out: cubic-bezier(0.2, 0, 0, 1)`
  - **Breakpoints and spacing:** use Tailwind's defaults. Do not redefine them.
- [ ] **Step 6:** Run `npm test`.
  Expected: all contrast and token tests pass.
- [ ] **Step 7:** Commit: `git commit -m "Add design tokens and contrast guard test"` (stage the 4 files).

### Task 3: Fonts, base styles, and type utilities

**Files:**
- Create: `src/styles/fonts.css`
- Create: `src/styles/base.css`
- Create: `src/styles/typography.css`
- Modify: `src/index.css` (replace its contents)
- Modify: `index.html` (remove the 3 Google Fonts `<link>` tags)
- Modify: `package.json`
- Test: `src/styles/typography.test.ts`

**Interfaces:**
- Produces:
  - **Type utility classes:** `type-display`, `type-h2`, `type-h3`, `type-h4`, `type-lead`, `type-body`, `type-small`, `type-label`, `type-code`.
  - **Measure utility:** `measure` (`max-width: 65ch`).
  - **Motion attribute:** `html[data-motion="off"]` disables all transitions and animations.
- Details:
  - `fonts.css` imports exactly `@fontsource/ibm-plex-sans/latin-400.css`, `latin-500.css`, `@fontsource/ibm-plex-mono/latin-400.css`, and `latin-500.css`.
  - `index.css` becomes `@import "tailwindcss";` followed by imports of `tokens.css`, `fonts.css`, `base.css`, and `typography.css`. The old custom scrollbar, `.halftone-overlay`, and `.subtle-grid` rules move into `base.css` unchanged, because the old page uses them.

- [ ] **Step 1:** Run `npx -y pnpm@10.34.3 add @fontsource/ibm-plex-sans@5.3.0 @fontsource/ibm-plex-mono@5.3.0`.
- [ ] **Step 2:** Write `typography.test.ts`. It reads `typography.css` as text and asserts:
  - Each of the nine `@utility type-*` blocks exists.
  - No `font-size` value below `0.75rem`.
  - `text-transform: uppercase` appears only inside `type-label`.
  - No `font-weight` other than 400 or 500.
- [ ] **Step 3:** Run it.
  Expected: FAIL.
- [ ] **Step 4:** Write `typography.css` as `@utility` blocks. Each one sets family, weight, size, line-height, and letter-spacing exactly as in the spec section 2 table. `type-display` and `type-h2` use the spec's `clamp()` values. `type-label` adds `text-transform: uppercase; letter-spacing: 0.08em`.
- [ ] **Step 5:** Write `base.css`.
  - `html { color-scheme: dark; }`
  - `body`: bg, text-primary, `font-mono`, `type-body` metrics, `-webkit-font-smoothing: antialiased`.
  - `::selection { background: var(--color-primary-fill); color: var(--color-on-primary); }`
  - The global `:focus-visible` rule from Global Constraints.
  - Under `html[data-motion="off"] *, …::before, …::after`: `transition-duration: 0ms !important; animation-duration: 0ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important`.
  - Plus the moved legacy rules from the Details above.
- [ ] **Step 6:** Update `index.css` and `index.html`.
- [ ] **Step 7:** Run `npm test && npm run lint && npm run build`.
  Expected: all pass. Then run `ls dist/assets | grep -c woff2`.
  Expected: `4`.
- [ ] **Step 8:** Commit: `git commit -m "Self-host Plex fonts and add base and type styles"`

### Task 4: Motion provider

**Files:**
- Create: `src/context/MotionContext.tsx`
- Modify: `src/context/HoverEffectsContext.tsx` (becomes an adapter)
- Modify: `src/main.tsx` (wrap with `MotionProvider`; drop `HoverEffectsProvider`)
- Test: `src/context/MotionContext.test.tsx`

**Interfaces:**
- Produces:
  - `type MotionPreference = 'system' | 'on' | 'off'`
  - `MotionProvider: React.FC<{ children: ReactNode }>`
  - `useMotion(): { motionEnabled: boolean; preference: MotionPreference; setPreference(p: MotionPreference): void }`
  - The storage key is `'datum_motion'`, holding `'on'` or `'off'`. It is removed when the preference is `'system'`.
  - The provider sets `document.documentElement.dataset.motion` to `'on'` or `'off'`.
  - The adapter keeps `useHoverEffects(): { effectsEnabled: boolean; toggleEffects(): void; setEffectsEnabled(b: boolean): void }`, implemented with `useMotion`. The `HoverEffectsProvider` export becomes a passthrough fragment, so existing imports still compile.

- [ ] **Step 1:** Write tests:
  - `defaults to system: enabled when reduce=false, disabled when reduce=true`
  - `follows a live OS change while preference is system` (`setReducedMotion(true)` inside `act` flips `motionEnabled`)
  - `explicit off persists to localStorage and ignores OS changes`
  - `stored "on" wins over OS reduce on first render`
  - `works when localStorage throws` (stub `getItem`/`setItem` to throw; `setPreference('off')` still sets `motionEnabled === false`)
  - `writes data-motion on <html>`
  - `useHoverEffects().toggleEffects flips motionEnabled`
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement. Read the stored value inside a lazy `useState` initializer wrapped in try/catch. Subscribe to `matchMedia('(prefers-reduced-motion: reduce)')` with `addEventListener('change')` inside `useEffect`.
- [ ] **Step 4:** Run `npm test && npm run lint && npm run build`.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add MotionProvider and adapt hover-effects hook"`

### Task 5: Layout primitives

**Files:**
- Create: `src/components/layout/Container.tsx`
- Create: `src/components/layout/Section.tsx`
- Create: `src/components/layout/SectionHeader.tsx`
- Test: `src/components/layout/layout.test.tsx`

**Interfaces:**
- Produces:
  - `Container({ children, className?, as?: 'div'|'header'|'footer'|'nav' })`
    - Classes: `mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8`
  - `Section({ id: string, children, className? })`
    - Renders `<section id aria-labelledby={`${id}-title`}>`
    - Padding: `py-16 md:py-24`
    - Wraps its children in `Container`.
  - `SectionHeader({ id: string, index: string, label: string, title: string, lead?: string })`
    - Renders a `type-label text-text-muted` line reading `{index} / {label}`.
    - Renders `<h2 id={`${id}-title`} className="type-h2">`.
    - Renders an optional `<p className="type-lead measure text-text-secondary">`.
    - Margin below: `mb-8 md:mb-12`.

- [ ] **Step 1:** Write tests:
  - `Section is labelled by its SectionHeader title`, using `getByRole('region', { name: 'About the collective' })`.
  - `SectionHeader renders "01 / ABOUT" label text`. Assert the text content `01 / About`; the uppercase comes from CSS.
  - `lead is omitted when not provided`.
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement the three files.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Container, Section and SectionHeader"`

### Task 6: Basic UI components

**Files:**
- Create in `src/components/ui/`: `Button.tsx`, `Link.tsx`, `Label.tsx`, `Tag.tsx`, `StatusDot.tsx`, `Icon.tsx`
- Test: `src/components/ui/basics.test.tsx`

**Interfaces:**
- Consumes: `ScrambleText` from Task 7 is optional. Build `Button` without it, and Task 7 adds the `scramble` prop.
- Produces:
  - `Button(props: { variant?: 'primary'|'secondary'|'ghost'; size?: 'md'|'sm'; href?: string; external?: boolean; children: ReactNode; className? } & button/anchor attrs)`
    - Default variant is `secondary`.
    - **Heights:** `md` is `min-h-11`, and `sm` is `min-h-11 lg:min-h-8`.
    - **Colors:**
      - `primary`: `bg-primary-fill text-on-primary`
      - `secondary`: `border border-border-control text-text-primary hover:bg-surface-2`
      - `ghost`: `text-text-secondary hover:text-text-primary`
    - All variants: sentence-case label (not `type-label`, so no uppercase) in `font-mono font-medium text-sm`, plus a `transition-colors` that uses the duration-fast token.
    - Renders `<a>` when `href` is set.
  - `Link({ href, children, external?: boolean, variant?: 'inline'|'plain' })`
    - External links get `target="_blank" rel="noreferrer"`, a Lucide `ArrowUpRight` (`aria-hidden`), and `<span className="sr-only"> (opens in new tab)</span>`.
    - `inline` is underlined with `underline-offset-4` and `hover:text-accent`.
  - `Label({ children, accent?: boolean, as?: 'span'|'p' })`
  - `Tag({ children })`: a 1px `border-border-strong` mono chip in `type-small`.
  - `StatusDot({ status: 'success'|'danger', children: string })`: a dot (`aria-hidden`) plus the visible text.
  - `Icon({ icon: LucideIcon, size?: 16|20, label?: string })`: `aria-hidden` unless `label` is set, in which case it gets `role="img" aria-label`.

- [ ] **Step 1:** Write tests:
  - `Button with href renders a link`
  - `Button without href renders type="button"`
  - `primary variant uses bg-primary-fill`
  - `external Link has rel noreferrer, target _blank, and accessible name ending "(opens in new tab)"`
  - `StatusDot exposes its text, not just colour`
  - `Icon without label is aria-hidden`
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement. Keep each file to one component.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Button, Link, Label, Tag, StatusDot, Icon"`

### Task 7: ScrambleText

**Files:**
- Create: `src/components/ascii/ScrambleText.tsx`
- Modify: `src/components/ui/Button.tsx` (add the `scramble?: boolean` prop)
- Test: `src/components/ascii/ScrambleText.test.tsx`

**Interfaces:**
- Consumes: `useMotion()` (Task 4).
- Produces:
  - `ScrambleText({ children: string; className? })`
    - Renders `<span aria-label={children}><span aria-hidden="true">{display}</span></span>`.
    - Starts scrambling on `pointerenter` and `focus` of its closest interactive ancestor, or of itself when it has none.
    - Duration: `min(480, max(250, length * 20))` ms.
    - Glyph set: `!<>-_\/[]{}=+*^?#01` (ASCII only, no katakana, so the text width stays stable in mono).
    - Fully revealed on completion and on unmount.
  - `Button` with `scramble` wraps a string child in `ScrambleText`.

- [ ] **Step 1:** Write tests, using `vi.useFakeTimers()` and a stubbed `requestAnimationFrame`:
  - `accessible name is the real text`
  - `scrambled glyphs are aria-hidden`
  - `does nothing when motion is off`
  - `returns to the exact original text after the duration`
  - `Button scramble keeps accessible name "Install RIFT"`
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement with a single rAF loop that is cancelled on unmount.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add accessible ScrambleText"`

### Task 8: CodeBlock, Disclosure, TerminalWindow

**Files:**
- Create in `src/components/ui/`: `CodeBlock.tsx`, `Disclosure.tsx`, `TerminalWindow.tsx`
- Test: `src/components/ui/interactive.test.tsx`

**Interfaces:**
- Produces:
  - `CodeBlock({ code: string; prompt?: string; label?: string })`
    - The default `prompt` is `'$'`.
    - Content: an optional `type-label` caption, the `<code>` in `type-code`, and a horizontally scrollable row.
    - **Copy button:** a secondary `sm` Button with accessible name `Copy command`.
    - **Feedback:** a polite `aria-live` region.
      - On success, the visible text and live text are `Copied`, and it reverts after 2000ms.
      - On failure (no `navigator.clipboard` or a rejected promise), the visible text is `Couldn't copy. Select the text instead.`
  - `Disclosure({ id: string; summary: ReactNode; children: ReactNode; defaultOpen?: boolean })`
    - Renders `<button aria-expanded aria-controls={`${id}-panel`}>`.
    - Renders `<div id={`${id}-panel`} role="region" aria-labelledby={`${id}-button`} hidden={!open}>`.
    - The open state animates `grid-template-rows: 0fr → 1fr` over `--duration-base`.
  - `TerminalWindow({ title: string; tabs?: { id: string; label: string; content: ReactNode }[]; children?: ReactNode; activeTab?: string; onTabChange?(id: string): void })`
    - A title bar with the `title` in `type-small text-text-muted` and no fake traffic-light dots.
    - When `tabs` is provided, use the ARIA tabs pattern:
      - `role="tablist"`, `role="tab"` with `aria-selected`, and `role="tabpanel"`.
      - Roving `tabIndex`.
      - ArrowLeft and ArrowRight move between tabs and wrap; Home and End jump to the first and last tab.
    - The body uses `bg-surface-1 type-code p-4 md:p-6`.

- [ ] **Step 1:** Write tests:
  - `copy success shows Copied and announces it`
  - `copy without clipboard API shows the fallback message and never Copied`
  - `rejected writeText shows the fallback message`
  - `Disclosure toggles aria-expanded and hidden`
  - `Disclosure aria-controls points at the region`
  - `Tabs: ArrowRight from last wraps to first and moves focus`
  - `Tabs: only the selected tab has tabIndex 0`
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add CodeBlock, Disclosure and TerminalWindow"`

### Task 9: Nav, SkipLink, Footer with Motion toggle

**Files:**
- Create in `src/components/layout/`: `Nav.tsx`, `SkipLink.tsx`, `Footer.tsx`, `MotionToggle.tsx`
- Test: `src/components/layout/nav.test.tsx`

**Interfaces:**
- Consumes:
  - `useMotion` (Task 4)
  - `Container` (Task 5)
  - `Button`, `Link` (Task 6)
  - `ScrambleText` (Task 7)
  - the existing `DatumLogo` from `src/components/DatumLogo.tsx`
- Produces:
  - `SkipLink({ targetId?: string })`
    - The default target is `'main'`.
    - Visually hidden until focused, then shown fixed at the top left.
  - `Nav({ items: { id: string; label: string }[]; brandHref?: string })`
    - Sticky, `bg-bg/90` with a 1px bottom `border-border`, 56px tall.
    - Below `md`, a `Menu` button (`aria-expanded`, `aria-controls="mobile-menu"`) opens a full-width panel listing every item. The panel:
      - traps Tab and Shift+Tab
      - closes on Escape and returns focus to the button
      - closes when a link is chosen
    - **Current section:** one IntersectionObserver over `document.getElementById(item.id)` with `rootMargin: '-40% 0px -55% 0px'`. The link for the intersecting section gets `aria-current="true"` and `text-text-primary` plus a 1px accent underline. Other links are `text-text-secondary`.
  - `MotionToggle()`
    - `<button role="switch" aria-checked={motionEnabled}>`, with visible text `Motion: on` or `Motion: off`.
    - Clicking sets the preference to `'off'` or `'on'`.
  - `Footer({ children? })`
    - Brand mark plus "Datum Collective", `MIT license`, the GitHub org link (`https://github.com/Datum-Collective`), and `MotionToggle`.

- [ ] **Step 1:** Write tests:
  - `menu button toggles aria-expanded`
  - `Escape closes the menu and focuses the menu button`
  - `Tab from last menu link wraps to first`
  - `choosing a link closes the menu`
  - `intersecting section marks its link aria-current` (use `observers[0].trigger([{ target: el, isIntersecting: true }])`)
  - `MotionToggle reflects and flips state`
  - `SkipLink points at #main`
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Nav, SkipLink, Footer and MotionToggle"`

### Task 10: AsciiField

**Files:**
- Create: `src/components/ascii/AsciiField.tsx`
- Test: `src/components/ascii/AsciiField.test.tsx`

**Interfaces:**
- Consumes: `useMotion` (Task 4).
- Produces:
  - `AsciiField({ className?: string })`
    - Renders an `aria-hidden` `<canvas>` that fills its positioned parent.
    - A CSS `mask-image: linear-gradient(to bottom, black 60%, transparent)` fades the bottom edge.
  - **Drawing:** port the wave field from `TerminalHeroVisual.tsx:1234-1284`.
    - Character ramp: ` .:;=+*#%@`.
    - Cell size 10×16 at `12px var(--font-mono)`.
    - Fill color is `--color-text-primary` read via `getComputedStyle`, at alpha `0.10 + |v| * 0.35`. This is lower than the old values so the field reads as background.
  - **Frame loop:**
    - Capped at 30fps, with device pixel ratio capped at 1.5.
    - Paused when an IntersectionObserver reports it is out of view, or when `document.visibilityState === 'hidden'`.
    - When `motionEnabled` is false, it draws exactly one frame at `t = 0` and schedules no rAF.
    - Redraws on resize via a `ResizeObserver`, with a fallback to the window `resize` event.

- [ ] **Step 1:** Write tests (stub `requestAnimationFrame` with a `vi.fn`):
  - `motion off: draws once and never requests a frame`
  - `motion on: requests frames`
  - `stops requesting frames when observer reports not intersecting`
  - `cancels the frame on unmount`
  - `canvas is aria-hidden`
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add AsciiField with motion and visibility pausing"`

### Task 11: Card, ProjectCard, MemberCard, ChannelList

**Files:**
- Create in `src/components/ui/`: `Card.tsx`, `ProjectCard.tsx`, `MemberCard.tsx`, `ChannelList.tsx`
- Create: `src/types/content.ts`
- Test: `src/components/ui/cards.test.tsx`

**Interfaces:**
- Produces:
  - **Types in `content.ts`:**
    - `Project { number: string; name: string; description: string; tags: string[]; href: string }`
    - `Member { name: string; handle: string; role: string; avatarUrl: string; profileUrl: string }`
    - `Channel { name: string; handle: string; href: string; icon: LucideIcon }`
  - `Card({ href: string; external?: boolean; children; className? })`
    - The whole card is one `<a>`.
    - Styles: `bg-surface-1 border border-border-strong hover:bg-surface-2`, with the focus-visible outline.
  - `ProjectCard({ project: Project })`
    - Contents:
      - `Label` showing `{number}`
      - `<h3 className="type-h3">`
      - a description in `type-body text-text-secondary`
      - a row of `Tag`s
      - a trailing `ArrowUpRight`
    - Built on `Card` with `external`.
  - `MemberCard({ member: Member })`
    - Built on `Card`.
    - Avatar: a 48px square `<img>` with `loading="lazy"`, `alt=""` (decorative, since the name is adjacent), and a `grayscale` filter. `onError` swaps it to a monogram box.
    - The text column is `min-w-0`. The name is an `h4` with `truncate`, the handle is `type-small text-text-muted truncate`, and the role is `type-small`.
  - `ChannelList({ channels: Channel[] })`
    - A `<ul>` of rows divided by `border-border`. Each row is an external `Link` (icon, name, handle, ↗) at least 44px tall.

- [ ] **Step 1:** Write tests:
  - `ProjectCard is a single link named by its project name`
  - `MemberCard: long handle "Agralookinforsomwthing" sits in a min-w-0 column with truncate`
  - `MemberCard: broken avatar falls back to monogram` (fire `error` on the img)
  - `ChannelList renders one listitem per channel, each an external link`
  - `Card has no nested interactive elements` (query `a a` and `a button`, expect none)
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add Card, ProjectCard, MemberCard and ChannelList"`

### Task 12: Style guide page

**Files:**
- Create: `system.html`
- Create: `src/system/main.tsx`
- Create: `src/system/SystemPage.tsx`
- Modify: `vite.config.ts` (`build.rollupOptions.input: { main: 'index.html', system: 'system.html' }`)
- Test: `src/system/SystemPage.test.tsx`

**Interfaces:**
- Consumes: every component from Tasks 4–11.
- Produces:
  - `/system.html` with `<meta name="robots" content="noindex">`, title `Datum design system`, wrapped in `MotionProvider`, `SkipLink`, `Nav`, `<main id="main">`, and `Footer`.
  - Sections, in order, each a `Section` with `SectionHeader`:
    1. `colors`: one swatch per color token, showing name, hex, and the measured contrast on bg (computed with `contrastRatio`)
    2. `type`: every `type-*` style with its name and size
    3. `spacing`: the 10 scale steps as bars
    4. `buttons`: three variants × two sizes, plus `scramble`
    5. `links`
    6. `tags`
    7. `terminal`: a TerminalWindow with 3 tabs
    8. `code`: the RIFT install command `curl -fsSL https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install | bash`
    9. `disclosure`
    10. `cards`: one ProjectCard for RIFT, plus MemberCards for `shiv207` and `Agralookinforsomwthing`
    11. `channels`
    12. `ascii`: an AsciiField in a 320px-tall relative box
  - **Data for the cards:**
    - RIFT description: "Open-source coding agent that runs your tests, typecheck and lint after every change." Tags: `TypeScript`, `MIT`.
    - Avatar URLs: `https://github.com/{handle}.png`.

- [ ] **Step 1:** Write the test `renders every section with a labelled heading`. It asserts the 12 regions exist by accessible name, the page has exactly one `h1` ("Datum design system"), and the contrast figure shown for `text-muted` is `5.77`.
- [ ] **Step 2:** Run.
  Expected: FAIL.
- [ ] **Step 3:** Implement and wire up the Vite input.
- [ ] **Step 4:** Run the gates.
  Expected: pass. Then run `ls dist`.
  Expected: it shows both `index.html` and `system.html`.
- [ ] **Step 5:** Commit: `git commit -m "Add design system style guide page"`

### Task 13: In-browser verification

**Files:**
- Create: `.claude/launch.json` (config name `datum-dev`, `npm run dev`, port 3000)
- Fix any component files that a failing check below points to.

**Interfaces:**
- Consumes: `/system.html` (Task 12) and `/` (the old page, which must still render).

- [ ] **Step 1:** Start the dev server and open `http://localhost:3000/system.html`.
  Expected: renders, and there are 0 console errors.
- [ ] **Step 2:** Check layout at 360, 768, 1280, and 1440px widths.
  Run: `document.documentElement.scrollWidth <= innerWidth`
  Expected: `true` at every width. Take a screenshot of each width.
- [ ] **Step 3:** Check contrast in the browser. For every visible text element, compute the color against the nearest opaque ancestor background using `contrastRatio`.
  Expected: none below 4.5, except where text is 24px or larger (minimum 3).
- [ ] **Step 4:** Check the keyboard. Tab through the entire page. Expected:
  - The skip link appears first.
  - Every control shows the amber outline.
  - The menu opens at 360px wide, traps focus, and closes on Escape.
  - Tabs respond to arrow keys.
- [ ] **Step 5:** Check motion. Switch Motion off in the footer. Expected:
  - The AsciiField freezes (two screenshots 1 second apart are identical).
  - `document.documentElement.dataset.motion === 'off'`.
  - Hovering a button does not scramble it.
- [ ] **Step 6:** Check network requests.
  Expected: no requests to `fonts.googleapis.com` or `fonts.gstatic.com`, and exactly 4 `.woff2` requests or fewer.
- [ ] **Step 7:** Open `/` (the old page).
  Expected: renders with Plex fonts and the old toggle still works.
- [ ] **Step 8:** Commit any fixes: `git commit -m "Fix issues found in browser verification"`

### Task 14: Mirror tokens to Figma

**Files:** none in the repo.

**Interfaces:**
- Consumes: the final values in `src/styles/tokens.css` and `typography.css`.

- [ ] **Step 1:** Ask the lead designer which Figma team or file to use, or whether to create a new file named `Datum design system`.
- [ ] **Step 2:** Load the `/figma-use` skill, then create a Variables collection `Datum`. It contains:
  - color variables named exactly like the tokens, without the `--color-` prefix
  - number variables for the spacing scale
  - text styles for the nine type styles
- [ ] **Step 3:** Build one page `Components` showing:
  - Button (3 variants × 2 sizes, default and focus)
  - Tag
  - StatusDot
  - ProjectCard
  - MemberCard
  - a ChannelList row
  - a TerminalWindow frame

  Every fill and text uses the variables and text styles.
- [ ] **Step 4:** Screenshot the page with `get_screenshot` and compare it side by side with `/system.html`.
  Expected: colors and type match.
