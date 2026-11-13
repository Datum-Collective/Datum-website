# The opening: design

**Status:** approved 2026-11-13. Pranav chose the direction through live mockups and left the remaining calls to the builder.

## Intent

Datum's site should land like an art piece for someone arriving for the first time. The opening is a short sequence that plays over the page before it shows: a sea of drifting characters, the Datum logo rolling into place like slot-machine reels, the name, then the sea parting to reveal the page. Only the opening is in scope. The rest of the site is unchanged.

## Goals

- A first-time visitor gets a memorable, unmistakably ASCII first impression.
- The logo that lands is the real logo, glyph for glyph, never an approximation.
- People who refresh to see it again get to see it again.

## Non-goals

- Redesigning the pages below the opening.
- A loading screen in the technical sense. The page loads normally underneath; the opening never waits on it and never delays it.

## Anti-goals (failure even if it "works")

- The logo landing on anything other than the exact mark.
- Replaying while someone moves around the site.
- Blocking someone who wants the page now: a visitor who clicks, types or scrolls must get the page immediately.
- Motion for anyone who asked for less of it.

## Sequence (about 4.5 seconds)

| Time (s) | Phase |
|---|---|
| 0 – 0.5 | The sea: Asciify's drifting character ground fills the screen. |
| 0.5 – 1.3 | Reels spin: the logo's shape appears with every one of its 112 positions cycling through `0–9 # % * + =`, dim. |
| 1.3 – 2.6 | Reels stop from the tip downwards, each landing on the real glyph and colour with a 0.18 s amber flash. Reels slow down before they stop. |
| 0.5 – 2.6 | `DATUM` spins beneath the logo from its first appearance and lands with it, letter by letter, left to right, each letter flashing amber as it stops. |
| 3.1 – 3.6 | One amber glint runs down the finished logo. |
| 3.6 – 4.5 | The sea parts: a circular opening grows from the centre and the page shows through. Then the opening is removed. |

The cursor ripples the sea throughout, and the sea stays calm around the logo.

## When it plays

From the browser's own record of how the page was reached (`PerformanceNavigationTiming.type`) and the referrer. Nothing is stored.

| Arrival | Plays |
|---|---|
| Typed address, bookmark, link from another site | yes |
| Reload | yes |
| Link inside the site (same-origin referrer) | no |
| Back or forward | no |
| Motion off (OS reduced motion, or the Motion switch set to off) | no |
| Unknown navigation type (no timing entry) | no |

It plays on whichever page someone arrives at. It is the site's opening, not Home's.

## Skipping

Any pointer press, key, wheel or touch skips straight to the parting. The logo snaps to its final form as the sea opens.

## Approaches considered

1. **Asciify sea + our own logo layer (chosen).** Asciify's `fieldBackground` (`hero` preset) draws the sea on the GPU with a clear zone and cursor ripples; our layer animates the site's actual logo SVG by changing only the characters in its 112 `<text>` nodes. The exact landing is guaranteed and the heavy drawing is on the GPU.
2. **All Asciify.** The logo would be converted from an image, so it would not land on the exact digits. Rejected.
3. **All our own canvas.** Full control, no dependency, but a CPU-drawn full-screen sea stutters on phones, and Pranav asked for Asciify. Rejected.

## Decisions

- **One logo source.** The logo's glyphs move into a data module (`logoGlyphs.ts`). `DatumLogo` renders from it, and the opening animates a `DatumLogo` instance, so the opening can never drift from the mark.
- **Logo filter ids are unique per instance** (`useId`). Several logos on one page previously shared one id.
- **IBM Plex Mono 700 is loaded.** The logo has always asked for weight 700, which the site never shipped, so browsers faked it. Large in the opening, that shows.
- **The opening is a fixed overlay** above everything (`z-index` over the sticky header), `aria-hidden`, with the page rendered and readable underneath. Screen readers go straight to the page.
- **Asciify is loaded on demand.** `asciify-engine/kit` is imported dynamically only when the opening plays, so internal navigation never downloads it. If it fails to load or WebGL2 is missing, the opening plays on the plain dark ground.
- **Clock starts on the first animation frame**, so a page opened in a background tab plays when it is first seen.
- **Scroll is locked** while the opening covers the page and restored when it ends.
- **The parting is a CSS radial mask** on the overlay, grown each frame.
- **Colours come from tokens:** sea ink `--color-text-muted`, flashes and glint `--color-accent`, name `--color-text-primary`, spinning reels the logo's lightest cream at low opacity.

## Left to the builder

Exact easing curves, the hash used to vary settle times, and sizes (the logo is sized to the viewport's short side).
