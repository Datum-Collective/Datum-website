# Datum Collective website: information architecture (phase 2)

Date: 2026-10-27
Owner: Lead designer, Datum Collective
Status: Approved in conversation, pending written review
Builds on: `docs/design/specs/2026-10-27-design-system-design.md` (phase 1)

## Context

The current site is a single page with the order Hero, RIFT, About, Members, Epochs, Contact.

Its problems:

- **Structure:** RIFT takes about half the page and buries the collective. Section numbers skip (03, 05, 06, 07). The nav order doesn't match the page order.
- **Inaccurate content:**
  - The RIFT demo shows commands that don't exist (`rift plan`, `rift execute`).
  - The platform claims contradict each other.
  - The version and star fallbacks are stale.
  - Status signals such as "All operational" and "Active" are invented.

Direction from the team:

- **Shivamsh (founder):** multiple pages, with a separate page for RIFT, and palantir.com as the reference for the overall format.
- **Palantir's homepage pattern:**
  - one-statement hero
  - featured updates
  - one mission line
  - a numbered product index (`/0.1`, `/0.2`…) where every product links to its own page
  - a people moment ("There is so much left to build")
  - proof, then the footer
- **Blueprint** (Palantir's React toolkit) was also suggested. It is not adopted. It targets dense desktop apps and would conflict with the phase 1 design system. We take Palantir's structure, not its component library.

## Goals

1. A visitor understands who Datum is and what it builds within about ten seconds of landing.
2. A visitor never has to wonder where they are, where a link goes, or what to do next.
3. Every claim on the site is true and, where possible, comes from live data.
4. The structure absorbs project 02 and beyond without being redesigned.

## Site map

| URL | Page | Purpose |
|---|---|---|
| `/` | Home | Who Datum is and what it builds; routes visitors onward |
| `/rift` | RIFT | Everything about the flagship project; gets people to install it |
| `/collective` | Collective | Who the people are, how they work, where they're heading; gets people to contribute |
| any unknown URL | 404 | Gets people back on track |
| `/system.html` | Style guide | Internal, `noindex`, not linked from navigation |

Contact is not a page. It is a footer section, identical on every page.

## Wayfinding rules (apply to every page)

1. **The same header on every page:**
   - left: the logo, labelled "Datum Collective", linking to `/`
   - links: `Projects` · `RIFT` · `Collective` · `Contact`
   - right: a `GitHub ↗` secondary button
2. **Link targets:**
   - `Projects` goes to `/#projects`.
   - `RIFT` goes to `/rift`.
   - `Collective` goes to `/collective`.
   - `Contact` goes to `#contact`, the footer section on the current page.
3. **Labels match destinations.** A nav label, the destination page's `h1`, its URL, and its browser tab title all use the same word.
4. **The current location is always marked.**
   - On `/rift` and `/collective`, that page's nav item carries `aria-current="page"` and the amber underline.
   - On `/`, the marker follows the section in view (`Projects`, then `Contact`), as built in phase 1.
5. **Browser tab titles:**

   | Page | Title |
   |---|---|
   | Home | `Datum Collective` |
   | RIFT | `RIFT · Datum Collective` |
   | Collective | `Collective · Datum Collective` |
   | 404 | `Page not found · Datum Collective` |

6. **External links:** every link that leaves the site shows ↗, opens in a new tab, and says so to screen readers. Internal links never do any of this.
7. **Link and button text names the destination or the action.** "See all releases", never "Learn more" or "Click here".
8. **Every page ends with a next step:** one primary action and one secondary.
9. **Every section has an `id`**, so `/rift#install` can be shared. The sticky header never covers an anchor target; `scroll-padding-top` handles this (phase 1).
10. **The mobile menu** lists the same items in the same order, plus GitHub.
11. **Growth rule:** when there are 3 or more projects, `RIFT` leaves the nav. `Projects` then becomes its own page at `/projects`, with project pages at `/projects/<name>`, and `/rift` redirects to `/projects/rift`.

## Footer (every page)

Three columns on desktop, stacked on mobile:

- **Brand column:** logo and "Datum Collective", then the line "An independent engineering collective. Open source, MIT licensed."
- **Site column:** Home, RIFT, Collective.
- **Contact column** (`id="contact"`, heading "Contact"): GitHub, X, LinkedIn, Instagram, as a ChannelList with real handles:
  - `Datum-Collective`
  - `@DatumCollective`
  - Datum Collective
  - `@datum.blog`

The bottom row holds the Motion toggle and "Code on GitHub ↗" (the website repo, once it is public; until then, the organisation page).

## Page 1: Home (`/`)

Five sections, in this order:

### 1. Hero
- **Background:** the AsciiField sits behind it, fading out at the bottom. It is the site's one generative moment.
- **Label (accent):** `// Engineering collective`
- **h1 (`type-display`):** Tools for a more capable tomorrow.
- **Lead:** An independent engineering collective building open-source tools that verify their own work.
- **Actions:**
  - Primary: **Explore RIFT** (→ `/rift`).
  - Secondary: **Meet the collective** (→ `/collective`).

### 2. Latest (`id="latest"`)
- **SectionHeader:** `01 / Latest` · "What we're shipping".
- **Content:** up to 3 most recent RIFT releases from the GitHub Releases API. Each row shows:
  - the version Tag
  - the release name
  - the date, formatted like "12 Oct 2026"
  - the whole row links ↗ to the release page
- **Footer link:** "See all releases ↗".
- **Loading:** show three skeleton rows with fixed heights, so nothing jumps.
- **Failure** (rate limit, offline): don't invent anything. Show one row: "Release notes live on GitHub", linking ↗ to the releases page.

### 3. Mission line
A single `type-h2` sentence, no section header:

> Software should prove its work. We build the tools that make it.

### 4. Projects (`id="projects"`)
- **SectionHeader:** `02 / Projects` · "What we build".
- **Index:** a numbered list in Palantir's style. Each row shows:
  - the number label (`/0.1`)
  - the name (`h3`)
  - a one-line description
  - tags
  - an arrow
- **Behaviour:** the whole row is one link to the project page (internal, so no ↗).
- **`/0.1` RIFT:** "An open-source coding agent for your terminal that runs your tests instead of telling you they passed." Tags: `MIT` and the latest release version.
- **Data:** the index comes from one `projects` data array. Adding project 02 needs no layout change.

### 5. People (`id="people"`)
- **SectionHeader:** `03 / People` · "There's so much left to build".
- **One row of member avatars** (grayscale squares, 40px).
- **Caption:** "{n} engineers, building in the open." `{n}` is the length of the members data, never hard-coded.
- **Actions:**
  - Primary: **Contribute on GitHub ↗**.
  - Secondary: **Meet the collective** (→ `/collective`).

## Page 2: RIFT (`/rift`)

### 1. Intro
- **Label:** `/0.1 Project`
- **h1:** RIFT
- **Lead:** An open-source AI coding agent for your terminal that runs your tests instead of telling you they passed.
- **Meta row:** these Tags:
  - `MIT`
  - `macOS · Linux · Windows`
  - `Built on OpenCode`
  - the latest version, live from GitHub; omitted if the fetch fails
- **Actions:**
  - Primary: **Install** (→ `#install`).
  - Secondary: **View on GitHub ↗**.

### 2. How it works (`id="how-it-works"`)
- **SectionHeader:** `01 / How it works` · "Describe the change. RIFT proves it."
- **Steps:** four, numbered, as a horizontal rule list (not cards):
  1. **Plan:** reads the code and plans the work.
  2. **Edit:** makes the change across your files.
  3. **Verify:** runs your project's own tests, typechecker and linter, and shows the real output.
  4. **Check the claims:** compares what it says it did with the actual `git diff`, and flags anything the diff doesn't back up.
- **Demo:** a TerminalWindow showing a realistic session. It plays once when it comes into view; Motion off shows the final state.
  - It uses only commands RIFT really has: `cd your-project`, then `rift`.
  - It shows a `VERIFICATION` block in the format the RIFT README documents.
  - Its exact transcript is taken from the RIFT README at build time and cited in a code comment.

### 3. What's different (`id="different"`)
- **SectionHeader:** `02 / Why RIFT` · "Built to be checked".
- **Three columns** separated by rules:
  1. **It shows, not tells.** Tasks end with real check output, or a plain statement that it couldn't check.
  2. **Any model.** Claude, GPT, Gemini, Llama, Mistral, DeepSeek, or local models, with no subscription tied to the tool.
  3. **Open and auditable.** MIT licensed and readable end to end. Sessions can be shared as a link with diffs and results.

### 4. Install (`id="install"`)
- **SectionHeader:** `03 / Install` · "One command. No dependencies."
- **CodeBlocks:**
  - "macOS, Linux, WSL, Git Bash": `curl -fsSL https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install | bash`
  - "Windows (PowerShell)": `irm https://raw.githubusercontent.com/Datum-Collective/RIFT-coding-agent/main/opencode/install.ps1 | iex`
  - "Then, in your project": `cd your-project && rift`
- **Small print:** "Downloads one self-contained binary. Update with `rift upgrade`, remove with `rift uninstall`."

### 5. Releases (`id="releases"`)
- **SectionHeader:** `04 / Releases`.
- **Content:** the same release list component as Home Latest, with up to 5 rows and the same loading and failure behaviour.
- **Footer link:** "See all releases ↗".

### 6. Next step
- **Primary:** **Copy install command**, the CodeBlock action re-used at the end of the page.
- **Secondary:** **Meet the people behind RIFT** (→ `/collective`).
- **Credit line:** "RIFT is a fork of OpenCode. Most of its code is theirs." with an external link to OpenCode.

## Page 3: Collective (`/collective`)

### 1. Intro
- **Label:** `// The collective`
- **h1:** Collective
- **Lead:** Datum is an independent engineering collective. We build open-source tools, decide in the open, and hold our own work to the same standard we ask of our software: show the evidence.

### 2. Principles (`id="principles"`)
- **SectionHeader:** `01 / Principles` · "How we decide what's good".
- **Three columns, ruled (not cards):**
  1. **Verification over prediction.** A tool is only as good as the checks that prove it works.
  2. **Open by default.** Code, decisions, and mistakes are public. Everything ships under permissive licences.
  3. **No vanity metrics.** We report what's real, or nothing.

### 3. How we work (`id="how-we-work"`)
- **SectionHeader:** `02 / How we work` · "Specs first, then code".
- **Paragraph:** We coordinate through written proposals (RFCs) and peer review, not job titles. Anyone can open a proposal; work starts once it's been reviewed.
- **Link:** "Read our proposals on GitHub ↗".

### 4. Members (`id="members"`)
- **SectionHeader:** `03 / Members` · "The people".
- **Grid:** a MemberCard grid with 1, 2, 3 or 4 columns depending on screen width, one card per member from the members data.
- **Removed:**
  - commit counts
  - "Active" badges
  - "Owner" badges
  - invented bios

### 5. Epochs (`id="epochs"`)
- **SectionHeader:** `04 / Epochs` · "Where we've been, where we're going".
- **Disclosures:** three, using the existing epoch content, with the current one open by default:
  - **Epoch 02 · Now:** closed-loop verification
  - **Epoch 01 · 2025:** founding
  - **Epoch 03 · Next:** repo-scale refactoring
- **Milestone edit:** the "RIFT v0.1.x baseline" milestone is reworded to "RIFT public releases". No version number is pinned in the copy.

### 6. Next step
- **Primary:** **Contribute on GitHub ↗**.
- **Secondary:** **See what we build** (→ `/#projects`).

## 404

- **h1:** This page doesn't exist
- **Lead:** The link may be old or mistyped.
- **Links:** to Home, RIFT, and Collective.
- **Chrome:** the same header and footer as every other page.

## Data

Content lives in typed data files, not in components:

- `src/content/projects.ts`
- `src/content/members.ts`
- `src/content/epochs.ts`
- `src/content/channels.ts`

Live data comes from the GitHub REST API, unauthenticated:

- **Releases endpoint:** `GET /repos/Datum-Collective/RIFT-coding-agent/releases?per_page=5`.
- **Caching:** responses are cached in `localStorage` for one hour, with every read and write wrapped in try/catch.
- **Failure:** no hard-coded version or star fallback. When the fetch fails, the UI shows the "lives on GitHub" link described above.
- **Stars:** not shown anywhere. A small, fluctuating number is not proof, and it is the kind of vanity metric the principles reject.

### Member data
The eight current organisation members, with names and handles taken from the existing site:

| Name | Handle |
|---|---|
| Shivamsh | `shiv207` |
| Dan | `danvraz` |
| Rishikesh Yadav | `rishikeshyadavv` |
| Devjeet Singh | `Dev-dub` |
| Arjun Nasalwai | `kaiser-alsiphet` |
| Ridhviraj | `ridhvi77` |
| `Agralookinforsomwthing` | `Agralookinforsomwthing` |
| `Pdeeppyy` | `Pdeeppyy` |

- **Roles:** every role shows "Member" until each person confirms their own. The current site's roles and bios were written by the previous developer and are unverified.
- **Placeholder names:** where the display name is just the handle, it stays as the handle until the person provides a name.

## Technical approach

- **Static multi-page site:** separate HTML entries, built by Vite, with no client-side router.
  - `index.html`
  - `rift/index.html`
  - `collective/index.html`
  - `404.html`
  - `system.html` (unchanged)
- **Why static:**
  - each page has its own real `<title>`, description, and Open Graph tags
  - it works without JavaScript for the static content
  - no router dependency
  - Netlify serves `/rift` from `rift/index.html` out of the box
- **Netlify:** the catch-all `/* → /index.html` redirect is removed, so unknown URLs return a real 404 with `404.html`.
- **Shared layout:** each entry renders `PageShell`: SkipLink, Nav, `<main id="main">`, and Footer from phase 1. The nav takes a `current` prop, either `'rift'` or `'collective'`, to set `aria-current="page"`.
- **Nav changes:**
  - It supports page links (`href`) as well as in-page section ids.
  - It gets a GitHub button slot.
  - It keeps the phase 1 behaviour: mobile menu, focus trap, Escape, and current-section tracking on Home.
- **Legacy code removed:** the old single-page components are deleted once nothing imports them:
  - `src/App.tsx`
  - `src/components/*.tsx` at the top level, except `DatumLogo`
  - `src/context/HoverEffectsContext.tsx`
  - `src/lib/github.ts`, replaced by a releases module
- **Social image:** Open Graph images are PNG, 1200×630, one per page, exported from Figma, replacing the SVG `og:image` (which many platforms ignore). Until they exist, a single shared PNG is used.

## Verification

Phase 2 is complete when:

1. Tests, `tsc`, and the build pass. There are new tests for:
   - the release list (data, loading, failure)
   - nav `aria-current` on each page
   - the projects index rendering from data
   - the footer contact section being present on every page
2. Every page passes the phase 1 browser checks:
   - contrast
   - no horizontal overflow at 360, 768, 1280, and 1440px wide
   - keyboard and focus
   - reduced motion
   - zero console errors
3. Every nav and footer link resolves: no 404s and no misdirected anchors. Checked by an automated link crawl of the built `dist/`.
4. An unknown URL serves the 404 page with a 404 status from `vite preview` and, once deployed, from Netlify.
5. Nothing on any page is invented: no hard-coded versions, counts, statuses, or unverified roles.
6. Each page has a unique `<title>`, meta description, and Open Graph tags.

## Out of scope (phase 3)

- Visual polish beyond applying the phase 1 system.
- The deferred phase 1 minors.
- Performance budgets.
- Final copy review with each member.
- Designing the Open Graph images.
- Analytics.
- Making the website repo public.

## Open items for the team

- **Members:** each member confirms their display name and role.
- **Copy sign-off:** Shivamsh approves the mission line and the hero lead.
- **Licence:** a `LICENSE` file is added to the RIFT repo and the website repo. The site states MIT.

## Revision 1 (2026-10-28): restoring the original charm and content

Direction from the lead designer: keep the cleaner structure, but bring back the original site's character and every piece of real content. These decisions supersede the matching parts above.

- **Cursor-reactive ASCII field** returns as a fixed layer behind every page (`AsciiCursorField`): a faint wave that scrolls with the page, brightening into dense glyphs within ~130px of the cursor. Mouse and trackpad only; one still frame when motion is off; paused in hidden tabs. Base alpha is low enough that text contrast is unaffected.
- **ASCII fills** in large empty areas: Home hero and mission band, Collective intro (right side on desktop, top band on phones); a block-letter ASCII "404".
- **Charm details:** blinking `_` cursor on intro labels (stays visible with motion off); hover scramble on section titles.
- **RIFT page:** the original poster strip, the pixel banner in its `RIFT_CORE_BANNER :: ASSET_V1` frame, the tagline "A coding agent that verifies its work. >_", the four original outcome cards with their ASCII diagrams, and the `[01 // Execution]`-style capability list including browser console intercept and git diff validation. Install small print states per-platform requirements.
- **Collective page:** the original description, the Purpose / Philosophy / Structure cards with their footer tags, and the original "Contributing to Datum projects" note with "Open a pull request". This replaces "How we work", which repeated Structure.
- **Members:** roles and bios restored from the original site (written by the team). Supersedes "roles show Member until confirmed".
- **Epochs:** original wording restored in sentence case; only the pinned version number was removed from one milestone.
- **Contact:** each channel shows its original description.
- **Still excluded** because they were not true: invented statuses ("All operational", "Active", "Online"), made-up commit and star counts, and the fictional `rift plan` / `rift.toml` commands.

## Revision 2 (2026-10-28): one meaning for the nav underline

Problem found in review: the nav mixed page links (RIFT, Collective) with in-page jump links (Projects, Contact). The underline meant "you are on this page" for some items and "this section is on screen" for others, the section marker never cleared, and Contact (in the footer) rarely triggered. These rules supersede wayfinding rules 1, 2, 4 and the footer description above.

- **Every nav item is a page:** `Home` (`/`) · `RIFT` (`/rift`) · `Collective` (`/collective`) · `Contact` (`/contact`), plus the `GitHub ↗` button.
- **The underline means one thing:** exactly one item, the page you are on, carries the accent underline and `aria-current="page"`. No scroll tracking anywhere.
- **New page `/contact`:** intro, the four channels with their original descriptions, and the original "Contributing to Datum projects" note ending with "Open a pull request" and "Meet the collective". Tab title `Contact · Datum Collective`.
- **Collective** no longer carries the contributing note; its sections are About, Members, Epochs.
- **Footer** on every page: a compact row of the four channel links plus "All channels and how to contribute" (→ `/contact`); the full list lives only on the Contact page.
- **Growth rule unchanged:** at 3+ projects a `/projects` page joins the nav.

## Revision 3 (2026-10-28): motion switch where the motion is

- The Motion switch moves from the footer into the sticky header on every page: a labelled `Motion: on/off` switch beside the GitHub button on desktop, and a compact pause/play icon switch (accessible name "Motion", 44×44px) beside the Menu button on phones. The footer no longer has one.
- Default stays as specified in phase 1: motion follows the visitor's OS reduced-motion setting, and the switch overrides it in either direction and is remembered.

## Revision 4 (2026-11-02): Home is Datum, RIFT is its product

Founder review: Home should explain what Datum is, and RIFT should read as one product Datum offers. The Collective page's content becomes Home. These rules supersede the Home and Collective sections and the nav list in Revision 2.

- **Nav:** `Home` (`/`) · `RIFT` (`/rift`) · `Contact` (`/contact`), plus `GitHub ↗`. Same single underline rule. When a second product ships, `RIFT` becomes `Products`.
- **Home, in order:** hero (tagline and lead unchanged; `Explore RIFT` primary, `Meet the people` secondary → `#members`), `01 About` (the original collective description and the Purpose / Philosophy / Structure cards, id `about`), the mission band, `02 Products` (the index with RIFT as product 01 and its live version, id `projects`), `03 Members` (all member cards, id `members`), `04 Epochs` (id `epochs`), then `Contribute on GitHub` and `Get in touch` (→ `/contact`).
- **Release notes** appear only on the RIFT page; Home no longer has a Latest section.
- **RIFT page:** labelled as a Datum product; its people link goes to `/#members`.
- **`/collective` is retired:** Netlify answers `/collective` with a 301 to `/`; the browser keeps any fragment, so `/collective#members` lands on `/#members`. `/#principles` forwards to `/#about`. Old one-page anchors `#about`, `#members` and `#epochs` now exist on Home again, so they are no longer forwarded.
- Sitemap, canonicals and share images cover `/`, `/rift` and `/contact`.

## Revision 5 (2026-11-10): founders' audit

Content now follows the founders' audit, which corrects Datum's identity from a software-verification lab to an interdisciplinary collective (software, robotics, research).

- **Logo:** the binary chevron's glyph grid was too tight horizontally (3 units between columns, 5 between rows), so characters overlapped and the mark looked pinched. Columns now sit 4 units apart around the centre. The favicon keeps a margin inside its tile; app icons and share images were re-rendered.
- **About:** the intro and the Purpose / Philosophy / Structure cards use the audit's wording.
- **Members:** grouped by team (Founders, Development, Research, Design and communications) as h3 rows; each person appears once, with their role and the projects they work on (RIFT, MOSAIC, Cardamom) in place of the old bios. Pranav Mesta and Deepak's roles are added.
- **Epochs:** rewritten to include MARVIN, MOSAIC, Cardamom and the Emergence contribution to the XERJ Corpus Hub. Each epoch shows tag, period and status; milestone lists can be grouped under headings, with an optional closing line.
