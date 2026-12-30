# Portfolio — Sword Art Online: Aincrad

**Date:** 2026-12-30
**Status:** Implemented and verified
**Live site:** `app/` (served at `http://localhost:8081/app/`)
**Figma:** [Portfolio — Sword Art Online: Aincrad](https://www.figma.com/design/75zX3lIsTHjaJreNKKycHa) (`75zX3lIsTHjaJreNKKycHa`, team plan `team::1304886761505099272`)

## Direction change

The first approved direction ("Isometric Project Desk") was superseded mid-build when the user asked for a design like the Voyage reference (`https://reynard-dev.vercel.app/voyage`) themed around **Sword Art Online**. That reference's core moves were adapted rather than copied:

- A themed loading intro (`LINK START` boot sequence with progress bar, BGM toggle and Skip Intro).
- A full-bleed illustrated hero with a floating status HUD.
- A persistent **Sword Skills** rail that changes the interface's accent and effects (the analogue of Voyage's Gear powers).
- A themed map/selector with destinations (Aincrad floor map → Boss Room) instead of a sea chart.
- Playful secondary interactions (inventory filters, raid-clear cards, case-file dialogs, ambient audio).

An earlier Figma file (`Portfolio 3D — Isometric Project Desk`) is superseded and kept only as an archive in Figma drafts.

## Goals and non-goals

**Goals:** keep Christian Paul Narido's real content and links; make the portfolio feel like an SAO/Aincrad game UI without hiding the work; deliver a new editable Figma file matching the live site; keep the static site dependency-free (HTML/CSS/vanilla JS, no build step, no image-generation service required).

**Non-goals:** no backend, no user accounts, no external audio files, no invented work history or project metrics, no official SAO art or logos (the Aincrad background is an original hand-authored SVG illustration in `app/assets/sao/aincrad-hero.svg`).

## Visual system

- **Palette:** night `#040914`, panel `#071426`, line `#1C3B56`, ice `#EAF6FF`, muted `#8FA9C4`, system cyan `#5BE7FF` / `#8BFFF0`, crimson `#FF4F6D`, gold `#F7C95C`, mint `#5CF2B5`, violet `#B38CFF`, rose `#FF6482`.
- **Power accents:** Base = cyan; Dual Blades = crimson `#FF4F6D` + slash overlay; Teleport = bright cyan `#A5F5FF` + speed-line tunnel; Crystal = emerald `#7CFFCB` + floating shards.
- **Floor accents (projects):** EaglePoint mint `#5CF2B5`, Monk's Dream rose `#FF6482`, BrainBurst lime `#B8F24A`, TicTapHold sky `#56D9FF`.
- **Type:** Cinzel (Black/Bold) for display, Rajdhani (Medium/SemiBold/Bold) for UI/body, Space Mono for system labels.
- **Chrome:** square-cornered glass panels, thin HUD frames, corner ticks, scanline/grain overlay, cyan glow accents, data-theme variables.

## Live site structure

1. **LINK START boot** — fixed overlay with castle backdrop, rotating rings around a castle portal, gradient progress bar, changing status messages, `Tap for BGM` and `Skip Intro →`. 2.6s auto-run, session-stored skip, reduced-motion skip. While booting, the header/main/footer/rail are `inert`.
2. **Header** — glass bar with shield crest, name + role, nav (Floors, Player, Inventory, Raid Log, Contact), BGM button, System toggle, Contact CTA. On ≤960px, nav collapses to a mobile menu containing routes, Sword Skills, BGM and Download CV.
3. **Hero (`#intro`)** — full-bleed Aincrad SVG illustration, gradient shading, pointer parallax; title "Christian Paul / Narido", role, lead, CTAs, HUD card (portrait, HP 100%, 04 Projects / 02 Hackathon awards / 01 Certification).
4. **Floors (`#projects`)** — "Choose a floor. Open the boss room." Left: Aincrad floor map with four project floors stacked widest at the bottom (F01 EaglePoint → F04 TicTapHold), active floor/dot taking the project accent, prev/next/dot controls. Right: Boss Room panel with status tag, title, summary, highlight notice, loadout chips, "Open case file" and primary project link (or "Links coming soon"). Clicking non-active floor selects; clicking active floor or dot/arrows/keys selects/opens.
5. **Player (`#about`)** — status window with portrait, HP/SP bars (decorative), quote, stats, plus "Planner brain. Builder hands." bio and CTAs.
6. **Inventory (`#skills`)** — filter chips All / Project Management / Frontend / Backend / Tools; four skill cards with icon, count and chips; non-matching cards hide via `hidden`.
7. **Raid Log (`#proof`)** — two raid-clear cards (ICON Hackathon 2026 — Champion; InfotechnOlympics 2024 — 1st Runner Up) and a certificate card (Title Acquired, certificate image, verify link, issuer/awarded/credential ID).
8. **Contact + footer** — "The next floor is waiting." with the four existing links (CV download, LinkedIn, GitHub, Email). Footer with copyright, signoff, Back to top.
9. **Case File modal** — dark glass sheet, highlight notice, descriptions, loadout chips, Application/Website tabs for EaglePoint, status banner, links/Coming soon states, gallery that opens full-size images. Focus trap, Escape/backdrop/close, focus returns to opener.
10. **Sword Skills rail** — fixed right rail on desktop (opened by default; System toggles it). On ≤1180px it becomes a drawer opened from the header/mobile menu with backdrop and close button. Clicking an active mode returns to Base; choosing a mode on mobile closes the drawer.
11. **BGM** — synthesized quiet Web Audio arpeggio (no asset); all `[data-bgm]` controls stay in sync and audio only starts from a user gesture.

## Motion layer (second pass)

After first delivery the user asked for more movement and a closer feel to the Voyage reference. Added and verified:

- **Boot:** slow castle Ken Burns pan, moving scanline texture, rotating orbital arcs, pulsing portal diamond with zooming castle crop, glowing/breathing `LINK START`, shimmering progress bar, blinking status caret, and a scale/blur fade-out into the site.
- **Load choreography:** `html.js` + `is-ready` staged entrance — hero copy children rise and de-blur in sequence, then the Player HUD slides/scales in and the scroll cue fades in.
- **Hero ambience:** slow drifting/zooming background, layered drifting cloud fog, three breathing halo rings over the castle (one rotating dashed ring), 16 rising cyan/gold motes, 46 global particles + 2 periodic shooting stars, scanning light bar inside the HUD, flowing HP/SP bars, gradient shimmer on gradient titles, pulsing section accent titles, animated scroll cue, button sheen.
- **Powers:** switching powers triggers an inset accent flash; Dual Blades adds pulsing slashes plus a repeating slash sweep; Teleport spins two opposite conic tunnels and pulses/zooms the hero background; Crystal adds glowing emerald/gold shards with pulse/float and ambient glow.
- **Sections:** breathing floors glow, panning map art, sliding holo grid, sweeping shine on the active floor bar, pulsing active dot, growing boss-window accent beam, slide/blur Boss Room swap, staggered card-rise reveals for inventory/raid/player/contact, flowing top accent bars, rotating raid medal rings, hover lifts and glows, panning/filtering Contact backdrop.
- **Reduced motion:** every new animation is disabled or static under `prefers-reduced-motion: reduce`; hero content shows immediately, particles/FX/cursor/hud scan are hidden, and all interactions still pass.

## Accessibility and motion

- Landmarks, skip link, keyboard access to floors (Tab to map; ↑/↓/←/→/Home/End; Enter/Space), dots, modal tabs (roving focus + arrow keys), filters (`aria-pressed`), menu/drawer (`aria-expanded`), live counts (`aria-live`).
- Modal focus trap + opener restoration + body scroll lock.
- `prefers-reduced-motion`: boot skipped, particles/effects/cursor hidden, reveal animation off, selections and modal still work.
- No horizontal overflow at 1440, 1180, 1024, 760, 390, 360px.

## Figma file

File: `Portfolio — Sword Art Online: Aincrad` — `https://www.figma.com/design/75zX3lIsTHjaJreNKKycHa`

- Local variables collection **SAO tokens** (16 colors), 9 local text styles, and local components `Button / Primary`, `Button / Ghost`, `Chip / Skill`.
- **01 Design system** — `SAO Design System — Aincrad`: swatches, type specimens, components, power-mode samples, art direction.
- **02 Desktop** (1440w): `SAO-01 Link Start`, `SAO-02 Home — Hero`, `SAO-03 Floors — EaglePoint`, `SAO-04 Floors — Monk's Dream`, `SAO-05 Player & Inventory`, `SAO-06 Raid Log & Contact`, `SAO-07 Case File — EaglePoint`.
- **03 Mobile** (390w): `SAO-M1 Home — Hero`, `SAO-M2 Floors — EaglePoint`, `SAO-M3 Player — Status`, `SAO-M4 Raid Log & Contact`, `SAO-M5 Mobile menu`, `SAO-M6 Sword Skills drawer`.
- **04 Interaction notes** — `SAO Interaction Notes — how Aincrad moves` with triggers, responses, guardrails, keyboard map and power legend.
- All screens are editable frames/text/vectors; imagery uses real project thumbnails, portrait, certificate, and the original Aincrad SVG, seeded via temporary local captures that were deleted after hashes were applied.

## Verification

- `node --check` passes for `app/main.js` and `app/data.js`.
- Headless Chrome CDP suite (`verify-sao.mjs`): **40/40 passed** — boot auto-complete/lock/unlock, session skip, floor dots/levels/keyboard/wrap, modal tabs/gallery/focus trap/focus return, disabled Coming soon states, inventory filter, power modes (dual accent + FX opacity, system toggle), BGM toggle state, image loading, zero console errors, six widths without overflow, mobile menu + power drawer, reduced-motion run.
- Visual QA via headless screenshots at 1440×1000 and 390×844 for boot, hero, floors, player, inventory, raid log, contact, dual/crystal modes, mobile hero/floors/menu, plus Figma frame exports.

## Notable implementation details / limits

- Hero illustration is an original hand-authored SVG (no external AI image generation; the image tool attempt failed due to account balance and was not retried or billed).
- BGM is a minimal synthesized ambient arpeggio, not a licensed track.
- Boot repeats once per browser session; no persisted user preferences beyond `sessionStorage` boot flag.
- The Figma file name has no separate mobile-menu state for every power mode; those behaviors are documented on the Interaction notes page.
