# Final Fantasy VII Rebirth — 6-Persona Independent Multi-Pass Review & Remediation Log

The six specialist passes were performed by independent read-only reviewers. The tables below record the findings and remediation changes for that build. They do not certify the subsequent catalog and walkthrough expansion. The final build still requires integrated tests, content and placement audits, and open-state Chromium QA.

---

## Summary Matrix

| Pass | Specialist Role | Critical | High | Medium | Low |
| --- | --- | --- | --- | --- | --- |
| Pass 1 | Senior Full-Stack Developer | 0 | 1 | 3 | 4 |
| Pass 2 | Principal UI/UX Designer | 0 | 2 | 3 | 2 |
| Pass 3 | Veteran FFVII Rebirth 100% Completionist & Fact-Checker | 0 | 4 | 4 | 1 |
| Pass 4 | Application Security Engineer (`security-reviewer`) | 0 | 0 | 2 | 5 |
| Pass 5 | Performance Engineer | 0 | 0 | 1 | 1 |
| Pass 6 | QA & Accessibility Engineer | 0 | 3 | 4 | 2 |
| **Total** | **All 6 Specialist Passes** | **0** | **10** | **17** | **15** |

### Release coverage findings

- **High — Route coverage:** A reference ID appearing on some step does not prove it appears before the relevant pickup or encounter. Verify first availability, branch gates, and chapter exits independently of catalog counts.
- **High — Reference coverage:** Enemy names are not a complete bestiary, and key gear alone is not a complete equipment and shop reference. Verify the expanded catalogs against independent sources before release.
- **Medium — Progress semantics:** The Guide Checklist and the in-game Play Log measure different things. Do not equate the aggregate to the Play Log, or infer repaired stops, cleared caches, perfect quest ranks, or Hard chapter clears from completed walkthrough steps.

---

## Pass 1 — Senior Full-Stack Developer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 1.1 | High | `src/components/ui/ScratchpadBox.tsx` | `pagehide` / `visibilitychange` listeners ran *after* `GuideProgressProvider`'s flush listener, skipping immediate cloud drain for active keystrokes. | Registered `ScratchpadBox` `pagehide` & `visibilitychange` listeners in capture phase (`true`) and guarded dirty mid-keystroke drafts against cross-tab clobber. |
| 1.2 | Medium | `src/lib/syncEngine.ts` | `retrySync()` bypassed `awaitingDrainGen` same-UID drain serialization. | Guarded `awaitingDrainGen` in both `loadCloud()` and `retrySync()`; added regression test. |
| 1.3 | Medium | `src/components/ui/ViewBoundary.tsx`, `src/App.tsx` | Leaving an errored lazy view tab without clicking "Try Again" left the rejected `React.lazy` promise cached; no `vite:preloadError` stale-deploy recovery. | Added `componentWillUnmount` retry reset in `ViewBoundary` and one-shot `sessionStorage`-guarded `vite:preloadError` recovery listener in `App.tsx`. |
| 1.4 | Medium | `src/components/ui/BackupModal.tsx`, `src/hooks/useGuideProgress.tsx` | `BackupModal` cleared `pasteText` and showed green success even when `localStorage` failed to persist. | Returned `persisted: boolean` from `applyUserMutation`, `importBackup`, and `resetProgress`; kept `pasteText` and surfaced storage error when `persisted === false`. |
| 1.5 | Low | `src/components/ui/ModalShell.tsx`, `src/components/ui/scrollLock.ts` | Co-exporting `lockBodyScroll` triggered ESLint `react-refresh/only-export-components` warning. | Extracted `lockBodyScroll` into `src/components/ui/scrollLock.ts` (0 ESLint warnings repo-wide). |
| 1.6 | Low | `src/components/views/TroveAndSimView.tsx` | `pendingNav` effect depended on `checkedForHide` instead of `hideStateRef`. | Added `hideStateRef` snapshot and narrowed `pendingNav` deps to `[onConsumeNav, pendingNav]`. |
| 1.7 | Low | `src/data/trophiesAndEditions.ts`, `src/components/views/ArsenalTransmuterView.tsx`, `src/App.tsx` | Five achievements lacked sub-tab `targetAnchorId`s; desktop rail hardcoded `'Synced'`. | Added exact sub-tab anchors (`arsenal-panel-materia`, `shop-01`, `qb-summary`, `trove-panel-manuscripts`), updated `ArsenalTransmuterView` & `TrophiesView`, and made desktop rail sync status-aware. |
| 1.8 | Low | `src/components/ui/SyncConflictModal.tsx`, `src/components/views/TroveAndSimView.tsx` | Conflict modal overstated lossless 4,000-char / 3-way merge; `'queens-blood-notes'` was unmounted. | Updated merge copy accurately and bound `'queens-blood-notes'` on `TroveAndSimView`'s `minigames` tab. |

---

## Pass 2 — Principal UI/UX Designer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 2.1 | High | `src/components/ui/BackupModal.tsx`, `src/index.css` | Dark-mode `Confirm Reset` used hardcoded `text-white` on `#f43f5e` (`3.67:1` < `4.5:1` AA). | Added `--accent-crimson-ink` (`#ffffff` Light / `#1c0409` Dark) and `.atlas-btn-danger` (`> 6:1` AA in both themes). |
| 2.2 | High | `src/App.tsx` | Desktop `lg+` rail Sync dock button always displayed green `"Synced"` even during errors/conflicts/saving. | Rendered live status-aware label & semantic icon color (`Paused`/`Resolve`/`Saving…`/`Synced`). |
| 2.3 | Medium | All 7 views under `src/components/views/` | Inconsistent `A0`–`A6` masthead kicker styling across views. | Unified all 7 views on one consistent `A#` badge pill + `Atlas # · …` masthead kicker. |
| 2.4 | Medium | `src/components/views/TroveAndSimView.tsx` | Masthead `lg:flex-row` + `lg:w-[460px]` crowded `<h1>` between `1024px–1180px`. | Switched split to `xl:flex-row` with `min-w-0 flex-1` and `xl:w-[440px]`. |
| 2.5 | Medium | `GaiaWorldIntelSvg.tsx`, `EndgameVrAndTroveSvg.tsx` | Meridian Ocean header rect had bottom rounded corners above horizontal divider; top-right Trophy pill had tight padding. | Replaced Meridian header with top-only rounded `<path>` and widened Trophy badge to `width="240"`. |
| 2.6 | Low | `src/components/views/TroveAndSimView.tsx` | Exposed `Combat Simulator ${bout.id}` in spoiler toggle label and engineering phrase `"(zero slack)"`. | Switched to spoiler-safe bout title and `"(exact 100% total)"`. |
| 2.7 | Low | `docs/SPEC.md` | Line 18 still described an older horizontal masthead shell. | Updated `docs/SPEC.md` to document the shipped `lg+` Persistent Left Cartographic Atlas Rail + `<lg` compact bar & drawer. |

---

## Pass 3 — Veteran FFVII Rebirth 100% Completionist & Fact-Checker Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 3.1 | High | `TroveAndSimView.tsx`, `entryBodies.tsx`, `spoiler.ts`, `troveMinigamesSim.ts`, `chapterMeta.ts`, `storyWalkthrough.ts`, `search.ts`, `progressLabels.ts` | `One-Winged Angel` (Piano #8), QB Rank 10 `Vincent`, Cait Sith's Ch. 13 absence, `Ancient Temple`, `Sleeping Forest`, `stolen Keystone`, `Tseng`/`Reno`/`Elena & Rude`, and `Forgotten Specimen` leaked under `spoilerSafe: true`. | Added `spoilerSafeTitle` on `PianoSongEntry`, `spoilerSafeBoss` on QB Rank 10, expanded `SPOILER_REPLACEMENTS`, wrapped Piano & Trove banner in `<SpoilerText>` / `<SpoilerRevealTitle>`, reworded Ch. 13 party-availability notes, and enforced all terms in `audit:missables`, `audit:search`, and `tests/search.test.ts`. |
| 3.2 | High | `src/data/worldIntelAndJobs.ts` | All 6 `CLASSIFIED_INTEL` entries listed Hard Mode-only Genji drops as `normalDrop`, and Corel/Cosmo Lifespring unlocks listed `4` instead of `6`. | Corrected all 6 `normalDrop` fields to exact Normal drops (documenting Hard Mode Genji drops alongside Hard Manuscripts) and fixed `cls-01` (`4 of 6`), `cls-03` (`all 6`), and `cls-05` (`all 6`). |
| 3.3 | High | `src/data/worldIntelAndJobs.ts`, `src/data/arsenalTransmuterShops.ts` | Five Odd Jobs (`job-02`, `job-12`, `job-23`, `job-26`, `job-27`) had inaccurate clients or Gold-Star tips, and `rec-23` (*Legendary Bait*) cited *Beneath Still Waters* instead of *Trouble in Paradise*. | Corrected all 5 Odd Job clients/Gold-Star objectives (Mayor of Kalm / 3 Sheet Metal + 5 Nails; Three Fashionistas / Pirate's Rampage + Run Wild + Barnaclaws + Giant Shell; Cosmo Watchman / northern basin Gi Spectres; Beck's Business / Hell Rider ambush; Priscilla at Dolphin Cove) and fixed `rec-23.chipSource`. |
| 3.4 | High | `src/data/arsenalTransmuterShops.ts` | `Draconic Ring` & `Enhanced Draconic Ring` had fabricated MP/STR effects; `Lucky Amulet` overstated its flat `+10 Luck`. | Corrected to exact in-game effects (Limit Gauge charge on block / `+5% Max HP` + Limit charge on block / `Increases Luck by +10`). |
| 3.5 | Medium | `trophiesAndEditions.ts`, `storyWalkthrough.ts`, `EndgameVrAndTroveSvg.tsx` | Claimed Folios unlock Level 2 & Level 3 Limit Breaks (Level 1–2 are unlocked by default; only Level 3 Limit Breaks are in Folios). | Updated all 3 files to **all 7 Folio Level 3 Limit Break nodes** (noting Lv. 1–2 default unlock). |
| 3.6 | Medium | `troveMinigamesSim.ts`, `storyWalkthrough.ts` | Queen's Blood used non-canonical rank titles (initial Pass 3 note briefly misattributed Rank 9 boss `Lidrehl` to Gongaga Village). | Replaced all 12 titles with exact official in-game Queen's Blood ranks; subsequently verified & corrected `Lidrehl` (`#097 Ramuh`) back to **Ghost Square (Gold Saucer, Ch. 12+)** during release-gate reconciliation. |
| 3.7 | Medium | `src/data/arsenalTransmuterShops.ts` | `shop-08` (Moogle Emporium) Rank 6 omitted Aerith's `Telluric Scriptures Vol. IV` (13 of 14 books). | Added `Telluric Scriptures Vol. IV (Aerith)` to Rank 6 (`14` books = `84 Medals`). |
| 3.8 | Medium | `src/data/troveMinigamesSim.ts` | `vr-54` (*Cait Sith vs. The Abominable*) mentioned `Ironclad`, which does not appear in that bout. | Corrected to actual Round 3–5 foes (`Reapertail`, `Suevite Disgorgon`, `Mindflayer`). |
| 3.9 | Low | `troveMinigamesSim.ts`, `arsenalTransmuterShops.ts`, `trophiesAndEditions.ts`, `docs/CONTENT_VERIFICATION.md` | `Bad Breath` vs `Rancid Breath` on `vr-40`, `Plains Stalker` typo on `vr-08`, hedged Junon VR Materia slashes, Chapter Select *Retain* wording, PS5 Pro Nov 7 launch date. | Fixed all 5 polish items verbatim. |

---

## Pass 4 — Application Security Engineer (`security-reviewer`) Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 4.1 | Medium | `src/lib/syncEngine.ts` | `SEC-01` same-UID drain serialization bypassed if `retrySync()` fired during `awaitingDrainGen`. | Guarded `awaitingDrainGen` in `loadCloud()` and `retrySync()`; added regression test. |
| 4.2 | Medium | `src/lib/syncEngine.ts` | Cross-tab `applyExternalStorageState()` could regress `lastSyncedCloudHash` from stale `localStorage` `SyncMeta` during a `concurrent-write` conflict. | Added monotonic `syncVersion` / pre-conflict meta snapshot guard preventing stale `SyncMeta` from dismissing active conflicts; added regression test. |
| 4.3 | Low | `src/components/ui/BackupModal.tsx` | `handleCopy` lacked `sessionRef`/`busy` guard; `!open` didn't reset `busy`/`pasteText`; `URL.revokeObjectURL` outside `try/finally`. | Hardened `handleCopy`, `useEffect` reset, button `disabled={busy}`, and `try/finally` around `URL.revokeObjectURL`. |
| 4.4 | Low | `src/hooks/useGuideProgress.tsx`, `AuthSyncModal.tsx` | `signOut()` resolved silently on `startGen` mismatch (causing false `"Signed out cleanly"` notice) and cleared `AUTH_HINT_KEY` unconditionally. | Returned `boolean` from `signOut()`, gated UI notice, and checked `!svc.auth.currentUser` before clearing `AUTH_HINT_KEY`. |
| 4.5 | Low | `src/lib/storage.ts`, `ScratchpadBox.tsx` | `sanitizeNoteText()` & `ScratchpadBox` used raw `.slice(0, 4000)` without surrogate-pair protection. | Exported and applied `safeSlice()` across both callsites; added unit test. |
| 4.6 | Low | `src/lib/syncEngine.ts` | `loadCloud()` `!cloudState` branch ignored `persistedMeta`, silently recreating remotely deleted cloud documents on reload. | Inspected `persistedMeta.lastSyncedCloudHash` to adopt clean deletion or raise conflict on local edits; added regression test. |
| 4.7 | Low | `vite.config.ts` | Untrimmed Firebase env vars for CSP gating and raw replacement string in `html.replace`. | Trimmed env checks and switched to `html.replace('__CSP__', () => csp)`. |

---

## Pass 5 — Performance Engineer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 5.1 | Medium | `TroveAndSimView.tsx`, `WorldIntelAndJobsView.tsx`, `StoryWalkthroughView.tsx` | Generic unmemoized card wrappers re-reconciled all visible cards on every checkbox toggle. | Wrapped `IntelDossier`, `StepCard`, and typed row cards (`TroveCard`, `PianoCard`, `ManuscriptCard`, `SimBoutCard`, `OddJobCard`, etc.) in `React.memo` with primitive `checked: boolean` props. |
| 5.2 | Low | `StoryWalkthroughView.tsx` | Noted static catalog imports for inline drawers (~`84 kB` gzip loaded on Walkthrough visit; entry chunk unaffected at `34.8 kB` gzip). | Retained deterministic zero-latency inline drawer expansion while keeping entry chunk `<= 36 kB` gzip and `ArsenalTransmuterView` strictly isolated from `enemyIntelBestiary`. |

---

## Pass 6 — QA & Accessibility Engineer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 6.1 | High | `src/components/ui/BackupModal.tsx` | `Confirm Reset` contrast failure (`3.67:1`) and focus dropped to `document.body` on confirm-toggle unmount. | Applied `.atlas-btn-danger` (`> 6:1` AA) and wired focus handoff refs between `Reset All Progress` and `Cancel`. |
| 6.2 | High | `SpoilerText.tsx`, `StoryWalkthroughView.tsx`, `TroveAndSimView.tsx`, `App.tsx` | WCAG 2.5.3 Label-in-Name mismatches on mutating toggle labels and desktop search/sync buttons. | Aligned visible text & `aria-label` prefixes across all toggles, search bar, and desktop rail Sync button. |
| 6.3 | High | `src/components/ui/AuthSyncModal.tsx` | Static `aria-controls="auth-panel"` on inactive tabs; keyboard tab switching retained stale error/notice; sign-in form unmount dropped focus. | Scoped `aria-controls={selected ? 'auth-panel' : undefined}`, unified `selectAuthTab`, and focused `Sign Out` button on sign-in transition. |
| 6.4 | Medium | `src/App.tsx` | Mobile drawer trigger exposed dangling `aria-controls="atlas-expedition-drawer"` while closed. | Guarded `aria-controls={effectiveOverlay === 'drawer' ? 'atlas-expedition-drawer' : undefined}` + `aria-haspopup="dialog"`. |
| 6.5 | Medium | `src/components/ui/CommandPalette.tsx` | Combobox intercepted `Home`/`End` text-caret keys and lacked live status announcement for result counts/empty state. | Removed `Home`/`End` interception and added `role="status" aria-live="polite"`. |
| 6.6 | Medium | `src/App.tsx` | Focus restoration race between `ModalShell` cleanup & `inert` removal; in-view navigation without anchor dropped focus to `body`. | Centralized overlay focus restoration in `App.tsx` and moved focus to `mainRef` when in-view buttons switch views without an anchor. |
| 6.7 | Medium | `src/components/views/TroveAndSimView.tsx` | Horizontally scrollable Queen's Blood table lacked keyboard-focusable scroll region. | Added `role="region" aria-label="Queen's Blood rank milestones table" tabIndex={0}`. |
| 6.8–6.9 | Low | `WorldIntelAndJobsView.tsx`, `TroveAndSimView.tsx`, `CommandPalette.tsx` | `dates` tabpanel `tabIndex`, Play Log `<h2>` → `<h3>` subsection hierarchy, hover `scrollIntoView` drift. | Added `tabIndex={0}` on `dates` panel, switched Play Log subsections to `<h3>`, and gated listbox `scrollIntoView` to keyboard navigation only. |

---

## Release-Gate Delta Independent Review & Remediation (Post-Expansion Certification)

After expanding the guide to **1,044** trackable IDs (`169/169` World Intel, `6` Ch. 12 Dates, `145` Queen's Blood Cards, `44` Arena Bouts, `230` separated Bestiary dossiers, `68` Armor, `98` Accessories, chronological 32-step walkthrough, and `ff7-rebirth` cloud-sync slug pinning), two independent read-only reviewers (`reviewer` covering Full-Stack/UX/Completionist/Perf/A11y and `security-reviewer` covering Auth/CSP/Rules/CI) audited the release build. **0 Critical, 0 High, 6 Medium, 6 Low** findings were reported (plus 1 visual QA catch) — all resolved before final verification:

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| R.1 | Medium | `ExpeditionHubView.tsx`, `progressIds.ts`, `audit-data.mjs` | Hub bookmark displayed `ALL_STEP_IDS.indexOf(stepId) + 1`, disagreeing with chronological `step.order` on reordered Ch. 9–12 steps. | Added zero-import `CHRONOLOGICAL_STEP_IDS` & `STEP_ORDER_BY_ID` in `progressIds.ts` (asserted in `audit-data.mjs`) and switched Hub resume display to `STEP_ORDER_BY_ID`. |
| R.2 | Medium | `src/data/storyWalkthrough.ts` | Ch. 4 `step-06` referenced post-Inn Crow's Nest before `step-07`'s *Terror of the Deep* & Inn night. | Placed Under Junon arrival, *Terror of the Deep* (`#211`), and Inn night (`Empress's Scepter`) at the start of `step-06` ahead of Crow's Nest / 24/24 Intel, leaving `step-07` cleanly as Upper Junon & Parade. |
| R.3 | Medium | `src/data/storyWalkthrough.ts` | Queen's Blood prerequisite `qb-097` (Lidrehl) was linked in `step-23` instead of `step-22` ahead of `qb-144`/`qb-145`. | Moved `'qb-097'` into `step-22.linkedQbCardIds` right before `'qb-144'` and removed duplicate Lidrehl prose from `step-23`. |
| R.4 | Medium | `src/data/storyWalkthrough.ts` | Ch. 8 Date prose contradicted `DATE_AND_LOVELESS_RULES.chapter8Date`. | Aligned `step-13` to exact game rule: Tifa, Aerith, or Yuffie tours if leading; Barret/Red XIII lead or low scores tour solo (Red XIII joins Battle Square). |
| R.5 | Medium | `src/lib/spoiler.ts`, `audit-missables.mjs`, `audit-search.mjs`, `tests/search.test.ts` | `Vincent` was masked in `date-06`/`qb-094`/QB Rank 10 `spoilerSafeName` but lacked a global `SPOILER_REPLACEMENTS` rule, leaking in adjacent Date/Play Log/Walkthrough text. | Added `Vincent` redaction rules (`Manor Secret Ally`) in `spoiler.ts` and enforced `'Vincent'` across `audit:missables`, `audit:search`, and `tests/search.test.ts`. |
| R.6 | Medium | `src/data/enemyIntelBestiary.ts` | `#176 Cacneo` advised Stop (immune) and `#191 Roche` omitted `(Ch. 4 only)` Fire qualification. | Reconciled `ei-176` (counterattack / Windstorm / Stun) and `ei-191` (`Weak to Fire in Ch. 4; no weakness in Ch. 11`). |
| R.7 | Low | `src/data/enemyIntelBestiary.ts` | 8 entries still had generic "exploit elemental weakness via Assess" `tacticalNotes` (and `#186 Amalgam` omitted burning kill condition). | Replaced all 8 with exact verified weaknesses and mechanics (`#020`, `#021`, `#035`, `#071`, `#072`, `#186`, `#187`, `#203`). |
| R.8 | Low | `src/data/storyWalkthrough.ts` | Grangalan spawn-chain (`ei-101..103`) warning/IDs sat on post-reactor `step-16` instead of first-encounter `step-17`. | Moved `ei-101..103` and spawn-chain alert onto `step-17` (Gongaga Reactor B3 Control Room). |
| R.9 | Low | `src/data/troveMinigamesSim.ts` | `mg-glide-chocobo` wrote `Shield Materia Earrings`, `sm-08` omitted `Subversion Materia Earrings`, and `qb-106` cited Ch. 12 for Gilgamesh Island. | Corrected to `Barrier Materia Earrings`, added `Subversion Materia Earrings` to `sm-08`, and aligned `qb-106` to `Ch. 13+`. |
| R.10 | Low | `WorldIntelAndJobsView.tsx`, `ArsenalTransmuterView.tsx` | Final-page pagination click unmounted the Load More button without handing keyboard focus forward. | Moved focus to the first newly revealed card on final-page expansion. |
| R.11 | Low | `firestore.rules`, `tests/storage.test.ts`, `docs/SPEC.md` | Security reviewer noted `joined.size() <= 38000` was 1,599 bytes below theoretical `1200 × 33 - 1 = 39,599`. | Raised `joined.size() <= 39600` across `firestore.rules`, `tests/storage.test.ts`, and `docs/SPEC.md`. |
| R.12 | Low | `src/components/ui/SpoilerText.tsx` | Visual QA caught `<h1>`'s `tracking-tight` compressing `"Plot spoiler"` inside `SpoilerRevealTitle` buttons. | Added explicit `tracking-normal` to the `SpoilerRevealTitle` toggle button. |

---

## Final Release-Delta Review (`RebirthDeltaReview`) & Remediation (`1,191`-ID Play Log + Full Catalog Build)

After expanding tracking to `1,191` labeled IDs (`1,044` Guide Checklist + `147` isolated Play Log IDs: `48` Stops, `49` Caches, `36` Gold Stars, `14` Hard Clears) and adding `49` Lv. 9 weapon detail sheets and inline `Stops & Caches` / `Materia, Armor & Accessories` drawers, an independent read-only delta review reported **3 Priority-1** and **4 Priority-2** findings — all **7** resolved and verified in live Chromium:

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| D.1 | High | `src/data/arsenalTransmuterShops.ts` | `shop-25` conflated Dustbowl weapon vendor `Dead Silent` (Elixir Limit 1) with `Max Volume` item stock and omitted `Potion`/`Echo Mist`. | Renamed `shop-25` to `The Dustbowl — Dead Silent & Max Volume`, tagged `Elixir` under `Dead Silent (Weapon Shop)`, added `Potion` (`50 Gil`) & `Echo Mist` (`100 Gil`) and tagged all 8 recovery items under `Max Volume (Item Shop)`, and updated matching `ITEMS[].shopSources`. |
| D.2 | High | `src/data/storyWalkthrough.ts` | Moving `job-20`/`ci-03`/Cosmo sites onto `step-19` left `ms-070` & `arm-33` on `step-18`, omitted `'world-intel'` from `step-19.scopes`, and kept `30/30` / `#20–#23` text on `step-18`. | Moved `ms-070` & `arm-33` onto `step-19`, added `'world-intel'` to `step-19.scopes`, and updated `step-18` to `29/30 Remaining` & Odd Jobs `#21–#23`. |
| D.3 | High | `src/data/storyWalkthrough.ts` | `step-21` linked `acc-08` instead of `acc-11`, left `arm-37` on `step-20`, duplicated `mat-05`/`arm-35`, omitted `'world-intel'`, and wrote `"Trade 45 ... and 50"` instead of cumulative Chocograss totals. | Set `step-21.refAccessoryIds` to `['acc-80', 'acc-59', 'acc-11']`, moved `arm-37` to `step-21`, removed duplicates on `step-20`, added `'world-intel'` to `step-21.scopes`, and clarified `"Collect 45 total Chocograss ... and all 50"`. |
| D.4 | Medium | `StoryWalkthroughView.tsx`, `arsenalTransmuterShops.ts`, `storyWalkthrough.ts` | `ReferencePickupsList` omitted `allowReveal` on `<SpoilerText>`; `mat-68`/`mat-69` omitted Ch. 2 Grasslands field pickups; `step-01` displayed late Chadley/Ch. 7+ vendor entries. | Enabled `allowReveal` on inline pickup details, added Ch. 2 Grasslands NE bay island (`mat-68`) & Grasslands Port (`mat-69`) sources, and removed late-game Chadley/Ch. 7+ entries from Ch. 1 flashback `step-01.refMateriaIds`. |
| D.5 | Medium | `StoryWalkthroughView.tsx`, `WorldIntelAndJobsView.tsx`, `src/lib/search.ts` | Collapsed Odd Jobs drawer hid unfinished Gold Stars; narrowed `activeScopes` hid unfinished Odd Jobs on World view; searching `hard-ch-*` left Hard Mode drawer collapsed. | Added `★goldDone/total` to Odd Jobs drawer badges, kept unfinished Odd Jobs/Gold Stars visible under narrowed shared scopes in `WorldIntelAndJobsView`, targeted `hard-ch-*` directly in search, and auto-opened `Hard Mode chapter clears` via `detailsRef` + `forceOpenNonce`. |
| D.6 | Medium | `TroveAndSimView.tsx`, `ArsenalTransmuterView.tsx`, `WorldIntelAndJobsView.tsx`, `EnemyIntelBestiaryView.tsx`, `TrophiesView.tsx`, `ExplorationSiteList.tsx` | Intermediate `Load More` clicks skipped newly revealed cards; `Bestiary`/`Trophies` dropped focus on final-page unmount; `Stops & Caches` lacked `aria-labelledby` and dropped focus on `Hide Completed` check. | Switched every `Load More` handoff across all 5 paginated views to `scheduleAnchorFocus(nextFirstId, ...)`, added `aria-labelledby` on `ExplorationSiteRow`, and wired next/prev/Hide-Completed focus handoff on `Stops & Caches`. |
| D.7 | Medium | `entryBodies.tsx`, `ArsenalTransmuterView.tsx`, `ExplorationSiteList.tsx` | `ArsenalCard` rendered duplicate character badge; weapon stat pill omitted `base ... before weapon skills` qualifier; `ExplorationSiteRow` bound both `aria-label` and `<label htmlFor>` to the same checkbox. | Added `showCharacter = true` prop (`false` in `ArsenalCard`), clarified `Lv. 9 base: ... · 6 slots (3 linked) · before weapon skills`, and rendered visible status text in `aria-hidden="true"` span. |
