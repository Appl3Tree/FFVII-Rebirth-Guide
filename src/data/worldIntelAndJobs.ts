import type {
  AffinityPillarEntry,
  ClassifiedIntelEntry,
  DateCompanionEntry,
  ExcavationEntry,
  MoogleEmporiumEntry,
  OddJobEntry,
  ProtorelicEntry,
  RegionalIntelItemEntry,
  RegionIntelSummary,
} from '../types/guide';

export interface DateAndLovelessRules {
  overview: string;
  chapter8Date: {
    trigger: string;
    eligiblePartners: string;
    soloFallback: string;
  };
  chapter12Date: {
    lockInPoint: string;
    eligiblePartners: string;
    lowAffinityFallback: string;
    intimateThreshold: string;
    chapter14Impact: string;
  };
  lovelessPlay: {
    castRoles: string;
    soulmateChoiceNote: string;
    trophyRequirement: string;
    troveRequirement: string;
  };
  extraSettingsPostgame: {
    unlockCondition: string;
    companionSelectRule: string;
    conclusionToggle: string;
    additionalToggles: string[];
  };
}

export const REGION_INTEL_SUMMARIES: RegionIntelSummary[] = [
  {
    region: 'Grasslands',
    unlockChapter: 'Ch. 2',
    chocoboIntel: 1,
    towers: 6,
    fiendIntel: 6,
    divineIntel: 3,
    summonName: 'Titan',
    lifesprings: 6,
    excavations: 2,
    classifiedIntel: 1,
    classifiedBoss: 'Quetzalcoatl',
    moogles: 1,
    protorelics: 4,
    totalWorldIntel: 30,
    chocoboStops: 8,
    caches: 7,
    partyExp: 180,
    notes:
      'Opens World Intel, Bill\'s Ranch Chocobo capture, and Prairie Moogle Emporium. Equip Assess before Protorelic Bandits (#026–#029).',
  },
  {
    region: 'Junon',
    unlockChapter: 'Ch. 4',
    chocoboIntel: 1,
    towers: 5,
    fiendIntel: 4,
    divineIntel: 3,
    summonName: 'Phoenix',
    lifesprings: 4,
    excavations: 1,
    classifiedIntel: 1,
    classifiedBoss: 'Mindflayer',
    moogles: 1,
    protorelics: 4,
    totalWorldIntel: 24,
    chocoboStops: 8,
    caches: 8,
    partyExp: 140,
    notes:
      'Mountain Chocobo capture unlocks via Stuck in a Rut. Protorelic chain hosts Fort Condor (4 Normal + 4 Hard Mode stages).',
  },
  {
    region: 'Corel',
    unlockChapter: 'Ch. 7 / 9 / 12',
    chocoboIntel: 0,
    towers: 6,
    fiendIntel: 6,
    divineIntel: 3,
    summonName: 'Alexander',
    lifesprings: 6,
    excavations: 2,
    classifiedIntel: 1,
    classifiedBoss: 'Tonberry King',
    moogles: 2,
    protorelics: 4,
    totalWorldIntel: 30,
    chocoboStops: 8,
    caches: 10,
    partyExp: 180,
    notes:
      'Uniquely contains TWO Moogle Intel sites (Tropical Moogle in North Corel Ch. 7 + Wasteland Moogle in South Corel Ch. 9). No Chocobo Intel (Buggy & Desert Chocobo unlock via story); Cactuar Crush 3–4 unlock in Ch. 12.',
  },
  {
    region: 'Gongaga',
    unlockChapter: 'Ch. 9',
    chocoboIntel: 0,
    towers: 5,
    fiendIntel: 6,
    divineIntel: 3,
    summonName: 'Kujata',
    lifesprings: 6,
    excavations: 2,
    classifiedIntel: 1,
    classifiedBoss: 'Great Malboro',
    moogles: 1,
    protorelics: 4,
    totalWorldIntel: 28,
    chocoboStops: 8,
    caches: 9,
    partyExp: 170,
    notes:
      'Forest Chocobo mushroom-jumping unlocks automatically in story (0 Chocobo Intel). Multi-tier jungle terrain; assess Grangalan, Grangalan Junior, and Baby Grangalan separately.',
  },
  {
    region: 'Cosmo Canyon',
    unlockChapter: 'Ch. 10',
    chocoboIntel: 1,
    towers: 6,
    fiendIntel: 6,
    divineIntel: 3,
    summonName: 'Bahamut Arisen',
    lifesprings: 6,
    excavations: 2,
    classifiedIntel: 1,
    classifiedBoss: 'Jabberwock',
    moogles: 1,
    protorelics: 4,
    totalWorldIntel: 30,
    chocoboStops: 8,
    caches: 7,
    partyExp: 180,
    notes:
      'Sky Chocobo unlocks via Bonds of Trust alongside Glide de Chocobo Courses 1–3. Protorelic chain hosts Gears and Gambits (4 Normal + 4 Hard Mode stages).',
  },
  {
    region: 'Nibel',
    unlockChapter: 'Ch. 11',
    chocoboIntel: 1,
    towers: 4,
    fiendIntel: 4,
    divineIntel: 3,
    summonName: 'Odin',
    lifesprings: 4,
    excavations: 1,
    classifiedIntel: 1,
    classifiedBoss: 'King Zu',
    moogles: 1,
    protorelics: 4,
    totalWorldIntel: 23,
    chocoboStops: 8,
    caches: 4,
    partyExp: 135,
    notes:
      'Ocean Chocobo unlocks via Esoteric Secrets of the Elders (plus Chocograss rewards up to 50). Seventh and final Moogle Emporium Rank unlocks here.',
  },
  {
    region: 'Meridian Ocean',
    unlockChapter: 'Ch. 12 / 13',
    chocoboIntel: 0,
    towers: 0,
    fiendIntel: 0,
    divineIntel: 0,
    summonName: 'Gilgamesh (Island Superboss)',
    lifesprings: 0,
    excavations: 0,
    classifiedIntel: 0,
    classifiedBoss: 'None (4 Pirate King\'s Grottos)',
    moogles: 0,
    protorelics: 4,
    totalWorldIntel: 4,
    chocoboStops: 0,
    caches: 4,
    partyExp: 20,
    notes:
      'Four Pirate King\'s Grottos (Alpha, Beta, Gamma, Delta) open in Ch. 12 for Corsair\'s Compass; the 4 Gilgamesh Island Protorelics unlock at the start of Ch. 13 after clearing all 24 regional Protorelics.',
  },
];

export const ODD_JOBS: OddJobEntry[] = [
  {
    id: 'job-01',
    number: 1,
    name: 'Flowers from the Hill',
    region: 'Grasslands',
    chapter: 2,
    client: 'Chloe',
    affinityCompanion: 'Aerith',
    normalReward: 'Telluric Scriptures Vol. I, 10 Party EXP',
    hardModeManuscript: 'Telluric Scriptures Vol. VII (Mandrakes)',
    goldStarTip: 'Pick only the Yellow, White, and Red flowers matching Chloe\'s wreath sketch — zero wrong picks.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-02',
    number: 2,
    name: 'Lifeline in Peril',
    region: 'Grasslands',
    chapter: 2,
    client: 'Mayor of Kalm / Fritz (via Kyrie)',
    affinityCompanion: 'Barret',
    normalReward: '3,000 Gil (perfect), 10 Party EXP',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. VII (Noxicaps)',
    goldStarTip: 'Collect all 3 Rusted Sheet Metal and 5 Corroded Nails at the Maintenance Warehouse before fighting the Noxicaps to earn Gold Star and the full 3,000 Gil reward.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-03',
    number: 3,
    name: 'A Rare Card Lost',
    region: 'Grasslands',
    chapter: 2,
    client: 'Vash / Thorin',
    affinityCompanion: 'Tifa',
    normalReward: 'QB Card #107: Chocobo & Moogle, Thorin\'s Card Shop access, 10 Party EXP',
    goldStarTip: 'Beat Virgil in Kalm, then defeat Thorin in Queen\'s Blood at his shack (do not buy the card outright without dueling).',
    scopes: ['odd-jobs', 'minigames-trove'],
  },
  {
    id: 'job-04',
    number: 4,
    name: 'Livestock\'s Bane',
    region: 'Grasslands',
    chapter: 2,
    client: 'Oliver',
    affinityCompanion: 'Red XIII',
    normalReward: 'Owl Bracer, 10 Party EXP',
    hardModeManuscript: 'Tale of the Red Warrior Vol. VII (White Terror)',
    goldStarTip: 'Follow Red XIII\'s scent trail directly to the White Terror lair and defeat it cleanly (exploit Fire/ice pressure and guard Earsplitting Howl).',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-05',
    number: 5,
    name: 'Where the Wind Blows',
    region: 'Grasslands',
    chapter: 2,
    client: 'Broden',
    affinityCompanion: 'Red XIII',
    normalReward: 'Whistlewind Scarf, Cleansing Materia, 10 Party EXP',
    goldStarTip: 'Dig up the Windmill Gear chip at Bygone Settlement, defeat Quetzalcoatl for its Talon, transmute the Windmill Gear, and deliver it to Mildred.',
    scopes: ['odd-jobs', 'world-intel'],
  },
  {
    id: 'job-06',
    number: 6,
    name: 'Stuck in a Rut',
    region: 'Junon',
    chapter: 4,
    client: 'Gabe',
    affinityCompanion: 'Aerith',
    normalReward: 'Queensguard Bangle, Chocobo Carriage fast-travel, Junon Mountain Chocobo, 10 Party EXP',
    goldStarTip: 'Capture Belle the Mountain Chocobo, gather all driftwood pieces along the shoreline, and deliver them to Wainright to repair the carriage.',
    scopes: ['odd-jobs', 'world-intel'],
  },
  {
    id: 'job-07',
    number: 7,
    name: 'When Words Won\'t Do',
    region: 'Junon',
    chapter: 4,
    client: 'Rhonda',
    affinityCompanion: 'Barret',
    normalReward: 'Sharpshooter\'s Companion Vol. I, Crow\'s Nest access, 10 Party EXP',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. VIII (Sandstorm Drakes)',
    goldStarTip: 'Keep Salmon the dog\'s HP high across every ambush along the road to Crow\'s Nest by bursting enemies before they flank him.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-08',
    number: 8,
    name: 'Calling All Frogs',
    region: 'Junon',
    chapter: 4,
    client: 'Jumpfrog Kids',
    affinityCompanion: 'Tifa',
    normalReward: 'Enfeeblement Ring, Jumpfrog minigame unlock, 10 Party EXP',
    hardModeManuscript: 'Way of the Fist Vol. IX (Ignilisks & Capparwires)',
    goldStarTip: 'Clear the beach fiend encounter, then survive at least 01:20:00 (Rank III) in Jumpfrog: Whirlgig Whack for Gold Star and Treasure Trove #3.',
    scopes: ['odd-jobs', 'minigames-trove', 'hard-mode'],
  },
  {
    id: 'job-09',
    number: 9,
    name: 'The Hardest Sell',
    region: 'Junon',
    chapter: 4,
    client: 'Kyrie',
    affinityCompanion: 'Red XIII',
    normalReward: 'Merc Chocobo Gear (3 pcs), 10 Party EXP',
    hardModeManuscript: 'Tale of the Red Warrior Vol. IX (White Mousses)',
    goldStarTip: 'Protect the power generator at full or high durability against the White Mousses using Fire magic to melt them before they rush the unit.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-10',
    number: 10,
    name: 'Dreaming of Blue Skies',
    region: 'Junon',
    chapter: 4,
    client: 'Colin',
    affinityCompanion: 'Tifa',
    normalReward: 'Warding Materia, 10 Party EXP',
    hardModeManuscript: 'Way of the Fist Vol. VIII (Mystic Dragon)',
    goldStarTip: 'Place the Bovine Meat (premium bait, not the cheapest scraps) at the condor perch after taking the photo so the condor descends happily.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-11',
    number: 11,
    name: 'The Saga of the Seaside Inn',
    region: 'Corel',
    chapter: 7,
    client: 'Johnny',
    affinityCompanion: 'Yuffie',
    normalReward: 'Johnny\'s Treasure Trove unlock, QB Card #134: J-Squad, 10 Party EXP',
    goldStarTip: 'Collect ALL 8 zipline material caches (not just 4) and deliver the Pristine Crown (pressure/steal from Tonberry King in Ch. 9) instead of the damaged crown.',
    scopes: ['odd-jobs', 'minigames-trove'],
  },
  {
    id: 'job-12',
    number: 12,
    name: 'Rendezvous in Costa del Sol',
    region: 'Corel',
    chapter: 7,
    client: 'The Three Fashionistas (Fran, Naomi, Yorda)',
    affinityCompanion: 'Aerith',
    normalReward: 'The Art of Swordplay Vol. II, 10 Party EXP',
    hardModeManuscript: 'Telluric Scriptures Vol. X (Barnaclaws)',
    goldStarTip: 'Achieve high ranks in Pirate\'s Rampage and Run Wild, defeat the Barnaclaws at Clamshell Beach, and dig up the Pristine / Giant Shell for Yorda to secure Gold Star.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-13',
    number: 13,
    name: 'Bodybuilders in a Bind',
    region: 'Corel',
    chapter: 7,
    client: 'Jules',
    affinityCompanion: 'Tifa',
    normalReward: 'Celeris x3, Crunch-Off minigame & Champion Belt (Pro), 10 Party EXP',
    hardModeManuscript: 'Way of the Fist Vol. XI (4 Fiend groups)',
    goldStarTip: 'Clear all four fiend waves around the gym and beat Amina in the Crunch-Off tutorial (then clear Jules on Pro for Treasure Trove #18).',
    scopes: ['odd-jobs', 'minigames-trove', 'hard-mode'],
  },
  {
    id: 'job-14',
    number: 14,
    name: 'Of Robed Men and Ransoms',
    region: 'Corel',
    chapter: 7,
    client: 'Dr. Sheiran',
    affinityCompanion: 'Red XIII',
    normalReward: 'Tale of the Red Warrior Vol. II, Amethyst Collar chest access, 10 Party EXP',
    hardModeManuscript: 'Tale of the Red Warrior Vol. X (Dark Claw)',
    goldStarTip: 'Track the robed man with Red XIII through the Old South Corel Mine and defeat Dark Claw before looting the purple Amethyst Collar chest nearby.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-15',
    number: 15,
    name: 'Missing: Mr. Birdie',
    region: 'Corel',
    chapter: 9,
    client: 'North Corel Boy',
    affinityCompanion: 'Barret',
    normalReward: 'Level Boost Materia, 10 Party EXP',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. X (Gigant Bomb)',
    goldStarTip: 'Dig up the Bird Trap chip at Deserted Village, craft the trap, and inspect all three desert lures until you ambush and defeat the Gigant Bomb.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-16',
    number: 16,
    name: 'The Pursuit of Perfection',
    region: 'Gongaga',
    chapter: 9,
    client: 'Izo',
    affinityCompanion: 'Barret',
    normalReward: 'Fafnir Rifle (Barret weapon), 10 Party EXP',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. XII (Daggerwings)',
    goldStarTip: 'Follow Izo\'s ironwood clues up to the hilltop shed, defeat the Daggerwings, and recover the schematic without skipping any inspection.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-17',
    number: 17,
    name: 'O Chicken, Where Art Thou',
    region: 'Gongaga',
    chapter: 9,
    client: 'Red / Village Granny',
    affinityCompanion: 'Red XIII',
    normalReward: 'Lucky Amulet, 10 Party EXP',
    hardModeManuscript: 'Tale of the Red Warrior Vol. XI (Levridon)',
    goldStarTip: 'Lure all four cluckers back with steady tin-can tugs (never yank while a "?" icon flashes) and defeat the Levridon at the final pasture.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-18',
    number: 18,
    name: 'Teach Me, Great Warrior',
    region: 'Gongaga',
    chapter: 9,
    client: 'Gongaga Village Youths',
    affinityCompanion: 'Yuffie',
    normalReward: 'Secrets of the Ninja Vol. IV, 10 Party EXP',
    hardModeManuscript: 'Secrets of the Ninja Vol. IX (Mastodons)',
    goldStarTip: 'Clear all three training skirmishes with zero knockouts and exploit Elemental Ninjutsu weaknesses during the Mastodon finale.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-19',
    number: 19,
    name: 'The Spice of Life',
    region: 'Gongaga',
    chapter: 9,
    client: 'Cissnei',
    affinityCompanion: 'Aerith',
    normalReward: 'Chakra Materia Earrings, 10 Party EXP',
    hardModeManuscript: 'Telluric Scriptures Vol. XI (Grandhorns & Gorgon Mane)',
    goldStarTip: 'Pull all three mushrooms cleanly by tilting gently in the least-resistant direction first (look for vibration/visual flex) so every mushroom stays intact.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-20',
    number: 20,
    name: 'Bonds of Trust',
    region: 'Cosmo Canyon',
    chapter: 10,
    client: 'Kamaria',
    affinityCompanion: 'Yuffie',
    normalReward: 'Tale of the Red Warrior Vol. VI, Sky Chocobo & Glide de Chocobo unlock, 10 Party EXP',
    goldStarTip: 'Score Rank III on Course 1 (3,600 pts for Yuffie\'s Crescent Sickle) and Course 2 (7,200 pts) — then clear Course 3 (9,600 pts) for Treasure Trove #2.',
    scopes: ['odd-jobs', 'minigames-trove', 'world-intel'],
  },
  {
    id: 'job-21',
    number: 21,
    name: 'Absence of a Sign',
    region: 'Cosmo Canyon',
    chapter: 10,
    client: 'Caesar',
    affinityCompanion: 'Aerith',
    normalReward: 'Tarot Cards accessory, 10 Party EXP',
    hardModeManuscript: 'Telluric Scriptures Vol. XII (3 Reapertails)',
    goldStarTip: 'Capture green-frame photos of all three celestial anomalies in Cosmo Canyon (including the high glide ledge) and defeat all three Reapertails.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-22',
    number: 22,
    name: 'From Whence Life Flows',
    region: 'Cosmo Canyon',
    chapter: 10,
    client: 'Bugenhagen',
    affinityCompanion: 'Red XIII',
    normalReward: 'Fortunes Untold Vol. IV, 10 Party EXP',
    hardModeManuscript: 'Tale of the Red Warrior Vol. XII (Threadspinner Chimeras)',
    goldStarTip: 'Inspect all five planetary spirit springs with Bugenhagen and clear every fiend ambush without letting the party fall.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-23',
    number: 23,
    name: 'Promises to Keep',
    region: 'Cosmo Canyon',
    chapter: 10,
    client: 'Cosmo Canyon Watchman',
    affinityCompanion: 'Red XIII',
    normalReward: 'Mythical Amulet, 10 Party EXP',
    hardModeManuscript: 'Tale of the Red Warrior Vol. XIII (Irasceros)',
    goldStarTip: 'Pursue the Gi Spectres across the northern Cosmo Canyon basin—defeating the possessed Skeeskees, Desert Sahagins, and Irasceros cleanly (Assess Irasceros here!).',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-24',
    number: 24,
    name: 'Esoteric Secrets of the Elders',
    region: 'Nibel',
    chapter: 11,
    client: 'Chocobo Sage',
    affinityCompanion: 'Yuffie',
    normalReward: 'Chocobo Armband (Triple AP!), Ocean Chocobo, 10 Party EXP',
    goldStarTip: 'Capture Selena the Ocean Chocobo, harvest 30+ Chocograss across Nibel\'s coast, and beat the Chocobo Sage\'s jet race.',
    scopes: ['odd-jobs', 'world-intel'],
  },
  {
    id: 'job-25',
    number: 25,
    name: 'My White-Haired Angel',
    region: 'Nibel',
    chapter: 11,
    client: 'Nibelheim Head Chef',
    affinityCompanion: 'Tifa',
    normalReward: 'Way of the Fist Vol. V, Piano #6 (Aerith\'s Theme), 10 Party EXP',
    hardModeManuscript: 'Way of the Fist Vol. XIII (Queen Bee)',
    goldStarTip: 'Score at least A-Rank (12,100+ pts) on Aerith\'s Theme when playing for Fluffy, then defeat the Queen Bee ambush on the ridge.',
    scopes: ['odd-jobs', 'minigames-trove', 'hard-mode'],
  },
  {
    id: 'job-26',
    number: 26,
    name: 'Hustle and Grind',
    region: 'Grasslands',
    chapter: 12,
    client: "Beck's Business (Kalm Entrance)",
    affinityCompanion: 'Barret',
    normalReward: 'Sharpshooter\'s Companion Vol. VI, 10 Party EXP',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. XIII (Hell Riders)',
    goldStarTip: 'Survive the multi-wave combat ambush outside Kalm ending against the Hell Riders (no courier deliveries) to earn Gold Star.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-27',
    number: 27,
    name: 'Tides of War and Worry',
    region: 'Junon',
    chapter: 12,
    client: 'Priscilla (Dolphin Cove)',
    affinityCompanion: 'Yuffie',
    normalReward: 'Elixir, Cosmotite Ore, Dark Matter x3, 10 Party EXP',
    goldStarTip: 'Finish Dolphin Dash in 01:40:00 or faster (Rank III) by chaining beach-ball boosts and avoiding buoys for Gold Star and Treasure Trove #5.',
    scopes: ['odd-jobs', 'minigames-trove'],
  },
  {
    id: 'job-28',
    number: 28,
    name: 'Beneath Still Waters',
    region: 'Junon',
    chapter: 12,
    client: 'Junon Trooper',
    affinityCompanion: 'Aerith',
    normalReward: 'Telluric Scriptures Vol. VI, 10 Party EXP',
    hardModeManuscript: 'Telluric Scriptures Vol. XIII (Hell Rider II)',
    goldStarTip: 'Track the reactor disturbance across Junon and defeat Hell Rider II cleanly (ensure you Assess #190 Hell Rider II!).',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-29',
    number: 29,
    name: 'Gold Cup or Bust',
    region: 'Corel',
    chapter: 12,
    client: 'Billy',
    affinityCompanion: 'Tifa',
    normalReward: 'Chocoking\'s Cape (ATB at battle start), Gold Cup unlock, 10 Party EXP',
    goldStarTip: 'Win 1st overall across the 3-race Gold Cup cumulative series (Selena or Fango with Hyperion/Merc gear dominates) for Gold Star and Treasure Trove #29.',
    scopes: ['odd-jobs', 'minigames-trove'],
  },
  {
    id: 'job-30',
    number: 30,
    name: 'Trouble in Paradise',
    region: 'Corel',
    chapter: 12,
    client: 'Mayor Kapono / Kyrie',
    affinityCompanion: 'Yuffie',
    normalReward: 'Secrets of the Ninja Vol. VI, 10 Party EXP',
    hardModeManuscript: 'Secrets of the Ninja Vol. XIII (Sea Devil)',
    goldStarTip: 'Defeat the Sea Devil and fiend waves at the resort cove before returning to Mayor Kapono for full Gold Star credit.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-31',
    number: 31,
    name: 'Sand and Circuses',
    region: 'Corel',
    chapter: 12,
    client: 'Leslie',
    affinityCompanion: 'Tifa',
    normalReward: 'Way of the Fist Vol. VI, Treasure Trove #48 (Gus\'s Party), 10 Party EXP',
    hardModeManuscript: 'Way of the Fist Vol. XIV (Joker — Round 5)',
    goldStarTip: 'Win all 5 solo Beast Battleground rounds consecutively (Assess #127 Joker on Round 5 — watch out for Soul Siphon).',
    scopes: ['odd-jobs', 'minigames-trove', 'hard-mode'],
  },
  {
    id: 'job-32',
    number: 32,
    name: 'Escape from Endless Writer\'s Block',
    region: 'Gongaga',
    chapter: 12,
    client: 'Maeve',
    affinityCompanion: 'Barret',
    normalReward: 'Crescent Moon Charm, 10 Party EXP',
    goldStarTip: 'Photograph all three Red XIII poses requested by Maeve with green-frame confirmation on every shot.',
    scopes: ['odd-jobs'],
  },
  {
    id: 'job-33',
    number: 33,
    name: 'Woodland Vigil',
    region: 'Gongaga',
    chapter: 12,
    client: 'Cissnei',
    affinityCompanion: 'Aerith',
    normalReward: 'Fortunes Untold Vol. VI, 10 Party EXP',
    hardModeManuscript: 'Telluric Scriptures Vol. XIV (Gigantoad)',
    goldStarTip: 'Clear all patrol zones around Gongaga Village and defeat the Gigantoad boss at the reactor bridge.',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-34',
    number: 34,
    name: 'Victim of Circumstance',
    region: 'Cosmo Canyon',
    chapter: 12,
    client: 'Zhijie',
    affinityCompanion: 'Yuffie',
    normalReward: 'Magnify Materia (2nd persistent copy!), 10 Party EXP',
    hardModeManuscript: 'Secrets of the Ninja Vol. XI (Gigaworm)',
    goldStarTip: 'Inspect all damaged power lines and defeat the Gigaworm swiftly (Ice magic + evade Swallow; Assess #122 Gigaworm).',
    scopes: ['odd-jobs', 'hard-mode'],
  },
  {
    id: 'job-35',
    number: 35,
    name: 'Lament of the Damned',
    region: 'Nibel',
    chapter: 12,
    client: 'Shinra Manor Supervisor',
    affinityCompanion: 'Barret',
    normalReward: 'The Art of Swordplay Vol. VI, Shinra Manor Combat Simulator (8 bouts) + Aerith\'s Plumose Rod, 10 Party EXP',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. XIV (Dranabarga)',
    goldStarTip: 'Complete all 4 Preliminary Trials AND all 4 Evaluations at the Shinra Manor terminal, then defeat Dranabarga and loot Plumose Rod in the secret lab.',
    scopes: ['odd-jobs', 'minigames-trove', 'hard-mode'],
  },
  {
    id: 'job-36',
    number: 36,
    name: 'Can\'t Stop, Won\'t Stop',
    region: 'Corel',
    chapter: 12,
    client: 'Ultimate Party Animal (Shinra Middle Manager)',
    affinityCompanion: 'None',
    normalReward: 'Gambler Materia, Mecha Chocobo Attire, QB Card #142: UPA, unlocks Sephiroth in 3D Brawler, Treasure Trove #59',
    hardModeManuscript: 'Fortunes Untold Vol. VII (Ironclad — Round 5 of Send in the Clowns)',
    goldStarTip: 'Beat the UPA in all 5 Gold Saucer arenas (Chocobo Race, Galactic Saviors 50,000+, Send in the Clowns 5-wave Colosseum, G-Bike Expert 32,000+, Queen\'s Blood) plus 3D Brawler. Fixed in Patch 1.030+.',
    scopes: ['odd-jobs', 'minigames-trove', 'hard-mode'],
  },
];

export const PROTORELICS: ProtorelicEntry[] = [
  // Grasslands (1..4)
  {
    id: 'proto-01',
    region: 'Grasslands',
    stepNumber: 1,
    name: 'Wild Bandit Chase',
    unlockChapter: 'Ch. 2',
    mechanic: 'Track Beck\'s Businessmen hideout in the eastern Grasslands.',
    reward: '5 Party EXP, Grasslands Protorelic progress 1/4',
    notes: 'ASSESS TRAP: Assess Beck (#026), Butch (#027), Burke (#028), and Burt (#029) right away.',
  },
  {
    id: 'proto-02',
    region: 'Grasslands',
    stepNumber: 2,
    name: 'One Badass Barbecue',
    unlockChapter: 'Ch. 2',
    mechanic: 'Interrupt the bandits\' riverside cookout and defeat their ambush.',
    reward: '5 Party EXP, Grasslands Protorelic progress 2/4',
    notes: 'Confirm Modded Sweeper (#018) and all four named bandits are assessed.',
  },
  {
    id: 'proto-03',
    region: 'Grasslands',
    stepNumber: 3,
    name: 'Diversionary Tactics',
    unlockChapter: 'Ch. 2',
    mechanic: 'Follow the trail to the old warehouse and break through the decoy trap.',
    reward: '5 Party EXP, Grasslands Protorelic progress 3/4',
  },
  {
    id: 'proto-04',
    region: 'Grasslands',
    stepNumber: 4,
    name: 'Taking Care of Business',
    unlockChapter: 'Ch. 2',
    mechanic: 'Pay 2,000 Gil (or negotiate) inside the factory and defeat Beck\'s final mech.',
    reward: 'Grasslands Protorelic, Founder\'s Bonus trophy, 5 Party EXP',
  },
  // Junon (5..8)
  {
    id: 'proto-05',
    region: 'Junon',
    stepNumber: 1,
    name: 'Fort Condor I: Wrack and Ruin',
    unlockChapter: 'Ch. 4',
    mechanic: 'Fort Condor real-time lane strategy (Vanguard > Ranged > Defense triangle).',
    reward: '5 Party EXP, Junon Protorelic progress 1/4',
    notes: 'Switching game combat difficulty to Easy slows ATB pressure in Fort Condor.',
  },
  {
    id: 'proto-06',
    region: 'Junon',
    stepNumber: 2,
    name: 'Fort Condor II: Flotsam and Jetsam',
    unlockChapter: 'Ch. 4',
    mechanic: 'Fort Condor Stage 2 — counter incoming catapult/trebuchet pushes.',
    reward: '5 Party EXP, Junon Protorelic progress 2/4',
  },
  {
    id: 'proto-07',
    region: 'Junon',
    stepNumber: 3,
    name: 'Fort Condor III: Crumbling Fastness',
    unlockChapter: 'Ch. 4',
    mechanic: 'Fort Condor Stage 3 — synchronize Hero unit drops (Cloud & Barret) with lane breaks.',
    reward: '5 Party EXP, Junon Protorelic progress 3/4',
  },
  {
    id: 'proto-08',
    region: 'Junon',
    stepNumber: 4,
    name: 'Fort Condor IV: Interdimensional Warlock',
    unlockChapter: 'Ch. 4',
    mechanic: 'Fort Condor Stage 4 finale; unlocks 4 extra Hard stages of Fort Condor (20 Party EXP + Treasure Trove #6).',
    reward: 'Junon Protorelic, Fort Condor Commander trophy, 5 Party EXP',
  },
  // Corel (9..12)
  {
    id: 'proto-09',
    region: 'Corel',
    stepNumber: 1,
    name: 'Cactuar Crush I: Treasure Protector G',
    unlockChapter: 'Ch. 9',
    mechanic: 'Follow the Cactuar statue to Reactor 1; Yuffie Cactuar Crush (Rank III = 2,500 pts).',
    reward: '5 Party EXP, Corel Protorelic progress 1/4',
    notes: 'ASSESS TRAP: Assess Cactuar (#172), Gold Cactuar (#173), Cactrot (#174), and Orange Cactrot (#175).',
  },
  {
    id: 'proto-10',
    region: 'Corel',
    stepNumber: 2,
    name: 'Cactuar Crush II: Kid G\'s Trial',
    unlockChapter: 'Ch. 9',
    mechanic: 'Reactor 2; Aerith Cactuar Crush using Light/Dark Ward swapping (Rank III = 2,500 pts).',
    reward: '5 Party EXP, Corel Protorelic progress 2/4',
  },
  {
    id: 'proto-11',
    region: 'Corel',
    stepNumber: 3,
    name: 'Cactuar Crush III: Unfriendly Competition',
    unlockChapter: 'Ch. 12',
    mechanic: 'Unlocks after Ch. 12 Hightailing It. Yuffie Reactor 3 (Rank III = 4,000 pts; Hard = 6,000).',
    reward: '5 Party EXP, Corel Protorelic progress 3/4',
  },
  {
    id: 'proto-12',
    region: 'Corel',
    stepNumber: 4,
    name: 'Cactuar Crush IV: Bladesman of Legend',
    unlockChapter: 'Ch. 12',
    mechanic: 'Aerith Reactor 4 (Rank III = 4,000 pts; Hard = 6,000) + Kid G boss duel.',
    reward: 'Corel Protorelic, Cactuar Crusher trophy, Treasure Trove #49/#50 path, 5 Party EXP',
    notes: 'Assess Gigantuar (#177), Gargantuar (#178), and Kid G (#179). Clear all 4 extra Hard stages of Cactuar Crush for 20 Party EXP + #50.',
  },
  // Gongaga (13..16)
  {
    id: 'proto-13',
    region: 'Gongaga',
    stepNumber: 1,
    name: 'Turks Training Facility V-B',
    unlockChapter: 'Ch. 9',
    mechanic: '3-wave VR combat evaluation in the northern Gongaga ruins.',
    reward: '5 Party EXP, Gongaga Protorelic progress 1/4',
  },
  {
    id: 'proto-14',
    region: 'Gongaga',
    stepNumber: 2,
    name: 'Turks Training Facility A-D',
    unlockChapter: 'Ch. 9',
    mechanic: '3-wave combat simulation near the southern river ruins.',
    reward: '5 Party EXP, Gongaga Protorelic progress 2/4',
  },
  {
    id: 'proto-15',
    region: 'Gongaga',
    stepNumber: 3,
    name: 'Turks Training Facility W-T',
    unlockChapter: 'Ch. 9',
    mechanic: '3-wave tactical ambush trial accessed via Forest Chocobo mushroom bounce.',
    reward: '5 Party EXP, Gongaga Protorelic progress 3/4',
  },
  {
    id: 'proto-16',
    region: 'Gongaga',
    stepNumber: 4,
    name: 'Turks Training Facility B-T',
    unlockChapter: 'Ch. 9',
    mechanic: 'Final Turks VR evaluation against elite Shinra units.',
    reward: 'Gongaga Protorelic, Honorary Turk trophy, 5 Party EXP',
  },
  // Cosmo Canyon (17..20)
  {
    id: 'proto-17',
    region: 'Cosmo Canyon',
    stepNumber: 1,
    name: 'Gears and Gambits I: Avalanche HQ',
    unlockChapter: 'Ch. 10',
    mechanic: 'Program elemental mini-bots to exploit lane shields and destroy the core.',
    reward: '5 Party EXP, Cosmo Protorelic progress 1/4',
    notes: 'Easy combat difficulty also lowers enemy pressure in the extra Hard stages of Gears and Gambits.',
  },
  {
    id: 'proto-18',
    region: 'Cosmo Canyon',
    stepNumber: 2,
    name: 'Gears and Gambits II: Empyrean Ruins',
    unlockChapter: 'Ch. 10',
    mechanic: 'Stage 2 — counter flying drones and ranged turrets with Ice/Lightning bots.',
    reward: '5 Party EXP, Cosmo Protorelic progress 2/4',
  },
  {
    id: 'proto-19',
    region: 'Cosmo Canyon',
    stepNumber: 3,
    name: 'Gears and Gambits III: Capital Ruins',
    unlockChapter: 'Ch. 10',
    mechanic: 'Stage 3 — equip Gravity/Cura support gambits to swarm the central boss.',
    reward: '5 Party EXP, Cosmo Protorelic progress 3/4',
  },
  {
    id: 'proto-20',
    region: 'Cosmo Canyon',
    stepNumber: 4,
    name: 'Gears and Gambits IV: Temple Ruins',
    unlockChapter: 'Ch. 10',
    mechanic: 'Stage 4 finale; unlocks 4 extra Hard stages of Gears and Gambits (20 Party EXP + Treasure Trove #51).',
    reward: 'Cosmo Canyon Protorelic, The Gambit Paid Off trophy, 5 Party EXP',
  },
  // Nibel (21..24)
  {
    id: 'proto-21',
    region: 'Nibel',
    stepNumber: 1,
    name: 'Adumbral Throng',
    unlockChapter: 'Ch. 11',
    mechanic: 'Escort the black-robed travelers through the Nibel ruins and clear ambushes.',
    reward: '5 Party EXP, Nibel Protorelic progress 1/4',
  },
  {
    id: 'proto-22',
    region: 'Nibel',
    stepNumber: 2,
    name: 'Airstrip Amblers',
    unlockChapter: 'Ch. 11',
    mechanic: 'Escort travelers along the Nibel Airstrip coast and defeat fiends.',
    reward: '5 Party EXP, Nibel Protorelic progress 2/4',
  },
  {
    id: 'proto-23',
    region: 'Nibel',
    stepNumber: 3,
    name: 'Cursed Confidant',
    unlockChapter: 'Ch. 11',
    mechanic: 'Follow the procession through the eastern coves via Ocean Chocobo.',
    reward: '5 Party EXP, Nibel Protorelic progress 3/4',
  },
  {
    id: 'proto-24',
    region: 'Nibel',
    stepNumber: 4,
    name: 'Shoreline Shamblers',
    unlockChapter: 'Ch. 11',
    mechanic: 'Confront the Eccentric Swordsman at the reactor shoreline ruins.',
    reward: 'Nibel Protorelic, Professional Handler trophy, 5 Party EXP',
    notes: 'Completing all 24 regional Protorelics unlocks the Meridian Ocean final island in Ch. 13.',
  },
  // Meridian Ocean — Gilgamesh Island (25..28, spoilerSafeName required!)
  {
    id: 'proto-25',
    region: 'Meridian Ocean',
    stepNumber: 1,
    name: 'Shrine of the Hazy Moon (Titan & Bahamut Arisen)',
    spoilerSafeName: 'Meridian Sanctuary Trial I (Dual Summons)',
    unlockChapter: 'Ch. 13',
    mechanic: 'Simultaneous dual-summon tempering battle (in-game Phenomenon #2). Requires owning both Summon Materia.',
    reward: '5 Party EXP, unlocks Gilgamesh Gardens 1/3',
    notes: 'Burn Titan first with Wind magic before Bahamut Arisen charges Gigaflare.',
  },
  {
    id: 'proto-26',
    region: 'Meridian Ocean',
    stepNumber: 2,
    name: 'Shrine of the Moonbow (Phoenix & Kujata)',
    spoilerSafeName: 'Meridian Sanctuary Trial II (Dual Summons)',
    unlockChapter: 'Ch. 13',
    mechanic: 'Simultaneous dual-summon battle (in-game Phenomenon #3). Focus Kujata while Phoenix links are inactive.',
    reward: '5 Party EXP, unlocks Gilgamesh Gardens 2/3',
    notes: 'Link Elemental + Fire on armor to neutralize Phoenix and Fire-attuned Kujata.',
  },
  {
    id: 'proto-27',
    region: 'Meridian Ocean',
    stepNumber: 3,
    name: 'Shrine of the Full Moon (Alexander & Odin)',
    spoilerSafeName: 'Meridian Sanctuary Trial III (Dual Summons)',
    unlockChapter: 'Ch. 13',
    mechanic: 'Simultaneous dual-summon battle (in-game Phenomenon #4). Bait Odin out with ATB skills before breaking Alexander\'s arms.',
    reward: '5 Party EXP, unlocks Gilgamesh Gardens 3/3',
    notes: 'Avoid Odin\'s Zantetsuken buildup by dodging Reprisal/Warning attacks and applying debuffs.',
  },
  {
    id: 'proto-28',
    region: 'Meridian Ocean',
    stepNumber: 4,
    name: 'Gilgamesh Gardens (Gilgamesh Superboss)',
    spoilerSafeName: 'Meridian Central Sanctum (Secret Ocean Superboss)',
    unlockChapter: 'Ch. 13',
    mechanic: 'Lv. 70 superboss duel (in-game Phenomenon #1, unlocks after the 3 Shrines). Assess #225 Gilgamesh!',
    reward: 'Gilgamesh Summon Materia, Transmuter Chips for Genji Gloves, Genji Earrings, and Genji Ring, Bladesman of Legend trophy, 5 Party EXP',
    notes: 'Use Fire magic against his shields. Time your guard during Genji Blade flurries and interrupt his stances.',
    replayNotes: 'This win unlocks Chadley’s Brutal Challenges and Legendary Bouts once you have cleared the story.',
  },
];

export const EXCAVATIONS: ExcavationEntry[] = [
  {
    id: 'exc-01',
    region: 'Grasslands',
    name: 'Bygone Settlement',
    lifespringRequirement: '2 Grasslands Lifesprings',
    chips: ['Windmill Gear', 'Armor Upgrades 1', 'Cushion'],
  },
  {
    id: 'exc-02',
    region: 'Grasslands',
    name: 'Pipeline Depository',
    lifespringRequirement: '6 Grasslands Lifesprings',
    chips: ['Camaraderie Earrings', 'Basic Accessories', 'Armor Upgrades 2'],
  },
  {
    id: 'exc-03',
    region: 'Junon',
    name: 'The Scars of War',
    lifespringRequirement: '2 Junon Lifesprings',
    chips: ['Psychic\'s Charm', 'Armor Upgrades 3', 'Armor Upgrades 4'],
  },
  {
    id: 'exc-04',
    region: 'Corel',
    name: 'Valve Factory Ruins',
    lifespringRequirement: '2 Corel Lifesprings',
    chips: ['Armor Upgrades 5', 'Advanced Accessories', 'Boiler Valve'],
  },
  {
    id: 'exc-05',
    region: 'Corel',
    name: 'Deserted Village',
    lifespringRequirement: '4 Corel Lifesprings',
    chips: ['Karmic Cowl', 'Bird Trap', 'Armor Upgrades 6'],
  },
  {
    id: 'exc-06',
    region: 'Gongaga',
    name: 'Mako-Laden Canyon',
    lifespringRequirement: '2 Gongaga Lifesprings',
    chips: ['Armor Upgrades 7', 'Supreme Accessories'],
  },
  {
    id: 'exc-07',
    region: 'Gongaga',
    name: 'Wildgrove Ruins',
    lifespringRequirement: '6 Gongaga Lifesprings',
    chips: ['Malboro Orb', 'Immunity Accessories', 'Armor Upgrades 8'],
  },
  {
    id: 'exc-08',
    region: 'Cosmo Canyon',
    name: 'Dilapidated Ship',
    lifespringRequirement: '2 Cosmo Canyon Lifesprings',
    chips: ['Armor Upgrades 9', 'Healing Carcanet', 'Advanced Items'],
  },
  {
    id: 'exc-09',
    region: 'Cosmo Canyon',
    name: 'Cosmo Range Ruins',
    lifespringRequirement: '4 Cosmo Canyon Lifesprings',
    chips: ['Draconic Ring', 'Armor Upgrades 10', 'Safety Bit'],
  },
  {
    id: 'exc-10',
    region: 'Nibel',
    name: 'Island Base',
    lifespringRequirement: '2 Nibel Lifesprings',
    chips: ['Armor Upgrades 11', 'Armor Upgrades 12', 'Expeditionary Medal'],
  },
];

export const MOOGLE_EMPORIUMS: MoogleEmporiumEntry[] = [
  {
    id: 'mog-01',
    rank: 1,
    region: 'Grasslands',
    intelName: 'Prairie Moogle',
    unlockChapter: 'Ch. 2',
    keyStock: 'The Art of Swordplay Vol. I, Way of the Fist Vol. I, HP Up Materia Earrings, Ether, Ruby, Emerald',
  },
  {
    id: 'mog-02',
    rank: 2,
    region: 'Junon',
    intelName: 'Mariner Moogle',
    unlockChapter: 'Ch. 4',
    keyStock: 'Tale of the Red Warrior Vol. I, Telluric Scriptures Vol. II, Precision Defense Focus Materia Earrings',
  },
  {
    id: 'mog-03',
    rank: 3,
    region: 'Corel',
    intelName: 'Tropical Moogle (Corel Site 1 of 2 — North Corel)',
    unlockChapter: 'Ch. 7',
    keyStock: 'Sharpshooter\'s Companion Vol. II, Secrets of the Ninja Vol. I, Fire Materia Earrings',
  },
  {
    id: 'mog-04',
    rank: 4,
    region: 'Corel',
    intelName: 'Wasteland Moogle (Corel Site 2 of 2 — South Corel Desert)',
    unlockChapter: 'Ch. 9',
    keyStock: 'The Art of Swordplay Vol. IV, Fortunes Untold Vol. II, Vibrodetector',
  },
  {
    id: 'mog-05',
    rank: 5,
    region: 'Gongaga',
    intelName: 'Woodland Moogle',
    unlockChapter: 'Ch. 9',
    keyStock: 'Way of the Fist Vol. IV, Fortunes Untold Vol. III, Sapphire',
  },
  {
    id: 'mog-06',
    rank: 6,
    region: 'Cosmo Canyon',
    intelName: 'Highlands Moogle',
    unlockChapter: 'Ch. 10',
    keyStock: 'Telluric Scriptures Vol. IV, Tale of the Red Warrior Vol. V, Empowerment Materia Earrings, Elixir',
  },
  {
    id: 'mog-07',
    rank: 7,
    region: 'Nibel',
    intelName: 'Highland Moogle (Nibel Coast — Max Rank 7)',
    unlockChapter: 'Ch. 11',
    keyStock: 'Sharpshooter\'s Companion Vol. IV, Secrets of the Ninja Vol. V, Moogle\'s Amulet (unlocks Moogle Lover trophy & Treasure Trove #66)',
  },
];

export const CLASSIFIED_INTEL: ClassifiedIntelEntry[] = [
  {
    id: 'cls-01',
    region: 'Grasslands',
    bossName: 'Quetzalcoatl',
    unlockRequirement: 'Scan 4 of 6 Grasslands Lifesprings',
    normalDrop: 'Quetzalcoatl Talon (Windmill Gear quest material)',
    hardModeManuscript: 'The Art of Swordplay Vol. VIII (Cloud) + Sinister Quetzalcoatl Talon (Hard-only Genji Gloves material)',
    tactics:
      'Weak to Ice. Interrupt aerial charges with Blizzara or Blizzaga and use Focused Thrust to build stagger.',
  },
  {
    id: 'cls-02',
    region: 'Junon',
    bossName: 'Mindflayer',
    unlockRequirement: 'Scan all 4 Junon Lifesprings',
    normalDrop: 'Mindflayer Crown',
    hardModeManuscript: 'Sharpshooter\'s Companion Vol. IX (Barret) + Vile Mindflayer Crown (Hard-only Genji Earrings material)',
    tactics:
      'No elemental weakness; use Synergy Abilities to instantly pressure it. Hide behind spawned boulders during Psychic Scream or interrupt with Stop/Sleep.',
  },
  {
    id: 'cls-03',
    region: 'Corel',
    bossName: 'Tonberry King',
    unlockRequirement: 'Scan all 6 Corel Lifesprings (South Corel Desert, Ch. 9)',
    normalDrop: 'Tonberry King\'s Robe + Pristine Crown (for Johnny\'s Seaside Inn Gold Star)',
    hardModeManuscript: 'Way of the Fist Vol. XII (Tifa) + Tonberry King\'s Wretched Robe (Hard-only Genji Ring material)',
    tactics:
      'Equip Safety Bit / Karmic Cowl or Warding + Subversion against Instant Death. Pressure to knock off its Pristine Crown, and ASSESS the spawned Tonberry (#050)!',
  },
  {
    id: 'cls-04',
    region: 'Gongaga',
    bossName: 'Great Malboro',
    unlockRequirement: 'Scan 4 Gongaga Lifesprings',
    normalDrop: 'Great Malboro Tendril',
    hardModeManuscript: 'Fortunes Untold Vol. VIII (Cait Sith) + Slimy Malboro Tendril (Hard-only Genji Gloves material)',
    tactics:
      'Weak to Ice. Equip Ribbon / Cleansing / Warding + Poison & Petrify against Bad Breath. Hit its gaping mouth with Blizzaga during Bad Breath wind-up to instantly pressure.',
  },
  {
    id: 'cls-05',
    region: 'Cosmo Canyon',
    bossName: 'Jabberwock',
    unlockRequirement: 'Scan all 6 Cosmo Canyon Lifesprings',
    normalDrop: 'Jabberwock Horn',
    hardModeManuscript: 'The Art of Swordplay Vol. XII (Cloud) + Heavy Jabberwock Horn (Hard-only Genji Earrings material)',
    tactics:
      'Weak to Fire. Cast Firaga to break its Gorgon Gaze stone aura and protect allies with Gold Needles / Warding + Petrify.',
  },
  {
    id: 'cls-06',
    region: 'Nibel',
    bossName: 'King Zu',
    unlockRequirement: 'Scan all 4 Nibel Lifesprings',
    normalDrop: 'King Zu Feather',
    hardModeManuscript: 'Secrets of the Ninja Vol. XII (Yuffie) + Argent King Zu Feather (Hard-only Genji Ring material)',
    tactics:
      'Weak to Lightning. Focus-destroy both Wings with Thundaga/Arcane Ward during Swan Song to cancel its lethal arena-wide dive bomb.',
  },
];

export const AFFINITY_PILLARS: AffinityPillarEntry[] = [
  {
    id: 'aff-tifa',
    companion: 'Tifa',
    oddJobCount: 7,
    ch6BeachwearMatch: 'Cloud Ocean Chocobo <-> Tifa Majestic Glamour, OR Cloud Wild Surf <-> Tifa Shining Spirit.',
    keyStoryBoosts: 'Ch. 4 Junon Parade (aim for 101,000+ Likes), Ch. 6 Beachwear match & helping Tifa + Red XIII on the beach, Ch. 12 Loveless performance.',
    dialogueWarning: 'During the Chapter 10 River of Lights festival, speak to Tifa before Aerith. Replaying a chapter keeps your best result for each conversation.',
    synergyMoves: 'Trigger all 6 Cloud-linked Synergy moves once (including actually landing Cloud\'s Counterfire counter against an incoming projectile!).',
  },
  {
    id: 'aff-aerith',
    companion: 'Aerith',
    oddJobCount: 7,
    ch6BeachwearMatch: 'Cloud Ocean Chocobo <-> Aerith Floral Delight, OR Cloud Wild Surf <-> Aerith Pink Mermaid (can match Tifa & Aerith together!).',
    keyStoryBoosts: 'Ch. 4 Junon Parade (aim for 101,000+ Likes), Ch. 6 Beachwear match & helping Aerith + Barret on the beach, Ch. 12 Loveless performance.',
    dialogueWarning: 'CRITICAL (Ch. 10 River of Lights): ALWAYS speak to Aerith LAST — initiating her conversation immediately ends the festival scene.',
    synergyMoves: 'Use both Synergy Abilities + Cloud\'s Offensive/Counterfire (must connect) + Aerith\'s Spell Blade / Bodyguard once each.',
  },
  {
    id: 'aff-barret',
    companion: 'Barret',
    oddJobCount: 7,
    ch6BeachwearMatch: 'No swimsuit match; boost in Ch. 6 by choosing to assist Aerith & Barret during the beachfront boss attack.',
    keyStoryBoosts: 'Ch. 6 Beach Boss partner choice, Ch. 7 Corel Coal Mines Lever LEFT (riskier track) + high minecart score, Ch. 8 Corel Prison Buggy Escape performance.',
    dialogueWarning: 'Speak to Barret BEFORE Aerith at Ch. 10 River of Lights. All 7 Barret Odd Jobs at Gold Star maximize his Play Log percentage.',
    synergyMoves: 'Trigger all 6 Cloud-Barret Synergy Skills & Abilities at least once (verify Counterfire lands on a ranged hit).',
  },
  {
    id: 'aff-redxiii',
    companion: 'Red XIII',
    oddJobCount: 7,
    ch6BeachwearMatch: 'No swimsuit match; boost in Ch. 6 by choosing to assist Tifa & Red XIII during the beachfront boss attack.',
    keyStoryBoosts: 'Ch. 5 Shinra-8 Queen\'s Blood finals win vs. Red XIII, Ch. 8 Gold Saucer 3D Brawler win vs. Dio, Ch. 12 Gold Saucer Queen\'s Blood rematch before resting.',
    dialogueWarning: 'Speak to Red XIII BEFORE Aerith at Ch. 10 River of Lights. Remember his Ch. 12 Queen\'s Blood rematch in Wonderment Square before resting at Ghost Square.',
    synergyMoves: 'Trigger all 6 Cloud-Red XIII Synergy Skills & Abilities at least once (confirm Counterfire triggers).',
  },
  {
    id: 'aff-yuffie',
    companion: 'Yuffie',
    oddJobCount: 7,
    ch6BeachwearMatch: 'No swimsuit match; instead, nail her Ch. 6 Recruitment Dialogue: "Beat it." -> "Kinda." -> "Hardly." -> "...You can come with."',
    keyStoryBoosts: 'Ch. 6 Optimal Recruitment sequence, Ch. 7 Corel Coal Mines Lever RIGHT (safer track) + high minecart score, Ch. 12 optional 3D Brawler duel vs. Yuffie before resting.',
    dialogueWarning: 'Yuffie joins late (missing Ch. 2 & Ch. 4 conversations), so her Ch. 6 dialogue chain and Ch. 12 3D Brawler match are essential for 100% affinity. Talk to her BEFORE Aerith in Ch. 10.',
    synergyMoves: 'Trigger all 6 Cloud-Yuffie Synergy Skills & Abilities at least once (Foxflame, Shuriken Sync, Counterfire, and both Synergy Abilities).',
  },
];

export const DATE_AND_LOVELESS_RULES: DateAndLovelessRules = {
  overview:
    'Press L1 in town to see each companion’s relationship icon. It shows up to 50%. If you replay a scene later, the game keeps your best result for that event.',
  chapter8Date: {
    trigger: 'After resting at the Ghost Square Haunted Hotel during your first Gold Saucer visit in Chapter 8.',
    eligiblePartners: 'Highest affinity among Tifa, Aerith, or Yuffie tours the Gold Saucer with Cloud.',
    soloFallback:
      'If Barret or Red XIII leads (or all scores are low), Cloud tours solo — Red XIII appears briefly in the elevator if leading, and viewing Jessie\'s photo solo triggers an alternate flashback.',
  },
  chapter12Date: {
    lockInPoint:
      'Permanently locked for that run when resting at Ghost Square Hotel ("Prepare for Tomorrow"). Finish optional Ch. 12 Yuffie 3D Brawler & Red XIII Queen\'s Blood matches first.',
    eligiblePartners: 'Tifa, Aerith, Yuffie, Barret, or Red XIII (highest score wins on first playthrough).',
    lowAffinityFallback:
      'If all five companions are below about 44% affinity, Cloud goes with Cait Sith, Cid, and Vincent instead. This group only has a Standard ending.',
    intimateThreshold:
      'Reaching roughly 75%–80%+ relationship level unlocks each main companion\'s Intimate Skywheel Conclusion automatically.',
    chapter14Impact:
      'Your Chapter 12 companion/affinity rankings slightly alter one dream-sequence dialogue line and influence party team assignments during the Chapter 14 multi-phase final bosses.',
  },
  lovelessPlay: {
    castRoles:
      'Cloud plays Alphreid, Barret plays Varvados, Red XIII plays Garm, and Cait Sith narrates. Rosa is played by Tifa (Tifa date), Yuffie (Yuffie date), or Aerith (Aerith, Barret, Red XIII, or Cait Sith date).',
    soulmateChoiceNote:
      'Choosing Alphreid\'s soulmate in Act 3 does NOT change affinity; it only changes the closing scene and QTE sequence.',
    trophyRequirement:
      'Critically Acclaimed trophy requires an S-Rank or higher review (several missed/Bad inputs are tolerated across Acts 1–3).',
    troveRequirement:
      'Johnny\'s Treasure Trove (#37–#43) requires achieving S-Rank in Loveless 3 separate times — once each with Aerith, Tifa, and Yuffie as Rosa via Chapter Select + Extra Settings.',
  },
  extraSettingsPostgame: {
    unlockCondition: 'Unlocks in System > Extra Settings immediately upon clearing Chapter 14 on any difficulty.',
    companionSelectRule:
      'Manually pick your Chapter 8 or Chapter 12 Date companion before resting at Ghost Square Hotel (requires >= 44% affinity for each main companion; Cait Sith/Cid/Vincent is always selectable).',
    conclusionToggle:
      'Toggle Chapter 12 Date Event Conclusion directly between Standard Conclusion and Intimate Conclusion for all 5 main companions.',
    additionalToggles: [
      'Material Auto-Collection (auto-loots nearby open-world crafting nodes)',
      'Skip Zack\'s Story (skips playable interlude segments on repeat Chapter Select runs)',
      'Tactical Mode Slowdown customization & Remove Cloud from Party',
      'Check the Play Log and press R1 to see exact relationship scores from 0% to 100%.',
    ],
  },
};

export const REGIONAL_INTEL_ITEMS: RegionalIntelItemEntry[] = [
  // ---- CHOCOBO INTEL (4: ci-01..ci-04) ----
  {
    id: 'ci-01',
    kind: 'Chocobo Intel',
    region: 'Grasslands',
    name: 'All-Rounders of the Grasslands',
    chapter: 'Ch. 2',
    details:
      'Automatic Chapter 2 story stealth capture of Piko at Bill\'s Ranch. Unlocks Grasslands Chocobo riding, swamp swimming, scent-trail digging, and Hustle de Chocobo.',
  },
  {
    id: 'ci-02',
    kind: 'Chocobo Intel',
    region: 'Junon',
    name: 'Birds of the Mountain',
    chapter: 'Ch. 4',
    details:
      'Unlocked via Odd Job #6 (Stuck in a Rut) at Gabe\'s Ranch. Stealth-capture Belle to unlock Mountain Chocobo cliff scaling across Junon\'s red-arrow walls.',
  },
  {
    id: 'ci-03',
    kind: 'Chocobo Intel',
    region: 'Cosmo Canyon',
    name: 'Cosmo Canyon\'s Soaring Birds',
    chapter: 'Ch. 10',
    details:
      'Unlocked via Odd Job #20 (Bonds of Trust) at Kamaria\'s Ranch. Stealth-capture Aponi to unlock Sky Chocobo updraft gliding and Glide de Chocobo Courses 1–3.',
  },
  {
    id: 'ci-04',
    kind: 'Chocobo Intel',
    region: 'Nibel',
    name: 'Feathered Waverunners',
    chapter: 'Ch. 11',
    details:
      'Unlocked via Odd Job #24 (Esoteric Secrets of the Elders) at the Chocobo Sage\'s Manor. Stealth-capture Selena to unlock Ocean Chocobo water-jet skimming and Chocograss harvesting.',
  },

  // ---- ACTIVATION INTEL: 32 REMNAWAVE TOWERS (twr-01..twr-32) ----
  // Grasslands (6)
  {
    id: 'twr-01',
    kind: 'Activation Intel',
    region: 'Grasslands',
    name: 'Bill\'s Ranch Tower',
    chapter: 'Ch. 2',
    details:
      'Central Grasslands beside Bill\'s Ranch. Story tutorial activation in Chapter 2; reveals surrounding Grasslands World Intel (note: towers reveal nearby Intel pins but do not clear map fog).',
  },
  {
    id: 'twr-02',
    kind: 'Activation Intel',
    region: 'Grasslands',
    name: 'Eastern Seaboard Tower',
    chapter: 'Ch. 2',
    details:
      'Eastern Grasslands coastline. Follow the eastern main road past Bill\'s Ranch and activate the ground-level terminal beside the tower.',
  },
  {
    id: 'twr-03',
    kind: 'Activation Intel',
    region: 'Grasslands',
    name: 'Swamplands Tower',
    chapter: 'Ch. 2',
    details:
      'Southern Grasslands bordering the marsh. Follow the southern road straight to the tower base before crossing the swamp.',
  },
  {
    id: 'twr-04',
    kind: 'Activation Intel',
    region: 'Grasslands',
    name: 'Plains Tower',
    chapter: 'Ch. 2',
    details:
      'Northern Grasslands plains along the main roadside between Kalm and the northern coast. Ride straight to the roadside scaffold.',
  },
  {
    id: 'twr-05',
    kind: 'Activation Intel',
    region: 'Grasslands',
    name: 'Kalm Outskirts Tower',
    chapter: 'Ch. 2',
    details:
      'Western Grasslands outside Kalm. Head west from Kalm, turn right at the broken road segment, and ride north into the arid ridge.',
  },
  {
    id: 'twr-06',
    kind: 'Activation Intel',
    region: 'Grasslands',
    name: 'Wastelands Tower',
    chapter: 'Ch. 2',
    details:
      'Far-western Grasslands desert. Take either the southern or western road out of Kalm into the western badlands to reach the console.',
  },
  // Junon (5)
  {
    id: 'twr-07',
    kind: 'Activation Intel',
    region: 'Junon',
    name: 'Seabreeze Tower',
    chapter: 'Ch. 4',
    details:
      'Western Junon coast, northwest of Gabe\'s Ranch. Reachable right after exiting Mythril Mine before unlocking the Mountain Chocobo.',
  },
  {
    id: 'twr-08',
    kind: 'Activation Intel',
    region: 'Junon',
    name: 'Buffeted Cape Tower',
    chapter: 'Ch. 4',
    details:
      'Northern Junon headland overlooking the sea cliffs. Climb the tower frame to flip the activation console at the top.',
  },
  {
    id: 'twr-09',
    kind: 'Activation Intel',
    region: 'Junon',
    name: 'Batteryhill Tower',
    chapter: 'Ch. 4',
    details:
      'Central Junon hillside above the artillery road. Ascend the steel structure to access the upper console.',
  },
  {
    id: 'twr-10',
    kind: 'Activation Intel',
    region: 'Junon',
    name: 'Piedmont Tower',
    chapter: 'Ch. 4',
    details:
      'Southeastern Junon foothills along the road toward Crow\'s Nest. Climb to the top platform to ping southern Junon Intel.',
  },
  {
    id: 'twr-11',
    kind: 'Activation Intel',
    region: 'Junon',
    name: 'Prospect Tower',
    chapter: 'Ch. 4',
    details:
      'Eastern Junon highland ridge near Crow\'s Nest. Scale the tower ladders to reveal the remaining eastern Junon sites.',
  },
  // Corel (6: 2 North Ch. 7 + 4 South Ch. 9)
  {
    id: 'twr-12',
    kind: 'Activation Intel',
    region: 'Corel',
    name: 'Costa Port Tower',
    chapter: 'Ch. 7',
    details:
      'Northern Corel coast just south of Costa del Sol. Accessible upon leaving the resort in Chapter 7; climb to the top console.',
  },
  {
    id: 'twr-13',
    kind: 'Activation Intel',
    region: 'Corel',
    name: 'Seashell Coast Tower',
    chapter: 'Ch. 7',
    details:
      'Northern Corel foothills along the coastal climb toward Mt. Corel. Climb the tower to reveal Northern Corel sites.',
  },
  {
    id: 'twr-14',
    kind: 'Activation Intel',
    region: 'Corel',
    name: 'Wasteland Tower',
    chapter: 'Ch. 9',
    details:
      'Southern Corel desert just south of the Gold Saucer. First tower reached after unlocking the Buggy in Chapter 9.',
  },
  {
    id: 'twr-15',
    kind: 'Activation Intel',
    region: 'Corel',
    name: 'Riverside Tower',
    chapter: 'Ch. 9',
    details:
      'Central-south Corel desert, southeast of Wasteland Tower near the oasis waterway. Climb the yellow ledge wall across from the tower, L2 grapple-swing across, and climb to the terminal.',
  },
  {
    id: 'twr-16',
    kind: 'Activation Intel',
    region: 'Corel',
    name: 'Stonearch Tower',
    chapter: 'Ch. 9',
    details:
      'Northeastern Corel desert plateau near the sandstone arches and Stonebowl cave. Climb the ladder and yellow ledge wall to reach the console.',
  },
  {
    id: 'twr-17',
    kind: 'Activation Intel',
    region: 'Corel',
    name: 'Ravine Tower',
    chapter: 'Ch. 9',
    details:
      'Southeastern Corel desert edge. Pass through the northern tunnel, chain two L2 grappling points onto the cliff, climb the ladders, and grapple across to the yellow ledges; anchors the path to Unholy Union, Rockspout Lifespring, and Wasteland Moogle.',
  },
  // Gongaga (5)
  {
    id: 'twr-18',
    kind: 'Activation Intel',
    region: 'Gongaga',
    name: 'Midriver Isle Tower',
    chapter: 'Ch. 9',
    details:
      'Northwestern Gongaga river island. Cross the bridges northeast of the marker, descend the stairs, and swim across to the tower.',
  },
  {
    id: 'twr-19',
    kind: 'Activation Intel',
    region: 'Gongaga',
    name: 'Old Pipeline Tower',
    chapter: 'Ch. 9',
    details:
      'Southeast of Gongaga Village along the story path toward the Gongaga Reactor. Climb the hanging rope to reach the top console.',
  },
  {
    id: 'twr-20',
    kind: 'Activation Intel',
    region: 'Gongaga',
    name: 'Verdant Plateau Tower',
    chapter: 'Ch. 9',
    details:
      'Southern Gongaga highland past the village south gate (opens during Freeflier Pilot). Use the Forest Chocobo mushroom bounce to vault up the hill.',
  },
  {
    id: 'twr-21',
    kind: 'Activation Intel',
    region: 'Gongaga',
    name: 'Gongaga Ruins Tower',
    chapter: 'Ch. 9',
    details:
      'Southeastern Gongaga ruins. Ride the long root southeast of Verdant Plateau Tower to the Observation Tower, descend west, then climb behind the tower and slide the south root onto its ledge.',
  },
  {
    id: 'twr-22',
    kind: 'Activation Intel',
    region: 'Gongaga',
    name: 'Fungi Forest Tower',
    chapter: 'Ch. 9',
    details:
      'Southwestern Gongaga canopy. Swim across the river directly south of the tower, ascend the island stairs, and bounce from the eastern cliff mushroom.',
  },
  // Cosmo Canyon (6)
  {
    id: 'twr-23',
    kind: 'Activation Intel',
    region: 'Cosmo Canyon',
    name: 'Kamaria\'s Ranch Tower',
    chapter: 'Ch. 10',
    details:
      'Directly beside Kamaria\'s Ranch along the main Chapter 10 entry path before descending into the canyon floor.',
  },
  {
    id: 'twr-24',
    kind: 'Activation Intel',
    region: 'Cosmo Canyon',
    name: 'Crimson Earth Tower',
    chapter: 'Ch. 10',
    details:
      'Upper basin below Kamaria\'s Ranch. After unlocking the Sky Chocobo in Bonds of Trust, glide straight off the ranch ramp to reach the tower terminal.',
  },
  {
    id: 'twr-25',
    kind: 'Activation Intel',
    region: 'Cosmo Canyon',
    name: 'Dried Oasis Tower',
    chapter: 'Ch. 10',
    details:
      'Central Cosmo Canyon desert floor, directly reachable on Chocobo from Crimson Earth Tower. Climb to the upper deck.',
  },
  {
    id: 'twr-26',
    kind: 'Activation Intel',
    region: 'Cosmo Canyon',
    name: 'Gliding Range Tower',
    chapter: 'Ch. 10',
    details:
      'Western canyon flats reachable straight from Dried Oasis Tower. Climb the scaffold to reveal the surrounding gliding courses.',
  },
  {
    id: 'twr-27',
    kind: 'Activation Intel',
    region: 'Cosmo Canyon',
    name: 'Spiritwastes Tower',
    chapter: 'Ch. 10',
    details:
      'Northeastern Cosmo Canyon desert below the village bridge. Sprint off the adjacent ramp with your Sky Chocobo to land on the tower platform.',
  },
  {
    id: 'twr-28',
    kind: 'Activation Intel',
    region: 'Cosmo Canyon',
    name: 'Ancient Capital Tower',
    chapter: 'Ch. 10',
    details:
      'High southern plateau. Follow the gliding course uphill from Gliding Range No. 6 (skip No. 15) up to Gliding Range No. 16, then glide across to unlock fast travel to the plateau.',
  },
  // Nibel (4)
  {
    id: 'twr-29',
    kind: 'Activation Intel',
    region: 'Nibel',
    name: 'Airstrip Tower',
    chapter: 'Ch. 11',
    details:
      'Just east of the Nibel Airstrip where the Tiny Bronco touches down at the start of Chapter 11.',
  },
  {
    id: 'twr-30',
    kind: 'Activation Intel',
    region: 'Nibel',
    name: 'Gull Bridge Tower',
    chapter: 'Ch. 11',
    details:
      'Central Nibel river crossing. Requires Selena the Ocean Chocobo (Esoteric Secrets of the Elders): hold water-jet boost over the river beside the tower to land atop it.',
  },
  {
    id: 'twr-31',
    kind: 'Activation Intel',
    region: 'Nibel',
    name: 'Beach Hill Tower',
    chapter: 'Ch. 11',
    details:
      'Northern Nibel coastal bluff. Approach from the shoreline beach and climb the seaside stairs and tower ladder to reach the console.',
  },
  {
    id: 'twr-32',
    kind: 'Activation Intel',
    region: 'Nibel',
    name: 'Whitecap Reef Tower',
    chapter: 'Ch. 11',
    details:
      'Eastern Nibel offshore reef island. Approach from the northwest on Selena, water-jet up onto the sea cliff, and finish climbing the yellow ledges.',
  },

  // ---- FIEND INTEL: 32 COMBAT ASSIGNMENTS (fnd-01..fnd-32) ----
  // Grasslands (6)
  {
    id: 'fnd-01',
    kind: 'Fiend Intel',
    region: 'Grasslands',
    name: 'Voracious and Venomous',
    chapter: 'Ch. 2',
    details:
      'Targets: Venorat x2. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; avoid being inflicted with Poison (hit with Ice and dodge Toxic Bite).',
  },
  {
    id: 'fnd-02',
    kind: 'Fiend Intel',
    region: 'Grasslands',
    name: 'Bearer of Grudges',
    chapter: 'Ch. 2',
    details:
      'Targets: Enmidunk x2. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (Fire magic rapidly pressures).',
  },
  {
    id: 'fnd-03',
    kind: 'Fiend Intel',
    region: 'Grasslands',
    name: 'Keepers of the Burrow',
    chapter: 'Ch. 2',
    details:
      'Targets: Mi x3. 3 Objectives (Play Log): Pressure both Fire-imbued and Ice-imbued enemies; stagger an enemy; defeat all enemies within the time limit (match opposite element).',
  },
  {
    id: 'fnd-04',
    kind: 'Fiend Intel',
    region: 'Grasslands',
    name: 'Wailing Weed',
    chapter: 'Ch. 2',
    details:
      'Targets: Mandrake x3. 3 Objectives (Play Log): Prevent enemies from using Quick Nap; stagger an enemy; defeat all enemies within the time limit (Fire/Ice burst interrupts naps).',
  },
  {
    id: 'fnd-05',
    kind: 'Fiend Intel',
    region: 'Grasslands',
    name: 'Picky Eater',
    chapter: 'Ch. 2',
    details:
      'Targets: Aggrevrikon x2. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (exploit Fire weakness).',
  },
  {
    id: 'fnd-06',
    kind: 'Fiend Intel',
    region: 'Grasslands',
    name: 'Voltaic Canine',
    chapter: 'Ch. 2',
    details:
      'Targets: Thunderclaw x2. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (cast Poison/Bio to pressure).',
  },
  // Junon (4)
  {
    id: 'fnd-07',
    kind: 'Fiend Intel',
    region: 'Junon',
    name: 'Cacophonic Corvid',
    chapter: 'Ch. 4',
    details:
      'Target: Fonadu x1. 3 Objectives (Play Log): Pressure the enemy; stagger the enemy; defeat within the time limit (evade its Death from Above dive to pressure).',
  },
  {
    id: 'fnd-08',
    kind: 'Fiend Intel',
    region: 'Junon',
    name: 'Zemze Breaks',
    chapter: 'Ch. 4',
    details:
      'Targets: Whymzelett x2. 3 Objectives (Play Log): Stagger an enemy; prevent takeoff during Soothing Breeze; defeat all enemies within the time limit (hold ATB to cast Ice/Blizzard on wind-up).',
  },
  {
    id: 'fnd-09',
    kind: 'Fiend Intel',
    region: 'Junon',
    name: 'Scorched Earth',
    chapter: 'Ch. 4',
    details:
      'Targets: Lavalisk x4 (requires Mountain Chocobo wall climb). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (Blizzard/Ice pressures instantly).',
  },
  {
    id: 'fnd-10',
    kind: 'Fiend Intel',
    region: 'Junon',
    name: 'Weather the Storm',
    chapter: 'Ch. 4',
    details:
      'Targets: Stormwing x4. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (Barret ranged attacks + Wind/Aero pressure fast).',
  },
  // Corel (6: 2 North Ch. 7 + 4 South Ch. 9)
  {
    id: 'fnd-11',
    kind: 'Fiend Intel',
    region: 'Corel',
    name: 'Hit the Squids',
    chapter: 'Ch. 7',
    details:
      'Targets: Shankhalopod x3 (Northern Corel). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (Fire magic pressures).',
  },
  {
    id: 'fnd-12',
    kind: 'Fiend Intel',
    region: 'Corel',
    name: 'Seahorsing Around',
    chapter: 'Ch. 7',
    details:
      'Targets: Heliopora Terpsicolt x3 (Northern Corel). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (Ice magic pressures).',
  },
  {
    id: 'fnd-13',
    kind: 'Fiend Intel',
    region: 'Corel',
    name: 'Top of the Pecking Order',
    chapter: 'Ch. 9',
    details:
      'Targets: Saberhawk x3 (Southern Corel Desert). 3 Objectives (Play Log): Stagger an enemy; do not get stunned; defeat all enemies within the time limit (interrupt Thunderpeck with Fire).',
  },
  {
    id: 'fnd-14',
    kind: 'Fiend Intel',
    region: 'Corel',
    name: 'Death from Below',
    chapter: 'Ch. 9',
    details:
      'Target: Duneworm x1 (Southern Corel Desert). 3 Objectives (Play Log): Stagger the enemy; do not get swallowed; defeat within the time limit (dodge Swallow and cast Blizzard/Blizzara).',
  },
  {
    id: 'fnd-15',
    kind: 'Fiend Intel',
    region: 'Corel',
    name: 'Fish out of Water',
    chapter: 'Ch. 9',
    details:
      'Targets: Bladefin x3 (Southern Corel Desert). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (strike as they leap from sand).',
  },
  {
    id: 'fnd-16',
    kind: 'Fiend Intel',
    region: 'Corel',
    name: 'Unholy Union',
    chapter: 'Ch. 9',
    details:
      'Targets: Silver Chimera x2 (grapple hilltop behind Ravine Tower). 3 Objectives (Play Log): Exploit an enemy\'s weakness; stagger an enemy; defeat all enemies within the time limit (Firebolt Blade / Fire magic).',
  },
  // Gongaga (6)
  {
    id: 'fnd-17',
    kind: 'Fiend Intel',
    region: 'Gongaga',
    name: 'A Croaking Chorus',
    chapter: 'Ch. 9',
    details:
      'Targets: Pastel Amphidex x3. 3 Objectives (Play Log): Stagger an enemy; do not become a toad; defeat all enemies within the time limit (stay outside Toadfrog Tune green mist or equip White Cape).',
  },
  {
    id: 'fnd-18',
    kind: 'Fiend Intel',
    region: 'Gongaga',
    name: 'Mean Green Mother',
    chapter: 'Ch. 9',
    details:
      'Targets: Brumeflower x3. 3 Objectives (Play Log): Stagger an enemy; defeat all enemies within the time limit; defeat before full evolution (sweep with Operator AoE and Braver/Fire burst).',
  },
  {
    id: 'fnd-19',
    kind: 'Fiend Intel',
    region: 'Gongaga',
    name: 'Shake the Earth',
    chapter: 'Ch. 9',
    details:
      'Targets: Grandhorn Warden x2. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (strike with Braver or Divekick while blocking to pressure).',
  },
  {
    id: 'fnd-20',
    kind: 'Fiend Intel',
    region: 'Gongaga',
    name: 'Maddened by Mako',
    chapter: 'Ch. 9',
    details:
      'Target: Savage Grandhorn x1. 3 Objectives (Play Log): Pressure the enemy; stagger the enemy; defeat within the time limit (use Braver or Divekick against its guard to trigger pressure).',
  },
  {
    id: 'fnd-21',
    kind: 'Fiend Intel',
    region: 'Gongaga',
    name: 'A Two-Pronged Assault',
    chapter: 'Ch. 9',
    details:
      'Target: Maloceros x1. 3 Objectives (Play Log): Interrupt Concentrate; stagger the enemy; defeat within the time limit (cast two Fire spells back-to-back during Concentrate).',
  },
  {
    id: 'fnd-22',
    kind: 'Fiend Intel',
    region: 'Gongaga',
    name: 'Reactor Royalty',
    chapter: 'Ch. 9',
    details:
      'Targets: Fulvum Varanus x2 (tunnel southwest of marker). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (hit with Braver during Ambush to pressure).',
  },
  // Cosmo Canyon (6)
  {
    id: 'fnd-23',
    kind: 'Fiend Intel',
    region: 'Cosmo Canyon',
    name: 'Wizards of the Waste',
    chapter: 'Ch. 10',
    details:
      'Targets: Sahagin Warrior x3. 3 Objectives (Play Log): Stagger an enemy; do not get Petrified; defeat all enemies within the time limit (equip Warding+Petrify or Ribbon and rush stagger with Focused Thrust).',
  },
  {
    id: 'fnd-24',
    kind: 'Fiend Intel',
    region: 'Cosmo Canyon',
    name: 'Fury Takes Flight',
    chapter: 'Ch. 10',
    details:
      'Targets: Drohdroh x3. 3 Objectives (Play Log): Stagger an enemy; unleash a Limit Break attack; defeat all enemies within the time limit (stagger all three with Focused Thrust to charge Limit fast).',
  },
  {
    id: 'fnd-25',
    kind: 'Fiend Intel',
    region: 'Cosmo Canyon',
    name: 'Guardian of Gold',
    chapter: 'Ch. 10',
    details:
      'Target: Shirdal x1. 3 Objectives (Play Log): Exploit the enemy\'s weakness; stagger the enemy; defeat within the time limit (cast Lightning/Thunder spells to exploit weakness).',
  },
  {
    id: 'fnd-26',
    kind: 'Fiend Intel',
    region: 'Cosmo Canyon',
    name: 'Too Hot to Handle',
    chapter: 'Ch. 10',
    details:
      'Targets: Pyrowire x3. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (Ice/Blizzard rapidly pressures and builds stagger).',
  },
  {
    id: 'fnd-27',
    kind: 'Fiend Intel',
    region: 'Cosmo Canyon',
    name: 'The Shapeless Assassin',
    chapter: 'Ch. 10',
    details:
      'Targets: Bashfulisk x4. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (cast Ice/Blizzard to pressure).',
  },
  {
    id: 'fnd-28',
    kind: 'Fiend Intel',
    region: 'Cosmo Canyon',
    name: 'Forgotten Toys',
    chapter: 'Ch. 10',
    details:
      'Target: Elder Golem x1 (north of Ancient Capital Tower). 3 Objectives (Play Log): Pressure the enemy; stagger the enemy; defeat within the time limit (pressures automatically once its energy runs down from attacking and taking hits).',
  },
  // Nibel (4)
  {
    id: 'fnd-29',
    kind: 'Fiend Intel',
    region: 'Nibel',
    name: 'Roaring Flames',
    chapter: 'Ch. 11',
    details:
      'Targets: Pyretail x3. 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (cast a Fire spell to pressure immediately — in-game Assess text is misleading here).',
  },
  {
    id: 'fnd-30',
    kind: 'Fiend Intel',
    region: 'Nibel',
    name: 'Gluttonous Devourer',
    chapter: 'Ch. 11',
    details:
      'Targets: Carnifex x4 (water-jet up inside the southwest river cave on Selena). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (cast Ice/Blizzard to pressure).',
  },
  {
    id: 'fnd-31',
    kind: 'Fiend Intel',
    region: 'Nibel',
    name: 'Mako-Cursed Abomination',
    chapter: 'Ch. 11',
    details:
      'Targets: Marquis Valron x2 (southeast of Beach Hill Tower). 3 Objectives (Play Log): Pressure an enemy; stagger an enemy; defeat all enemies within the time limit (cast two Ice/Blizzard spells in quick succession to pressure).',
  },
  {
    id: 'fnd-32',
    kind: 'Fiend Intel',
    region: 'Nibel',
    name: 'Stone-Cold Spitter',
    chapter: 'Ch. 11',
    details:
      'Target: Suevite Disgorgon x1 (southwest island cave via Ocean Chocobo water-jet). 3 Objectives (Play Log): Pressure the enemy; stagger the enemy; defeat within the time limit (target its Jaw with Blizzara during Petrifying Mist to pressure).',
  },

  // ---- DIVINE INTEL: 18 SUMMON SANCTUARIES (div-01..div-18) ----
  // Grasslands — Titan (3)
  {
    id: 'div-01',
    kind: 'Divine Intel',
    region: 'Grasslands',
    name: 'Titan Sanctuary α',
    chapter: 'Ch. 2',
    details:
      'Eastern Grasslands beach cave at the end of the shoreline path. Complete the memory resonance sequence to weaken Titan in Chadley\'s VR and upgrade Titan Materia.',
  },
  {
    id: 'div-02',
    kind: 'Divine Intel',
    region: 'Grasslands',
    name: 'Titan Sanctuary β',
    chapter: 'Ch. 2',
    details:
      'Grasslands swamp broken bridge. Swim across the marsh on Piko, climb the side ledges of the shattered bridge, and turn right to enter the shrine.',
  },
  {
    id: 'div-03',
    kind: 'Divine Intel',
    region: 'Grasslands',
    name: 'Titan Sanctuary γ',
    chapter: 'Ch. 2',
    details:
      'Large cave in the far-western Grasslands desert; climb the rocky rise northwest of the icon and head south. Completing all 3 maximizes Titan Materia (Lv. 4) and unlocks its bonus skill.',
  },
  // Junon — Phoenix (3)
  {
    id: 'div-04',
    kind: 'Divine Intel',
    region: 'Junon',
    name: 'Phoenix Sanctuary α',
    chapter: 'Ch. 4',
    details:
      'Western Junon cliffside. Requires Belle the Mountain Chocobo (Stuck in a Rut) to scale the red-arrow rock walls to the hilltop shrine; weakens Phoenix in VR.',
  },
  {
    id: 'div-05',
    kind: 'Divine Intel',
    region: 'Junon',
    name: 'Phoenix Sanctuary β',
    chapter: 'Ch. 4',
    details:
      'Central Junon highland. Approach from the south on Belle and climb the mountain wall to analyze the second Phoenix Crystal.',
  },
  {
    id: 'div-06',
    kind: 'Divine Intel',
    region: 'Junon',
    name: 'Phoenix Sanctuary γ',
    chapter: 'Ch. 4',
    details:
      'Cave directly beneath Crow\'s Nest; exit the south gate and hug the left coastal trail downhill. Completing all 3 maximizes Phoenix Materia (Lv. 4) and unlocks its bonus skill.',
  },
  // Corel — Alexander (3: α Ch. 7, β/γ Ch. 9)
  {
    id: 'div-07',
    kind: 'Divine Intel',
    region: 'Corel',
    name: 'Alexander Sanctuary α',
    chapter: 'Ch. 7',
    details:
      'Northern Corel coastal cave. Swim through the cove on the northeast side of the mountain to reach the crystal; weakens Alexander in Chadley\'s VR.',
  },
  {
    id: 'div-08',
    kind: 'Divine Intel',
    region: 'Corel',
    name: 'Alexander Sanctuary β',
    chapter: 'Ch. 9',
    details:
      'Southern Corel desert cliff. Approach from the north and chain the L2 grappling hooks across the chasm into the sanctuary cavern.',
  },
  {
    id: 'div-09',
    kind: 'Divine Intel',
    region: 'Corel',
    name: 'Alexander Sanctuary γ',
    chapter: 'Ch. 9',
    details:
      'Southwestern Corel mountain. Drive through the northwest shallow pool uphill, grapple across to the yellow ledges, and descend into the cave. Completes Lv. 4 Alexander Materia.',
  },
  // Gongaga — Kujata (3)
  {
    id: 'div-10',
    kind: 'Divine Intel',
    region: 'Gongaga',
    name: 'Kujata Sanctuary α',
    chapter: 'Ch. 9',
    details:
      'Eastern Gongaga waterfall. Approach from the river to the east and climb the rope at the end of the waterfall trail; weakens Kujata in Chadley\'s VR.',
  },
  {
    id: 'div-11',
    kind: 'Divine Intel',
    region: 'Gongaga',
    name: 'Kujata Sanctuary β',
    chapter: 'Ch. 9',
    details:
      'Southern Gongaga cliff. Start at the southern Chocobo Stop and bounce from the Forest Chocobo mushroom to its left directly into the shrine.',
  },
  {
    id: 'div-12',
    kind: 'Divine Intel',
    region: 'Gongaga',
    name: 'Kujata Sanctuary γ',
    chapter: 'Ch. 9',
    details:
      'Mountain summit above the northeastern Gongaga ruins. Follow the stone stairs up and climb the summit rope. Completes Lv. 4 Kujata Materia and unlocks its bonus skill.',
  },
  // Cosmo Canyon — Bahamut Arisen (3)
  {
    id: 'div-13',
    kind: 'Divine Intel',
    region: 'Cosmo Canyon',
    name: 'Bahamut Arisen Sanctuary α',
    chapter: 'Ch. 10',
    details:
      'Eastern Cosmo Canyon cliff cavern. Launch from the eastern Sky Chocobo ramp to glide into the cave mouth; weakens Bahamut Arisen in Chadley\'s VR.',
  },
  {
    id: 'div-14',
    kind: 'Divine Intel',
    region: 'Cosmo Canyon',
    name: 'Bahamut Arisen Sanctuary β',
    chapter: 'Ch. 10',
    details:
      'Northeastern map border cave. Ride north from Spiritwastes Tower and enter the canyon alcove from the south.',
  },
  {
    id: 'div-15',
    kind: 'Divine Intel',
    region: 'Cosmo Canyon',
    name: 'Bahamut Arisen Sanctuary γ',
    chapter: 'Ch. 10',
    details:
      'Southern high plateau just south of Ancient Capital Tower (fast travel there once unlocked). Completes Lv. 4 Bahamut Arisen Materia and unlocks its bonus skill.',
  },
  // Nibel — Odin (3)
  {
    id: 'div-16',
    kind: 'Divine Intel',
    region: 'Nibel',
    name: 'Odin Sanctuary α',
    chapter: 'Ch. 11',
    details:
      'Northern Nibel sea cavern. Swim into the cave from the north on Selena and hold L2 water-jet inside to rise onto the upper sanctuary ledge; weakens Odin in VR.',
  },
  {
    id: 'div-17',
    kind: 'Divine Intel',
    region: 'Nibel',
    name: 'Odin Sanctuary β',
    chapter: 'Ch. 11',
    details:
      'Western Nibel coastal cavern. Water-jet from the western sea up the cliff, drop through the water cave, jet out the far side, and follow the trail.',
  },
  {
    id: 'div-18',
    kind: 'Divine Intel',
    region: 'Nibel',
    name: 'Odin Sanctuary γ',
    chapter: 'Ch. 11',
    details:
      'Northwestern Nibel foliage wall. Water-jet over the moss wall into the lower tunnel and jet upward at the end. Completes Lv. 4 Odin Materia and unlocks its bonus skill.',
  },

  // ---- EXPEDITION INTEL: 32 LIFESPRINGS (lsp-01..lsp-32) ----
  // Grasslands (6)
  {
    id: 'lsp-01',
    kind: 'Expedition Intel',
    region: 'Grasslands',
    name: 'Cragshade Lifespring',
    chapter: 'Ch. 2',
    details:
      'North of Bill\'s Ranch Tower; follow the guiding owl into the wooded hollow. Unlocks Kalm regional lore and counts toward Grasslands Excavation/Classified thresholds (2/4/6).',
  },
  {
    id: 'lsp-02',
    kind: 'Expedition Intel',
    region: 'Grasslands',
    name: 'Wetlands Lifespring',
    chapter: 'Ch. 2',
    details:
      'Southeastern Grasslands cliffside south of Abandoned Dock; climb the yellow ledges at road\'s end. Any 2 Grasslands Lifesprings unlock Excavation #1: Bygone Settlement.',
  },
  {
    id: 'lsp-03',
    kind: 'Expedition Intel',
    region: 'Grasslands',
    name: 'Morass Lifespring',
    chapter: 'Ch. 2',
    details:
      'Grasslands swamp island. Swim across on Piko, ascend the rusted staircase, and follow the owl. Unlocks Grasslands flora/fauna lore and progresses Classified unlock.',
  },
  {
    id: 'lsp-04',
    kind: 'Expedition Intel',
    region: 'Grasslands',
    name: 'Grasswastes Lifespring',
    chapter: 'Ch. 2',
    details:
      'Open northern Grasslands hillside west of Kalm. Any 4 Grasslands Lifesprings unlock Classified Intel: Winged Lacertilian of Yore (Quetzalcoatl).',
  },
  {
    id: 'lsp-05',
    kind: 'Expedition Intel',
    region: 'Grasslands',
    name: 'Mako Pipeline Lifespring',
    chapter: 'Ch. 2',
    details:
      'Western Grasslands desert just south of the broken road under the mako pipeline. Unlocks Mythril Mine regional lore and progresses the final Excavation unlock.',
  },
  {
    id: 'lsp-06',
    kind: 'Expedition Intel',
    region: 'Grasslands',
    name: 'Cavern Lifespring',
    chapter: 'Ch. 2',
    details:
      'Western Grasslands desert cave; climb south up the rocks from the main road. Completing all 6 Grasslands Lifesprings unlocks Excavation #2: Pipeline Depository.',
  },
  // Junon (4)
  {
    id: 'lsp-07',
    kind: 'Expedition Intel',
    region: 'Junon',
    name: 'Chocobluff Lifespring',
    chapter: 'Ch. 4',
    details:
      'Plateau north of Gabe\'s Ranch; scale the red-arrow cliff wall on Belle the Mountain Chocobo and follow the owl. Unlocks Republic of Junon lore.',
  },
  {
    id: 'lsp-08',
    kind: 'Expedition Intel',
    region: 'Junon',
    name: 'Castaway Lifespring',
    chapter: 'Ch. 4',
    details:
      'Shipwreck isle off the northern Junon beach; swim out from the northeast shore into the Republic wreck. Any 2 Junon Lifesprings unlock Excavation #3: The Scars of War.',
  },
  {
    id: 'lsp-09',
    kind: 'Expedition Intel',
    region: 'Junon',
    name: 'Mountain Outpost Lifespring',
    chapter: 'Ch. 4',
    details:
      'Mountaintop east of Piedmont Tower; climb the yellow handholds on the southwestern face where the path terminates. Unlocks Fortress City lore.',
  },
  {
    id: 'lsp-10',
    kind: 'Expedition Intel',
    region: 'Junon',
    name: 'Pharecape Lifespring',
    chapter: 'Ch. 4',
    details:
      'Coastal ledge below Cape Junon Lighthouse; descend right from the lighthouse Chocobo Stop on Belle. Completing all 4 Junon Lifesprings unlocks Classified Intel: Mindflayer.',
  },
  // Corel (6: 2 North Ch. 7 + 4 South Ch. 9)
  {
    id: 'lsp-11',
    kind: 'Expedition Intel',
    region: 'Corel',
    name: 'Secluded Grotto Lifespring',
    chapter: 'Ch. 7',
    details:
      'Northern Corel roadside cave southwest of Costa del Sol; follow the owl off the coastal road. Unlocks Corel regional lore.',
  },
  {
    id: 'lsp-12',
    kind: 'Expedition Intel',
    region: 'Corel',
    name: 'Glencross Lifespring',
    chapter: 'Ch. 7',
    details:
      'Northern Corel hilltop east of Seashell Coast Tower; climb the yellow ledges on the east face. Completing both Northern Corel Lifesprings (2/6) unlocks Excavation #4: Valve Factory Ruins.',
  },
  {
    id: 'lsp-13',
    kind: 'Expedition Intel',
    region: 'Corel',
    name: 'Oasis Lifespring',
    chapter: 'Ch. 9',
    details:
      'Open desert pond south of Wasteland Tower at the foot of the central mountain. Unlocks Costa del Sol history lore.',
  },
  {
    id: 'lsp-14',
    kind: 'Expedition Intel',
    region: 'Corel',
    name: 'Watermain Lifespring',
    chapter: 'Ch. 9',
    details:
      'Water basin reached by driving the Buggy through the concrete pipe just west of the Corel Desert Waypoint. Any 4 Corel Lifesprings unlock Excavation #5: Deserted Village.',
  },
  {
    id: 'lsp-15',
    kind: 'Expedition Intel',
    region: 'Corel',
    name: 'Stonebowl Lifespring',
    chapter: 'Ch. 9',
    details:
      'Desert cavern slightly northeast of Stonearch Tower; follow the tunnel to the spring. Unlocks Gold Saucer history lore.',
  },
  {
    id: 'lsp-16',
    kind: 'Expedition Intel',
    region: 'Corel',
    name: 'Rockspout Lifespring',
    chapter: 'Ch. 9',
    details:
      'Southeastern corner of Corel Desert along the path behind Ravine Tower. Completing all 6 Corel Lifesprings unlocks Classified Intel: Heavy Lies the Crown (Tonberry King).',
  },
  // Gongaga (6)
  {
    id: 'lsp-17',
    kind: 'Expedition Intel',
    region: 'Gongaga',
    name: 'Clearwater Lifespring',
    chapter: 'Ch. 9',
    details:
      'Northern Gongaga clearing south of Izo\'s Smithery along the river east of Midriver Isle Tower. Unlocks Gongaga history lore.',
  },
  {
    id: 'lsp-18',
    kind: 'Expedition Intel',
    region: 'Gongaga',
    name: 'Fallbasin Lifespring',
    chapter: 'Ch. 9',
    details:
      'Lower Gongaga waterfall basin south of Old Pipeline Tower; walk down from the north or swim in from the east. Any 2 Gongaga Lifesprings unlock Excavation #6: Mako-Laden Canyon.',
  },
  {
    id: 'lsp-19',
    kind: 'Expedition Intel',
    region: 'Gongaga',
    name: 'Valefloor Lifespring',
    chapter: 'Ch. 9',
    details:
      'Canopy ledge east of Verdant Plateau Tower; stand beneath the tower and bounce off the east-facing mushroom on your Forest Chocobo. Unlocks Life in Gongaga lore.',
  },
  {
    id: 'lsp-20',
    kind: 'Expedition Intel',
    region: 'Gongaga',
    name: 'Grotto Lifespring',
    chapter: 'Ch. 9',
    details:
      'Southernmost Gongaga water cavern; approach from the west via mushrooms and swim inside. Any 4 Gongaga Lifesprings unlock Classified Intel: The Sultan of Stench (Great Malboro).',
  },
  {
    id: 'lsp-21',
    kind: 'Expedition Intel',
    region: 'Gongaga',
    name: 'Holy Ruins Lifespring',
    chapter: 'Ch. 9',
    details:
      'Central river island south of Fungi Forest Tower; swim across and climb the northern stone steps. Unlocks Reactor Incident lore.',
  },
  {
    id: 'lsp-22',
    kind: 'Expedition Intel',
    region: 'Gongaga',
    name: 'Cavern Lake Lifespring',
    chapter: 'Ch. 9',
    details:
      'Flooded eastern jungle hollow east of Fungi Forest Tower; swim through from the west following the bird. Completing all 6 Gongaga Lifesprings unlocks Excavation #7: Wildgrove Ruins.',
  },
  // Cosmo Canyon (6)
  {
    id: 'lsp-23',
    kind: 'Expedition Intel',
    region: 'Cosmo Canyon',
    name: 'Gulch Lifespring',
    chapter: 'Ch. 10',
    details:
      'Narrow rocky gorge directly northeast of Kamaria\'s Ranch Tower. Unlocks Cosmo Canyon environmental lore.',
  },
  {
    id: 'lsp-24',
    kind: 'Expedition Intel',
    region: 'Cosmo Canyon',
    name: 'Templeway Lifespring',
    chapter: 'Ch. 10',
    details:
      'Hilltop spring reached by gliding from the eastern ramp to the southeast stone staircase. Any 2 Cosmo Canyon Lifesprings unlock Excavation #8: Dilapidated Ship.',
  },
  {
    id: 'lsp-25',
    kind: 'Expedition Intel',
    region: 'Cosmo Canyon',
    name: 'Dawnvale Lifespring',
    chapter: 'Ch. 10',
    details:
      'Isolated mesa; ride the updraft wind fan northwest of the marker to glide onto the peak. Unlocks Life in Cosmo Canyon lore.',
  },
  {
    id: 'lsp-26',
    kind: 'Expedition Intel',
    region: 'Cosmo Canyon',
    name: 'Blustercave Lifespring',
    chapter: 'Ch. 10',
    details:
      'Upper southern mountain near Gliding Range No. 16 (same ramp climb as Ancient Capital Tower). Any 4 Cosmo Canyon Lifesprings unlock Excavation #9: Cosmo Range Ruins.',
  },
  {
    id: 'lsp-27',
    kind: 'Expedition Intel',
    region: 'Cosmo Canyon',
    name: 'Shrouded Ruins Lifespring',
    chapter: 'Ch. 10',
    details:
      'Northeastern mountain ruin; glide from Gliding Range No. 24 (sharp left) or No. 29 (straight ahead) riding the midair wind turbines. Unlocks Cetra and Gi lore.',
  },
  {
    id: 'lsp-28',
    kind: 'Expedition Intel',
    region: 'Cosmo Canyon',
    name: 'Plateau Ruins Lifespring',
    chapter: 'Ch. 10',
    details:
      'Southern high plateau alongside Ancient Capital Tower. Completing all 6 Cosmo Canyon Lifesprings unlocks Classified Intel: The Wyvern Awoken (Jabberwock).',
  },
  // Nibel (4)
  {
    id: 'lsp-29',
    kind: 'Expedition Intel',
    region: 'Nibel',
    name: 'Estuary Bluff Lifespring',
    chapter: 'Ch. 11',
    details:
      'Northern Nibel coastal cave; approach by water on Selena and water-jet up the moss-covered cliff wall into the upper cave. Unlocks Mt. Nibel lore.',
  },
  {
    id: 'lsp-30',
    kind: 'Expedition Intel',
    region: 'Nibel',
    name: 'Gunnthra Terrace Lifespring',
    chapter: 'Ch. 11',
    details:
      'Coastal bluff cave reached via water-jet from the shoreline west of Gull Bridge Tower. Any 2 Nibel Lifesprings unlock Excavation #10: Island Base.',
  },
  {
    id: 'lsp-31',
    kind: 'Expedition Intel',
    region: 'Nibel',
    name: 'Coastal Lifespring',
    chapter: 'Ch. 11',
    details:
      'Sea-cliff cave north of Beach Hill Tower; approach by water on Selena and water-jet over the green foliage wall. Unlocks Nibelheim history lore.',
  },
  {
    id: 'lsp-32',
    kind: 'Expedition Intel',
    region: 'Nibel',
    name: 'Delta Island Lifespring',
    chapter: 'Ch. 11',
    details:
      'Eastern delta island near Whitecap Reef Tower; water-jet from the shore and hop the interior ledges. Completing all 4 Nibel Lifesprings unlocks Classified Intel: Avian Tyrant (King Zu).',
  },
];

export const CH12_DATE_COMPANIONS: DateCompanionEntry[] = [
  {
    id: 'date-01',
    companion: 'Tifa Lockhart',
    chapter: 'Ch. 12',
    requirements:
      'Highest affinity among main companions before resting at Ghost Square Haunted Hotel (Standard >= 44%; Intimate Conclusion at ~75%–80%+).',
    lovelessRole:
      'Plays Rosa opposite Cloud\'s Alphreid in Loveless; S-Rank awards Treasure Trove #38 (Best Actress: Tifa).',
    replayNotes: 'After finishing the story, you can pick Tifa directly in System > Extra Settings before starting Chapter 12.',
  },
  {
    id: 'date-02',
    companion: 'Aerith Gainsborough',
    chapter: 'Ch. 12',
    requirements:
      'Highest affinity among main companions before resting at Ghost Square Haunted Hotel (Standard >= 44%; Intimate Conclusion at ~75%–80%+).',
    lovelessRole:
      'Plays Rosa opposite Cloud\'s Alphreid in Loveless; S-Rank awards Treasure Trove #39 (Best Actress: Aerith).',
    replayNotes: 'After finishing the story, you can pick Aerith directly in System > Extra Settings before starting Chapter 12.',
  },
  {
    id: 'date-03',
    companion: 'Yuffie Kisaragi',
    chapter: 'Ch. 12',
    requirements:
      'Highest affinity among main companions before resting at Ghost Square Haunted Hotel (Standard >= 44%; Intimate Conclusion at ~75%–80%+).',
    lovelessRole:
      'Plays Rosa opposite Cloud\'s Alphreid in Loveless; S-Rank awards Treasure Trove #41 (Best Actress: Yuffie).',
    replayNotes: 'After finishing the story, you can pick Yuffie directly in System > Extra Settings before starting Chapter 12.',
  },
  {
    id: 'date-04',
    companion: 'Barret Wallace',
    chapter: 'Ch. 12',
    requirements:
      'Highest affinity among main companions before resting at Ghost Square Haunted Hotel (Standard >= 44%; Intimate Conclusion at ~75%–80%+).',
    lovelessRole:
      'Plays Varvados in Loveless while Aerith steps in as Rosa (S-Rank awards Aerith\'s Rosa plaque #39 if not yet earned).',
    replayNotes: 'After finishing the story, you can pick Barret directly in System > Extra Settings before starting Chapter 12.',
  },
  {
    id: 'date-05',
    companion: 'Red XIII',
    chapter: 'Ch. 12',
    requirements:
      'Highest affinity among main companions before resting at Ghost Square Haunted Hotel (Standard >= 44%; Intimate Conclusion at ~75%–80%+).',
    lovelessRole:
      'Plays Garm in Loveless while Aerith steps in as Rosa (S-Rank awards Aerith\'s Rosa plaque #39 if not yet earned).',
    replayNotes: 'After finishing the story, you can pick Red XIII directly in System > Extra Settings before starting Chapter 12.',
  },
  {
    id: 'date-06',
    companion: 'Cait Sith, Cid & Vincent',
    spoilerSafeName: 'Boys\' Night Out',
    chapter: 'Ch. 12',
    requirements:
      'Standard Conclusion only. Triggers automatically if all five main companions sit below ~44% affinity at Ghost Square Hotel.',
    lovelessRole:
      'Cait Sith narrates Loveless while Aerith plays Rosa (S-Rank awards Aerith\'s Rosa plaque #39 if not yet earned).',
    replayNotes: 'After finishing the story, you can pick this group anytime in System > Extra Settings before starting Chapter 12.',
  },
];
