import { memo, useId } from 'react';

interface QuestModeRow {
  title: string;
  line1: string;
  line2: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  y: number;
}

const QUEST_MODES: ReadonlyArray<QuestModeRow> = [
  {
    title: 'Keep Current',
    line1: 'Retains active Odd Job progress on current run.',
    line2: 'Ideal for Story, Minigame, and Trove cleanup.',
    accent: 'var(--accent-ocean)',
    accentStrong: 'var(--accent-ocean-strong)',
    accentSoft: 'var(--accent-ocean-soft)',
    y: 102,
  },
  {
    title: 'Reset All',
    line1: 'Resets all 36 Odd Jobs to replay Hard bosses.',
    line2: 'Required for Hard Mode Odd Job Manuscripts.',
    accent: 'var(--accent-gold)',
    accentStrong: 'var(--accent-gold-strong)',
    accentSoft: 'var(--accent-gold-soft)',
    y: 164,
  },
  {
    title: 'Restore Previously Completed',
    line1: 'Reinstates every Odd Job ever cleared before.',
    line2: 'Restores 35/36 state without redoing side quests.',
    accent: 'var(--accent-emerald)',
    accentStrong: 'var(--accent-emerald-strong)',
    accentSoft: 'var(--accent-emerald-soft)',
    y: 226,
  },
];

interface ExtraSettingTile {
  title: string;
  line1: string;
  line2: string;
  accentStrong: string;
  x: number;
  y: number;
}

const EXTRA_SETTINGS: ReadonlyArray<ExtraSettingTile> = [
  {
    title: 'Date Partner',
    line1: 'Force Ch. 8 & Ch. 12',
    line2: 'Needs ≥44% affinity',
    accentStrong: 'var(--accent-violet-strong)',
    x: 430,
    y: 102,
  },
  {
    title: 'Intimate Toggle',
    line1: 'Standard / Intimate',
    line2: 'Set before hotel rest',
    accentStrong: 'var(--accent-violet-strong)',
    x: 588,
    y: 102,
  },
  {
    title: 'Skip Interludes',
    line1: 'Bypass alt-world',
    line2: 'playable interludes',
    accentStrong: 'var(--accent-ocean-strong)',
    x: 430,
    y: 172,
  },
  {
    title: 'Auto-Collect',
    line1: 'Auto-loot nearby',
    line2: 'crafting materials',
    accentStrong: 'var(--accent-emerald-strong)',
    x: 588,
    y: 172,
  },
];

export const ChapterSelectAndHardModeSvg = memo(function ChapterSelectAndHardModeSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const arrowOceanId = `${uid}-arrow-ocean`;
  const arrowCrimsonId = `${uid}-arrow-crimson`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Postgame Chapter Select, Extra Settings, and Hard Mode MP economy diagram"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1160 320"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="h-auto w-full min-w-[780px] font-sans"
      >
        <title id={titleId}>
          Postgame Chapter Select, Extra Settings, and Hard Mode MP Economy
        </title>
        <desc id={descId}>
          Three-part postgame schematic covering Chapter Select quest data modes (Keep Current,
          Reset All for Hard Mode Odd Job Manuscripts, and Restore Previously Completed), Extra
          Settings (Date Partner, Intimate Toggle, Skip Interludes, and Auto-Collect), and Hard
          Mode MP rules (no items, normal benches restore HP only, Chocobo Stop with Cushion
          restores 100 percent HP and MP, plus 2x EXP and 3x AP postgame bonuses).
        </desc>

        <defs>
          <marker
            id={arrowOceanId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-ocean)" />
          </marker>
          <marker
            id={arrowCrimsonId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-crimson)" />
          </marker>
        </defs>

        {/* Outer atlas plate */}
        <rect
          x="6"
          y="6"
          width="1148"
          height="308"
          rx="10"
          fill="var(--bg-atlas)"
          stroke="var(--border-subtle)"
          strokeWidth="1.5"
        />

        {/* Header */}
        <text
          x="24"
          y="34"
          fill="var(--text-primary)"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          POSTGAME CHAPTER SELECT · EXTRA SETTINGS · HARD MODE MP ECONOMY
        </text>
        <rect
          x="880"
          y="16"
          width="258"
          height="26"
          rx="5"
          fill="var(--accent-emerald-soft)"
          stroke="var(--accent-emerald)"
          strokeWidth="1.25"
        />
        <text
          x="1009"
          y="33"
          textAnchor="middle"
          fill="var(--accent-emerald-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.03em"
        >
          ZERO MISSABLES · 2× EXP · 3× AP
        </text>
        <line
          x1="22"
          y1="52"
          x2="1138"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* Column 1: Chapter Select — 3 Quest Data Modes */}
        <rect
          x="22"
          y="64"
          width="374"
          height="234"
          rx="8"
          fill="var(--bg-elevated)"
          stroke="var(--border-subtle)"
          strokeWidth="1.25"
        />
        <text
          x="36"
          y="87"
          fill="var(--accent-ocean-strong)"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          1. CHAPTER SELECT · 3 QUEST MODES
        </text>

        {QUEST_MODES.map((mode) => (
          <g key={mode.title}>
            <rect
              x="34"
              y={mode.y}
              width="350"
              height="54"
              rx="6"
              fill="var(--bg-inset)"
              stroke={mode.accent}
              strokeWidth="1.25"
            />
            <rect
              x="34"
              y={mode.y}
              width="5"
              height="54"
              rx="2"
              fill={mode.accent}
            />
            <text
              x="48"
              y={mode.y + 17}
              fill={mode.accentStrong}
              fontSize="11.5"
              fontWeight="700"
            >
              {mode.title}
            </text>
            <text
              x="48"
              y={mode.y + 33}
              fill="var(--text-primary)"
              fontSize="10"
            >
              {mode.line1}
            </text>
            <text
              x="48"
              y={mode.y + 47}
              fill="var(--text-secondary)"
              fontSize="10"
            >
              {mode.line2}
            </text>
          </g>
        ))}

        {/* Connector 1 -> 2 */}
        <line
          x1="398"
          y1="181"
          x2="414"
          y2="181"
          stroke="var(--accent-ocean)"
          strokeWidth="2"
          markerEnd={`url(#${arrowOceanId})`}
        />

        {/* Column 2: Extra Settings */}
        <rect
          x="418"
          y="64"
          width="330"
          height="234"
          rx="8"
          fill="var(--bg-elevated)"
          stroke="var(--border-subtle)"
          strokeWidth="1.25"
        />
        <text
          x="432"
          y="87"
          fill="var(--accent-violet-strong)"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          2. EXTRA SETTINGS (POSTGAME)
        </text>

        {EXTRA_SETTINGS.map((tile) => (
          <g key={tile.title}>
            <rect
              x={tile.x}
              y={tile.y}
              width="148"
              height="60"
              rx="6"
              fill="var(--bg-inset)"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            <text
              x={tile.x + 10}
              y={tile.y + 19}
              fill={tile.accentStrong}
              fontSize="11"
              fontWeight="700"
            >
              {tile.title}
            </text>
            <text
              x={tile.x + 10}
              y={tile.y + 36}
              fill="var(--text-primary)"
              fontSize="10"
            >
              {tile.line1}
            </text>
            <text
              x={tile.x + 10}
              y={tile.y + 50}
              fill="var(--text-secondary)"
              fontSize="10"
            >
              {tile.line2}
            </text>
          </g>
        ))}

        {/* Profile persistence note */}
        <rect
          x="430"
          y="244"
          width="306"
          height="42"
          rx="6"
          fill="var(--accent-violet-soft)"
          stroke="var(--accent-violet)"
          strokeWidth="1"
        />
        <text
          x="442"
          y="261"
          fill="var(--accent-violet-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          Instant Profile Save Across Chapters
        </text>
        <text
          x="442"
          y="277"
          fill="var(--text-primary)"
          fontSize="10"
        >
          Highest affinity scores retained; Play Log never resets.
        </text>

        {/* Connector 2 -> 3 */}
        <line
          x1="750"
          y1="181"
          x2="766"
          y2="181"
          stroke="var(--accent-crimson)"
          strokeWidth="2"
          markerEnd={`url(#${arrowCrimsonId})`}
        />

        {/* Column 3: Hard Mode MP Economy */}
        <rect
          x="770"
          y="64"
          width="368"
          height="234"
          rx="8"
          fill="var(--bg-elevated)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.25"
        />
        <text
          x="784"
          y="87"
          fill="var(--accent-crimson-strong)"
          fontSize="11.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          3. HARD MODE MP ECONOMY
        </text>

        {/* No Items rule */}
        <rect
          x="782"
          y="102"
          width="344"
          height="44"
          rx="6"
          fill="var(--accent-crimson-soft)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.15"
        />
        <text
          x="794"
          y="120"
          fill="var(--accent-crimson-strong)"
          fontSize="11"
          fontWeight="700"
        >
          NO ITEMS ALLOWED
        </text>
        <text
          x="794"
          y="136"
          fill="var(--text-primary)"
          fontSize="10"
        >
          Zero Potions, Ethers, or Phoenix Downs in or out of battle.
        </text>

        {/* Normal Benches rule */}
        <rect
          x="782"
          y="154"
          width="344"
          height="44"
          rx="6"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="794"
          y="172"
          fill="var(--text-primary)"
          fontSize="11"
          fontWeight="700"
        >
          NORMAL BENCHES &amp; INNS = HP ONLY
        </text>
        <text
          x="794"
          y="188"
          fill="var(--text-secondary)"
          fontSize="10"
        >
          Restores 100% HP; MP stays unchanged at standard benches.
        </text>

        {/* Chocobo Stop + Cushion rule */}
        <rect
          x="782"
          y="206"
          width="344"
          height="48"
          rx="6"
          fill="var(--accent-emerald-soft)"
          stroke="var(--accent-emerald)"
          strokeWidth="1.5"
        />
        <text
          x="794"
          y="225"
          fill="var(--accent-emerald-strong)"
          fontSize="11"
          fontWeight="700"
        >
          CHOCOBO STOP + CUSHION = 100% HP &amp; MP!
        </text>
        <text
          x="794"
          y="242"
          fill="var(--text-primary)"
          fontSize="10"
        >
          Fast-travel to any repaired stop for full MP recovery.
        </text>

        {/* Postgame multiplier footer */}
        <rect
          x="782"
          y="262"
          width="344"
          height="24"
          rx="5"
          fill="var(--accent-gold-soft)"
          stroke="var(--accent-gold)"
          strokeWidth="1"
        />
        <text
          x="954"
          y="278"
          textAnchor="middle"
          fill="var(--accent-gold-strong)"
          fontSize="10"
          fontWeight="700"
          letterSpacing="0.03em"
        >
          2× EXP · 3× AP · 62 HARD MANUSCRIPTS · LV. 70 CAP
        </text>
      </svg>
    </div>
  );
});
