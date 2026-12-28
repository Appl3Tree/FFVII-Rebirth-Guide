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
- **Navigation Shell:** `lg+` **Persistent Left Cartographic Atlas Rail** (`280px` sticky sidebar with Compass crest, mini Play Log meter, `A0`–`A6` vertical nav, Chapter 1–14 index, and utility dock + slim `56px` search/telemetry strip) paired with `<lg` compact bar + focus-trapped right drawer.

---

## 2. Seven Bespoke Atlas Views

| Code | View (`ActiveView`) | Chunk Strategy | Purpose |
| --- | --- | --- | --- |
| `A0` | **Expedition Hub (`ExpeditionHubView`)** | Eager core | Live **1,044-ID Guide Checklist** (`1,043` PS5/PS5 Pro/PC/Xbox overall milestones; `983` Switch 2 guide milestones), 5-platform selector, 8 Critical Watchpoints tracker, `ChapterSelectAndHardModeSvg`, 14-chapter atlas grid, resume bookmark, and hub scratchpad. |
| `A1` | **Story Walkthrough (`StoryWalkthroughView`)** | Lazy | All 14 chapters (32 sequential steps) with **100% zero-redirect inline collapsible dossiers across all 18 `linked*Ids` categories** (lazy-mounted `<details>`) for Regional World Intel (`118`), Protorelics (`28`), Excavations (`10`), Moogles (`7`), Classified Intel (`6`), Odd Jobs (`36`), Ch. 12 Dates (`6`), Treasure Trove (`88`), Piano (`8`), Queen's Blood Cards (`145`), Manuscripts (`112`), Chadley VR (`56`), Shinra Manor VR (`8`), Musclehead Colosseum (`33`), Beast Battleground (`11`), Weapons (`49`), Enemy Intel (`230/230`), and Trophies (`61`) — plus Ch. 6/8/10/12 affinity/cutoff warnings and unfinished-item protection under `hideCompleted`. |
| `A2` | **World Intel, Odd Jobs & Dates (`WorldIntelAndJobsView`)** | Lazy | Regional Atlas across all 6 land regions + Meridian Ocean with **169/169 individually trackable World Intel** (`118` paginated Regional Intel sites: `4` Chocobo Intel, `32` Activation Towers, `32` Fiend Intel, `18` Divine Intel, `32` Lifesprings + `28` Protorelics + `10` Excavations / `29` Chips + `7` Moogle Emporiums + `6` Classified Bosses; plus `48` Chocobo Stops & `49` Caches summary), all `36` Odd Jobs, and **6 trackable Ch. 12 Date Companions (`date-01..06`)** alongside the Interactive Affinity & Gold Saucer Date Planner + `GaiaWorldIntelSvg`. |
| `A3` | **Trove, Minigames & VR Sim (`TroveAndSimView`)** | Lazy | All `88` Johnny's Treasure Trove items (`7-Star Hotel`, GP Exchange calculator `4,510 GP`), **All `8` Piano Songs** (exact A/S-rank cutoffs), dedicated **Queen's Blood (`145` individually trackable cards `qb-001..145` / `30` opponents / Rank 12, Lidrehl at Ghost Square)** tab, all 17 minigame rank cutoffs (incl. `20` Chocobo Races: 9 Grade III + 10 Grade II + Gold Cup), **`112` Manuscripts (`440 SP` → Weapon Lv. 9, Party Lv. 10 = `3,125` EXP)**, **`108` Combat Sim & Arena Bouts** (`56` Chadley VR + `8` Shinra Manor VR + `33` Musclehead Colosseum + `11` Beast Battleground), `19`-row Play Log matrix, and `EndgameVrAndTroveSvg`. |
| `A4` | **Enemy Intel Bestiary (`EnemyIntelBestiaryView`)** | Lazy | All **`230` Enemy Intel** records (`#001–#230`) with Assess tracking, **full separated combat telemetry** (Damage Affinities, Status Immunities, Assess / Pressure & Stagger, and Drops / Steal / Morph), region/boss/VR/trap filters, **7 Enemy Skill Materia** Biological Intel unlocks, Assess-trap alerts (`#26–28`, `#173/#175`), and spoiler-safe redaction. |
| `A5` | **Arsenal, Transmuter & Shops (`ArsenalTransmuterView`)** | Lazy (isolated via `bestiaryDropLookup.ts`) | All **`49` Weapons** (`7` × `7` heroes, trackable for *Well-Rounded*), complete **`68` Armor**, **`98` Accessories**, **`88` Materia** (`3` Elemental / `3` Magnify / `5` AP Up + `15` Summons), complete **`110` Item Transmuter Recipes** (all 6 in-game tabs & 33 Chips, paginated at `40`/page), complete **`109` Items & Crafting Materials** (`34` Consumables + `69` Materials + `4` Currencies + `2` Quest Crowns, 100% closed against every recipe ingredient & Bestiary loot with clickable Bestiary cross-links via zero-import `bestiaryDropLookup.ts`), and **`25` Concrete Shops** (Chadley, Moogle Emporium Ranks 1–7, Gold Saucer GP Exchange, Costa del Sol Provisions, Dustbowl Dead Silent, Regional Vendors & full 40-material Tack Shop stock). |
| `A6` | **Trophies & Editions (`TrophiesView`)** | Lazy | All **`61` Trophies / Achievements** (`1P / 1G / 5S / 54B`), 5-platform edition matrix (PS5 / PS5 Pro / Steam & Epic PC / Xbox Play Anywhere / Switch 2), Remake/INTERmission/Demo Save Bonuses, Patch `1.020`/`1.030`/`1.090` history, and June 2026 Streamlined Progression `Max Materia Levels` vs. `A Materia World` warning. |

---

## 3. Trackable Progress Contract (`1,191` IDs: `1,044` Guide Checklist + `147` Separate Play Log Checklists — 1:1 Lockstep with `firestore.rules`)

| Category | Prefix | Count |
| --- | --- | ---: |
| Story Walkthrough Steps | `step-01..32` | 32 |
| Odd Jobs (Side Quests) | `job-01..36` | 36 |
| Protorelic Phenomena | `proto-01..28` | 28 |
| Excavation Intel Dig Sites | `exc-01..10` | 10 |
| Moogle Emporium Intel | `mog-01..07` | 7 |
| Classified Intel Bosses | `cls-01..06` | 6 |
| Regional World Intel (`4` Chocobo, `32` Towers, `32` Fiend, `18` Divine, `32` Lifesprings) | `ci-*`, `twr-*`, `fnd-*`, `div-*`, `lsp-*` | 118 |
| Chapter 12 Date Companions | `date-01..06` | 6 |
| Johnny's Treasure Trove | `trove-01..88` | 88 |
| Piano Sheet Music | `piano-01..08` | 8 |
| Queen's Blood Cards (`85` Standard + `60` Legendary) | `qb-001..145` | 145 |
| Weapon Manuscripts (`Vol. I–XVI × 7`) | `ms-001..112` | 112 |
| Chadley Combat Simulator (Normal + Brutal + Legendary) | `vr-01..56` | 56 |
| Shinra Manor Combat Simulator | `sm-01..08` | 8 |
| Musclehead Colosseum Bouts (incl. *Send in the Clowns*) | `col-01..33` | 33 |
| Beast Battleground Bouts | `bb-01..11` | 11 |
| Party Weapons (`7 × 7` for *Well-Rounded*) | `wpn-01..49` | 49 |
| Enemy Intel Bestiary (`#001–#230` Assessed) | `ei-001..230` | 230 |
| Trophies / Achievements | `ach-01..61` | 61 |
| **Total Trackable IDs** | | **1,044** |

- The **Guide Checklist** excludes the `ach-01` Platinum wrapper from its overall total (`1,043` milestones on PS5/PS5 Pro/PC/Xbox; `983` on Nintendo Switch 2).
- **Separate Play Log Checklists (`147` IDs, excluded from Guide Checklist denominator):** `stop-01..48` (`48` Chocobo Stops), `cache-01..49` (`49` Treasure Caches / `113` chests), `perfect-job-01..36` (`36` Gold-Star Odd Jobs), and `hard-ch-01..14` (`14` Hard Mode chapter clears) share the existing `checked` map (`1,191 <= 1,200` Firestore key cap). Confirm `5/5` Strongest Bonds and `108/108` Combat Objectives & Hard Mode Minigames in the in-game Play Log.
- `firestore.rules`: standalone fail-closed rules for `/users/{userId}/guides/ff7-rebirth` (`schemaVersion == 2`, `c.size() <= 1200`, `joined.size() <= 39600`, `10` allowlisted note keys, `8` allowlisted watchpoints, `activeChapter` `1..14`, `routeBookmark` matching `^ch-(?:[1-9]|1[0-4]):[a-z0-9-]{1,80}$`, `5` platforms `['ps5', 'pc', 'xbox', 'switch2', 'ps5pro']`, `6` scopes).
- Inherits ALL hardened Wave 7 & Wave 8 security/sync invariants: `SEC-01` generation-scoped `writeInFlightGen` + `activeDrainPromise` serialization, `SEC-02` required `generation` on import/reset, `SEC-03` `BackupModal` unmount/per-op session guards, `SEC-04` `hasLocalDataToPreserve()`, `P1-1` no pre-conflict `persistSyncMeta`, cross-tab conflict `applyExternalSyncMeta` guard, `persistLocal`-before-`finishGuestMigration`, field-by-field `mergePreferencesWithBase`, offline sign-out `lastSyncedBase` retention, strict `style-src 'self'` CSP, and `theme-init.js` pre-paint bootstrap.
