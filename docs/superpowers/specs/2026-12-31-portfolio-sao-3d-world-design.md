# Portfolio — Sword Art Online: Aincrad 3D World

**Date:** 2026-12-31
**Status:** Awaiting approval
**Supersedes (in part):** `2026-12-30-portfolio-sao-aincrad-design.md` — content, palette, and interactions carry over; the page shell becomes a guided 3D world.

## Intent and why

Christian asked to redo the Sword Art Online portfolio as a **full 3D world** built with **three.js**. The current site already carries the SAO/Aincrad theme, but every visual is flat: a hand-authored SVG castle, CSS overlays, a scrolling page. The goal is to make Aincrad a real-time 3D place the visitor is flown through — the floating castle, its project floors, and one landmark per section — while every word of the portfolio, every link, and the existing gameplay-style interactions stay readable, accessible, and quick to reach.

The chosen approach is **Guided Aincrad** (user picked it over free-roam and scroll-ascent): a scripted camera route between stations, with the readable content rendered as DOM HUD panels over the live 3D scene.

## Goals

- A live three.js Aincrad scene behind the whole experience: floating castle above a cloud sea, four project floor beacons, one landmark per section, particles, fog, sky.
- Camera travels between six stations (intro, floors, player, inventory, raid log, contact) plus the Link Start boot; travel is guided, mouse gives free-look.
- All existing content (`app/data.js`), links, case-file modal, inventory filter, sword skills, BGM, and mobile menu keep working.
- The 3D scene is original procedural geometry (no downloaded models, no official SAO art, no texture downloads).
- Site stays a build-free static site: vendored three.js, plain files, `serve.py`.
- If WebGL or the 3D module fails, the current 2D scrolling portfolio comes back unchanged.

## Non-goals

- No free-roam / first-person movement, no physics engine, no VR/AR, no WebGPU.
- No new content, copy, projects, or metrics — `data.js` stays the single source of truth and is not rewritten.
- No build step, bundler, package manager requirement, framework, backend, or CMS.
- No three.js addons / post-processing (bloom composer) in this pass; no import map.
- No audio beyond the existing Web Audio BGM.
- No Figma update in this pass (the existing SAO Figma file stays the record of the 2D design).
- No external 3D assets, textures, or fonts beyond the already-used Google Fonts.

## Anti-goals (failure even if it "works")

- A recruiter cannot find the CV, email, GitHub, or a project in a few seconds.
- Text is hard to read, content is only reachable by mouse/3D clicking, or panels cannot scroll on a short phone.
- The page stutters or overheats phones; first paint is blocked for a long time.
- The existing verified 2D fallback breaks.

## Constraints

- `data.js` content and links unchanged; existing SAO palette, Cinzel / Rajdhani / Space Mono type, glass HUD frames, corner ticks, and grain stay the world's UI language.
- three.js pinned and vendored at `app/vendor/three.module.min.js` (currently `0.188.0`, MIT, license banner kept). No runtime CDN.
- Everything the visitor must read or click is real DOM, keyboard-reachable, in the tab order only while its station is active; canvas is decorative (`aria-hidden`), 3D clicking is an enhancement.
- `prefers-reduced-motion` is respected in both modes.
- Existing static hosting; URL hash routing per station; no server changes required.

## Approaches considered

1. **Guided Aincrad (chosen):** one continuous world, camera flies between pre-defined station poses, DOM HUD panels show each section; wheel, nav, station cue, and PageUp/PageDown move between stations.
2. **Free-roam Aincrad:** WASD + mouse flight; rejected for this pass — recruiters can get lost, heavy collision/navigation work, poor mobile UX, and a plain fallback would still be needed.
3. **Scroll-ascent:** page scroll climbs the tower; rejected — scroll-jacking fights skimming and is awkward on mobile.
4. **All-3D UI:** rejected — 3D/canvas text breaks legibility, selection, links, and screen readers.

## Experience

### Stations and route

Order and hashes (existing section ids): `intro` → `projects` → `about` → `skills` → `proof` → `links`.

- **Link Start boot (existing overlay, on top of the 3D scene):** progress bar, status lines, BGM and Skip, session skip, reduced-motion skip. In world mode the boot backdrop is the live scene (camera far out in the sky, slow push toward the castle); the SVG castle backdrop is only used in fallback mode.
- **01 Intro (`#intro`):** wide hero shot of Aincrad above the clouds. Existing hero copy (name, role, lead, Enter the floors, Download CV) and Player HUD card as overlay panels; the castle occupies the open middle of the frame.
- **02 Floors (`#projects`):** camera frames the tower's four glowing floor beacons. Existing floor map list + dots + prev/next and Boss Room panel remain the controls. Selecting a floor highlights its beacon (accent color, beam/glow) and nudges the camera toward that height. Clicking a beacon in 3D selects its floor; clicking the already-selected beacon opens its case file. Case-file modal is unchanged (tabs, gallery, focus trap, Coming soon states).
- **03 Player (`#about`):** camera turns to a floating player monolith/crystal beside the tower; existing status card (portrait, HP/SP, stats) and bio/copy/CTAs remain.
- **04 Inventory (`#skills`):** camera frames a vault of four crystal pedestals, one per skill group, in the existing card accent colors. Filter chips keep working and dim non-matching crystals.
- **05 Raid Log (`#proof`):** camera frames floating trophies (two boss-clear stelae, one certificate plaque). Existing hackathon cards and certificate card with image links remain.
- **06 Contact (`#links`):** camera faces an outer gate / open sky with the moon; contact title, intro, four links, and footer (including Back to top → intro) remain.

The landmarks sit around the castle at different compass points so travelling between stations visibly circles the tower.

### Travel and controls

- **Header nav** (and mobile menu links) jump to stations; brand → intro. `aria-current` marks the active link.
- **Station cue** (new, fixed bottom-center, hidden during boot): previous/next buttons plus "02 / 06 · Floors" readout and a small polite live region. This is the visible way to move forward/back.
- **Wheel:** moves one station when the gesture starts outside an internally scrollable panel, or when the active panel is already at its scroll limit in that direction. Debounced/locked during a flight.
- **Keyboard:** `PageDown` / `PageUp` anywhere outside the modal move next/previous when focus is not inside a form control or the floor map (the floor map keeps its own arrow keys); modal keeps its trap. Arrow keys are not bound globally.
- **Touch:** swipe on the visible 3D area (above a mobile sheet) moves next/previous; nav, cue, and panel scrolling cover the rest.
- **Hash routing:** `#intro` … `#links` update via `history.pushState`; back/forward and direct deep links land on that station (a non-intro deep link skips the boot). Unknown hashes → intro.
- **Free-look:** fine pointers get a small damped camera offset from pointer position; disabled on touch and reduced motion.
- Wheel/swipe/lock timings are builder calls.

### Overlay layout

- Header stays fixed on top. One station panel set is visible at a time; inactive station sections are `hidden`.
- Desktop: glass panels dock left/right (intro and floors two-column, others as fitting) with the 3D subject visible in the open space; panels have `max-height` up to the header/cue and scroll internally when content is taller.
- ≤ ~820px: the station becomes a bottom sheet (max-height ≈ 60vh, internal scroll) and the camera framing lifts the 3D subject into the visible top part of the screen (per-breakpoint camera offset or wider FOV).
- Body does not scroll in world mode (`html, body` overflow hidden); footer lives inside the contact station.
- The link-open/modal layers stay above the panels; the custom cursor glow stays.

### Sword Skills in the world

The existing rail/drawer and DOM FX overlays (dual slashes, teleport speed lines, crystal shards) stay as they are. The world also retints with the mode: Base cyan, Dual Blades crimson, Teleport bright cyan, Crystal emerald — key light, fog tint, glow sprites. Switching back to Base restores the default.

## Technical design

### Files

| File | Change |
|---|---|
| `app/index.html` | Add `<canvas id="world" aria-hidden="true">`, station cue, module script tag; keep all section markup. |
| `app/main.js` | Station router + mode gating (world vs fallback), nav/cue/wheel/keyboard/touch/hash handling, event wiring; existing renderers, modal, boot, BGM, powers, floor map, filters, mobile menu stay. Fallback-only initialisers move behind the fallback path. |
| `app/world.js` | **New** ES module: renderer, scene, camera flights, landmarks, raycasting, quality tiers, reduced motion, event handling. |
| `app/styles.css` | Prepend/append a world-mode layer (`html.world …`) overriding page flow into stations, panels, bottom sheet, cue, canvas; existing rules keep serving fallback and panel internals. |
| `app/vendor/three.module.min.js` | **New**: vendored three.js 0.188.0 module build (MIT banner kept). |
| `app/data.js` | Unchanged. |
| `scripts/verify-world.mjs` | **New**: dependency-free headless Chrome (CDP) verification script. |

No import map is needed because no addons are used; `world.js` imports `./vendor/three.module.min.js` directly. Module scripts need http(s), so opening the page from `file://` falls through to fallback (acceptable and covered by the fallback path).

### Mode gating, boot and fallback

1. `main.js` probes WebGL synchronously. No WebGL → fallback mode: current 2D page and all current initialisers run, boot uses the SVG backdrop.
2. Probe succeeds → `world` mode on `<html>`: body locked, canvas visible, station UI active, fallback-only initialisers (scroll parallax, scroll reveals, DOM hero particles/clouds, scroll-based nav tracking) skipped. Existing DOM content is still rendered first so nothing depends on the scene.
3. `world.js` module loads and builds the scene, then dispatches `aincrad:ready`. Any load error, build error, or an 8 s timeout dispatches `aincrad:failed`: `main.js` removes `world` mode, runs the fallback-only initialisers, restores the SVG boot backdrop, and the plain page works. `webglcontextlost` mid-session does the same.
4. Boot (auto 2.6 s or Skip) finishes after both the timer and `aincrad:ready` (or immediately on failure). Then the overlay fades out and the camera glides from the boot pose to the target station (hash or `intro`). A direct deep link to another station skips boot.

### Event contract (document events)

- main → world:
  - `aincrad:station` `{ id, instant }` — fly (or cut) to station pose.
  - `aincrad:floor` `{ index }` — highlight beacon, nudge camera.
  - `aincrad:filter` `{ group }` — `all` or group index; light/dim pads.
  - `aincrad:power` `{ mode }` — retint world (`base|dual|teleport|crystal`).
- world → main:
  - `aincrad:ready`, `aincrad:failed` (detail `{ reason }`).
  - `aincrad:pick-floor` `{ index }` — beacon click.
- main → world pause: `aincrad:pause` `{ paused }` while the modal is open (loop paused behind the dimmed backdrop); tab visibility is handled inside world.

Station definitions and pose tables live in `world.js`; `main.js` only knows station ids and hashes.

### Scene

- **Sky/dome and fog:** gradient night-sky dome (shader or vertex-colored), stars as `Points`, moon/planet, exponential fog tuned to the night blue.
- **Cloud sea:** layered translucent cloud sheets/sprites drifting below the castle; cheap, no textures downloaded (generated canvas gradients allowed).
- **Aincrad:** procedural castle at origin — rocky floating base, tiered main tower, buttress spires, crown spire, emissive window/rim accents; flat/faceted materials, no image textures.
- **Four floor beacons:** rings/light bands on the tower at four heights in project order and accents (EaglePoint mint, Monk's Dream rose, BrainBurst lime, TicTapHold sky); selected floor brightens its band and shows a vertical beam; floor code labels (F01–F04) as canvas-texture sprites.
- **Section landmarks:** player crystal monolith (about), four crystal pedestals (skills), trophy stelae + plaque (proof), outer gate/portal (links), arranged around the tower.
- **Ambience:** rising cyan/gold motes as `Points`; additive glow sprites on beacons/landmarks replace post-processing bloom.
- **Lighting:** hemisphere/ambient + directional moonlight + a few colored point lights per station focus. No shadows by default (shadow maps are a builder call only if free).
- **Camera:** perspective, station poses defined as `{ position, target }`; flights interpolate along a `CatmullRomCurve3` for position and eased target, retargeting cleanly from the current pose when interrupted. Damped pointer free-look adds a few degrees around the target. Slow idle drift under reduced-motion-off. Portrait breakpoints raise the framing so subjects sit above the mobile sheet.

### Renderer and performance

- `WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })`, sRGB output, ACES tone mapping, pixel ratio clamped (`min(devicePixelRatio, 2)`, lower on coarse pointers/low-memory devices).
- Quality tier chosen once from pointer type / `deviceMemory` / `hardwareConcurrency`: mobile tier lowers DPR cap, particle counts, cloud layers, and light count.
- Single `requestAnimationFrame` loop; skipped while tab hidden or modal-open (`aincrad:pause`).
- Reduced motion: no flights (instant cuts), no idle drift, no pointer free-look, no running ambient animation; render on demand on station/floor changes.
- Scene target: a few dozen meshes / ≲150 draw calls; geometry budget kept modest; no addon passes.

### Resilience and limits

- If `three.module.min.js` is missing, blocked, or the WebGL context fails → 2D fallback (existing verified site), never a blank page.
- No persistence beyond the existing `sessionStorage` boot flag and the URL hash.

## Verification

- `node --check app/main.js`, `node --check app/data.js`; module syntax check for `app/world.js`.
- `node scripts/verify-world.mjs` (headless Chrome via CDP + `serve.py`) covering:
  - world mode boots ready; boot auto-complete, inert/lock, unlock, skip, session skip, reduced-motion skip; deep link skips boot.
  - station travel by header nav, mobile menu, cue buttons, wheel (including "panel scroll first" rule), PageUp/PageDown, swipe (synthetic), hash + back/forward; `hidden`/`aria-current` state.
  - floors: DOM select/dots/arrows/wrap/Home/End, beacon highlight event, 3D pick (or forced `aincrad:pick-floor`), Boss Room swap, modal tabs/gallery/focus trap/escape/focus return, Coming soon disabled; 3D beacon hit-testing on the projects station via real canvas click at a projected beacon position if feasible.
  - inventory filter + `aincrad:filter`, sword skills retint + existing FX/system toggle, BGM toggle state.
  - mobile menu + powers drawer; no horizontal overflow at 1440, 1180, 1024, 768, 390, 360; reduced-motion run; all images load.
  - fallback mode: WebGL disabled (or `world.js` request blocked) → current 2D page behavior still passes its checks (boot skip, nav, floors, modal, filters).
  - zero console errors / page errors.
- Visual QA screenshots: boot, each of the six stations, floors with a non-default floor selected, inventory filtered, Dual Blades active, modal, mobile intro + mobile floors + mobile sheet, fallback mode — desktop 1440×1000 and mobile 390×844. Screenshots reviewed by eye for readability, scene composition, and overflow.

## Calls made (for the user to check)

- **No post-processing composer/bloom** — glow comes from additive sprites/emissive materials; keeps phones fast and avoids vendoring addons.
- **Existing 2D site is the fallback** for no-WebGL, failed module load, or lost context (also covers `file://`).
- **Boot overlay stays DOM**, with the live 3D scene behind it in world mode.
- **Travel controls:** header nav + bottom station cue + wheel + PageUp/PageDown + swipe on the 3D area; arrow keys are left to the floor map and panel scrolling.
- **3D beacon clicks** are an enhancement; the DOM floor map remains the primary control.
- **Hash routing** per station, deep links skip boot, back/forward works.
- **Sword Skills** reuse the existing CSS FX overlays; the world only retints lighting/fog.
- **Figma is not updated** in this pass; **`data.js` is not changed**.

## Left to the builder

Exact castle geometry and pose table, material/light palette values and glow-sprite technique, cloud implementation, label sprites, camera flight durations/easing constants, quality-tier thresholds, panel/CSS breakpoints and measurements, wheel/swipe gesture constants, and the verification script's mechanics.
