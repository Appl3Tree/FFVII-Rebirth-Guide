export type ActiveView =
  | 'hub'
  | 'walkthrough'
  | 'world'
  | 'trove'
  | 'bestiary'
  | 'arsenal'
  | 'trophies';

export type GuidePlatform = 'ps5' | 'ps5pro' | 'pc' | 'xbox' | 'switch2';

export type GuideScopeTag =
  | 'main-story'
  | 'world-intel'
  | 'odd-jobs'
  | 'minigames-trove'
  | 'hard-mode'
  | 'vr-superboss';

export type PlaystyleMode = 'story' | 'platinum' | '100%';

export type RecoveryStatus =
  | 'chapter-select'
  | 'playthrough-lock-in'
  | 'permanent';

export type GaiaRegion =
  | 'Grasslands'
  | 'Junon'
  | 'Corel'
  | 'Gongaga'
  | 'Cosmo Canyon'
  | 'Nibel'
  | 'Meridian Ocean'
  | 'Story / Dungeon';

export interface GuidePreferences {
  spoilerSafe: boolean;
  theme: 'light' | 'dark';
  platform: GuidePlatform;
  reviewedWatchpoints: string[];
  activeChapter: number; // 1..14
  routeBookmark: string; // '' or 'ch-N:step-XX'
  hideCompleted: boolean;
  activeScopes: GuideScopeTag[];
}

export interface GuidePersistedState {
  schemaVersion: 2;
  checked: Record<string, true>;
  notes: Record<string, string>;
  preferences: GuidePreferences;
}

export type SyncStatus =
  | 'local-only'
  | 'loading-cloud'
  | 'saved'
  | 'saving'
  | 'conflict'
  | 'error';

export interface SyncConflict {
  localState: GuidePersistedState;
  cloudState: GuidePersistedState;
  addedLocalIds: string[];
  addedCloudIds: string[];
  differingNoteKeys: string[];
  differingWatchpointIds: string[];
}

export interface CriticalWatchpoint {
  id: string;
  title: string;
  chapterLabel: string;
  severity: 'critical' | 'warning' | 'info';
  cutoff: string;
  action: string;
  recoveryStatus: RecoveryStatus;
  recoveryNote: string;
  targetView: ActiveView;
  targetChapter?: number;
  targetAnchorId?: string;
}

export interface ChapterMeta {
  chapter: number; // 1..14
  displayNumber: string; // 'Ch. 1'..'Ch. 14'
  officialTitle: string;
  spoilerSafeTitle: string;
  region: GaiaRegion;
  summary: string;
  keyBossesSafe: string;
  keyBossesReal: string;
  oddJobsCount: number;
  hardManuscriptsCount: number;
  warningNote?: string;
}

export interface GuideTableRow {
  label: string;
  detail: string;
}

export interface GuideSectionBlock {
  heading: string;
  badge?: string;
  intro?: string;
  steps?: string[];
  rows?: GuideTableRow[];
  note?: string;
}

export interface GuideSectionGroup {
  label: string;
  badge?: string;
  tone?: 'emerald' | 'ocean' | 'gold' | 'crimson' | 'violet';
  sections: GuideSectionBlock[];
}

export interface BossQuickCard {
  bestiaryId: string;
  bossName: string;
  spoilerSafeName?: string;
  weakness: string;
  immuneResist: string;
  mustStealOrAssess: string;
  staggerTrigger: string;
  killMoveWarning: string;
}

export interface InlineShopUnlock {
  shopId: string;
  hubLabel: string;
  recommendedBuys: string[];
  note?: string;
}

export interface PreCutoffRoutePickup {
  /** Stable key persisted locally in `ff-guides:companion:ff7-rebirth`. */
  id: string;
  /** Existing Arsenal catalog ID (`acc-35`, `arm-36`, `mat-20`, `itm-59`, etc.) when applicable. */
  catalogId?: string;
  label: string;
  spoilerSafeLabel?: string;
  category: 'missable' | 'chest' | 'relic' | 'gear' | 'affinity' | 'shop';
  recoveryStatus: RecoveryStatus;
}

export interface PreCutoffGate {
  title: string;
  cutoffTrigger: string;
  recoveryStatus: RecoveryStatus;
  recoverySummary: string;
  trackedCheckIds: string[];
  routePickups?: PreCutoffRoutePickup[];
}

export interface WalkthroughStep {
  id: string; // step-01..step-32
  order: number;
  chapter: number;
  title: string;
  spoilerSafeTitle?: string;
  region: GaiaRegion;
  scopes: GuideScopeTag[];
  summary: string;
  objectives: string[];
  walkthroughGuide?: GuideSectionGroup;
  warningBanner?: string;
  recoveryStatus?: RecoveryStatus;
  recoveryNote?: string;
  preCutoffGate?: PreCutoffGate;
  bossQuickCards?: BossQuickCard[];
  inlineShops?: InlineShopUnlock[];
  hardModeTip?: string;
  linkedJobIds?: string[];
  linkedProtoIds?: string[];
  linkedExcIds?: string[];
  linkedMoogleIds?: string[];
  linkedClassifiedIds?: string[];
  linkedTroveIds?: string[];
  linkedPianoIds?: string[];
  linkedManuscriptIds?: string[];
  linkedVrIds?: string[];
  linkedShinraSimIds?: string[];
  linkedWeaponIds?: string[];
  linkedBestiaryIds?: string[];
  linkedAchievementIds?: string[];
  linkedQbCardIds?: string[];
  linkedColosseumIds?: string[];
  linkedBeastBgIds?: string[];
  linkedRegionalIntelIds?: string[];
  linkedDateIds?: string[];
  /** Inline reference pickups, separate from the progress checkboxes. */
  refMateriaIds?: string[];
  refArmorIds?: string[];
  refAccessoryIds?: string[];
}

export interface RegionIntelSummary {
  region: Exclude<GaiaRegion, 'Story / Dungeon'>;
  unlockChapter: string;
  chocoboIntel: number;
  towers: number;
  fiendIntel: number;
  divineIntel: number;
  summonName: string;
  lifesprings: number;
  excavations: number;
  classifiedIntel: number;
  classifiedBoss: string;
  moogles: number;
  protorelics: number;
  totalWorldIntel: number;
  chocoboStops: number;
  caches: number;
  partyExp: number;
  notes: string;
}

export interface OddJobEntry {
  id: string; // job-01..job-36
  number: number;
  name: string;
  region: Exclude<GaiaRegion, 'Story / Dungeon'>;
  chapter: number;
  client: string;
  affinityCompanion: 'Aerith' | 'Tifa' | 'Barret' | 'Red XIII' | 'Yuffie' | 'None';
  normalReward: string;
  hardModeManuscript?: string;
  goldStarTip: string;
  scopes: GuideScopeTag[];
}

export interface ProtorelicEntry {
  id: string; // proto-01..proto-28
  region: Exclude<GaiaRegion, 'Story / Dungeon'>;
  stepNumber: number; // 1..4
  name: string;
  spoilerSafeName?: string;
  unlockChapter: string;
  mechanic: string;
  reward: string;
  notes?: string;
  replayNotes?: string;
}

export interface ExcavationEntry {
  id: string; // exc-01..exc-10
  region: Exclude<GaiaRegion, 'Story / Dungeon' | 'Meridian Ocean'>;
  name: string;
  lifespringRequirement: string;
  chips: string[];
}

export interface MoogleEmporiumEntry {
  id: string; // mog-01..mog-07
  rank: number; // 1..7
  region: Exclude<GaiaRegion, 'Story / Dungeon' | 'Meridian Ocean'>;
  intelName: string;
  unlockChapter: string;
  keyStock: string;
}

export interface ClassifiedIntelEntry {
  id: string; // cls-01..cls-06
  region: Exclude<GaiaRegion, 'Story / Dungeon' | 'Meridian Ocean'>;
  bossName: string;
  unlockRequirement: string;
  normalDrop: string;
  hardModeManuscript: string;
  tactics: string;
}

export interface AffinityPillarEntry {
  id: string;
  companion: 'Tifa' | 'Aerith' | 'Barret' | 'Red XIII' | 'Yuffie';
  oddJobCount: number;
  ch6BeachwearMatch: string;
  keyStoryBoosts: string;
  dialogueWarning: string;
  synergyMoves: string;
}

export interface TreasureTroveEntry {
  id: string; // trove-01..trove-88
  number: number; // 1..88
  name: string;
  spoilerSafeName?: string;
  category:
    | 'Regional Minigames'
    | 'Gold Saucer Minigames'
    | 'Queen\'s Blood'
    | 'Loveless & Story'
    | 'Protorelic & Combat Sim'
    | 'Exploration & Buried Figures'
    | 'GP Exchange';
  chapter: string;
  requirement: string;
  gpCost?: number;
  bottleneckNote?: string;
}

export interface PianoSongEntry {
  id: string; // piano-01..piano-08
  number: number;
  title: string;
  spoilerSafeTitle?: string;
  chapterAndLocation: string;
  difficultyStars: number;
  aRankScore: number;
  sRankScore: number;
  requiredForTrophy: boolean;
  reward: string;
  notes?: string;
}

export interface ManuscriptEntry {
  id: string; // ms-001..ms-112
  character: 'Cloud' | 'Barret' | 'Tifa' | 'Aerith' | 'Red XIII' | 'Yuffie' | 'Cait Sith';
  volume: string; // 'Vol. I'..'Vol. XVI'
  title: string;
  difficulty: 'Any' | 'Hard Only';
  category:
    | 'Moogle Emporium'
    | 'Gold Saucer GP'
    | 'Normal Side Quest'
    | 'Colosseum / Battleground'
    | 'Legendary VR'
    | 'Hard Story Boss'
    | 'Hard Classified Intel'
    | 'Hard Side Quest';
  chapter: string;
  source: string;
  spoilerSafeSource?: string;
}

export interface CombatSimEntry {
  id: string; // vr-01..vr-56 or sm-01..sm-08
  terminal: 'Chadley' | 'Shinra Manor';
  tier:
    | 'Summon Entity'
    | 'Battle Intel'
    | 'Region Intel'
    | 'Biological Intel'
    | 'Brutal Challenge'
    | 'Legendary Bout'
    | 'Shinra Preliminary'
    | 'Shinra Evaluation';
  name: string;
  spoilerSafeName?: string;
  regionOrChapter: string;
  rounds: string;
  unlockRequirement: string;
  reward: string;
  notes?: string;
  buildGuide?: GuideSectionGroup;
}

export interface MinigameThresholdEntry {
  id: string;
  name: string;
  location: string;
  tiers: string;
  requiredFor100: string;
  troveItems: string;
  tip: string;
  strategyGuide?: GuideSectionGroup;
}

export type EnemyIntelBucket =
  | 'Grasslands'
  | 'Junon'
  | 'Corel'
  | 'Gongaga'
  | 'Cosmo Canyon'
  | 'Nibel'
  | 'Meridian Ocean'
  | 'Story & Finale'
  | 'Combat Simulator & Arena';

export interface EnemyIntelEntry {
  id: string; // ei-001..ei-230
  intelNumber: number; // 1..230
  name: string;
  spoilerSafeName?: string;
  bucket: EnemyIntelBucket;
  encounterNotes: string;
  isBoss?: boolean;
  vrOnly?: boolean;
  assessTrapWarning?: string;
  damageAffinities: string;
  statusImmunities: string;
  pressureAndStagger: string;
  dropsStealMorph: string;
  tacticalNotes: string;
  replayNotes?: string;
}

export interface QueensBloodCardEntry {
  id: string; // qb-001..qb-145
  cardNumber: number; // 1..145
  name: string;
  spoilerSafeName?: string;
  rarity: 'Standard' | 'Legendary';
  chapter: string;
  sourceType: 'Starter Deck' | 'Booster Pack' | 'Opponent' | 'Card Carnival' | 'Gold Saucer' | 'Shop / Quest';
  acquisition: string;
}

export interface ArenaBoutEntry {
  id: string; // col-01..col-33 or bb-01..bb-11
  venue: 'Musclehead Colosseum' | 'Beast Battleground';
  tier: string;
  name: string;
  spoilerSafeName?: string;
  unlockRequirement: string;
  enemiesSummary: string;
  reward: string;
  notes?: string;
}

export interface RegionalIntelItemEntry {
  id: string; // ci-01..04, twr-01..32, fnd-01..32, div-01..18, lsp-01..32
  kind: 'Chocobo Intel' | 'Activation Intel' | 'Fiend Intel' | 'Divine Intel' | 'Expedition Intel';
  region: Exclude<GaiaRegion, 'Story / Dungeon' | 'Meridian Ocean'>;
  name: string;
  chapter: string;
  details: string;
}

export interface DateCompanionEntry {
  id: string; // date-01..date-06
  companion: string;
  spoilerSafeName?: string;
  chapter: string;
  requirements: string;
  lovelessRole: string;
  replayNotes?: string;
}

export interface EnemySkillEntry {
  id: string;
  skillName: string;
  atbCost: number;
  simName: string;
  unlockGate: string;
  effect: string;
}

export interface WeaponDetails {
  attack: number;
  magicAttack: number;
  abilityEffect: string;
  proficiency: string;
  atb?: 1 | 2 | 'all';
}

export interface WeaponEntry {
  id: string; // wpn-01..wpn-49
  character: 'Cloud' | 'Barret' | 'Tifa' | 'Aerith' | 'Red XIII' | 'Yuffie' | 'Cait Sith';
  name: string;
  ability: string;
  chapter: string;
  acquisition: string;
  vendorFallbackNote: string;
}

export interface ArmorEntry {
  id: string;
  name: string;
  tier: 'Vendor' | 'Crafted' | 'Unique / Endgame' | 'DLC Bonus';
  statsSummary: string;
  acquisition: string;
}

export interface AccessoryEntry {
  id: string;
  name: string;
  category: 'Genji / Endgame' | 'Crafted' | 'Minigame / Quest' | 'Shop / DLC';
  effect: string;
  acquisition: string;
  replayNotes?: string;
  bestiarySources?: string[];
}

export type MateriaColor =
  | 'Magic (Green)'
  | 'Support (Blue)'
  | 'Command (Yellow)'
  | 'Complete (Purple)'
  | 'Summoning (Red)';

export interface MateriaEntry {
  id: string;
  name: string;
  color: MateriaColor;
  copyLimit: string;
  acquisition: string;
  effect: string;
  notes?: string;
  replayNotes?: string;
}

export interface TransmuterRecipeEntry {
  id: string;
  name: string;
  craftLevel: number;
  category:
    | 'Consumable'
    | 'Armor & Upgrades'
    | 'Accessory'
    | 'Enhanced Accessory'
    | 'Genji Gear'
    | 'Key Quest / Utility';
  materials: string;
  chipSource: string;
  bestiarySources?: string[];
}

export interface ItemEntry {
  id: string;
  name: string;
  category:
    | 'HP & MP Recovery'
    | 'Revival & Status'
    | 'Battle Offense & Utility'
    | 'Crafting Materials'
    | 'Key Materials & Currency';
  effect: string;
  acquisition: string;
  bestiarySources?: string[];
  shopSources?: string[];
}

export interface ShopStockRow {
  item: string;
  price: string;
  condition?: string;
}

export interface ShopEntry {
  id: string;
  name: string;
  regionOrHub: string;
  currency: 'Gil' | 'Data Points' | 'Moogle Medals' | 'GP' | 'Chocograss';
  notes?: string;
  stock: ShopStockRow[];
}

export interface AchievementEntry {
  id: string; // ach-01..ach-61
  number: number; // 1..61
  name: string;
  spoilerSafeName?: string;
  psGrade: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  hidden: boolean;
  description: string;
  tag: 'Story' | 'Combat' | 'Exploration' | 'World Intel' | 'Minigames & Trove' | 'Hard & VR';
  guideTip: string;
  targetView: ActiveView;
  targetChapter?: number;
  targetAnchorId?: string;
}

export interface SearchResultItem {
  id: string;
  kind:
    | 'Chapter'
    | 'Walkthrough Step'
    | 'Odd Job'
    | 'Protorelic'
    | 'Excavation'
    | 'Moogle Emporium'
    | 'Classified Intel'
    | 'Treasure Trove'
    | 'Piano Song'
    | 'Queen\'s Blood Card'
    | 'Minigame'
    | 'Manuscript'
    | 'Combat Simulator'
    | 'Arena Bout'
    | 'Regional Intel'
    | 'Date Companion'
    | 'Chocobo Stop'
    | 'Cache'
    | 'Play Log Check'
    | 'Enemy Intel'
    | 'Weapon'
    | 'Armor'
    | 'Accessory'
    | 'Materia'
    | 'Transmuter Recipe'
    | 'Item'
    | 'Shop'
    | 'Trophy / Achievement';
  title: string;
  subtitle: string;
  keywords: string;
  targetView: ActiveView;
  targetChapter?: number;
  targetAnchorId?: string;
}
