# Guided Aincrad 3D World Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the existing Sword Art Online portfolio into a guided three.js 3D world — a procedural floating Aincrad with six camera stations — while every current DOM section, interaction, and the 2D site itself remain intact as overlay UI and fallback.

**Architecture:** `app/main.js` keeps ownership of DOM content, state (station / floor / filter / power), boot, and fallback; `app/world.js` is a new ES module that renders the scene and reacts to document CustomEvents. A `world` class on `<html>` switches the page from scrolling sections to fixed overlay stations; without it (no WebGL, module failure, lost context) the current 2D site runs untouched. three.js is vendored as one minified ESM bundle. A dependency-free headless Chrome CDP script drives every behavior.

**Tech Stack:** vanilla JS (classic + one ES module), vendored three.js 0.188.0, CSS, Node 24 + Chrome DevTools Protocol for verification.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-sao-3d-world-design.md`

## Global Constraints

- `app/data.js` is unchanged; all content/links come from `window.PORTFOLIO`.
- No build step at runtime or test time beyond the one-time three.js vendoring; no new dependencies; no CDN at runtime; no three.js addons/post-processing/import map.
- three.js source: `three@0.188.0` `build/three.module.js` bundled with esbuild (`--bundle --format=esm --minify --legal-comments=eof`), pinned into `app/vendor/three.module.min.js`, MIT `LICENSE` stored as `app/vendor/three.LICENSE`.
- All readable content is DOM, keyboard reachable, inactive stations `hidden`; canvas is `aria-hidden="true"`; every 3D-only affordance has a DOM equivalent.
- `prefers-reduced-motion: reduce`: boot skipped, station changes instant, no idle drift/free-look/animation; world still renders a static frame per change.
- Original procedural geometry only; no downloaded models/textures; canvas-generated glow/cloud/label textures allowed.
- Fallback mode (no WebGL / world module fails / context lost) behaves exactly like today's 2D site.
- Existing visual language (CSS variables, fonts, glass HUD) is reused; world CSS is scoped under `html.world`.

## Review Focus

1. **Wheel vs panel scroll:** wheel over a taller panel scrolls the panel to its end before changing station; at the end it changes station, never traps.
2. **Boot/world race:** world ready before boot timer, after boot timer, failed mid-boot, or failed after reveal — each must end in a usable page (world or 2D fallback), never a stuck boot.
3. **History/hash:** deep links, unknown hash, back/forward, clicking the current station, and rapid next/prev must not duplicate history entries or desync stations.
4. **Beacons:** 3D hover/click works only on the projects station and only through the canvas area (not through panels/header); clicking the selected beacon opens the case file and focus lands somewhere sensible.
5. **Mid-flight/resize/reduced motion:** rapid station changes, resizing across the mobile breakpoint mid-flight, and reduced-motion cuts never throw and always end on the right pose.

## Interfaces

### HTML (`app/index.html`)

Add `<canvas id="world" aria-hidden="true"></canvas>` right after the skip link, and before the footer:

```html
<nav class="station-cue" id="station-cue" aria-label="Station navigation" hidden>
  <button type="button" class="cue-btn" id="cue-prev" aria-label="Previous station">…svg…</button>
  <span class="cue-readout"><b id="cue-index">01</b><span id="cue-name">Intro</span></span>
  <button type="button" class="cue-btn" id="cue-next" aria-label="Next station">…svg…</button>
  <span class="sr-only" id="cue-live" aria-live="polite"></span>
</nav>
```

Bump `?v=` on styles.css, data.js, main.js. World module is injected by main.js, not a static tag.

### `app/main.js` (added names)

- `STATIONS = [{ id: 'intro', label: 'Intro' }, { id: 'projects', label: 'Floors' }, { id: 'about', label: 'Player' }, { id: 'skills', label: 'Inventory' }, { id: 'proof', label: 'Raid Log' }, { id: 'links', label: 'Contact' }]`.
- `supportsWebGL(): boolean` — canvas `webgl2 || webgl` context.
- `worldMode` (const, probe result), `worldFallback` (let), `worldReady`, `bootDone`, `revealed`; `worldActive()` = `worldMode && !worldFallback`.
- `dispatchWorld(type, detail)` — `CustomEvent` on `document`.
- `stationFromHash(): string | null`; `goToStation(id, { push = true, instant = false })`; `stepStation(dir)` (clamped).
- `loadWorld()` injects `<script type="module" src="world.js?v=…">`; 6 s timeout → `failWorld('timeout')`.
- `setupFallback()` — one-time: remove `world` class, unhide all six sections, remove `.contact-footer` copies, hide cue, run fallback-only inits, reveal page if boot already done.
- `floors.select = select` stored on the existing `floors` object.
- Dispatches: `aincrad:floor {index}` in `render()`, `aincrad:filter {group: 'all' | number}` on filter click, `aincrad:power {mode}` in `setPower`, `aincrad:pause {paused}` in `openProject`/`closeProject`, `aincrad:station {id, instant}` after reveal and on each `goToStation`.
- Listens: `aincrad:ready`, `aincrad:failed`, `aincrad:pick-floor {index}` (world mode only).

### `app/world.js` (module, side-effect only)

- Events in: `aincrad:station {id, instant}`, `aincrad:floor {index}`, `aincrad:filter {group}`, `aincrad:power {mode}`, `aincrad:pause {paused}`.
- Events out: `aincrad:ready`, `aincrad:failed {reason}`, `aincrad:pick-floor {index}`.
- Canvas dataset observables: `station` (id), `floor` (index), `filter` (`all`|index), `power` (mode), `hit` (beacon index or `''`), `ready` (`1`).
- Zoom/pose tables, geometry builders, camera flight, hit-test are internal.

## Task 1: Foundation — vendored three.js, world gate, boot/fallback state machine, CDP harness

**Files:** create `app/vendor/three.module.min.js`, `app/vendor/three.LICENSE`, `app/world.js`, `scripts/verify-world.mjs`; modify `app/index.html`, `app/main.js`, `app/styles.css`.

**Interfaces produced:** canvas + `html.world` canvas visibility CSS; world probe + script injection + 6 s timeout; `aincrad:ready` / `aincrad:failed`; boot reveal gated on world readiness; `setupFallback()`; harness (`startServer`, `launchChrome`, `newPage`, `test`) used by every later task.

- [ ] **Step 1: Vendor three.js.** Download `three-0.188.0.tgz`, extract, run `npx --yes esbuild@0.25.10 build/three.module.js --bundle --format=esm --minify --legal-comments=eof --outfile=app/vendor/three.module.min.js` (expected ≈740 KB), copy package `LICENSE` to `app/vendor/three.LICENSE`. Confirm the file begins with code and ends with the `@license` banner; no relative imports remain (`select-string 'from"\./'` finds none).
- [ ] **Step 2: Write the harness first.** `scripts/verify-world.mjs`: Node `http` static server for `app/` (decode URI, MIME map incl. `text/javascript` for `.js/.mjs`, no-store), headless Chrome launcher (`--headless=new --remote-debugging-port=<free> --user-data-dir=<tmp> --no-first-run --no-default-browser-check --disable-extensions --mute-audio --hide-scrollbars --window-size=1440,1000 --use-angle=swiftshader --enable-unsafe-swiftshader`), minimal CDP client on Node 24's global `WebSocket` (Page/Runtime/Log/Network domains, error collection), `Page` methods `goto/eval/waitFor/click/mouseMove/mouseClick/wheel/key/setViewport/emulateMedia/blockUrls/screenshot/close`, and a `test(name, fn)` runner printing `PASS/FAIL name` + summary, exit 1 on any failure. `--shots <dir>` enables screenshots. Also `node --check` for `main.js`/`data.js` and `node --input-type=module --check` for `world.js`/`verify-world.mjs` are run before the browser suite.
- [ ] **Step 3: Minimal world.js.** Async IIFE: dynamic `import('./vendor/three.module.min.js')` (catch → `aincrad:failed`), bail if `<html>` lacks `world`, create `WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })` sized to viewport, camera, scene with night background + a star field `Points`, `requestAnimationFrame` loop; on `webglcontextlost` → `aincrad:failed {reason:'context'}`, stop loop; on `webglcontextrestored` or failure nothing else. After first render dispatch `aincrad:ready`, set `canvas.dataset.ready = '1'`. Guard all event listeners behind `ready`.
- [ ] **Step 4: main.js gating.** Probe WebGL before rendering content; `html.world` class when true. Keep `renderChrome/renderHero/renderAbout/initSkills/renderProof/renderContact` shared. `initFloors/initModal/initPowers/initBgm/initHeader/initMobileMenu/initCursor/initBoot` shared; `initParticles/initHeroFx/initHeroParallax/initScrollFx/initReveals/initNavTracking` only in fallback (directly or via `setupFallback()`). `initBoot()`: skip when reduced-motion, stored `saoBootDone`, or hash is a non-intro station; world auto-boot finishes → if `worldReady` reveal, else status `Entering Aincrad…` and wait; `aincrad:ready` after boot → reveal; `aincrad:failed`/timeout → `failWorld` → `setupFallback()` and the boot finishes as today's 2D boot. Reveal in world mode: add `is-ready` classes, unlock inert, `boot.is-done`, hide boot after 720 ms, show cue, dispatch `aincrad:station {id: initialStation, instant: reduceMotion || skipInstant}`.
- [ ] **Step 5: CSS foundation.** `#world { position: fixed; inset: 0; width: 100%; height: 100%; display: none; z-index: 0; } html.world #world { display: block; } html.world, html.world body { height: 100%; overflow: hidden; }`.
- [ ] **Step 6: Tests (Task 1 block in `verify-world.mjs`).** Write these cases, run, make them pass:
  - `world boots to ready`: fresh page at base URL with `sessionStorage` cleared → initially `html.world`, `#boot` visible, `#main` inert, `#station-cue` hidden; after `#boot` hidden → `#world[data-ready="1"]`, station `intro` visible, other five sections `hidden`, `#main` not inert, cue visible, no errors.
  - `skip intro`: fresh page, click `#boot-skip` → boot hidden within 1.5 s, world revealed.
  - `session skip`: reload same page → `#boot` hidden on load, page revealed, no `is-booting`.
  - `deep link skips boot`: fresh page at `#projects` → boot hidden immediately, `#projects` visible, `#intro` hidden, URL hash stays `#projects`.
  - `reduced motion skips boot`: emulated `prefers-reduced-motion: reduce` → boot hidden, station visible, world ready.
  - `fallback when world module blocked`: fresh page with `Network.setBlockedURLs(['*world.js*'])` → within 8 s `html` has no `world` class, all six sections visible, `#station-cue` hidden, boot hidden, zero page errors; also with `vendor/three.module.min.js` blocked (module import fails → `aincrad:failed`).
  - `no console errors` across the above.
- [ ] **Step 7: Commit** `feat: add world mode gate, vendored three.js and CDP test harness`.

## Task 2: Procedural Aincrad scene, camera poses, flights, reduced motion

**Files:** modify `app/world.js`; add temporary screenshot runs.

**Interfaces produced:** scene with castle/beacons/landmarks; `aincrad:station` → camera pose (glide 1.9 s or instant); `aincrad:floor` → beacon highlight + pose nudge; `aincrad:filter` → crystal highlight; `aincrad:power` → fog/light tint; `aincrad:pause` → freeze loop; `canvas.dataset.{station,floor,filter,power}` reflect every handled event; resize re-snaps current pose; mobile poses.

- [ ] **Step 1:** Build the world in `world.js` with helpers: `glowTexture()`, `cloudTexture()`, `labelTexture(text,color)`; `buildSky()` (shader gradient dome, `Points` stars, moon disc + glow sprite), `buildClouds()` (drifting translucent planes below), `buildCastle()` (floating rock base, 4-tier octagonal keep, buttress spires, crown spire, emissive window slits/bands, hung rocks), `buildFloorBeacons()` (four accent-colored bands at tier seams, glow sprites, beam cones, F01–F04 label sprites, order = floor index, colors `#5CF2B5 #FF6482 #B8F24A #56D9FF`), `buildPlayerMonolith()` at +X, `buildSkillVault()` at +X/+Z (four crystal pedestals, `#5BE7FF #B38CFF #5CF2B5 #F7C95C`), `buildTrophyHall()` at −X/+Z, `buildGate()` at −X (pillars + additive portal plane), `buildMotes()`. Lighting: ambient/hemisphere + moon directional; additive glow sprites instead of bloom; no shadows.
- [ ] **Step 2:** Pose table `POSES` for `boot`, `intro`, `projects`, `about`, `skills`, `proof`, `links`; each `{ pos, target, mobile?: { pos, target } }`. Choose desktop poses so the subject sits in the gap between HUD panels (see Task 3) and mobile poses so subjects sit in the upper ~38% above the bottom sheet. Boot pose starts far out in the sky.
- [ ] **Step 3:** Camera controller: `camPos/camTarget` Vectors; `flyTo(toPos, toTarget, ms, arc)` on a `CatmullRomCurve3` with midpoint lifted outward, easeInOutCubic, target lerp; `aincrad:station` → `setStation(id, instant)`; `aincrad:floor` → highlight beacon (selected ring/beam/glow up, others dimmed), nudge `projects` pose toward the band height (short 700 ms fly, instant under reduce); `aincrad:filter` → brighten matching crystal(s), dim others (`all` brightens all); `aincrad:power` → target mood color (`base #5BE7FF`, `dual #FF4F6D`, `teleport #A5F5FF`, `crystal #7CFFCB`) drives fog color + tint light + hemisphere shift; `aincrad:pause` → skip update/render while paused. Rapid station changes restart from current camera pose.
- [ ] **Step 4:** Ambience + idle (non-reduce): cloud drift, motes rise, beacon/landmark pulse, slow bobbing, pointer free-look (damped, amplitude a few degrees/units), subtle idle camera drift. Under reduce: no ambience/idle/free-look, loop renders only when dirty. Quality tier from coarse pointer / width ≤ 820 / `deviceMemory` ≤ 4 / `hardwareConcurrency` ≤ 4: lower pixel-ratio cap (1.5 vs 2) and reduced star/mote/cloud counts. Resize (debounced via rAF): update size/aspect/pixel ratio and snap to current station pose for the active breakpoint.
- [ ] **Step 5: Visual QA.** Run the harness with `--shots`; for each station id dispatch `aincrad:station {id, instant:true}` and capture desktop 1440×1000 + mobile 390×844 screenshots into the temp shots dir; view them and tune geometry/lighting/poses until the castle, floor bands, and each landmark read clearly against the night sky and text areas have contrast. (Automated checks for station dataset, reduce, pause are added in Task 3/4 where the router and interactions exist; this task's gate is: zero console errors + eye-checked screenshots of all seven views.)
- [ ] **Step 6: Commit** `feat: build procedural Aincrad scene and camera flights`.

## Task 3: Station router, travel controls, and world-mode HUD layout

**Files:** modify `app/index.html`, `app/main.js`, `app/styles.css`, `app/world.js` (only if hit testing needs dataset hooks); extend `scripts/verify-world.mjs`.

**Interfaces produced:** `goToStation`, `stepStation`, anchor interception, cue wiring, wheel/keyboard/swipe/popstate handling, skip-link focus, contact footer copy; world-mode CSS for stations/panels/scrims/cue/mobile sheet/boot backdrop over canvas.

- [ ] **Step 1:** HTML: add cue markup (Interfaces), bump `?v=`. CSS world layer: hidden `.hero-bg/.hero-shade/.hero-fx/.hero-scroll` and `.site-footer`; stations `position: fixed` overlays above canvas (`z-index` between canvas 0 and header 60, cue ~65), panels `pointer-events: auto`, scrims behind text (`#intro::before` etc.), per-station desktop docking (floors: floor list left + Boss Room right with center gap; about: card left + copy right; skills: left-docked ≤720px content; proof: right-docked ≤760px content; contact: centered-left copy; intro: copy left + HUD right); `.container` panels scroll internally (`max-height` up to header/cue). Mobile ≤ 820px: bottom sheet (`max-height: 60vh`, internal scroll, glass background, bottom padding for cue); cue fixed bottom center (both sizes) with disabled states; `.contact-footer` styled footer copy; station enter animation + reduced-motion off switch. Boot in world mode: transparent backdrop, hide `.boot-bg`, keep DOM boot UI over the live scene.
- [ ] **Step 2:** Router in `main.js`: `setStationDOM(id)` (hidden toggling, `.nav-link`/`.mobile-link` `aria-current`, cue index/name/disabled/aria-labels, `#cue-live` text, `is-entering` animation restart, `body.dataset.station = id`); `goToStation(id, {push=true, instant=false})`; initial state from hash; `popstate` → `goToStation(stationFromHash() || 'intro', {push:false})`; document click interception for same-page `#station` anchors (preventDefault, pushState, goToStation) and skip link (`#main` → focus active section with `tabindex="-1"`, outline none); brand/CTA/footer links covered. Wheel handler: ignore if boot/modal/cue/header/powers or |deltaY| < 4; if nearest scrollable ancestor of target can still scroll in that direction → let native scroll; else accumulate delta with 160 ms reset and 40 px threshold, 1100 ms cooldown, then `stepStation(±1)`. Keys: `PageDown`/`PageUp` → step, ignored inside modal, floor map, inputs/contenteditable, when boot or modal open or modifier held. Touch: pointerdown/up on canvas, vertical delta > 60 px, |dy| > |dx|, < 700 ms → step. Cue buttons wired to `stepStation(∓1)`; cue stays hidden in fallback. `renderContact()` appends `<div class="contact-footer">` copy in world mode. `setStationDOM` is applied at init (before boot reveal) for `initialStation`.
- [ ] **Step 3:** World reflects station: on `aincrad:station`, set `canvas.dataset.station`, call `setStation(id, instant)`; reduced-motion instant also via `instant`.
- [ ] **Step 4: Tests (Task 3 block).**
  - `cue next/prev`: intro → next → `#projects` visible, hash `#projects`, cue readout `02 Floors`, prev enabled; go to end → next disabled; prev/next back to intro → prev disabled; world `canvas[data-station]` matches.
  - `header nav`: clicking each `.nav-link` shows matching section, sets `aria-current="true"`, hides others; clicking active station again does not add a duplicate history entry (`history.length` unchanged); brand returns to intro.
  - `mobile menu link` (390×844): open menu, click Floors → menu closes, projects visible.
  - `deep link + back/forward`: fresh at `#skills` → skills active; click Player then `history.back()` → skills again, `popstate` driven; `history.forward()` → about. Unknown hash `#nope` → intro.
  - `wheel`: wheel down over canvas/intro → projects after ~cooldown; at a width where the active panel scrolls (e.g. 1024×600 or mobile sheet) wheel first scrolls the panel and does not change station while it can scroll, then at the scroll end a further wheel changes station; wheel up returns.
  - `keyboard`: PageDown/PageUp change station; PageDown while `#floor-map` focused does not change station (floor arrows still work); modal open → PageDown ignored.
  - `swipe`: pointer swipe up on canvas (mobile emulation) → next station; swipe down → previous.
  - `skip link`: Tab to `.skip-link`, Enter → focus moves to active station section, hash not set to `#main`.
  - `reduced motion`: station travel with instant cut still updates in DOM and world (`data-station` updates, no boot, no errors).
  - `no horizontal overflow` at 1440×1000, 1180×900, 1024×800, 768×900, 390×844, 360×780 across all six stations (documentElement.scrollWidth ≤ innerWidth, and no fixed panel's right edge exceeds viewport).
  - `no console errors`.
- [ ] **Step 5: Visual QA screenshots**: all six stations + boot at 1440×1000 and 390×844; review and tune panel widths/scrims/mobile sheet/cue so text is legible and 3D subjects stay visible. Commit `feat: add station router, travel controls and world-mode HUD layout`.

## Task 4: 3D interactions — floor beacons, inventory crystals, sword skill retint

**Files:** modify `app/world.js`, `app/main.js`, `app/styles.css` (canvas pointer cursor), `scripts/verify-world.mjs`.

**Interfaces produced:** beacon hit test on the projects station (`canvas.dataset.hit`, `aincrad:pick-floor`), DOM→world dispatch for floor/filter/power, pick-floor handling in main.js, modal pause events.

- [ ] **Step 1:** world.js hit test: each beacon has a world-space anchor at the band front (toward +Z). On canvas pointermove while station is `projects` and not paused/reduced-flying: project anchors with the camera, find nearest within 46 px (scaled by viewport), set `canvas.dataset.hit = index` and cursor `pointer`/empty; on pointerleave reset. On canvas click with a valid hit → `aincrad:pick-floor {index}`. Canvas only receives events in panel gaps because overlays use `pointer-events:auto`.
- [ ] **Step 2:** main.js wiring: `render()` dispatches `aincrad:floor`; filter click dispatches `aincrad:filter`; `setPower` dispatches `aincrad:power`; `openProject`/`closeProject` dispatch `aincrad:pause {paused:true/false}`. `aincrad:pick-floor` listener: invalid index ignored; index === current floor → `openProject(index, active floor button || floor map)`; otherwise `floors.select(index)`.
- [ ] **Step 3:** world.js: implement `setPower` retint with a short eased transition (instant under reduce) and `setFloor` highlight; ensure these still apply when arriving at a station after the event (state stored).
- [ ] **Step 4: Tests (Task 4 block).**
  - `floor select dispatches`: clicking floor 2 button → Boss Room title Monk's Dream, world `canvas[data-floor="1"]`, selected button `aria-pressed="true"`, `#floor-count` says Floor 02.
  - `beacon hover + click`: fresh page deep link `#projects` (or navigate there); scan a grid of points in the center gap between panels with real mouse moves until `#world[data-hit]` is set; click there → selected floor changes to that beacon's index (or, if it was 0, case-file modal opens with that project's title). Close modal if open. Then hover the active beacon and click again → modal opens for the active project; Escape closes, focus returns to the active floor button.
  - `non-projects station ignores 3D hits`: on intro, hovering the same points never sets `data-hit`.
  - `filter highlights`: click Backend filter → only Backend cards visible (`hidden` on others), `aria-pressed` on chip, `canvas[data-filter]` equals group index; All → `all`.
  - `power retint`: click Dual Blades → `body[data-power="dual"]`, `canvas[data-power="dual"]`, rail `aria-pressed`; click again → base and canvas `power=base`; click Crystal → crystal; System toggle closes/opens rail (desktop) and drawer works on mobile (390).
  - `modal pause + return`: open case file → modal visible, `data-paused` on canvas (world sets it while paused); tabs switch panels (roving tabindex); Coming soon disabled on Monk's Dream links; Escape returns focus; `data-paused` cleared.
  - `no console errors`.
- [ ] **Step 5: Commit** `feat: wire 3D beacons, inventory crystals and sword skill retint`.

## Task 5: Regression sweep, docs, and final verification

**Files:** modify `scripts/verify-world.mjs`, `docs/superpowers/specs/2026-12-31-portfolio-sao-3d-world-design.md` (status/verification), this plan (status checkboxes).

- [ ] **Step 1:** Extend the suite with the remaining invariants: all visible images load (`naturalWidth > 0` for loaded imgs), BGM toggles (`aria-pressed`, label `BGM: ON`, all `[data-bgm]` in sync), mobile powers drawer (System → drawer open, backdrop, Escape closes), mobile menu Escape closes and returns focus, floor map keyboard (arrows/Home/End/wrap + Enter opens case file), wrap of floor dots, contact links (CV download attr, external `target=_blank rel=noopener`, mailto), fallback regression block (block `world.js`: boot auto-completes, nav anchors scroll, floor map works, modal opens, filter works, no cue, no `world` class, no console errors), rapid station clicks mid-flight (5 quick clicks → final station correct, no errors), resize across 820 px breakpoint (stations still visible, no errors), world context loss simulated (`WEBGL_lose_context.loseContext()` → page falls back to 2D layout without errors).
- [ ] **Step 2:** Run full verification: `node --check app/main.js app/data.js` equivalents, module syntax checks, `node scripts/verify-world.mjs` (expect all pass) and with `--shots <dir>`; review every screenshot by eye at 1440×1000 and 390×844 (boot, six stations, non-default floor, filtered inventory, dual/crystal power, modal, mobile menu, powers drawer, fallback). Fix what fails and re-run.
- [ ] **Step 3:** Update spec status to `Implemented and verified` with the actual test count/results and screenshot notes; tick this plan's checkboxes; commit everything (`docs: record 3D world verification`).

## Self-review notes

- Spec coverage: world/scene (T2), stations/nav/accessibility/mobile (T3), floors/filters/powers/modal (T4), fallback/reduced-motion/boot/verification/docs (T1, T5). Figma non-goal respected.
- Review Focus items are each pinned to a test: (1) wheel vs panel T3, (2) boot/world race T1 + T5 context loss, (3) history T3, (4) beacons T4, (5) rapid clicks/resize/reduced motion T3 + T5.
