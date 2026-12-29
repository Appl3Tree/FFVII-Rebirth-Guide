import { memo, useId } from 'react';

interface RegionCardSpec {
  name: string;
  chapter: string;
  intel: number;
  summonLine: string;
  breakdown: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  x: number;
  y: number;
}

const REGION_CARDS: ReadonlyArray<RegionCardSpec> = [
  {
    name: 'Grasslands',
    chapter: 'Ch. 2',
    intel: 30,
    summonLine: 'Summon: Titan',
    breakdown: '8 Stops · 7 Caches · 4 Protorelics',
    accent: 'var(--accent-emerald)',
    accentStrong: 'var(--accent-emerald-strong)',
    accentSoft: 'var(--accent-emerald-soft)',
    x: 22,
    y: 64,
  },
  {
    name: 'Junon',
    chapter: 'Ch. 4',
    intel: 24,
    summonLine: 'Summon: Phoenix',
    breakdown: '8 Stops · 8 Caches · 4 Protorelics',
    accent: 'var(--accent-ocean)',
    accentStrong: 'var(--accent-ocean-strong)',
    accentSoft: 'var(--accent-ocean-soft)',
    x: 298,
    y: 64,
  },
  {
    name: 'Corel',
    chapter: 'Ch. 7 / 9 / 12',
    intel: 30,
    summonLine: 'Alexander · 2 Moogles',
    breakdown: '8 Stops · 10 Caches · 4 Protorelics',
    accent: 'var(--accent-gold)',
    accentStrong: 'var(--accent-gold-strong)',
    accentSoft: 'var(--accent-gold-soft)',
    x: 574,
    y: 64,
  },
  {
    name: 'Gongaga',
    chapter: 'Ch. 9',
    intel: 28,
    summonLine: 'Summon: Kujata',
    breakdown: '8 Stops · 9 Caches · 4 Protorelics',
    accent: 'var(--region-gongaga)',
    accentStrong: 'var(--region-gongaga-ink)',
    accentSoft: 'var(--region-gongaga-wash)',
    x: 22,
    y: 174,
  },
  {
    name: 'Cosmo Canyon',
    chapter: 'Ch. 10',
    intel: 30,
    summonLine: 'Summon: Bahamut Arisen',
    breakdown: '8 Stops · 7 Caches · 4 Protorelics',
    accent: 'var(--accent-violet)',
    accentStrong: 'var(--accent-violet-strong)',
    accentSoft: 'var(--accent-violet-soft)',
    x: 298,
    y: 174,
  },
  {
    name: 'Nibel',
    chapter: 'Ch. 11',
    intel: 23,
    summonLine: 'Summon: Odin',
    breakdown: '8 Stops · 4 Caches · 4 Protorelics',
    accent: 'var(--accent-crimson)',
    accentStrong: 'var(--accent-crimson-strong)',
    accentSoft: 'var(--accent-crimson-soft)',
    x: 574,
    y: 174,
  },
];

interface OceanDetailRow {
  title: string;
  sub: string;
  y: number;
}

const OCEAN_DETAILS: ReadonlyArray<OceanDetailRow> = [
  {
    title: '24 Regional Protorelics Unlock',
    sub: '3 Double-Summon Tempering Trials',
    y: 126,
  },
  {
    title: 'Final Trial → Secret Superboss',
    sub: 'Unlocks Brutal/Legendary VR & Genji',
    y: 172,
  },
  {
    title: '4 Pirate Grottos (Caches #46–#49)',
    sub: "4 Relics → Corsair's Compass",
    y: 218,
  },
];

interface TotalKpi {
  value: string;
  sub: string;
  accentStrong: string;
  cx: number;
}

const TOTAL_KPIS: ReadonlyArray<TotalKpi> = [
  {
    value: '169 WORLD INTEL',
    sub: '165 Regional + 4 Ocean',
    accentStrong: 'var(--accent-ocean-strong)',
    cx: 161,
  },
  {
    value: '48 CHOCOBO STOPS',
    sub: '8 per Open-World Region',
    accentStrong: 'var(--accent-emerald-strong)',
    cx: 440,
  },
  {
    value: '49 CACHES',
    sub: '45 Land + 4 Pirate Grottos',
    accentStrong: 'var(--accent-gold-strong)',
    cx: 719,
  },
  {
    value: '28 PROTORELICS',
    sub: '24 Regional + 4 Secret Island',
    accentStrong: 'var(--accent-violet-strong)',
    cx: 998,
  },
];

export const GaiaWorldIntelSvg = memo(function GaiaWorldIntelSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const arrowGoldId = `${uid}-arrow-gold`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Gaia World Intel schematic across 6 open-world regions and Meridian Ocean"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1160 340"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="h-auto w-full min-w-[780px] font-sans"
      >
        <title id={titleId}>
          Gaia World Intel Regional Schematic — 6 Open-World Regions to Meridian Ocean
        </title>
        <desc id={descId}>
          Verified World Intel counts across all 6 open-world regions (Grasslands 30 with Titan,
          Junon 24 with Phoenix, Corel 30 with Alexander and 2 Moogles, Gongaga 28 with Kujata,
          Cosmo Canyon 30 with Bahamut Arisen, and Nibel 23 with Odin) converging into Meridian
          Ocean (4 Secret Island Trials and 4 Pirate Grottos), totaling 169 World Intel, 48
          Chocobo Stops, 49 Caches, and 28 Protorelics.
        </desc>

        <defs>
          <marker
            id={arrowGoldId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-gold)" />
          </marker>
        </defs>

        {/* Outer atlas plate */}
        <rect
          x="6"
          y="6"
          width="1148"
          height="328"
          rx="4"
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
          className="font-atlas"
        >
          GAIA WORLD INTEL FIELD SCHEMATIC · 6 OPEN-WORLD REGIONS → MERIDIAN OCEAN
        </text>
        <rect
          x="942"
          y="16"
          width="196"
          height="26"
          rx="2"
          fill="var(--accent-ocean-soft)"
          stroke="var(--accent-ocean)"
          strokeWidth="1.25"
          strokeDasharray="4 2"
        />
        <text
          x="1040"
          y="33"
          textAnchor="middle"
          fill="var(--accent-ocean-strong)"
          fontSize="11"
          fontWeight="500"
          letterSpacing="0.03em"
          className="font-mono"
        >
          169 TOTAL WORLD INTEL
        </text>
        <line
          x1="22"
          y1="52"
          x2="1138"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* 6 Open-World Region Cards (3x2 grid) */}
        {REGION_CARDS.map((reg) => (
          <g key={reg.name}>
            <rect
              x={reg.x}
              y={reg.y}
              width="258"
              height="96"
              rx="4"
              fill="var(--bg-elevated)"
              stroke={reg.accent}
              strokeWidth="1.25"
            />
            {/* Top expedition ribbon */}
            <rect
              x={reg.x}
              y={reg.y}
              width="258"
              height="5"
              rx="1"
              fill={reg.accent}
            />
            {/* Region title & chapter */}
            <text
              x={reg.x + 14}
              y={reg.y + 27}
              fill="var(--text-primary)"
              fontSize="13"
              fontWeight="700"
              className="font-atlas"
            >
              {reg.name}
            </text>
            <text
              x={reg.x + 14}
              y={reg.y + 44}
              fill="var(--text-muted)"
              fontSize="10"
              fontWeight="500"
              className="font-mono"
            >
              {reg.chapter}
            </text>

            {/* Intel count stamp */}
            <rect
              x={reg.x + 182}
              y={reg.y + 13}
              width="64"
              height="24"
              rx="2"
              fill={reg.accentSoft}
              stroke={reg.accent}
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <text
              x={reg.x + 214}
              y={reg.y + 29}
              textAnchor="middle"
              fill={reg.accentStrong}
              fontSize="11"
              fontWeight="500"
              className="font-mono"
            >
              {reg.intel} Intel
            </text>

            {/* Summon & Moogle note */}
            <text
              x={reg.x + 14}
              y={reg.y + 65}
              fill={reg.accentStrong}
              fontSize="11"
              fontWeight="700"
            >
              {reg.summonLine}
            </text>

            {/* Stops / Caches / Protorelics footer */}
            <text
              x={reg.x + 14}
              y={reg.y + 84}
              fill="var(--text-secondary)"
              fontSize="10"
            >
              {reg.breakdown}
            </text>
          </g>
        ))}

        {/* Convergence bracket from 6 regions to Meridian Ocean */}
        <path
          d="M 836 112 L 852 112 L 852 222 L 836 222"
          fill="none"
          stroke="var(--accent-gold)"
          strokeWidth="1.75"
        />
        <line
          x1="852"
          y1="167"
          x2="872"
          y2="167"
          stroke="var(--accent-gold)"
          strokeWidth="2"
          markerEnd={`url(#${arrowGoldId})`}
        />

        {/* Right Panel: Meridian Ocean */}
        <rect
          x="876"
          y="64"
          width="262"
          height="206"
          rx="4"
          fill="var(--bg-elevated)"
          stroke="var(--region-meridian)"
          strokeWidth="1.5"
        />
        <rect
          x="876.75"
          y="64.75"
          width="260.5"
          height="35.25"
          rx="3"
          fill="var(--region-meridian-wash)"
        />
        <line
          x1="876.75"
          y1="100"
          x2="1137.25"
          y2="100"
          stroke="var(--region-meridian)"
          strokeWidth="1"
        />
        <text
          x="890"
          y="87"
          fill="var(--region-meridian-ink)"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="0.03em"
          className="font-atlas"
        >
          MERIDIAN OCEAN
        </text>
        <rect
          x="1070"
          y="71"
          width="56"
          height="22"
          rx="2"
          fill="var(--bg-atlas)"
          stroke="var(--region-meridian)"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <text
          x="1098"
          y="86"
          textAnchor="middle"
          fill="var(--region-meridian-ink)"
          fontSize="10.5"
          fontWeight="500"
          className="font-mono"
        >
          4 Intel
        </text>

        <text
          x="890"
          y="117"
          fill="var(--text-primary)"
          fontSize="10.5"
          fontWeight="700"
        >
          Ch. 12–13 · Secret Island Trials
        </text>

        {OCEAN_DETAILS.map((row) => (
          <g key={row.title}>
            <rect
              x="888"
              y={row.y}
              width="238"
              height="38"
              rx="5"
              fill="var(--bg-inset)"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            <text
              x="898"
              y={row.y + 15}
              fill="var(--text-primary)"
              fontSize="10"
              fontWeight="700"
            >
              {row.title}
            </text>
            <text
              x="898"
              y={row.y + 30}
              fill="var(--text-secondary)"
              fontSize="9.5"
            >
              {row.sub}
            </text>
          </g>
        ))}

        {/* Bottom Verified Totals Bar */}
        <rect
          x="22"
          y="282"
          width="1116"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1.15"
        />
        <line x1="301" y1="289" x2="301" y2="315" stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1="580" y1="289" x2="580" y2="315" stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1="859" y1="289" x2="859" y2="315" stroke="var(--border-subtle)" strokeWidth="1" />

        {TOTAL_KPIS.map((kpi) => (
          <g key={kpi.value}>
            <text
              x={kpi.cx}
              y="299"
              textAnchor="middle"
              fill={kpi.accentStrong}
              fontSize="11"
              fontWeight="500"
              letterSpacing="0.03em"
              className="font-mono"
            >
              {kpi.value}
            </text>
            <text
              x={kpi.cx}
              y="314"
              textAnchor="middle"
              fill="var(--text-secondary)"
              fontSize="9.5"
            >
              {kpi.sub}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
});
