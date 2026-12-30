# Portfolio 3D — Isometric Project Desk

**Date:** 2026-12-30
**Status:** Approved direction (user picked "Isometric project desk" and said "go")
**Deliverables:** a new Figma design file + the redesigned live portfolio in `app/`

## Intent and why

Christian Paul Narido's portfolio currently reads as a black-tie photography gallery: warm paper type, Bodoni Moda, full-bleed project stills, and a 3D cover-flow carousel. The redesign should keep that editorial confidence while making the site feel like a working builder's desk — technically impressive, clearly organized, and easy for a recruiter or client to scan. The work itself (four projects, two hackathon awards, one certification) is the proof; the 3D treatment should frame it, not hide it.

The approved visual direction is **Isometric Project Desk**: a night studio with a warm bone drafting desk, floating project slabs, and a case-file detail panel.

## Goals

- Create a new Figma file, `Portfolio 3D — Isometric Project Desk`, in the user's `CHRISTIAN PAUL NARIDO's team` plan (`team::1304886761505099272`), containing editable desktop, interactive-state, and mobile designs with real 3D poses where the Figma API supports them.
- Redesign the live static site in `app/` to match the Figma direction using only HTML, CSS, and vanilla JS (no framework, no WebGL dependency).
- Make the project desk genuinely interactive: select projects by clicking slabs, arrow keys, dots, or dragging/swiping; open the existing case-study modal with tabs and galleries; hover-lift and tilt cards.
- Preserve every existing content item and link from `app/data.js`.
- Preserve accessibility basics: semantic landmarks, keyboard operation, visible focus, sufficient contrast, reduced-motion fallback, mobile layout without horizontal overflow.

## Non-goals

- No invented metrics, client names, testimonials, location, availability status, or project results.
- No CMS, build tooling, framework migration, or new runtime dependencies.
- No WebGL/Three.js scene. The "3D" is CSS 3D transforms, layered depth, extruded slabs, perspective, and pointer-driven tilt.
- No real backend contact form; contact remains the four existing links (CV, LinkedIn, GitHub, Email).
- No changes to project screenshots, certificate files, or the CV PDF.

## Constraints

- Live site must keep working when served by `python serve.py` at `http://localhost:8081/app/` with no build step.
- All portfolio data continues to come from `app/data.js` via `window.PORTFOLIO`.
- External links open in a new tab with `rel="noopener"`; CV keeps its `download` attribute.
- Existing placeholder copy must be cleaned up: the second `profile.bio` paragraph currently says "This is placeholder text…". Replace it with a factual sentence grounded in existing data.
- Figma design must use editable layers (text, frames, vectors, image fills), not a flattened screenshot of the site.
- Figma plugin API code must load the `figma-use`, `figma-generate-design`, `figma-create-new-file`, and `figma-3d-transforms` skill guidance before the relevant calls.

## Approaches considered

1. **Figma-first, then implement in existing static stack (chosen).** Build the new design file with real 3D-posed layers and interaction states, then implement in `app/` with CSS 3D + vanilla JS. Gives an editable source of truth and working interactions without new dependencies. Trade-off: a few CSS effects differ slightly from Figma rendering.
2. **Code-first, then capture into Figma.** Faster live result, but the Figma deliverable would be a flattened screenshot and would not meet the editable-design requirement.
3. **Figma-only.** Fastest, but the site would not be interactable, which the user explicitly asked for.

## Content

Keep all four projects in their existing priority order, with EaglePoint opened by default (it is the only highlighted project and appears first in `data.js`):

1. **EaglePoint** — 2026 — "A golf course management system for the Philippine Army Golf Course." Badge: "Implemented at PAGC". Tech: Next.js, React Native (Expo), NestJS, Prisma, PostgreSQL, Socket.IO, TypeScript. Has Application/Website tabs, repo link, live website link. Accent: fairway green `#3E8B63`.
2. **Monk's Dream Jazz Bar** — "A staff operations and POS system for a jazz bar and cafe." No year/tech. Links are blank → show disabled "Coming soon" buttons in the modal as today. Accent: wine `#8E3247`.
3. **BrainBurst** — 2024 — "A quiz and flashcard maker with an AI quiz generator." Tech: ASP.NET Core MVC, C#, Entity Framework Core, MySQL. Repo link. Accent: lime `#A8D948`.
4. **TicTapHold** — 2025 — "A fast pixel-art arcade game about tapping left or right." Tech: Unity 6, C#. Repo link. Accent: cyan `#45C7E8` with magenta `#FF4D8D` highlight.

Other content stays as-is: profile name/role/photo, skills groups, hackathons (ICON Hackathon 2026 Champion; InfotechnOlympics 2024 1st Runner Up), certificate (IT Specialist: Databases, Certiport, Nov 16 2026, credential `r6kA-uSrC`), `linksIntro`, four links, signoff.

Bio replacement (second paragraph):
> "I've built systems across golf operations, hospitality, education, and games, and won ICON Hackathon 2026."

## Visual system

- **Mood:** night studio / blueprint desk. Ink-black room, warm bone desk and paper, electric chartreuse accent, per-project accent colors.
- **Colors:** `--ink #08090D`, `--ink-2 #10121A`, `--bone #EDE6D8`, `--paper #F6F1E7`, `--muted #9B978E`, `--line rgba(237,230,216,.14)`, `--lime #D8FF57`, `--danger/soon` neutral.
- **Type:** existing Google fonts for display/body — `Bodoni Moda` (700/italic 600 display), `Hanken Grotesk` (300–700 body/UI) — plus `Space Mono` (400/700) for blueprint labels, indices, and metadata. Letter-spaced uppercase mono labels like `01 / SELECTED WORK`.
- **Surface:** subtle grain overlay, isometric dot-grid background in the hero and work scene, soft radial spotlights. Panels use 1px hairlines, rounded corners (16–28px), and layered shadows.
- **3D language:** extruded slabs via layered solid `box-shadow` offsets, `perspective` containers, `rotateX/rotateY/rotateZ`, `translateZ`, accent edge strips. Motion eases over 240–500ms; hover lift is subtle.

## Page architecture (live site)

Keep the single-page flow and existing IDs/deep links where practical.

1. **Sticky header** — brand link (`CPN` monogram tile + "Christian Paul Narido" on desktop), nav: Work (`#projects`), About (`#about`), Stack (`#skills`), Proof (`#proof`), Contact (`#links`); "Download CV" button on desktop. Mobile hamburger toggles a sheet. Header gains translucent backdrop after scrolling. Active section highlighted via IntersectionObserver.
2. **Hero (`#intro`)** — two-column. Left: mono eyebrow "CHRISTIAN PAUL NARIDO / FULL STACK PROJECT MANAGER", display headline "I plan the roadmap. I write the code." with italic lime "write the code.", short lead, primary CTA "Explore the desk" → `#projects`, ghost CTA "Download CV", and three stat tiles: `04` projects, `02` hackathon awards, `01` certification. Right: a 3D desk scene — bone drafting plane with grid; floating EaglePoint screen slab, portrait card, tech chips, lime sticky note, "drag/tilt" hint. Pointer movement tilts the scene slightly; on touch/reduced motion it stays static. Scene scales fluidly down to mobile.
3. **Selected work (`#projects`)** — section header with label, title "Pick a slab. Open the case file.", and counter `01 / 04`. Layout: isometric project stage (left, ~60%) + bone case-file panel (right, ~40%).
   - Four project slabs on an isometric plane. Each slab is a screenshot card with index, title, year/status, extruded edge, and accent strip. The selected slab lifts forward/up and gets an accent ring/glow; the others angle back and dim but remain clickable. Positions animate on selection.
   - Case-file panel: accent tape, index + category/status, project title, summary, tech chips, optional highlight note, primary button "Open case study", and a small secondary text link to the project's primary link when available (EaglePoint → live website; BrainBurst/TicTapHold → GitHub repo; Monk's Dream → none). The case-file panel updates on selection with a soft swap animation.
   - Controls: previous/next arrow buttons, four numbered dots, hint "Drag or use ← →". Slab click selects; clicking the selected slab (or its open button) opens the case study. Arrow keys on the stage move selection; horizontal drag/swipe > 45px moves one step.
   - Case-study modal: bone paper sheet over dark blurred backdrop; header with accent index, title, highlight banner, description, built-with tags; for EaglePoint, Application/Website tabs with status, links, and gallery; default/disabled "Coming soon" behavior kept for blank links; gallery screenshots open full size; Escape/backdrop/close button close it; focus returns to trigger; Tab focus stays inside the open dialog.
4. **About (`#about`)** — two-column. Left: isometric portrait stack (portrait card tilted over two paper cards, one with monogram, one with role label) with soft shadow. Right: label "ABOUT / THE DESK OWNER", title "Planner brain. Builder hands.", the two bio paragraphs, and buttons "View work" (`#projects`) and "Download CV".
5. **Stack (`#skills`)** — label "STACK / TOOLKIT", title "Tools on the desk." Four tray cards (Project Management, Frontend, Backend, Tools), slightly staggered vertically on desktop, each with a number, accent top edge, and skill chips. Chips lift/tilt on hover; group cards have a gentle 3D tilt on pointer movement (disabled for reduced motion/touch).
6. **Proof (`#proof`)** — label "PROOF / RECEIPTS", title "Proof, pinned to the wall." Left column contains `#hackathons` with two plaque-style award cards (result badge, event name, year if not already in the name) preserving optional photo/certificate proof links when data provides them. Right column contains `#certificates` framed certificate card with image (opens full size), title, issuer, awarded date, credential ID, and "Verify credential" link if present.
7. **Contact (`#links`) + footer** — label "CONTACT / SAY HI", large display "Let's build something worth shipping.", `linksIntro`, four action buttons (Download CV primary lime; LinkedIn, GitHub, Email me as ghost buttons). Footer: `© <year> Christian Paul Narido`, signoff, "Back to top ↑".

## Interaction and motion rules

- Pointer tilt only on `(hover: hover) and (pointer: fine)` and when `prefers-reduced-motion` is not set.
- Reveal-on-scroll uses IntersectionObserver with a no-JS/reduced-motion fallback that leaves content visible.
- No layout shift from animations; stage height is stable across selections.
- Focus-visible uses a 2px lime outline with offset; all controls have accessible names; slab list uses `aria-roledescription="listbox"`-style semantics or simpler buttons with `aria-pressed`/`aria-current` — pick the simplest semantic pattern that exposes "1 of 4: EaglePoint" state and supports arrow keys.
- Modal is a labelled dialog with `aria-modal="true"`, focus moved in, focus returned on close, Escape closes, and Tab cycles inside while open.
- If JS fails, key static content should still be readable; rendering is JS-driven today, so preserve current architecture rather than over-engineer SSR.

## Figma file plan

File name: `Portfolio 3D — Isometric Project Desk`; editor type `design`; created in plan `team::1304886761505099272`.

Pages:
1. **Design system** — color swatches, type specimens (Bodoni Moda, Hanken Grotesk, Space Mono), slab/button/chip styles, and the 3D pose spec (perspective, tilt, extrusion).
2. **Desktop** — 1440px-wide frames: `01 Home — Hero`, `02 Work — EaglePoint`, `03 Work — Monk's Dream`, `04 Work — BrainBurst`, `05 Work — TicTapHold`, `06 About & Stack`, `07 Proof & Contact`, plus `08 Case Study — EaglePoint` overlay and `09 Mobile menu / interaction notes` if kept on this page. Every visible UI element is editable text/frame/vector; project/portrait/certificate imagery uses image fills from the real assets.
3. **Mobile** — 390px-wide frames: Home hero, Work desk, Proof/Contact.
4. **Interaction notes** — short annotation cards describing triggers and transitions for each interactive element, linked to the relevant frames.

Use real 3D transforms (`scene3d` + `transform3d` + `transformOrigin`) on the hero desk scene, project slabs, profile stack, and decorative slabs, following the 3D skill's isolation/perspective rules (perspective on outer container, transforms on children; no node carries both scene perspective and its own transform). If `transform3d` is unavailable, report that clearly instead of silently faking 3D with flat skewed illustrations.

Imagery plan: seed real image fills into Figma from the repository assets — project thumbnails/screenshots, portrait, certificate — via the supported capture/upload path, then apply hashes to editable image-fill layers; delete any temporary capture frames. No generated paid imagery is required.

## Files expected to change

- `app/index.html` — new semantic shell, header/nav, sections, modal, font link, cache-busting query strings.
- `app/styles.css` — full redesign, responsive breakpoints, 3D/motion, reduced-motion fallbacks.
- `app/main.js` — new renderers for hero/about/desk/stack/proof/links, desk state machine, tilt/pointer interactions, modal with focus trap, mobile nav, active section tracking.
- `app/data.js` — replace placeholder bio sentence with the approved factual line; update stale comments if needed.
- `docs/superpowers/specs/2026-12-30-portfolio-3d-isometric-design.md` — this document; plus implementation plan under `docs/superpowers/plans/`.
- No new dependencies or asset files required.

## Verification

- Serve with `python serve.py`; check `http://localhost:8081/app/` in headless Chrome at 1440×1000 and 390×844.
- Functional checks in browser: initial state EaglePoint; click slab/dot/arrow next/prev selects the right project and updates case file; keyboard arrows on stage; drag/swipe step; open case study from selected slab and button; EaglePoint tabs switch and links/status render; blank Monk's Dream links show disabled "Coming soon"; modal closes via button, backdrop, Escape and returns focus; mobile nav opens/closes; CV link downloads.
- Accessibility checks: keyboard tab order through header, hero CTAs, stage, dots, case-file button, modal; focus-visible styles; reduced-motion emulation keeps everything usable; no horizontal overflow at 1440 and 390.
- Visual checks: screenshots of hero, work (all four selections, at least one after state change), about/stack, proof/contact, modal, and mobile views; fix overlapping text, clipped 3D slabs, or low-contrast labels.
- Figma checks: file URL/key returned, pages/frames present, editable text and image fills confirmed, 3D fields read back, screenshots/exports visually inspected.

## Left to the builder

Exact spacing scale, shadow recipes, SVG icon paths, CSS transform values, crop/focal positions for images inside slabs, and minor copy labels (eyebrow/kicker text) consistent with the voice above. No open questions for the user.
