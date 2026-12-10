# Mini-me guided tour — design

**Date:** 2026-12-10
**Scope:** `next-site/` (the Next.js portfolio). The old static site at the repo root is untouched.

## Goal

A miniature 3D "mini Derick" who leads a visitor through the portfolio: he scrolls the
page himself, stops at each section, says one line about it, and carries on across all
three pages. The visitor can skip ahead or leave at any point.

This replaces the passive scroll-following guide in the old site's `guide.js`, which
reacted to the visitor's scrolling rather than driving it.

## Decisions

Three forks were settled before design:

| Question | Chosen | Rejected |
|---|---|---|
| Tour style | **Leads the tour** — he drives the scroll | Rides along passively; both |
| Scope | **All three pages** — `/`, `/about`, `/projects` | Home only; home + about |
| Character | **Extruded papercut 3D** from the existing SVG | Port the 2D SVG as-is; a GLTF model |

"Extruded papercut" means his existing SVG paths are run through `SVGLoader` +
`ExtrudeGeometry` — the same technique `components/three/Monogram.tsx` already uses for
the DM logo — and stacked in layers with real depth.

## Why a second canvas

The existing canvas (`components/three/WebGLRoot.tsx`) sits behind the page at `-z-10`
and sets `frameloop: "never"` once the light panel covers it. A guide rendered there
would be hidden behind the Services, Skills and Process sections.

So the guide gets **its own transparent canvas, layered above the page content**, with
`pointer-events: none`. It is mounted only while the tour runs, which also means
three.js is not downloaded at all for visitors who never start the tour.

## Architecture

### New files

| File | Responsibility |
|---|---|
| `src/content/guide.ts` | The stop list and every line he says. Copy lives here only. |
| `src/components/guide/GuideRoot.tsx` | Mounted in `layout.tsx`. Renders nothing until the tour starts. |
| `src/components/guide/GuideCanvas.tsx` | The transparent overlay canvas. `next/dynamic`, `ssr: false`. |
| `src/components/guide/GuideFigure.tsx` | The extruded papercut character and its motion. |
| `src/components/guide/GuideBubble.tsx` | Speech bubble, Next / Exit controls, progress line. Plain DOM. |
| `src/lib/useTourDriver.ts` | The engine: advances stops, drives Lenis, handles route changes. |
| `src/components/guide/TourButton.tsx` | The "Take the tour" entry point. |

### Changed files

- `src/lib/store.ts` — add tour state (below).
- `src/app/layout.tsx` — mount `<GuideRoot />`.
- `src/components/sections/Hero.tsx` — add the "Take the tour" pill.
- `src/components/Header.tsx` — add "Take the tour" to the menu.

### State

Added to the existing zustand store in `src/lib/store.ts`. The store is module-level, so
it already survives client-side route changes:

```ts
tourActive: boolean;     // the tour is running
tourStop: number;        // index into the stop list
tourPhase: "travelling" | "speaking" | "waiting";
tourTarget: { x: number; y: number } | null;  // his screen position, in CSS pixels
```

`tourTarget` is written by the driver and read by both the canvas (to place him) and the
bubble (to place itself), so the two never disagree.

## The tour

Twelve stops, roughly ninety seconds at a comfortable reading pace.

Each stop is `{ page, anchor, offset?, line, side }`, where:

- `anchor` is a CSS selector (usually an id, but any selector is allowed),
- `side` is which side of the anchor he hovers on,
- `offset` is only used for pinned sections: a fraction from 0 to 1 of that section's
  pinned scroll range. Stops without an offset scroll to the anchor itself.

### Home (`/`)

| # | Anchor | Offset | Line |
|---|---|---|---|
| 1 | `#top` | — | "Hey — I'm mini Derick. Give me ninety seconds and I'll show you what I build." |
| 2 | `#about` | — | "I build the software small businesses actually run on. Payroll, billing, ticketing, kitchens." |
| 3 | `#services` | — | "Five things I get asked for most. This one's payroll, running across every branch." |
| 4 | `#work` | `0` | "Six systems, all shipped for real clients. Come across with me." |
| 5 | `#work` | `0.45` | "This one bills property owners. I wrote 121 of its 223 commits." |
| 6 | `#skills` | — | "The tools I reach for. Open any row to see what's underneath." |
| 7 | `#process` | `0.35` | "Three steps, the same on every system. Understand it, build it, hand it over properly." |
| 8 | `#contact` | — | "That's the work. If you've got a system that needs building, this button reaches me." |

### About (`/about`)

| # | Anchor | Line |
|---|---|---|
| 9 | `#portrait-name` | "That's me. TESDA-certified, BS IT Class of 2026, based in Baguio City." |
| 10 | `#experience` | "Where I've worked. I led the intern team here, then stayed on as a junior developer." |
| 11 | `#credentials` | "And the paperwork — NC III in web development, a Six Sigma green belt, a couple of awards." |

### All projects (`/projects`)

| # | Anchor | Line |
|---|---|---|
| 12 | `main h1` | "Every system in one place. That's the tour — thanks for staying. I'm one click away." |

### Voice

First person, as a miniature Derick. Short, warm, specific — one or two sentences, since
every line is typed out character by character.

## Behaviour

### A stop, start to finish

1. Driver sets `tourPhase: "travelling"`.
2. Lenis scrolls to the stop's target position.
3. Driver waits for the scroll to settle (Lenis reports idle, or a 1.2s cap).
4. Driver computes his screen position from the anchor's bounding box and the stop's
   `side`, clamped to stay fully on screen, and writes `tourTarget`.
5. The figure eases to that position; the bubble follows.
6. `tourPhase: "speaking"` — the line types out.
7. `tourPhase: "waiting"` — a 2.5s pause, then auto-advance. **Next** skips the pause;
   pressing **Next** while still speaking completes the line instantly instead.

### Pinned sections

Stops 4, 5 and 7 target sections that are pinned by ScrollTrigger (`#work` scrolls
horizontally; `#process` plays a pinned timeline). Scrolling "to" these is not scrolling
to an element — it is scrolling to a position inside the pin's scroll range.

For these, the driver resolves the target as:

```
pinStart + offset * (pinEnd - pinStart)
```

reading `start` and `end` from the section's ScrollTrigger instance via
`ScrollTrigger.getById` / `getAll`. The anchor is then re-measured *after* the scroll
settles, because a pinned element's on-screen position changes during its pin.

### Crossing pages

When the next stop's `page` differs from the current route, the driver:

1. Fades him out and hides the bubble.
2. Calls the existing transition navigation (`useTransitionNav().navigate`).
3. Leaves `tourActive` and `tourStop` in the store.
4. On the new route, `GuideRoot` sees the tour is still active, waits for
   `ScrollTrigger.refresh()` to finish, and resumes at the stored stop.

He stays hidden while the column wipe covers the screen.

### Leaving

The tour ends on any of:

- the **Exit** button,
- the <kbd>Esc</kbd> key,
- **the visitor scrolling on their own** — a wheel, touch or keyboard scroll that the
  driver did not initiate.

That last rule matters most: the tour never fights the visitor for the scrollbar. On
exit he flies off the top of the screen, the canvas unmounts, and all state resets.

### Starting

- A quiet "Take the tour" pill under the hero's existing buttons.
- An entry in the full-screen menu.

Never automatic, and never a popup.

## The character

### Layers

The SVG from the old `guide.js` is split into depth layers, back to front:

1. jetpack flames (glowing)
2. jetpack tanks
3. legs
4. back arm
5. hoodie body
6. front arm
7. head — skin, hair, headphones, glasses, face

Each layer is extruded with a shallow depth and a small bevel, then offset in z. The
offsets are what produce the papercut look and the parallax when he banks.

### Materials

- Body layers: `MeshStandardMaterial`, colours taken from the existing SVG constants.
- Flames: `MeshBasicMaterial`, `toneMapped: false`, so they glow like the hero's ember.
- Lighting is local to the overlay: one ambient, one directional, and a small ember
  point light at the jetpack. It cannot borrow the main scene's lights.

### Placement

The overlay uses a perspective camera at a fixed distance, with a helper that converts
screen pixels to world units at his depth plane. The driver works entirely in CSS
pixels; the helper does the conversion. He still gets real perspective when he tilts.

### Motion

- Eases toward the target with exponential damping (the same `1 - Math.exp(-dt * k)`
  form used in `Monogram.tsx`), so it is frame-rate independent.
- Banks into turns from horizontal velocity.
- Flames stretch with speed.
- Gentle sine bob at rest.

## Performance

The budget, given this is being added to a site we deliberately made lighter:

- three.js is **not downloaded** until the tour starts (dynamic import).
- The canvas mounts on tour start, unmounts on tour end; geometries and materials are
  disposed on unmount.
- One canvas, roughly ten small meshes, **no postprocessing**.
- DPR capped at 1.5 desktop, 1.25 mobile; antialias off.
- Geometry built once and memoized.
- `pointer-events: none` on the canvas.

Target: no measurable frame-rate cost when the tour is not running, and a smooth tour on
a mid laptop.

## Accessibility

- The canvas is decorative: `aria-hidden="true"`.
- The bubble carries his lines in an `aria-live="polite"` region, so each line is
  announced.
- **Next** and **Exit** are real buttons, reachable by keyboard and focusable.
- <kbd>Esc</kbd> exits.
- `prefers-reduced-motion`: no flying — he fades in at each stop, his line appears at
  once rather than typing, and scrolling jumps instead of gliding.

## Error handling

| Case | Behaviour |
|---|---|
| No WebGL | The tour still runs — scrolling and bubble only, no character. |
| Anchor missing on the page | That stop is skipped; the tour continues. |
| ScrollTrigger for a pinned stop not found | Fall back to scrolling to the element top. |
| Route change fails | The tour exits cleanly rather than stranding him. |
| Tour started on a page that is not `/` | It begins at the first stop belonging to that page. |

## Mobile

The tour runs, with him rendered smaller and positioned lower so he never covers the
text he is describing. Postprocessing is already off below 768px and stays off.

## Verification

This project has no test framework, and this work does not justify adding one. It will
be verified the way the rest of the site has been:

1. `npx tsc --noEmit`, `npx eslint src`, `npx next build` — all clean.
2. In the browser, driven end to end:
   - the full tour across all three pages,
   - both pinned stops land somewhere sensible and he talks about what is on screen,
   - manual scroll mid-tour exits cleanly,
   - <kbd>Esc</kbd> and **Exit** both work,
   - **Next** both skips the pause and completes a line in progress,
   - phone width (375px),
   - a frame-rate reading while he is flying, and confirmation that the canvas is gone
     after exit.

## Out of scope

- A passive scroll-following mode. He only appears during the tour.
- Audio or voice-over.
- Porting the old site's dismiss-and-remember behaviour (`localStorage`); the tour is
  opt-in, so there is nothing to dismiss.
- Any change to the old static site at the repo root.
