import type { ChapterMeta, CriticalWatchpoint } from '../types/guide';

export const CHAPTER_META: ChapterMeta[] = [
  {
    chapter: 1,
    displayNumber: 'Ch. 1',
    officialTitle: 'Fall of a Hero',
    spoilerSafeTitle: 'Chapter 1: Nibelheim Flashback',
    region: 'Story / Dungeon',
    summary:
      'Linear Mt. Nibel flashback set five years before the main journey. Gear, Gil, and Materia picked up here do not carry into Chapter 2, so focus on learning combat and scanning the boss with Assess.',
    keyBossesSafe: 'Mt. Nibel Reactor Guardian',
    keyBossesReal: 'Materia Guardian',
    oddJobsCount: 0,
    hardManuscriptsCount: 1,
    warningNote:
      'If you skip the flashback with a demo save, you will miss scanning the chapter boss until you replay Chapter 1 after finishing the story.',
  },
  {
    chapter: 2,
    displayNumber: 'Ch. 2',
    officialTitle: 'A New Journey Begins',
    spoilerSafeTitle: 'Chapter 2: Grasslands',
    region: 'Grasslands',
    summary:
      'Starts in Kalm with Queen\'s Blood, Folios, Party Level, and the Item Transmuter, then opens the Grasslands with Chocobo riding at Bill\'s Ranch, Chadley\'s World Intel, Protorelics, five Odd Jobs, and the first Moogle Emporium.',
    keyBossesSafe: 'Marshland Serpent',
    keyBossesReal: 'Midgardsormr',
    oddJobsCount: 5,
    hardManuscriptsCount: 1,
    warningNote:
      'Finish all four companion talks in Kalm before meeting Aerith at the clock tower, and equip Assess before chasing Beck\'s bandits (#026–#029) in the Grasslands.',
  },
  {
    chapter: 3,
    displayNumber: 'Ch. 3',
    officialTitle: 'Deeper into Darkness',
    spoilerSafeTitle: 'Chapter 3: The Mines',
    region: 'Story / Dungeon',
    summary:
      'Linear Mythril Mine dungeon featuring a mandatory party split into Barret & Red XIII and Cloud, Tifa & Aerith teams, plus early AP Up Materia and two weapon chests.',
    keyBossesSafe: 'Mine Sentinel & Shinra Operatives',
    keyBossesReal: 'Rude & Elena, Mythril Golem',
    oddJobsCount: 0,
    hardManuscriptsCount: 2,
    warningNote:
      'Loot Sylph Gloves, Renegade\'s Collar, and the first persistent AP Up Materia before exiting to Junon.',
  },
  {
    chapter: 4,
    displayNumber: 'Ch. 4',
    officialTitle: 'Dawn of a New Era',
    spoilerSafeTitle: 'Chapter 4: Junon Region',
    region: 'Junon',
    summary:
      'Explores the Junon plateau, Crow\'s Nest, Under Junon, and the Upper Junon Inauguration Parade, unlocking Fort Condor Protorelics, the first Piano sheet, and five Odd Jobs.',
    keyBossesSafe: 'Harbor Leviathan & Rival SOLDIER',
    keyBossesReal: 'Terror of the Deep, Roche',
    oddJobsCount: 5,
    hardManuscriptsCount: 2,
    warningNote:
      'Recruit all 10 7th Infantry squads, snap a green-outline squad photo (#88), aim for 101,000+ Likes (#7), and keep all 5 troopers alive through the dock fight (#67).',
  },
  {
    chapter: 5,
    displayNumber: 'Ch. 5',
    officialTitle: 'Blood in the Water',
    spoilerSafeTitle: 'Chapter 5: Sea Crossing',
    region: 'Story / Dungeon',
    summary:
      'Aboard the Shinra-8 ferry crossing to Costa del Sol. Features the five-round Queen\'s Blood tournament, Kaiser Knuckles weapon chest, and an evening cargo hold boss.',
    keyBossesSafe: 'Ferry Stowaway Anomaly',
    keyBossesReal: 'Jenova Emergent',
    oddJobsCount: 0,
    hardManuscriptsCount: 1,
    warningNote:
      'Win all five Queen\'s Blood tournament rounds (Regina last) and the exhibition match against Red XIII afterward to reliably secure Card Royalty, Treasure Trove #9, Card #095 Ifrit, and Card #115 Terror of the Deep before advancing the night sequence.',
  },
  {
    chapter: 6,
    displayNumber: 'Ch. 6',
    officialTitle: 'Fool\'s Paradise',
    spoilerSafeTitle: 'Chapter 6: Resort Town',
    region: 'Corel',
    summary:
      'Resort interlude in Costa del Sol introducing Pirate\'s Rampage, Card Carnival, Run Wild, Piano #2 (Tifa\'s Theme), swimsuit matching affinity boosts, and Yuffie\'s recruitment dialogue.',
    keyBossesSafe: 'Beachfront Mechanical Assault',
    keyBossesReal: 'Grasptropod',
    oddJobsCount: 0,
    hardManuscriptsCount: 1,
    warningNote:
      'Match Cloud\'s beachwear row with Tifa and Aerith simultaneously, and pick the optimal Yuffie dialogue chain ("Beat it." -> "Kinda." -> "Hardly." -> "...You can come with.").',
  },
  {
    chapter: 7,
    displayNumber: 'Ch. 7',
    officialTitle: 'Those Left Behind',
    spoilerSafeTitle: 'Chapter 7: Corel Mountains',
    region: 'Corel',
    summary:
      'Ascends Mt. Corel and opens Northern Corel World Intel, Tropical Moogle Emporium, Johnny\'s Seaside Inn questline, Jules\'s Crunch-Off gym, and the coal mine roller-coaster route.',
    keyBossesSafe: 'Mountain Avian & Coal Mine Mech',
    keyBossesReal: 'Custom Valkyrie, Gigatrice',
    oddJobsCount: 4,
    hardManuscriptsCount: 2,
    warningNote:
      'In the coal minecart sequence, pulling Left boosts Barret and Right boosts Yuffie; both benefit from a high crate-shooting score.',
  },
  {
    chapter: 8,
    displayNumber: 'Ch. 8',
    officialTitle: 'All That Glitters',
    spoilerSafeTitle: 'Chapter 8: The Theme Park',
    region: 'Corel',
    summary:
      'First arrival at the Gold Saucer with the Chapter 8 Date, initial GP Square minigames, Musclehead Colosseum, and the Dustbowl prison arc featuring Desert Rush and Beast Battleground.',
    keyBossesSafe: 'Scrapyard Duel & Desert Armor',
    keyBossesReal: 'Dyne, Anuran Suppressor',
    oddJobsCount: 0,
    hardManuscriptsCount: 2,
    warningNote:
      'Clear Desert Rush Standard (42,000+ pts) for Tifa\'s Dragon Claws and assess Corneo/Dustbowl enemies including Test 0 before the buggy escape.',
  },
  {
    chapter: 9,
    displayNumber: 'Ch. 9',
    officialTitle: 'The Planet Stirs',
    spoilerSafeTitle: 'Chapter 9: Southern Corel & Jungle',
    region: 'Gongaga',
    summary:
      'Unlocks the Buggy to drive across Southern Corel (Wasteland Moogle, Tonberry King, Cactuar Crush 1–2) and opens the lush Gongaga jungle, Turks VR Protorelics, and five Odd Jobs.',
    keyBossesSafe: 'Reactor Experiment & Crimson Mech',
    keyBossesReal: 'Specimen H1024, Crimson Mare Mk. II',
    oddJobsCount: 5,
    hardManuscriptsCount: 2,
    warningNote:
      'Assess Grangalan, Grangalan Junior, and Baby Grangalan separately in Gongaga, and assess Gold Cactuar / Orange Cactrot during Corel Protorelic fights.',
  },
  {
    chapter: 10,
    displayNumber: 'Ch. 10',
    officialTitle: 'Watcher of the Vale',
    spoilerSafeTitle: 'Chapter 10: Red Canyon',
    region: 'Cosmo Canyon',
    summary:
      'Explores Cosmo Canyon\'s elevated plateaus via Sky Chocobo gliding, Gears and Gambits Protorelics, Piano #5 (Two Legs? Nothin\' To It), four Odd Jobs, and the Cave of the Gi.',
    keyBossesSafe: 'Cave of the Gi Sovereign',
    keyBossesReal: 'Gi Nattak & Soul Flame',
    oddJobsCount: 4,
    hardManuscriptsCount: 1,
    warningNote:
      'During the River of Lights festival, speak to Tifa, Barret, Red XIII, and Yuffie BEFORE Aerith — talking to Aerith immediately ends the scene.',
  },
  {
    chapter: 11,
    displayNumber: 'Ch. 11',
    officialTitle: 'The Long Shadow of Shinra',
    spoilerSafeTitle: 'Chapter 11: Mountain Village',
    region: 'Nibel',
    summary:
      'Arrives in modern Nibelheim, unlocking Ocean Chocobo surfing, the seventh and final Moogle Emporium Rank, two Odd Jobs, the Shinra Manor solo dungeon segment, and Mt. Nibel.',
    keyBossesSafe: 'Manor Beast, Lab Specimens & Rival Duel',
    keyBossesReal: 'Diabolic Variant, Yin & Yang, Forgotten Specimen, Galian Beast, Roche',
    oddJobsCount: 2,
    hardManuscriptsCount: 5,
    warningNote:
      'Make a manual save before Cait Sith\'s Shinra Manor conveyor belt throw (smash 10+ supply crates for Treasure Trove #68 Stuffed Fat Moogle) and assess Mt. Nibel\'s Screamer (#180) plus Shinra Manor\'s Rictus (#187), Yin & Yang (#188), and Adjudicator (#189).',
  },
  {
    chapter: 12,
    displayNumber: 'Ch. 12',
    officialTitle: 'A Golden Key',
    spoilerSafeTitle: 'Chapter 12: Return to the Resort',
    region: 'Corel',
    summary:
      'Tiny Bronco ocean travel opens all six regions, Pirate King\'s Grottos, final 11 Odd Jobs (culminating in Can\'t Stop, Won\'t Stop), Master Gold Saucer minigames, Loveless, and the Chapter 12 Date.',
    keyBossesSafe: 'Chapter 12 Arena Ambush & President Duel',
    keyBossesReal: 'Don Corneo & Abzu, Elena & Rude, Rufus & Darkstar',
    oddJobsCount: 11,
    hardManuscriptsCount: 3,
    warningNote:
      'Resting at Ghost Square Hotel locks your Chapter 12 Date partner; complete optional Yuffie 3D Brawler and Red XIII Queen\'s Blood affinity boosts beforehand.',
  },
  {
    chapter: 13,
    displayNumber: 'Ch. 13',
    officialTitle: 'Where Angels Fear to Tread',
    spoilerSafeTitle: 'Chapter 13: The Northern Voyage',
    region: 'Meridian Ocean',
    summary:
      'Begins aboard the Tiny Bronco with Gilgamesh Island unlocked across the Meridian Ocean, before crossing the true Point of No Return at Northwood into the ancient labyrinth.',
    keyBossesSafe: 'Chapter 13 Ancient Dungeon Bosses (1–4)',
    keyBossesReal: 'Red Dragon, Reno & Rude, Tseng & Elena, Demon Gate',
    oddJobsCount: 0,
    hardManuscriptsCount: 4,
    warningNote:
      'Docking at Northwood is the true Point of No Return until the credits roll. One party member is also temporarily unavailable during early Chapter 13, so wrap up full-party activities in Chapter 12 first.',
  },
  {
    chapter: 14,
    displayNumber: 'Ch. 14',
    officialTitle: 'End of the World',
    spoilerSafeTitle: 'Chapter 14: The Finale',
    region: 'Story / Dungeon',
    summary:
      'Linear finale boss gauntlet through the final sanctuary. Clearing Chapter 14 unlocks Chapter Select, Hard Mode, the Play Log, Extra Settings, 2x EXP / 3x AP, and Chadley\'s Brutal and Legendary VR bouts.',
    keyBossesSafe: 'Final Boss Phases (Multi-Party Climax)',
    keyBossesReal: 'Jenova Lifeclinger, Bahamut Arisen Whisper, Sephiroth Reborn, Sephiroth',
    oddJobsCount: 0,
    hardManuscriptsCount: 2,
    warningNote:
      'Equip Assess on multiple party members for the multi-phase finale so Jenova Lifeclinger, Whisper, Bahamut Arisen Whisper, and all three Sephiroth entries (#227–#229) are recorded.',
  },
];

export const CRITICAL_WATCHPOINTS: CriticalWatchpoint[] = [
  {
    id: 'wp-ch12-point-of-no-return',
    title: 'Chapter 12 Hotel Lock-In vs. True Chapter 13 Point of No Return',
    chapterLabel: 'Ch. 12–13',
    severity: 'critical',
    cutoff: 'Ghost Square Hotel rest (Ch. 12) & Northwood dock confirmation (Ch. 13)',
    action:
      'Resting at Ghost Square Hotel locks your Chapter 12 Date and starts the Loveless/Arena sequence, while open-world Tiny Bronco access actually continues at the start of Chapter 13 (including Meridian Ocean\'s final island). Docking at Northwood is the true Point of No Return until credits. Because one party member is temporarily unavailable during early Chapter 13, use Chapter 12 via Chapter Select whenever you need the full seven-hero party.',
    recoveryStatus: 'playthrough-lock-in',
    recoveryNote:
      'Locks your Ch. 12 Date for this run and closes free-roam past Northwood until credits; fully replayable afterward via Chapter Select & Extra Settings.',
    targetView: 'walkthrough',
    targetChapter: 13,
    targetAnchorId: 'step-27',
  },
  {
    id: 'wp-chapter-select-quest-reset',
    title: 'Chapter Select 3 Quest Data Modes (Never Lose 36/36 Progress)',
    chapterLabel: 'Postgame',
    severity: 'critical',
    cutoff: 'Every time you load a chapter in Chapter Select',
    action:
      'Choose "Reset All Quest Data" when hunting the 27 Hard Mode side-quest Manuscripts, then choose "Restore Previously Completed Quest Data" afterward to instantly recover your 35/36 or 36/36 completion state. Resetting quests never erases your permanent Play Log record.',
    recoveryStatus: 'chapter-select',
    recoveryNote:
      'Zero permanent loss — Play Log history is always preserved and completed quest state restores anytime.',
    targetView: 'walkthrough',
    targetChapter: 14,
    targetAnchorId: 'step-30',
  },
  {
    id: 'wp-ch10-river-of-lights-order',
    title: 'Chapter 10 River of Lights: Speak to Aerith LAST',
    chapterLabel: 'Ch. 10',
    severity: 'warning',
    cutoff: 'Cosmo Canyon River of Lights festival sequence',
    action:
      'Talk to Tifa, Barret, Red XIII, and Yuffie BEFORE approaching Aerith. Initiating Aerith\'s dialogue immediately concludes the festival and skips any remaining companions\' affinity conversations until Chapter Select.',
    recoveryStatus: 'playthrough-lock-in',
    recoveryNote:
      'Skips remaining festival affinity boosts on this playthrough unless you reload a prior save or replay Ch. 10 via Chapter Select.',
    targetView: 'walkthrough',
    targetChapter: 10,
    targetAnchorId: 'step-19',
  },
  {
    id: 'wp-protorelic-assess-traps',
    title: 'Protorelic & Spawn-Chain Enemy Assess Traps',
    chapterLabel: 'Ch. 2 / Ch. 9',
    severity: 'critical',
    cutoff: 'One-time Protorelic battles & summon-chain encounters',
    action:
      'Keep Assess equipped during Grasslands Protorelic fights (Beck, Butch, Burke, Burt #026–#029), Corel Cactuar Crush/Protorelic variants (Gold Cactuar #173, Orange Cactrot #175), Tonberry King\'s spawned Tonberry (#050), Gongaga\'s Grangalan Junior & Baby Grangalan (#102–#103), and Bahamut Arisen Whisper (#223).',
    recoveryStatus: 'chapter-select',
    recoveryNote:
      'Recoverable postgame via Chapter Select (using Reset All Quest Data for one-time Protorelic or Odd Job foes).',
    targetView: 'walkthrough',
    targetChapter: 2,
    targetAnchorId: 'step-03',
  },
  {
    id: 'wp-2026-max-materia-warning',
    title: 'June 2026 Streamlined Progression: Max Materia Levels Warning',
    chapterLabel: 'All Chapters',
    severity: 'critical',
    cutoff: 'Before earning the "A Materia World" trophy / achievement',
    action:
      'Streamlined Progression and Head Start do not globally disable trophies or achievements, EXCEPT toggling "Max Materia Levels" permanently maxes every owned non-summon orb and can block "A Materia World". Always level one Materia orb legitimately first.',
    recoveryStatus: 'permanent',
    recoveryNote:
      'Permanent on that save file — once every owned orb is maxed, unlocking A Materia World requires a fresh save or acquiring an unmaxed orb.',
    targetView: 'trophies',
    targetAnchorId: 'ach-26',
  },
  {
    id: 'wp-hard-mode-chocobo-cushions',
    title: 'Hard Mode MP Recovery: Chocobo Stop Cushions Restore 100% HP + MP',
    chapterLabel: 'Hard Mode',
    severity: 'warning',
    cutoff: 'All 14 Hard Mode chapters & open-world Hard quests',
    action:
      'Consumable items are completely disabled in Hard Mode and standard benches restore HP only — but resting with a Cushion at any repaired Chocobo Stop restores BOTH 100% HP and 100% MP. Pair with MP Absorption Materia and Mako Shard crate reloads inside linear dungeons.',
    recoveryStatus: 'chapter-select',
    recoveryNote:
      'All 14 Hard Mode chapters can be retried in any order via Chapter Select.',
    targetView: 'walkthrough',
    targetChapter: 14,
    targetAnchorId: 'step-31',
  },
  {
    id: 'wp-cant-stop-patch-1030',
    title: 'Can\'t Stop, Won\'t Stop G-Bike Bug Fixed in Patch 1.030+',
    chapterLabel: 'Ch. 12',
    severity: 'warning',
    cutoff: 'Ultimate Party Animal G-Bike Expert challenge (32,000+ score)',
    action:
      'PS5 Patch 1.020 broke G-Bike Expert score registration for Quest #36. Patch 1.030 (and all PS5 Pro, PC, Xbox, and Switch 2 builds) permanently fixed it; if returning to an older stuck save, simply re-clear G-Bike Expert above 32,000 points — prior quest objectives stay saved.',
    recoveryStatus: 'chapter-select',
    recoveryNote:
      'Permanently fixed in Patch 1.030+ and replayable anytime in Ch. 12 or Chapter Select.',
    targetView: 'world',
    targetChapter: 12,
    targetAnchorId: 'job-36',
  },
  {
    id: 'wp-loveless-three-heroine-runs',
    title: 'Loveless Requires 3 Heroine Runs for Johnny\'s 88/88 Treasure Trove',
    chapterLabel: 'Ch. 12 / Postgame',
    severity: 'info',
    cutoff: 'Before finalizing Johnny\'s 88/88 Treasure Trove (#37–#43)',
    action:
      'The Critically Acclaimed trophy only requires a single S-Rank performance, but collecting all seven Loveless Treasure Trove plaques (#37–#43) requires clearing Loveless at S-Rank three separate times with Aerith, Tifa, and Yuffie as Rosa using Postgame Extra Settings.',
    recoveryStatus: 'chapter-select',
    recoveryNote:
      'Recoverable postgame via Extra Settings + Chapter Select (set companion before loading Ch. 12).',
    targetView: 'walkthrough',
    targetChapter: 12,
    targetAnchorId: 'step-24',
  },
];
