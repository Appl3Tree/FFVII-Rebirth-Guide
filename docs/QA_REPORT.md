# Final Fantasy VII Rebirth — Automated Audits & Real Browser QA Report

## 1. Automated Verification Gate (Post-Final-Edit)

All checks executed sequentially inside `C:/Users/forrest/Repos/FFVII-Rebirth-Guide/` after the final remediation pass:

| Check | Command | Result |
| --- | --- | --- |
| TypeScript strict build check | `npm run typecheck` (`tsc -b`) | **PASS** (0 errors) |
| ESLint | `npm run lint` (`eslint .`) | **PASS** (0 errors, 0 warnings) |
| Unit tests | `npm test` (`vitest run`) | **PASS** — **45 / 45** tests passed across 3 files (`tests/storage.test.ts`, `tests/syncEngine.test.ts`, `tests/search.test.ts`) |
| Data & integrity audit | `npm run audit:data` | **PASS** — `1,191` labeled trackable IDs (`1,044` Guide Checklist + `147` isolated Play Log IDs); exact `CHRONOLOGICAL_STEP_IDS` (`1..32`) parity; all `18` walkthrough checklists cover 100% of catalogs; `169` World Intel, `6` Dates, `145` Cards, `108` Sim & Arena Bouts, `230` Bestiary dossiers (`0` `tacticalNotes` vs. `damageAffinities` conflicts), `68` Armor, `98` Accessories, `110` Transmuter Recipes, `109` Items & Materials, `25` Shops (`100%` recipe ingredient, `shopSources`, and bidirectional Bestiary loot closure); zero hygiene/jargon/import violations |
| Missables & spoiler audit | `npm run audit:missables` | **PASS** — `8/8` watchpoints & `61/61` achievements resolve cleanly; all Ch. 2/4/5/6/10/11/12/13/14 `warningBanner`s verified; June 2026 `Max Materia Levels` warning present; **0** unredacted spoiler leaks across all catalogs & `1,191` labels (including `Vincent`) |
| Search & spoiler parity audit | `npm run audit:search` | **PASS** — `1,721` indexed records (exact safe/full parity across `28` kinds), `14` Chapter Quick Jumps, **0 / 19** spoiler leaks under `spoilerSafe=true` (all `19/19` matched under `spoilerSafe=false`), `17/17` top-hit key queries accurate |
| Production build & SPA fallback | `npm run build` (`tsc -b && vite build` + `postbuild`) | **PASS** — `dist/index.html` + identical `dist/404.html`; strict `style-src 'self'` CSP; base-prefixed `/FFVII-Rebirth-Guide/favicon.svg` & `/FFVII-Rebirth-Guide/theme-init.js`; core entry chunk `137.33 kB` (`37.70 kB` gzip) with isolated lazy chunks for `firebase`, `enemyIntelBestiary`, `troveMinigamesSim`, `arsenalTransmuterShops`, `storyWalkthrough`, and `worldIntelAndJobs` |
| Dependency security audit | `npm audit --omit=dev` & `npm audit --audit-level=high` | **PASS** — **0 vulnerabilities** |

---

## 2. Real Headless Chromium QA (Production `vite preview` Build)

Verified across all three required viewports in both **Dark** (Gaia Cartographic Obsidian) and **Light** (Cartographic Parchment) themes against `http://127.0.0.1:4189/FFVII-Rebirth-Guide/`:

| Viewport | Theme & Surface | Overflow | Console / Page / Network Errors |
| --- | --- | --- | --- |
| **Desktop (`1440×900`)** | Dark & Light — Expedition Hub, Story Walkthrough (open inline Enemy Intel drawer & Ch. 4/9/10/11/12 chronological steps), World Intel (`0/169`) + Dates (`0/6`), Trove/Queen's Blood (`145`)/Play Log (`5/5` Strongest Bonds), Bestiary (`230` separated 4-field telemetry), Arsenal (`49/68/98/85/110/109/25` w/ pagination, clickable Bestiary drop & Shop jumps), Command Palette (`Ctrl+K`), Backup Modal, Cloud Sync Modal | **0 px** | **0 / 0 / 0** |
| **Tablet (`768×1024`)** | Light & Dark — Compact top bar, Expedition Hub, open `#atlas-expedition-drawer` overlay with focus ring & Escape close | **0 px** | **0 / 0 / 0** |
| **Mobile (`390×844`)** | Dark — Expedition Hub, open `#atlas-expedition-drawer` navigation to World Intel (`0/169`), horizontal scroll container for Gaia World Intel schematic | **0 px** | **0 / 0 / 0** |

### Interactive & Visual Checks Confirmed
- **Persistence:** Checking `step-01` persisted across full `page.reload()`.
- **Chronological Walkthrough & Bookmark Parity:** Verified live DOM step order for Ch. 9 (`step-15 → step-17 → step-16`), Ch. 10 (`step-19 → step-18`), Ch. 11 (`step-21 → step-20`), and Ch. 12 (`step-22 → step-24 → step-25 → step-23`). Bookmarking Ch. 10 `step-19` displayed **`Ch. 10, Step 18`** identically on both Walkthrough and Expedition Hub.
- **Spoiler-Safe Search & Deep-Link:** Command Palette (`Ctrl+K`) returned `0` options for `"Sephiroth Reborn"` under Spoiler-Safe ON, redacted `Vincent` across views, and deep-linked `"Lidrehl"` directly to `qb-097` (`Ramuh`, Ghost Square, Ch. 12) with `#qb-097` expanded into view.
- **Custom Inline SVGs Visually Inspected:** All three bespoke SVGs (`ChapterSelectFlowSvg`, `GaiaWorldIntelSvg`, `EndgameVrAndTroveSvg`) verified via PNG screenshots — zero text clipping, zero overlapping labels, crisp contrast in Dark & Light modes, and zero page overflow on mobile.
- **Visual Polish Fix Verified:** Confirmed `Plot spoiler` button inside `<h1>` renders cleanly with `tracking-normal` spacing after remediation.
- **Post-Remediation Regression & Backup Round-Trip Verification (All 7 Delta Findings):**
  - Verified `shop-25` (`The Dustbowl — Dead Silent & Max Volume`) tags `Elixir` under `Dead Silent (Weapon Shop)` and all 8 recovery items (including `Potion` & `Echo Mist`) under `Max Volume (Item Shop)`.
  - Verified single `Cloud` badge and `Lv. 9 base: ... · before weapon skills` pill on `#wpn-01`.
  - Verified intermediate `Load More` focus handoff to `#qb-041` (Queen's Blood) and `#ei-041` (Bestiary), `aria-labelledby="stop-01-title"` with single accessible checkbox name on `Stops & Caches`, and `Hide Completed` focus handoff from `#stop-01-check` to `#stop-02-check`.
  - Verified `Odd Jobs` drawer Gold Star badge (`0/5 · ★0/5` on `step-03`), Ch. 2 field sources (`NE bay island` / `Grasslands Port`), Ch. 10 `step-19` (`Vol. VI`, `Backbone Bracelet`), Ch. 11 `step-21` (cumulative `45`/`50` Chocograss, `Valkyrian Bangle`, `Cleansing Materia Earrings`), all `36` unfinished Odd Jobs remaining visible under narrowed shared scopes, `Ctrl+K` jump `"Hard Mode clear: Chapter 5"` auto-opening `Hard Mode chapter clears` and focusing `#hard-ch-05`, and `allowReveal` buttons on Ch. 14 inline pickups.
  - Verified genuine UI **Download Backup File → Reset All Progress → Restore Pasted Backup → full `page.reload()`** round-trip: downloaded JSON contained both `stop-01` and `hard-ch-05`, reset cleared state, paste-restore reported `"Restored 2 completed items"`, and both `#stop-01-check:checked` and `#hard-ch-05:checked` persisted in the live DOM after reload (`0` console/page/network errors, `0 px` overflow across `1440×900`, `768×1024`, and `390×844`).
