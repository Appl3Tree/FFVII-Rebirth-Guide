# Final Fantasy VII Rebirth — Bespoke Design & Engineering Specification

**Repository:** `FFVII-Rebirth-Guide`
**`VITE_GUIDE_SLUG`:** `ff7-rebirth`
**Vite Base Path:** `/FFVII-Rebirth-Guide/`
**Target Editions (Verified Through Dec 2026):** PlayStation 5 & PS5 Pro (`61` Trophies: 1P / 1G / 5S / 54B) · Steam & Epic PC (`61` Achievements) · Xbox Series X|S & Xbox on PC Play Anywhere (`61` Achievements / `1,000G`, launched June 3, 2026) · Nintendo Switch 2 (launched June 3, 2026, Play Log 100%).

---

## 1. Bespoke Visual Identity — Gaia Planetology & Chadley World Intel Field Atlas

Completely distinct from `FFVII-Remake-Guide`'s sharp Midgar industrial slate HUD:
- **Atmosphere:** Open-world **Gaia Expedition Field Atlas & Lifestream Cartography** — rounded cartographic plates (`10px` radius), compass-rose crest (`GaiaCompassSvg`), Lifestream Emerald primary accents, Meridian Ocean Cerulean World Intel markers, Protorelic/Chocobo Gold cutoffs, Queen's Blood Crimson warnings, and Folio Planetology Violet.
- **Themes:**
  - **Dark Default (`Deep Lifestream Canopy / Nibel Dusk`):** `#07100e` ground, `#0f1b18` atlas plates, `#152521` elevated surfaces, `#ecf5f1` crisp ivory-mint text, `#10b981` Lifestream Emerald accents, opaque `--accent-*-soft` pills (zero nested alpha washout, zero `backdrop-filter`).
  - **Light Mode (`Sun-Washed Gaia Cartography Parchment`):** `#ede9df` parchment ground, `#faf8f2` map sheets, `#14211b` forest ink, `#047857` deep emerald — with zero dark-flash reload via same-origin external `public/theme-init.js`.
- **Typography:** **`Space Grotesk`** (`font-atlas`) for cartographic display headers + **`Plus Jakarta Sans`** (`font-sans`) for crisp expedition prose + **`JetBrains Mono`** (`font-mono`) for region totals, scores, SP/AP, and item counts — bundled locally via `@fontsource/*`.
- **Navigation Shell:** Top Expedition Masthead + **7-Section Atlas Pill Nav (`A0`–`A6`)** + **Quick Regional Atlas Bar** on World Intel & Walkthrough views + `<lg` focus-trapped Expedition Drawer.

---

## 2. Seven Bespoke Atlas Views

| Code | View (`ActiveView`) | Chunk Strategy | Purpose |
| --- | --- | --- | --- |
| `A0` | **Expedition Hub (`ExpeditionHubView`)** | Eager core | Live 731-ID Play Log telemetry, 5-platform selector, 8 Critical Watchpoints tracker, `ChapterSelectAndHardModeSvg`, 14-chapter atlas grid, resume bookmark, and hub scratchpad. |
| `A1` | **Story Walkthrough (`StoryWalkthroughView`)** | Lazy | All 14 chapters (32 sequential steps) with **100% zero-redirect inline collapsible dossiers** (lazy-mounted `<details>`) for Odd Jobs, Protorelics, Excavations, Moogles, Classified Intel, Treasure Trove, Piano, Manuscripts, Chadley VR, Shinra Manor VR, Weapons, Enemies (`230/230` inline!), and Trophies — plus Ch. 6/8/10/12 affinity/cutoff warnings. |
| `A2` | **World Intel, Odd Jobs & Dates (`WorldIntelAndJobsView`)** | Lazy | Regional Atlas across all 6 land regions + Meridian Ocean (`169/169` World Intel summary matrix, `28` Protorelics, `10` Excavations / `29` Transmuter Chips, `7` Moogle Emporiums, `6` Classified Bosses, `48` Chocobo Stops, `49` Caches), all `36` Odd Jobs (with Hard Mode Manuscript drops), and an **Interactive Affinity & Gold Saucer Date Planner** + `GaiaWorldIntelSvg`. |
| `A3` | **Trove, Minigames & VR Sim (`TroveAndSimView`)** | Lazy | All `88` Johnny's Treasure Trove items (`7-Star Hotel`, GP Exchange calculator `4,510 GP`), **All `8` Piano Songs** (exact A/S-rank cutoffs), **Queen's Blood (`145` cards / `30` opponents / Rank 12)**, all regional/Gold Saucer minigame rank cutoffs (incl. `20` Chocobo Races: 9 Grade III + 10 Grade II + Gold Cup), **`112` Manuscripts (`440 SP` → Weapon Lv. 9, Party Lv. 10 = `3,125` EXP)**, **`56` Chadley VR Bouts (`41` Normal + `6` Brutal + `9` Legendary)** + `8` Shinra Manor VR, `19`-row Play Log matrix, and `EndgameVrAndTroveSvg`. |
| `A4` | **Enemy Intel Bestiary (`EnemyIntelBestiaryView`)** | Lazy | All **`230` Enemy Intel** records (`#001–#230`) with Assess tracking, region/boss/VR/trap filters, **7 Enemy Skill Materia** Biological Intel unlocks, Assess-trap alerts (`#26–28`, `#173/#175`), and spoiler-safe redaction. |
| `A5` | **Arsenal, Transmuter & Shops (`ArsenalTransmuterView`)** | Lazy (isolated via `bestiaryDropLookup.ts`) | All **`49` Weapons** (`7` × `7` heroes, trackable for *Well-Rounded*), key Armor & Accessories (Genji Gear, Enhanced Expeditionary Medal, Corsair's Compass, Ribbon, Götterdämmerung), Materia (strictly limited `3` Elemental / `3` Magnify / `5` AP Up + `15` Summons), **Item Transmuter (Craftsmanship Lv. 1–17, Excavation Chips, Genji Recipes)**, Consumables (with clickable Bestiary cross-links via tiny `bestiaryDropLookup.ts`), and Concrete Shops (Chadley Materia Development, Moogle Emporium Ranks 1–7, Gold Saucer GP Exchange, Regional Vendors). |
| `A6` | **Trophies & Editions (`TrophiesView`)** | Lazy | All **`61` Trophies / Achievements** (`1P / 1G / 5S / 54B`), 5-platform edition matrix (PS5 / PS5 Pro / Steam & Epic PC / Xbox Play Anywhere / Switch 2), Remake/INTERmission/Demo Save Bonuses, Patch `1.020`/`1.030`/`1.090` history, and June 2026 Streamlined Progression `Max Materia Levels` vs. `A Materia World` warning. |

---

## 3. Trackable Progress Contract (`731` IDs — 1:1 Lockstep with `firestore.rules`)

| Category | Prefix | Count |
| --- | --- | ---: |
| Story Walkthrough Steps | `step-01..32` | 32 |
| Odd Jobs (Side Quests) | `job-01..36` | 36 |
| Protorelic Phenomena | `proto-01..28` | 28 |
| Excavation Intel Dig Sites | `exc-01..10` | 10 |
| Moogle Emporium Intel | `mog-01..07` | 7 |
| Classified Intel Bosses | `cls-01..06` | 6 |
| Johnny's Treasure Trove | `trove-01..88` | 88 |
| Piano Sheet Music | `piano-01..08` | 8 |
| Weapon Manuscripts (`Vol. I–XVI × 7`) | `ms-001..112` | 112 |
| Chadley Combat Simulator (Normal + Brutal + Legendary) | `vr-01..56` | 56 |
| Shinra Manor Combat Simulator | `sm-01..08` | 8 |
| Party Weapons (`7 × 7` for *Well-Rounded*) | `wpn-01..49` | 49 |
| Enemy Intel Bestiary (`#001–#230` Assessed) | `ei-001..230` | 230 |
| Trophies / Achievements | `ach-01..61` | 61 |
| **Total Trackable IDs** | | **731** |

- `firestore.rules`: standalone fail-closed rules for `/users/{userId}/guides/ff7-rebirth` (`schemaVersion == 2`, `c.size() <= 800`, `joined.size() <= 26000`, `10` allowlisted note keys, `8` allowlisted watchpoints, `activeChapter` `1..14`, `routeBookmark` matching `^ch-(?:[1-9]|1[0-4]):[a-z0-9-]{1,80}$`, `5` platforms `['ps5', 'pc', 'xbox', 'switch2', 'ps5pro']`, `6` scopes).
- Inherits ALL hardened Wave 7 & Wave 8 security/sync invariants: `SEC-01` generation-scoped `writeInFlightGen` + `activeDrainPromise` serialization, `SEC-02` required `generation` on import/reset, `SEC-03` `BackupModal` unmount/per-op session guards, `SEC-04` `hasLocalDataToPreserve()`, `P1-1` no pre-conflict `persistSyncMeta`, cross-tab conflict `applyExternalSyncMeta` guard, `persistLocal`-before-`finishGuestMigration`, field-by-field `mergePreferencesWithBase`, offline sign-out `lastSyncedBase` retention, strict `style-src 'self'` CSP, and `theme-init.js` pre-paint bootstrap.
