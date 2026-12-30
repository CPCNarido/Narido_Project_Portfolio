# Portfolio — Sword Art Online: Aincrad Implementation Plan

> **Status: completed.** This plan records the shipped pivot from the superseded Isometric Project Desk direction to the SAO/Aincrad design requested by the user (reference: `https://reynard-dev.vercel.app/voyage`).

**Goal:** Replace the visual direction with an SAO/Aincrad themed interactive portfolio and a matching editable Figma file.

**Architecture:** Single-page static site in `app/` (`index.html`, `styles.css`, `main.js`, `data.js`), vanilla JS rendering from `window.PORTFOLIO`, CSS-variable theming, original SVG hero asset, Web Audio BGM. New Figma file `75zX3lIsTHjaJreNKKycHa` built with local variables/styles/components and real imagery.

**Spec:** `docs/superpowers/specs/2026-12-30-portfolio-sao-aincrad-design.md`

## Shipped tasks

- [x] **Art + tokens:** authored `app/assets/sao/aincrad-hero.svg` (original Aincrad floating-castle vector scene); defined night/cyan/crimson/gold/mint/violet/rose palette and power accent variables; loaded Cinzel, Rajdhani, Space Mono.
- [x] **Shell + boot:** header/nav/mobile menu, LINK START overlay with progress/status/skip/BGM, ambient Web Audio arpeggio, inert/scroll lock, session + reduced-motion skip.
- [x] **Hero:** full-bleed SVG backdrop, gradient shades, pointer parallax, hero copy, CTA instances, Player HUD panel with portrait + stats.
- [x] **Floors:** Aincrad floor map (4 clickable floor bars widest at bottom, map background/grid/spire/glow), Boss Room panel with project data/notice/loadout/actions, dots/prev/next, keyboard and focus behavior, project accent switching.
- [x] **Player + Inventory:** status window (portrait, HP/SP, quote, stats) + bio copy; inventory filter chips and 4 skill group cards with SVG icons.
- [x] **Raid Log + Contact:** two world-boss clear cards with accent/medal/year, certificate "Title Acquired" card with image/verify/meta, contact CTA with four existing links, footer.
- [x] **Case File modal:** dark glass dialog, highlight notice, descriptions, loadout chips, EaglePoint Application/Website tabs, status/links/disabled Coming soon, gallery, focus trap, return focus, Escape/backdrop close.
- [x] **Sword Skills + FX:** fixed desktop rail (Base, Dual Blades, Teleport, Crystal), mobile drawer with backdrop/close, body data-power accent/FX layers, speed-line/dual-slash/crystal/hud/particles, cursor glow, hero parallax; System + mobile menu wiring.
- [x] **Figma:** created new SAO file; seeded real imagery via temporary local captures (deleted after harvesting); built local tokens/styles/components, Design System frame, 7 desktop frames, 6 mobile frames, interaction notes frame; exported and visually checked key frames.
- [x] **Motion pass:** amplified boot, load choreography, hero ambience (clouds/rings/motes/particles/shooting stars/HUD scan), button sheen, power FX animations, section ambience, reveal stagger, hover motion; verified reduced-motion keeps content visible.
- [x] **Verification + docs:** headless Chrome test suite 40/40 passing; no console errors; no overflow at 1440/1180/1024/760/390/360; reduced-motion path checked; replaced stale isometric docs with final SAO spec + plan.

## Final checklist

- [x] `node --check app/main.js` and `node --check app/data.js`
- [x] `node verify-sao.mjs` → 40/40
- [x] Visual screenshots reviewed (desktop boot/hero/floors/player/inventory/raid/contact, mobile hero/floors/menu/powers, Figma boot/hero/floors/player/raid/mobile/notes/case file)
- [x] Auto-boot locks and unlocks page correctly; skip works; session skip works
- [x] All links/attributes preserved (CV download, external `target=_blank rel=noopener`, blank-link disabled states)
- [x] Git commit of site, asset and docs
