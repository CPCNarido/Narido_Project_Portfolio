# Portfolio 3D — Isometric Project Desk Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a new editable Figma file and a working, interactive "Isometric Project Desk" redesign of Christian Paul Narido's portfolio.

**Architecture:** Build the Figma file first (editable layers, real 3D poses, real imagery), then rewrite the existing static `app/` page as a single data-driven vanilla HTML/CSS/JS site: render functions build sections from `window.PORTFOLIO`, a small state machine drives the project desk and case-study modal, and CSS 3D transforms handle depth/tilt.

**Tech Stack:** Figma MCP (`use_figma`, asset capture/upload, 3D transforms), HTML5, CSS3 (`perspective`, `preserve-3d`, custom properties), vanilla ES2017 JS, Python `serve.py`, headless Chrome for screenshots and behavior checks.

**Spec:** `docs/superpowers/specs/2026-12-30-portfolio-3d-isometric-design.md`

## Global Constraints

- No new dependencies, frameworks, build steps, or external asset files.
- All portfolio content stays in `app/data.js`; do not invent metrics, location, availability, or results.
- Replace the placeholder second bio paragraph with: `I've built systems across golf operations, hospitality, education, and games, and won ICON Hackathon 2026.`
- Keep all existing links/behaviors: CV download, external links `target="_blank" rel="noopener"`, EaglePoint Application/Website tabs, blank links shown as disabled "Coming soon", certificate verify link, modal Escape/backdrop close.
- Accessibility floor: keyboard access to every control, visible focus, modal focus trap + return, reduced-motion support, 44px touch targets, no horizontal overflow at 390px and 1440px.
- Figma file name `Portfolio 3D — Isometric Project Desk`, created in plan `team::1304886761505099272`, editorType `design`. Editable layers only; no flattened page screenshot. Use real 3D API (`scene3d` + `transform3d`); never put perspective and transform on the same node.
- Live page must run from `python serve.py` at `http://localhost:8081/app/` with no console errors.

## Review Focus

- Rapidly clicking slabs/dots/arrows or dragging mid-transition: selected state, counter, dots, case file, and modal target must stay consistent, never double-step or show stale content.
- Modal opened from a side slab vs. button, then closed: focus must return to the actual opener and background scroll must restore.
- Keyboard-only use of the project desk (Tab to stage, arrows, Enter/Space, Tab into case-file button) must not trap focus or scroll the page unexpectedly.
- Reduced motion and fine-pointer absence: content stays visible and selectable, no tilt/janky transforms, stage still works by buttons/dots.
- Narrow widths (390px) and 200% zoom-ish widths (760px): 3D slabs/case file/header do not overflow or hide CTAs; long project/skill labels wrap.
- Figma: 3D poses must render correctly (check rotation signs and image fills); no missing images or blank text layers; repeated frames use shared styles/colors.

---

### Task 1: Create Figma file, session, and seed real image fills

**Files:** Figma only (new file, design-system page + seed nodes)

**Interfaces:**
- Produces: `fileKey`, `sessionId`, `PAGE_IDS` map (`system`, `desktop`, `mobile`, `notes`), `IMG` map of image hashes (`eaglepoint`, `monks`, `brainburst`, `tictaphold`, `portrait`, `certificate`).

- [ ] **Step 1:** Call `figma.whoami` again only if needed; use plan `team::1304886761505099272`. Call `create_new_file({fileName:"Portfolio 3D — Isometric Project Desk", planKey:"team::1304886761505099272", editorType:"design"})`. Return `file_key`, URL, and default page/node ids.
- [ ] **Step 2:** Call `create_session({fileKey, description:"Design and build the Portfolio 3D Isometric Project Desk in Figma and the live static site"})`; save `sessionId`.
- [ ] **Step 3:** Call `get_libraries` and `search_design_system` (batched: components/button/card/navigation, variables/color/surface, styles/display/body). If empty, record that the file starts from a local token set. Create the four pages: `01 Design system`, `02 Desktop`, `03 Mobile`, `04 Interaction notes` (remove/rename default page).
- [ ] **Step 4:** Verify real image fills can be placed: use the supported capture/upload path to fetch image bytes/hashes for six assets (project thumbs `eaglepoint_02_admin_dashboard.jpg`, `md_admin.webp`, `02_student_dashboard.jpg`, `TicTapHold/Gameplay(Easy and Average).png`, portrait `Narido.jpg`, certificate `Narido_DBMS_CERTIFICATE.png`). Copy hashes onto temporary nodes or seed frames; delete any temporary capture frames before finishing the task.
- [ ] **Step 5:** Verify with `use_figma` read-back: page names/ids, six image hashes present in `IMG`, fonts `Bodoni Moda` (Regular/Bold/Italic), `Hanken Grotesk`, `Space Mono` available via `listAvailableFontsAsync`. Record exact font style strings.

### Task 2: Figma design-system page + reusable local styles

**Files:** Figma `01 Design system`

**Interfaces:**
- Produces: local color/text style definitions or documented token values + sample components for slab frame, button, chip used as visual references by desktop/mobile tasks.

- [ ] **Step 1:** Build a 1440×1100 "Design system" frame: title, palette swatches (`Ink #08090D`, `Ink 2 #10121A`, `Bone #EDE6D8`, `Paper #F6F1E7`, `Muted #9B978E`, `Lime #D8FF57`, project accents `#3E8B63`, `#8E3247`, `#A8D948`, `#45C7E8`), type specimens (Bodoni Moda display 96/1.0, Hanken Grotesk body 18/1.6, Space Mono label 12 tracking 1.5), 3D pose notes (perspective 1400, slab tilt, extrusion offsets), and button/chip/case-file samples.
- [ ] **Step 2:** Apply real 3D poses to 2–3 sample slabs using `scene3d`/`transform3d` (perspective on outer frame, transform on child); read fields back and export a screenshot to confirm.
- [ ] **Step 3:** Check no text overflows swatch/tray boundaries; fix frame sizing/auto-layout.

### Task 3: Figma desktop screens (all core frames, real imagery, 3D poses)

**Files:** Figma `02 Desktop`

**Interfaces:**
- Consumes: `IMG` hashes, font styles, tokens from Tasks 1–2.
- Produces: frame ids for Home hero, four Work states, About & Stack, Proof & Contact, Case Study overlay.

- [ ] **Step 1:** Build `01 Home — Hero` (1440×1000): glass nav, left headline "I plan the roadmap. I write the code." + CTAs + stats, right 3D desk scene using portrait image fill, EaglePoint slab image fill, grid desk plane, tech chips, lime sticky note, tilt hint. Use real 3D transforms on scene layers.
- [ ] **Step 2:** Build `02 Work — EaglePoint` (1440×1000): section heading, isometric four-slab stage with EaglePoint selected/lifted, Monk's Dream/BrainBurst/TicTapHold receded, bone case-file panel with accent tape, title, summary, tech chips, "Open case study" button, prev/next + 4 dots, drag hint.
- [ ] **Step 3:** Duplicate/recompose Work for selected Monk's Dream, BrainBurst, TicTapHold (`03`–`05`), swapping accent, active slab, case-file content, and primary link; keep all imagery and text correct.
- [ ] **Step 4:** Build `06 About & Stack` (1440×1240): about portrait stack + bio + CTAs, then four skill tray cards with chips.
- [ ] **Step 5:** Build `07 Proof & Contact` (1440×1400): two hackathon plaques, framed certificate with real image fill + metadata, contact headline/buttons, footer.
- [ ] **Step 6:** Build `08 Case Study — EaglePoint` (1440×1000) as an overlay state: dark background, centered bone sheet, title/highlight/description/tags, Application/Website tabs, status banners, buttons, gallery thumbnails (real image fills), close button. Optionally add compact `09 Mobile menu` if clean.
- [ ] **Step 7:** Export screenshots of each frame, inspect for overlaps/missing images/wrong 3D pose, fix; read back frame ids/names and verify editable TEXT nodes exist (not flattened).

### Task 4: Figma mobile frames + interaction notes page

**Files:** Figma `03 Mobile`, `04 Interaction notes`

**Interfaces:**
- Consumes: tokens, styles, images/hashes from earlier tasks.
- Produces: mobile frame ids and notes frame id.

- [ ] **Step 1:** Build 390×844 `Home — Mobile`: compact header, hero text/CTAs/stats, scaled desk scene below.
- [ ] **Step 2:** Build 390×844 `Work — Mobile`: selected slab/card, case-file content, arrows/dots, without unreadable miniaturized 3D.
- [ ] **Step 3:** Build 390×844 `Proof & Contact — Mobile` (or two frames if needed for readability).
- [ ] **Step 4:** Build `Interaction notes` frame: concise table/cards for hero tilt, slab select (click/arrow/drag), case-file update, open modal, modal close/trap, mobile menu, hover chips, reduced motion, keyboard map. Reference real frame names.
- [ ] **Step 5:** Export mobile screenshots; check text clipping and spacing; fix. Record final file URL and frame links in the task notes.

### Task 5: Live site — data cleanup + HTML shell + base CSS

**Files:**
- Modify: `app/data.js`, `app/index.html`, `app/styles.css`

**Interfaces:**
- Produces DOM ids used by JS: `brand`, `nav-toggle`, `site-nav`, `hero-copy`, `hero-scene`, `about-inner`, `stage`, `desk-count`, `case-file`, `desk-dots`, `desk-hint`, `projects`, `skills-list`, `awards`, `certs`, `links-intro`, `link-row`, `footer`, `modal`, `modal-body`, `proof`, `intro`, `about`, `links`.

- [ ] **Step 1:** In `app/data.js`, replace the placeholder second bio paragraph with the approved factual line; update stale header comment if it claims everything is placeholder.
- [ ] **Step 2:** Rewrite `app/index.html`: Google Fonts adds `Space Mono`; update cache query strings; header with brand tile + nav (Work, About, Stack, Proof, Contact) + CV button + mobile toggle; hero (`#intro`), about (`#about`), projects (`#projects`), skills (`#skills`), proof (`#proof` with `#hackathons` and `#certificates` children), contact (`#links`), footer; modal structure with dialog role/label; script tags.
- [ ] **Step 3:** Rewrite top of `app/styles.css`: tokens, reset, base type, container, grain, focus-visible, buttons, icon, shared `.label`/mono styles, 3D utility classes. Add section shells minimal enough that page is readable before JS renders.
- [ ] **Step 4:** Serve and open page; check HTML loads CSS/JS/fonts with 200s and no syntax errors (`node --check app/main.js`, `node --check app/data.js`).

### Task 6: Live site — hero, desk scene, and full CSS visual system

**Files:**
- Modify: `app/styles.css`

**Interfaces:**
- Consumes DOM ids above; produces classes used by Task 7/8 renderers: `.hero-grid`, `.desk-scene`, `.desk-plane`, `.scene-card`, `.portrait-card`, `.note-chip`, `.section`, `.section-head`, `.work-grid`, `.project-stage`, `.slab`, `.case-file`, `.desk-controls`, `.dot`, `.about-grid`, `.portrait-stack`, `.skill-grid`, `.skill-tray`, `.chip`, `.proof-grid`, `.award`, `.cert-card`, `.contact-stage`, `.link-row`, `.modal-panel`, `.tabs`, `.gallery`, responsive breakpoints.

- [ ] **Step 1:** Implement header/nav (sticky, scrolled backdrop, mobile sheet) and hero layout with CSS 3D scene: perspective wrapper, bone desk plane with grid, floating portrait card, EaglePoint screen slab, chips, sticky note, shadows/extrusions, pointer-tilt CSS variables with static fallback.
- [ ] **Step 2:** Implement section heading pattern, work grid + isometric project stage (desk plane, four `.slab` positions via `data-pos`/`is-active`, 3D transforms, extruded edges, accent glow), control buttons/dots, bone case-file panel, accent tape, chips, buttons.
- [ ] **Step 3:** Implement about portrait stack, skill trays/chips with staggered desktop offsets and hover tilt, proof plaques/certificate card, contact/footer, reveal-on-scroll classes, and full responsive rules (≤1100, ≤900, ≤680) including mobile nav sheet and reduced-motion overrides.
- [ ] **Step 4:** Screenshot at 1440 and 390 using Chrome headless (blank content expected until JS exists); fix layout overflow/syntax errors.

### Task 7: Live site — hero/about/skills/proof renderers + tilt/nav/reveal helpers

**Files:**
- Modify: `app/main.js`

**Interfaces:**
- Consumes: `window.PORTFOLIO`, DOM ids from Task 5, classes from Task 6.
- Produces: `esc`, `icons`, `linkAttrs`, `thumbOf`, `renderHeader`, `renderHero`, `renderAbout`, `renderSkills`, `renderProof`, `renderLinks`, `initTilt`, `initReveals`, `initNav`, `initMobileMenu`, `initHeaderScroll`; placeholder mount points `initDesk(data, openProject)` and `initModal(data)`.

- [ ] **Step 1:** Keep/adapt existing helpers (`esc`, `isExternal`, `linkAttrs`, `$`, SVG `icons` incl. arrow/chevron/close/check/file/certificate/menu, `thumbOf`, `formatDate`, `pad`). Render brand/nav links and CV button from data.
- [ ] **Step 2:** Implement `renderHero(profile, data)` producing eyebrow, headline with italic phrase, lead, CTAs, stats (04/02/01), and desk scene with EaglePoint selected, portrait, chips, note, tilt hint. Add subtle pointer parallax via CSS vars only on fine pointers + non-reduced motion.
- [ ] **Step 3:** Implement about (portrait stack + bio + buttons), skills (four trays from `data.skills`), proof (hackathons sorted newest, optional proof thumbs, certificates with metadata/verify), contact/footer (four link buttons preserving download/external attributes). Add `initTilt` for skill trays/case-file/slabs on fine pointers.
- [ ] **Step 4:** Implement `initNav` active-section tracking (IntersectionObserver over nav targets + `#intro`), mobile menu open/close (aria-expanded, Escape, link click, desktop resize), header scrolled class, reveal observer with visible fallback, and reduced-motion checks. Wire temporary `initDesk`/`initModal` no-ops if Task 8 not present yet.
- [ ] **Step 5:** Check `node --check app/main.js`; reload page and verify hero/about/skills/proof/contact render with no console errors via headless Chrome DOM dump (`--dump-dom`).

### Task 8: Live site — interactive project desk, drag/keyboard control, modal with tabs/focus trap

**Files:**
- Modify: `app/main.js`

**Interfaces:**
- Consumes: DOM `.project-stage`/`.slab`/`.case-file`/dots rendered in `initDesk`; `openProject(index, trigger)` and `initModal(data)`.
- Produces: `deskSelect(index, {focusSlab, open})`, `deskStep(delta)`, `openProject(index, trigger)`, `closeProject()`, `selectTab(tab)`; public init sequence at bottom.

- [ ] **Step 1:** Implement desk state: `index` starts at first highlighted project (EaglePoint index 0); render four `.slab` buttons (with `aria-pressed`/`aria-current` and labels "1 of 4: EaglePoint, 2026, Implemented at PAGC") and dots. Compute `pos` offset relative to selected (`-1, 0, +1, 2` loop) for CSS transforms; toggle `.is-active`; update `#desk-count`, case-file content (accent var, index, status/year, title, summary, highlight note, tech chips, primary link, "Open case study" button) with reduced-motion-safe swap.
- [ ] **Step 2:** Wire selection: slab click selects; clicking active slab (or its inner cue) opens modal; dots select; prev/next buttons step; ArrowLeft/Right on stage step, Home/End jump, Enter/Space on active slab opens; horizontal pointer drag > 45px steps once and suppresses the click; ensure rapid inputs compute from current index.
- [ ] **Step 3:** Implement modal: render header with accent/index, highlight notice, description paragraphs, tech tags, tabs (if present) with roving tabindex/arrow keys, status banner, actions (demo/repo links or disabled "Coming soon" for blank links, omitted for missing links), gallery (click opens full size in new tab), no "Built with" heading when tech empty. Open moves focus to close/dislog, saves opener/closes on backdrop/Escape/button, traps Tab inside, restores body scroll + opener focus.
- [ ] **Step 4:** Bind CTA "Explore the desk" focus/scroll behavior so stage is reachable; ensure case-file "View live website / View source" links use proper external attrs. Run `node --check app/main.js`.
- [ ] **Step 5:** Commit code tasks when verification passes (`git add app/...` explicit paths; conventional message).

### Task 9: Browser verification + visual fixes + final docs/commit

**Files:**
- Modify if needed: `app/index.html`, `app/styles.css`, `app/main.js`
- Figma fixes as needed

- [ ] **Step 1:** Start `python serve.py` in background; verify page loads at `http://localhost:8081/app/` and assets return 200 (CSS/JS/images/CV).
- [ ] **Step 2:** Capture desktop + mobile screenshots with headless Chrome (1440×1000, 390×844; full-page key sections and selected project states, modal open). Review visually for overlap, clipped slabs, tiny/low-contrast text, broken image fills, awkward wrapping; fix and re-shoot.
- [ ] **Step 3:** Run a small headless-Chrome/CDP script (no repo dependency) verifying: initial EaglePoint case file; selecting each of 4 via dot/slab sets title/count/active slab; next/prev wraps; ArrowRight/Left changes selection; EaglePoint modal shows Application/Website tabs and switching reveals correct panel/status/link; closing returns focus; Monk's Dream shows two disabled "Coming soon"; mobile menu toggles; no horizontal overflow at 390/760/1024/1440; reduced-motion still selects.
- [ ] **Step 4:** Verify Figma file again: list pages, frame names/sizes, text node counts, image fills present, 3D fields read back, screenshot/exports look right. Update Figma notes if anything diverged.
- [ ] **Step 5:** Update spec/plan checkboxes; commit remaining tracked changes (`app/`, docs/plan) with explicit paths. Report Figma URL, changed files, verification results, and any remaining limitations.

## Self-review notes

- Spec coverage: Figma file/pages/frames/3D/images/notes → Tasks 1–4; live page sections, copy, interactions, accessibility, verification → Tasks 5–9.
- Interfaces consistent: DOM ids/classes and JS function names match across Tasks 5–8.
- No extra dependencies; no invented content.
