# Datum Information Architecture (Phase 2) Implementation Plan

Work through the tasks in order. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single-page site with a static multi-page site (Home, `/rift`, `/collective`, 404) built from the phase 1 design system, with honest, data-driven content and consistent wayfinding.

**Architecture:**
- Each page is its own Vite HTML entry that mounts one page component inside a shared `PageShell` (SkipLink, Nav, main, Footer).
- Content lives in typed data files under `src/content/`.
- Live release data comes from one `releases` module with a 1-hour cache and an honest failure state.
- The old single-page code is deleted at the end.

**Tech Stack:** React 19, TypeScript, Vite 8 multi-page build (`appType: 'mpa'`), Tailwind v4, Vitest with Testing Library, Netlify.

**Spec:** `docs/design/specs/2026-10-27-information-architecture-design.md` (phase 1 spec: `docs/design/specs/2026-10-27-design-system-design.md`)

## Global Constraints

- All phase 1 constraints still apply:
  - tokens only
  - weights 400 and 500
  - 12px minimum text size
  - uppercase only in `type-label`
  - 0 radius, no shadows
  - 44px targets below 1024px
  - amber `:focus-visible`
  - nothing animates when motion is off
- **Copy:** use the exact copy from the spec's page sections. Sentence case. No "Learn more", "Click here", or "!".
- **No invented data anywhere:**
  - no hard-coded versions, star counts, statuses, commit counts, or unverified roles
  - every member's role is `'Member'`
  - display names exactly as listed in the spec
- **Links:**
  - internal links never get ↗ or `target="_blank"`
  - external links always use `Link external` or `Button external`
- **Tab titles:**
  - `Datum Collective`
  - `RIFT · Datum Collective`
  - `Collective · Datum Collective`
  - `Page not found · Datum Collective`
- **Package manager:** `npx -y pnpm@10.34.3`.
- **Gates:** `npm test`, `npm run lint`, and `npm run build` pass at the end of every task.
- **Commits:** the repo's local identity. No co-author or tool attribution lines.

## Review Focus

1. **The GitHub API is rate-limited** (60 requests/hour unauthenticated) **or offline:** Latest and Releases show the "Release notes live on GitHub" link, never a stale or invented version, and the RIFT intro omits the version Tag. Tests are in Task 2.
2. **Cross-page anchors:**
   - `Projects` from `/rift` must land on `/#projects` and scroll below the sticky header.
   - `Contact` must resolve on every page, because each page has its own footer `#contact`.
   - The test is in Task 9 (link audit).
3. **A direct visit to `/rift/`** (with a trailing slash), and to `/rift` without one, both render RIFT. Relative asset paths must not break. All imports and assets are root-absolute. Checked in Task 10.
4. **An unknown URL** returns the 404 page, not Home, once the catch-all redirect is removed. Checked in Task 10 with `vite preview`.
5. **A stale `localStorage` cache entry** from the old site (`datum_github_data_cache`, `datum_hover_effects_enabled`) must not break anything. The new code uses new keys and ignores unparseable entries. The test is in Task 2.

---

### Task 1: Content data

**Files:**
- Create: `src/content/projects.ts`
- Create: `src/content/members.ts`
- Create: `src/content/epochs.ts`
- Create: `src/content/channels.ts`
- Create: `src/content/site.ts`
- Modify: `src/types/content.ts` (add `Epoch`)
- Test: `src/content/content.test.ts`

**Interfaces:**
- Produces:
  - **Data arrays:**
    - `projects: Project[]`: one entry, RIFT.
      - `number: '/0.1'`
      - `name: 'RIFT'`
      - `description`: the spec's index line
      - `tags: ['MIT']`
      - `href: '/rift'`
    - `members: Member[]`: 8 entries in spec order.
      - `role: 'Member'`
      - `avatarUrl: https://github.com/{handle}.png`
      - `profileUrl: https://github.com/{handle}`
    - `epochs: Epoch[]`:
      - **Type:** `Epoch { id: string; tag: string; title: string; period: string; current: boolean; description: string; milestones: string[] }`
      - **Order:** 02 (current), 01, 03.
      - **Copy:** taken from the old `EpochsSection.tsx`, except that the milestone "RIFT v0.1.x release baseline with OpenCode integration" becomes "RIFT public releases, built on OpenCode".
    - `channels: Channel[]`: the 4 entries from the spec footer, in the order GitHub, X, LinkedIn, Instagram.
  - **Site constants in `site.ts`:**
    - `RIFT_REPO = 'https://github.com/Datum-Collective/RIFT-coding-agent'`
    - `ORG_URL = 'https://github.com/Datum-Collective'`
    - `RIFT_RELEASES = `${RIFT_REPO}/releases``
    - `OPENCODE_URL = 'https://github.com/anomalyco/opencode'`
    - `INSTALL_UNIX` and `INSTALL_WINDOWS`: the spec's exact commands

- [ ] **Step 1: Write the tests in `content.test.ts`.**
  - `projects` has length 1, with `href === '/rift'` and `number === '/0.1'`.
  - `members` has length 8.
  - Every member has `role === 'Member'`.
  - Every member's handle and URLs are consistent (`profileUrl.endsWith(handle)`).
  - No member has a field outside `Member`'s keys (guards against re-adding bios, commits, or badges).
  - `epochs[0].current === true`, and exactly one epoch is current.
  - No string in `epochs` matches `/v\d+\.\d+/`.
  - `channels` has length 4, and every href starts with `https://`.
- [ ] **Step 2:** Run `npx vitest run content`.
  Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement the five files with the values above.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add site content data"`

### Task 2: Releases module and ReleaseList

**Files:**
- Create: `src/lib/releases.ts`
- Create: `src/components/ui/ReleaseList.tsx`
- Test: `src/lib/releases.test.ts`
- Test: `src/components/ui/ReleaseList.test.tsx`

**Interfaces:**
- Consumes: `RIFT_REPO` and `RIFT_RELEASES` (Task 1), `Tag` and `Link` (phase 1).
- Produces:
  - **Types:**
    - `Release { tag: string; name: string; url: string; publishedAt: string }`
    - `ReleasesState = { status: 'loading' } | { status: 'ready'; releases: Release[] } | { status: 'error' }`
  - **`fetchReleases(limit: number): Promise<Release[]>`**
    - Requests `GET https://api.github.com/repos/Datum-Collective/RIFT-coding-agent/releases?per_page=5`.
    - Drops drafts and prereleases, slices to `limit`, and maps fields.
    - `name` falls back to `tag` when the name is empty.
    - Caches in `localStorage` under the key `datum_releases_v1` as `{ at: number, releases }` for 3,600,000ms. Reads and writes are wrapped in try/catch, and unparseable entries are ignored.
    - Throws on a non-2xx response or on a network error.
  - **`useReleases(limit: number): ReleasesState`**
  - **`formatReleaseDate(iso: string): string`**: `Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })`, for example `'12 Oct 2026'`.
  - **`ReleaseList({ limit: number })`**
    - **Ready:** a `<ul>`. Each row is an external `Link` (plain variant) containing a Tag with the version, the release name in `type-body`, and the date in `type-small text-text-muted`. Rows are separated by `border-border-strong`, with `min-h-14` per row. A final row reads "See all releases" as an external link to `RIFT_RELEASES`.
    - **Loading:** `limit` skeleton rows, `aria-hidden`, each `h-14 bg-surface-1`, plus a visually hidden "Loading releases".
    - **Error:** a single row: an external link "Release notes live on GitHub" to `RIFT_RELEASES`.
  - **`useLatestVersion(): string | null`**: the first release's tag, or `null` while loading and on error.

- [ ] **Step 1: Write the tests.**
  - **In `releases.test.ts`:**
    - Stub `fetch` with `vi.fn`.
    - `maps and limits releases, skipping drafts and prereleases`
    - `uses cache within an hour and refetches after` (fake `Date.now`)
    - `ignores unparseable cache entries`
    - `throws on 403 rate limit`
    - `formatReleaseDate('2026-10-12T09:00:00Z') === '12 Oct 2026'`
  - **In `ReleaseList.test.tsx`:**
    - `shows skeleton while loading`
    - `renders rows as external links with version, name, date`
    - `on error shows only the GitHub fallback link and no version text` (assert no text matching `/v\d/`)
    - `See all releases link points at the releases page`
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement `releases.ts` and `ReleaseList.tsx`.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add releases data module and ReleaseList"`

### Task 3: Nav for pages, and the footer with Contact

**Files:**
- Modify: `src/components/layout/Nav.tsx`
- Modify: `src/components/layout/Footer.tsx`
- Modify: `src/components/layout/nav.test.tsx` (update existing tests to the new item shape; add new tests)
- Modify: `src/system/SystemPage.tsx` (update to the new Nav API)

**Interfaces:**
- Consumes: `channels`, `ORG_URL` (Task 1), `ChannelList`, `Button`, `Link` (phase 1).
- Produces:
  - **Nav item type:** `NavItem { label: string; href: string; sectionId?: string }`.
    - `sectionId` marks an in-page target to track with IntersectionObserver.
    - Items without a `sectionId` are page links.
  - **`Nav({ items: NavItem[]; current?: string; brandHref?: string; githubHref?: string })`**
    - `current` matches an item's `href`, and that item gets `aria-current="page"` plus the accent underline.
    - Section-tracked items get `aria-current="true"` while in view, as before.
    - When `githubHref` is set, a secondary `sm` external Button labelled "GitHub" sits at the right on desktop and appears as the last item of the mobile menu.
  - **`SITE_NAV: NavItem[]`**, exported from `src/content/site.ts`:
    - `{ label: 'Projects', href: '/#projects', sectionId: 'projects' }`
    - `{ label: 'RIFT', href: '/rift' }`
    - `{ label: 'Collective', href: '/collective' }`
    - `{ label: 'Contact', href: '#contact', sectionId: 'contact' }`
  - **`Footer()`**
    - Three columns: Brand (logo, "Datum Collective", and "An independent engineering collective. Open source, MIT licensed."), Site (Home `/`, RIFT `/rift`, Collective `/collective`), and Contact.
    - The Contact column is a `<section id="contact" aria-labelledby="contact-title">` with an `h2` "Contact" in `type-label`, followed by `ChannelList`.
    - Bottom row: `MotionToggle`, plus an external link "Code on GitHub" to `ORG_URL`.

- [ ] **Step 1: Write the tests.**
  - `current page item has aria-current="page" and others none`
  - `section-tracked item gets aria-current="true" when its section intersects` (reuse the `observers` mock)
  - `GitHub button is external and present in desktop nav and mobile menu`
  - `footer has a Contact region with 4 external channel links`
  - `footer site links are internal (no target attribute)`
  - The existing menu tests (Escape, focus trap, link closes menu) are updated to the new item shape and still pass.
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement the changes.
  - Section tracking observes only items with `sectionId` whose element exists on the page.
  - Page links render with plain `href`.
- [ ] **Step 4:** Run the gates.
  Expected: pass, including SystemPage.
- [ ] **Step 5:** Commit: `git commit -m "Support page links in Nav and add Contact to Footer"`

### Task 4: PageShell, ProjectIndex, PeopleRow, NextStep

**Files:**
- Create: `src/components/layout/PageShell.tsx`
- Create: `src/pages/mount.tsx`
- Create: `src/components/ui/ProjectIndex.tsx`
- Create: `src/components/ui/PeopleRow.tsx`
- Create: `src/components/ui/NextStep.tsx`
- Test: `src/components/page-parts.test.tsx`

**Interfaces:**
- Consumes: `SITE_NAV`, `ORG_URL`, `projects`, `members` (Task 1), `Nav`, `Footer`, `SkipLink`, `Section`, `Button` (phase 1 and Task 3).
- Produces:
  - **`PageShell({ current?: string; children })`**: renders `SkipLink`, `Nav` (`items={SITE_NAV} current={current} githubHref={ORG_URL}`), `<main id="main">{children}</main>`, and `Footer`.
  - **`mountPage(page: ReactNode): void`**: renders into `#root` inside `StrictMode` and `MotionProvider`, and imports `../index.css`.
  - **`ProjectIndex({ projects: Project[] })`**
    - Renders a `<ul>` with rows separated by `border-y border-border-strong`.
    - Each row is a single internal `<a href={project.href}>` with `min-h-24`, laid out as a grid:
      - a `type-label text-accent` number
      - an `h3 type-h3` name
      - a `type-body text-text-secondary` description
      - Tags
      - a trailing `ArrowRight` icon (`aria-hidden`)
    - Hover: `bg-surface-1`. The accessible name is the project name, via `aria-labelledby` on the `h3`.
  - **`PeopleRow({ members: Member[] })`**
    - Renders a `<ul aria-label="Members">` of 40px grayscale avatars, each `alt={member.name}`.
    - Caption: `${members.length} engineers, building in the open.`
  - **`NextStep({ primary: { label: string; href: string; external?: boolean }; secondary: { label: string; href: string; external?: boolean } })`**: a row with one primary Button and one secondary Button.

- [ ] **Step 1: Write the tests.**
  - `PageShell renders skip link, nav, main#main and footer contact`
  - `ProjectIndex row is one internal link named by the project`
  - `ProjectIndex renders one row per project` (pass two fake projects)
  - `PeopleRow caption counts members and is not hard-coded` (pass 3 members and expect "3 engineers")
  - `NextStep renders exactly one primary button` (class `bg-primary-fill` appears once)
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement the five files.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add PageShell, ProjectIndex, PeopleRow and NextStep"`

### Task 5: Home page

**Files:**
- Create: `src/pages/HomePage.tsx`
- Create: `src/pages/home.tsx` (entry: `mountPage(<HomePage />)`)
- Modify: `index.html`
- Test: `src/pages/HomePage.test.tsx`

**Interfaces:**
- Consumes: `PageShell`, `AsciiField`, `Section`, `SectionHeader`, `ReleaseList`, `ProjectIndex`, `PeopleRow`, `NextStep`, `Label`, `Button`, `projects`, `members`.
- Produces: the `HomePage` component.
- `index.html` changes:
  - title `Datum Collective`
  - meta description: the spec hero lead
  - Open Graph and Twitter tags with `og:image` `/og/home.png`, which Task 10 adds as a shared PNG
  - the script points to `/src/pages/home.tsx`

**Sections, in order, with the spec's copy:**
1. **Hero:** `relative min-h-[70vh]`, with AsciiField behind and the content inside a Container.
   - `Label accent` reading `// Engineering collective`
   - `h1.type-display`
   - lead (`type-lead measure`)
   - actions: **Explore RIFT** primary → `/rift`, **Meet the collective** secondary → `/collective`
2. **`Section id="latest"`:** header `01 / Latest` · "What we're shipping", then `<ReleaseList limit={3} />`.
3. **Mission:** a Container with `<p className="type-h2 measure">` holding the exact mission line, with `py-16 md:py-24` and `border-y border-border`.
4. **`Section id="projects"`:** header `02 / Projects` · "What we build", then `<ProjectIndex projects={projects} />`.
5. **`Section id="people"`:** header `03 / People` · "There's so much left to build", then `<PeopleRow>` and `NextStep`.
   - Primary: **Contribute on GitHub** → `ORG_URL`, external.
   - Secondary: **Meet the collective** → `/collective`.

- [ ] **Step 1: Write the tests.**
  - `has exactly one h1 with the tagline`
  - `regions latest, projects, people are labelled in order` (query regions by name; check document order)
  - `hero primary action goes to /rift and is internal`
  - `has one primary button per section` (count `bg-primary-fill` per region at most 1; the hero counts as one)
  - Stub `fetch` as rejected so the release list shows its fallback.
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement the page, the entry file and the `index.html` changes.
- [ ] **Step 4:** Run the gates.
  Expected: pass. The build still works while the old `src/main.tsx` remains unused; Task 9 deletes it.
- [ ] **Step 5:** Commit: `git commit -m "Build the Home page"`

### Task 6: RIFT page and demo

**Files:**
- Create: `rift/index.html`
- Create: `src/pages/RiftPage.tsx`
- Create: `src/pages/rift.tsx`
- Create: `src/components/rift/RiftDemo.tsx`
- Create: `src/components/rift/transcript.ts`
- Test: `src/pages/RiftPage.test.tsx`
- Test: `src/components/rift/RiftDemo.test.tsx`

**Interfaces:**
- Consumes: `PageShell` (with `current="/rift"`), `Section`, `SectionHeader`, `Tag`, `Button`, `Link`, `CodeBlock`, `TerminalWindow`, `ReleaseList`, `NextStep`, `useLatestVersion`, `useMotion`, and the constants from `site.ts`.
- Produces:
  - **`TRANSCRIPT: { text: string; tone: 'primary' | 'secondary' | 'muted' | 'success' | 'danger' | 'accent' }[]`**
    - A realistic session in RIFT's documented formats, with a comment citing the README sections "What RIFT does", "It verifies its own work" and "The task is the interface".
    - Lines, in order:
      - `$ cd your-project`
      - `$ rift`
      - `TASK` block: "Add retry logic to the API client"
      - `PLAN` block: 3 steps
      - `EXECUTION` block: "Editing 4 files"
      - `VERIFICATION` block: typecheck ✓, test ✗ then a fix and re-run ✓, lint ✓
      - the summary-vs-diff check line: "✓ summary matches the diff"
  - **`RiftDemo()`**: a `TerminalWindow` titled "~/your-project".
    - **Playback:** with motion on, it reveals transcript lines one by one every `--duration-slow` (400ms), starting when 50% visible (IntersectionObserver) and only once.
    - **Motion off:** renders all lines immediately.
    - **Replay:** a "Replay" ghost Button after completion restarts it.
    - **Accessibility:** the window has `aria-label="Example RIFT session"`, and the full transcript is always in the accessibility tree (lines not yet revealed are visually hidden, not removed).

**Page content** (spec Page 2 copy; every section `id` as in the spec):
- **Intro:**
  - `h1` "RIFT"
  - Tags: `MIT`, `macOS · Linux · Windows`, `Built on OpenCode`, and `{version}` only when `useLatestVersion()` is not null
  - actions: **Install** → `#install`, **View on GitHub** external
- **`how-it-works`:** a 4-step ordered list with rules between steps, then `RiftDemo`.
- **`different`:** 3 columns.
- **`install`:** 3 CodeBlocks, each with its label, then the small print.
- **`releases`:** `ReleaseList limit={5}`.
- **Next step:**
  - Primary: **Copy install command**. This is a primary Button that `onClick` copies `INSTALL_UNIX` and reuses the CodeBlock copy feedback pattern: on success it announces "Copied", and on failure it shows "Couldn't copy. Select the text instead."
  - Secondary: **Meet the people behind RIFT** → `/collective`.
  - The OpenCode credit line, with its external link.
- **`rift/index.html`:** title `RIFT · Datum Collective`, its own description and Open Graph tags (`/og/rift.png`), and `<script type="module" src="/src/pages/rift.tsx">`.

- [ ] **Step 1: Write the tests.**
  - **`RiftDemo.test.tsx`:**
    - `motion off shows every line immediately`
    - `motion on reveals lines over time after intersecting` (fake timers + `observers` mock)
    - `does not start before visible`
    - `transcript never uses rift plan or rift execute`
    - `all lines present in accessibility tree before reveal`
  - **`RiftPage.test.tsx`:**
    - `nav marks RIFT as current page`
    - `sections how-it-works, different, install, releases exist with ids`
    - `install shows both platform commands exactly`
    - `version tag absent when releases fetch fails` (stub `fetch` as rejected)
    - `version tag shown when fetch succeeds` (stub `fetch` to resolve one release `v0.4.0`)
    - `title in rift/index.html is "RIFT · Datum Collective"` (read the file with `fs`)
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement the page, the demo, the transcript and the HTML entry.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Build the RIFT page with an accurate demo"`

### Task 7: Collective page

**Files:**
- Create: `collective/index.html`
- Create: `src/pages/CollectivePage.tsx`
- Create: `src/pages/collective.tsx`
- Test: `src/pages/CollectivePage.test.tsx`

**Interfaces:**
- Consumes: `PageShell` (with `current="/collective"`), `Section`, `SectionHeader`, `MemberCard`, `Disclosure`, `NextStep`, `Link`, `members`, `epochs`, `ORG_URL`.
- Produces: the `CollectivePage` component.

**Page content** (spec Page 3 copy):
- **Intro:** `h1` "Collective" and the lead.
- **`principles`:** 3 ruled columns.
- **`how-we-work`:** the paragraph and "Read our proposals on GitHub" (external, to `ORG_URL`).
- **`members`:** a grid of `MemberCard`s (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`).
- **`epochs`:** a `Disclosure` per epoch, with the current one `defaultOpen`. The summary is `"{tag} · {period}"` above the title in `type-h3`, and the panel shows the description plus milestones as a list.
- **Next step:**
  - Primary: **Contribute on GitHub**, external.
  - Secondary: **See what we build** → `/#projects`.
- **`collective/index.html`:** title `Collective · Datum Collective`, its own description and Open Graph tags (`/og/collective.png`), and the script pointing to `/src/pages/collective.tsx`.

- [ ] **Step 1: Write the tests.**
  - `nav marks Collective as current page`
  - `renders 8 member cards and none show commit counts or badges` (no text matching `/commits|owner|active/i`)
  - `only the current epoch is expanded initially`
  - `secondary next step goes to /#projects`
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement the page and its HTML entry.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Build the Collective page"`

### Task 8: 404 page

**Files:**
- Create: `404.html`
- Create: `src/pages/NotFoundPage.tsx`
- Create: `src/pages/not-found.tsx`
- Test: `src/pages/NotFoundPage.test.tsx`

**Interfaces:**
- Produces: the `NotFoundPage` component.
  - `PageShell` with no `current`.
  - `h1` "This page doesn't exist", then the lead "The link may be old or mistyped."
  - A list of three internal links: Home `/`, RIFT `/rift`, Collective `/collective`.
- **`404.html`:** title `Page not found · Datum Collective` and `<meta name="robots" content="noindex">`.

- [ ] **Step 1: Write the tests.**
  - `has the 404 heading and three internal recovery links`
  - `404.html is noindex`
- [ ] **Step 2:** Run the tests.
  Expected: FAIL.
- [ ] **Step 3:** Implement the page and its HTML entry.
- [ ] **Step 4:** Run the gates.
  Expected: pass.
- [ ] **Step 5:** Commit: `git commit -m "Add 404 page"`

### Task 9: Build wiring, link audit, legacy removal

**Files:**
- Modify: `vite.config.ts` (`appType: 'mpa'`; `rollupOptions.input`: `main` → `index.html`, `rift` → `rift/index.html`, `collective` → `collective/index.html`, `notFound` → `404.html`, `system` → `system.html`)
- Modify: `netlify.toml` (delete the `[[redirects]]` block)
- Create: `src/pages/links.test.tsx`
- Delete:
  - `src/App.tsx`
  - `src/main.tsx`
  - `src/components/AsciiBackground.tsx`
  - `src/components/AsciiEffects.tsx`
  - `src/components/ContactSection.tsx`
  - `src/components/EpochsSection.tsx`
  - `src/components/HoverEffectsToggle.tsx`
  - `src/components/MembersSection.tsx`
  - `src/components/RiftSection.tsx`
  - `src/components/TerminalHeroVisual.tsx`
  - `src/components/TextScramble.tsx`
  - `src/context/HoverEffectsContext.tsx`
  - `src/lib/github.ts`
  - the legacy `.halftone-overlay`, `.subtle-grid` and scrollbar rules in `src/styles/base.css`
  - the `src/context/MotionContext.test.tsx` test for `useHoverEffects`, together with that import
- Keep: `src/components/DatumLogo.tsx` and `src/assets/banner.svg`, if used on `/rift`. Otherwise delete the asset as well.

**Interfaces:**
- Consumes: all pages from Tasks 5–8.
- Produces: `links.test.tsx`, which renders each page (with `fetch` stubbed as rejected) and asserts:
  1. Every internal `href` is one of `/`, `/rift`, `/collective`, `#…`, or `/#…`.
  2. Every `/#id` target exists on Home, and every bare `#id` exists on the page it is rendered on.
  3. Every `a[target=_blank]` has `rel` containing `noreferrer` and an accessible name containing "(opens in new tab)".
  4. No internal link has `target`.
  5. The pages' `<main>` contains no text matching `/stars|All operational|commits:/i`.

- [ ] **Step 1:** Write `links.test.tsx`.
- [ ] **Step 2:** Run it before the deletions.
  Expected: it passes for the new pages. That's fine, because it is an invariant guard; record its RED by temporarily setting one ProjectIndex href to `/projects` and watching it fail, then revert.
- [ ] **Step 3:** Delete the legacy files, update `vite.config.ts` and `netlify.toml`, and fix any import errors.
- [ ] **Step 4:** Run `npm test && npm run lint && npm run build`.
  Expected: pass. Then run `ls dist dist/rift dist/collective`.
  Expected: `index.html`, `404.html`, `system.html`, `rift/index.html` and `collective/index.html` all exist.
- [ ] **Step 5:** Run `git grep -n "HoverEffects\|AsciiBackground\|fetchGitHubData" src`.
  Expected: no output.
- [ ] **Step 6:** Commit: `git commit -m "Wire multi-page build, audit links and remove the single-page site"`

### Task 10: Social images and browser verification

**Files:**
- Create: `public/og/home.png`, `public/og/rift.png`, `public/og/collective.png` (1200×630; for now one shared image copied three times, rendered from the hero with the browser screenshot at 1200×630 and saved to disk)
- Fix: any component files that a failing check points to

- [ ] **Step 1:** Run `npm run build && npx vite preview --port 4173` in the background. Check status codes with `curl -s -o /dev/null -w "%{http_code}"` for:
  - `/` → `200`
  - `/rift` → `200`
  - `/rift/` → `200`
  - `/collective` → `200`
  - `/does-not-exist` → `404`

  Then check the `/does-not-exist` body: `curl -s` on it contains "This page doesn't exist" (via `404.html`).
- [ ] **Step 2:** In the browser pane, for each of Home, RIFT, Collective and 404, run the phase 1 audit: contrast, overflow at 360, 768, 1280 and 1440px, and console errors. Expected: no contrast failures, no overflow, no errors.
- [ ] **Step 3:** Keyboard pass on each page:
  - The skip link comes first.
  - The current nav item is marked.
  - `Projects` from `/rift` lands on Home's projects section, clear of the header.
  - `Contact` focuses the footer section.
  - The mobile menu works.
- [ ] **Step 4:** Motion check:
  - Motion off: the RIFT demo shows its final state, and the AsciiField is static.
  - Motion on: the demo plays once on scroll, and Replay restarts it.
- [ ] **Step 5:** Network check:
  - Throttle to offline or block `api.github.com`, then reload Home and RIFT.
  - Expected: the "Release notes live on GitHub" fallback appears, with no version tags.
- [ ] **Step 6:** Render the OG image with `resize_window` 1200×630 plus a screenshot saved to disk, then copy it to the three paths.
- [ ] **Step 7:** Commit: `git commit -m "Add social images and fix issues from browser verification"`
