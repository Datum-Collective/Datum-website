# Datum Collective website: fixes and polish (phase 3)

Date: 2026-10-28
Owner: Lead designer, Datum Collective
Status: Approved in conversation (decisions delegated to the implementer), pending written review
Builds on:
- `docs/design/specs/2026-10-27-design-system-design.md` (phase 1)
- `docs/design/specs/2026-10-27-information-architecture-design.md` (phase 2, revisions 1–3)

## Goal

Bring the site to a standard that can be shared with the team and made public:

- no leftovers from the old setup
- no known bugs
- measured performance and accessibility
- checked on more than one browser engine
- verified on the real Netlify deployment

## Decisions

| Topic | Decision | Why |
|---|---|---|
| Style guide | `/system.html` stays deployed but hidden. It is not linked, it carries `noindex`, it is blocked in `robots.txt`, and it is left out of the sitemap. | It gives the team a living reference that always matches the code, and costs nothing. |
| Netlify protection | Stays on until launch. Live checks run through the browser pane after the lead designer signs in once. | Keeps the reveal private. Share-preview crawlers can't log in, so share previews get a launch-day checklist instead. |
| Safari | The lead designer runs a short checklist on an iPhone. | Safari can't run on this Windows machine. |
| Firefox engine | Checked visually in Zen Browser (Firefox's Gecko engine), which is installed. Firefox itself isn't. | Covers the second major engine. |
| Team sign-offs | Out of scope for code. A ready-to-send message is drafted. | Only the team can confirm member details, copy and licensing. |

## 1. Cleanup

- **Remove unused dependencies.** None of these is imported anywhere:
  - `@google/genai`
  - `express`
  - `dotenv`
  - `motion`
  - `@types/express`
- **Delete leftover files:** `metadata.json` (AI Studio app manifest) and `.env.example` (Gemini API key template). Also remove the `!.env.example` exception from `.gitignore`.
- **Rename the package:** from `react-example` to `datum-website`. Remove the `clean` script, because it references a non-existent `server.js`.
- **Remove the AI Studio comments** in `vite.config.ts` (`DISABLE_HMR`) and their branch. The config keeps normal hot reload.
- **Done when:**
  - install, tests, `tsc` and the build all pass
  - `git grep` finds no `genai`, `GEMINI`, `express`, `dotenv`, `DISABLE_HMR` or `AI Studio` outside `docs/` and the lockfile

## 2. Search and sharing

- **`sitemap.xml`:** generated at build time, listing `/`, `/rift`, `/collective` and `/contact` with absolute URLs from Netlify's `URL` environment variable. When `URL` isn't set (local builds), no sitemap is emitted.
- **`robots.txt`:**
  - `Allow: /`
  - `Disallow: /system.html`
  - `Sitemap: <origin>/sitemap.xml`, with the same `URL` rule as the sitemap
- **Canonical links:** `<link rel="canonical">` on every page, added by the existing build-time social-URL plugin with the same origin rule.
- **Icons:**
  - `apple-touch-icon.png` (180×180) and `icon-192.png` / `icon-512.png`, rendered from the Datum logo on the site background
  - a minimal `site.webmanifest` holding name, icons, `theme_color` `#080808` and `background_color` `#080808`
- **`<meta name="theme-color" content="#080808">`** on every page.
- **Done when:** a test asserts that every page's HTML has the canonical link, theme color and icon links, and the built output with `URL` set contains a valid sitemap and robots file.

## 3. Performance

- **Measure:** Lighthouse (CLI 13.6, run through the installed Chrome) against the production build served locally, on all 4 pages, in mobile and desktop modes.
- **Targets:**
  - Performance, Accessibility, Best Practices and SEO each 90 or more
  - Cumulative Layout Shift 0.1 or less
- **Known fixes to apply regardless:**
  - **Preload fonts:** preload the Plex Sans 500 and Plex Mono 400 woff2 files used above the fold.
  - **RIFT banner:** the 57KB SVG is made of thousands of rectangles. Serve an optimized PNG (or a minified SVG if it ends up smaller), with explicit `width` and `height`.
  - **Images:** every image below the fold gets `loading="lazy"`, and every `<img>` gets explicit dimensions.
- **Then:** fix any other finding that pulls a score below target. Record the before and after scores in the ledger.

## 4. Accessibility

- **Automated scan:** add `axe-core` as a dev dependency and a test that renders each page (Home, RIFT, Collective, Contact, 404, style guide) and asserts there are no `serious` or `critical` violations. This becomes a permanent regression guard.
- **Browser scan:** also run axe in the browser on the built pages, to catch issues the test renderer can't see (computed contrast, layout).
- **Done when:** both scans report zero serious or critical issues.

## 5. Browsers

- **Firefox engine (Zen):** check every page at desktop width: layout, fonts, the ASCII fields, the cursor field, nav underline, footer hover, and the RIFT demo.
- **iPhone Safari checklist** for the lead designer:
  1. Pages load at the live URL.
  2. The menu opens and closes.
  3. The Motion icon toggles.
  4. The hero ASCII sits above the text.
  5. The RIFT demo plays when scrolled to.
  6. `/rift#install` lands below the header.
  7. Footer links work.
  8. Nothing scrolls sideways.
- **Done when:** the Zen check passes, and the iPhone checklist results are reported back. Any failures are fixed.

## 6. Deferred minors from phase 2

1. **Old one-page anchors forward.** On Home, the hashes `#about`, `#members` and `#epochs` (from the old single-page site) redirect to `/collective#principles`, `/collective#members` and `/collective#epochs`. `#contact` redirects to `/contact`.
2. **Release cache entries are validated.** Each cached release needs a string `tag`, `name` and `url`, and a parseable `publishedAt`; otherwise the cache is ignored and the data is refetched. `formatReleaseDate` returns an empty string for an invalid date instead of throwing.
3. **Epoch period copy.** The current epoch reads "Now", per the phase 2 spec.
4. **Malformed URLs in the preview server.** A malformed percent-encoding returns the 404 page with a 404 status instead of a 500 error.

## 7. Live verification (Netlify)

Through the browser pane, after the lead designer signs in:

- **Status codes and titles:**
  - `/`, `/rift`, `/rift/`, `/collective`, `/contact`, `/system.html` → 200
  - an unknown path → 404 page
- **Page content:** the live releases load, there are no console errors, and every page has absolute canonical and OG URLs.
- **Launch-day checklist** (recorded in the README), for when protection is turned off:
  - paste each page URL into a share-preview debugger (LinkedIn Post Inspector, X/Twitter, WhatsApp) and confirm the image, title and description
  - submit the sitemap in Google Search Console

## 8. Team handoff

A message for Shivamsh and the team, saved as `docs/design/team-handoff.md`, asking for:

- each member's confirmed display name, role and bio
- sign-off on the hero line and mission line
- a `LICENSE` file (MIT) in the RIFT repo and the website repo

## Out of scope

- New features
- Analytics
- Making the repo public
- Turning off Netlify protection (the lead designer decides when)
- A custom domain
