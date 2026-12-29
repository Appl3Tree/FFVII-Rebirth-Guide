import { memo, useId } from 'react';

interface TroveRow {
  title: string;
  sub: string;
  y: number;
}

const TROVE_ROWS: ReadonlyArray<TroveRow> = [
  {
    title: 'Minigames & Hard Protorelics',
    sub: 'Rank III cutoffs + 3 Loveless runs',
    y: 126,
  },
  {
    title: '19 Gold Saucer GP Items',
    sub: '17 × 30 GP + 2 × 2,000 GP = 4,510 GP',
    y: 170,
  },
  {
    title: '6 PLAY ARTS + VR Awards',
    sub: 'Normal + Brutal/Legendary clears',
    y: 214,
  },
];

interface PartyExpRow {
  label: string;
  exp: string;
  barWidth: number;
  accent: string;
  y: number;
}

const PARTY_EXP_ROWS: ReadonlyArray<PartyExpRow> = [
  { label: 'Main Story', exp: '1,700', barWidth: 132, accent: 'var(--accent-emerald)', y: 112 },
  { label: 'World Intel', exp: '1,005', barWidth: 78, accent: 'var(--accent-ocean)', y: 148 },
  { label: '36 Odd Jobs', exp: '360', barWidth: 28, accent: 'var(--accent-gold)', y: 184 },
  { label: 'Hard Protorelics', exp: '60', barWidth: 8, accent: 'var(--accent-violet)', y: 220 },
];

interface VrTierRow {
  title: string;
  sub: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  y: number;
}

const VR_TIERS: ReadonlyArray<VrTierRow> = [
  {
    title: '41 NORMAL BOUTS',
    sub: 'Regional, Summon & Biological Intel',
    accent: 'var(--accent-ocean)',
    accentStrong: 'var(--accent-ocean-strong)',
    accentSoft: 'var(--accent-ocean-soft)',
    y: 102,
  },
  {
    title: '6 BRUTAL BOUTS',
    sub: 'Final Brutal VR → Götterdämmerung',
    accent: 'var(--accent-gold)',
    accentStrong: 'var(--accent-gold-strong)',
    accentSoft: 'var(--accent-gold-soft)',
    y: 158,
  },
  {
    title: '9 LEGENDARY BOUTS',
    sub: '7 Solo Hero + 2 Duo Guest Bouts',
    accent: 'var(--accent-crimson)',
    accentStrong: 'var(--accent-crimson-strong)',
    accentSoft: 'var(--accent-crimson-soft)',
    y: 214,
  },
];

export const EndgameVrAndTroveSvg = memo(function EndgameVrAndTroveSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const arrowCrimsonId = `${uid}-arrow-crimson`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Endgame 100 percent Play Log, Johnny's Treasure Trove, Manuscripts, Party Level 10, and Chadley VR ladder diagram"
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
          100% Play Log and Platinum Convergence — Treasure Trove, Manuscripts, Party Lv. 10, and
          Chadley VR Ladder
        </title>
        <desc id={descId}>
          Four-pillar endgame convergence schematic: 88 of 88 Johnny's Treasure Trove items for
          7-Star Hotel and Sheet Music #8; 112 of 112 Manuscripts (50 Normal plus 62 Hard) for 440
          SP and Weapon Level 9; 3,125 Party EXP to reach Party Level 10 (1,700 Story, 1,005 World
          Intel, 360 Odd Jobs, and 60 Hard Protorelics); and the 56-bout Chadley VR Ladder (41
          Normal, 6 Brutal awarding Gotterdammerung, and 9 Legendary comprising 7 Solo and 2 Duo
          Guest Bouts) plus 8 Shinra Manor VR bouts.
        </desc>

        <defs>
          <marker
            id={arrowCrimsonId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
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
          fontSize="12"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          100% PLAY LOG &amp; PLATINUM CONVERGENCE · TROVE · MANUSCRIPTS · PARTY LV. 10 · CHADLEY VR
        </text>
        <rect
          x="898"
          y="16"
          width="240"
          height="26"
          rx="5"
          fill="var(--accent-gold-soft)"
          stroke="var(--accent-gold)"
          strokeWidth="1.25"
        />
        <text
          x="1018"
          y="33"
          textAnchor="middle"
          fill="var(--accent-gold-strong)"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.03em"
        >
          THE PLANET&apos;S HOPE · 61 TROPHIES
        </text>
        <line
          x1="22"
          y1="52"
          x2="1138"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* Pillar 1: Johnny's Treasure Trove (88/88) */}
        <rect
          x="22"
          y="64"
          width="252"
          height="234"
          rx="4"
          fill="var(--bg-elevated)"
          stroke="var(--accent-gold)"
          strokeWidth="1.25"
        />
        <text
          x="34"
          y="86"
          fill="var(--accent-gold-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.03em"
        >
          JOHNNY&apos;S TROVE
        </text>
        <rect
          x="206"
          y="71"
          width="56"
          height="20"
          rx="4"
          fill="var(--accent-gold-soft)"
          stroke="var(--accent-gold)"
          strokeWidth="1"
        />
        <text
          x="234"
          y="85"
          textAnchor="middle"
          fill="var(--accent-gold-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          88/88
        </text>
        <text
          x="34"
          y="112"
          fill="var(--text-primary)"
          fontSize="12"
          fontWeight="700"
        >
          7-Star Hotel (Gold Trophy)
        </text>

        {TROVE_ROWS.map((row) => (
          <g key={row.title}>
            <rect
              x="34"
              y={row.y}
              width="228"
              height="38"
              rx="5"
              fill="var(--bg-inset)"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            <text
              x="44"
              y={row.y + 15}
              fill="var(--text-primary)"
              fontSize="10"
              fontWeight="700"
            >
              {row.title}
            </text>
            <text
              x="44"
              y={row.y + 30}
              fill="var(--text-secondary)"
              fontSize="9.5"
            >
              {row.sub}
            </text>
          </g>
        ))}

        <rect
          x="34"
          y="260"
          width="228"
          height="26"
          rx="5"
          fill="var(--accent-gold-soft)"
          stroke="var(--accent-gold)"
          strokeWidth="1"
        />
        <text
          x="148"
          y="277"
          textAnchor="middle"
          fill="var(--accent-gold-strong)"
          fontSize="10"
          fontWeight="700"
        >
          88/88 Unlocks → Sheet Music #8
        </text>

        {/* Pillar 2: Manuscripts (112/112) */}
        <rect
          x="288"
          y="64"
          width="256"
          height="234"
          rx="4"
          fill="var(--bg-elevated)"
          stroke="var(--accent-violet)"
          strokeWidth="1.25"
        />
        <text
          x="300"
          y="86"
          fill="var(--accent-violet-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.03em"
        >
          MANUSCRIPTS
        </text>
        <rect
          x="470"
          y="71"
          width="62"
          height="20"
          rx="4"
          fill="var(--accent-violet-soft)"
          stroke="var(--accent-violet)"
          strokeWidth="1"
        />
        <text
          x="501"
          y="85"
          textAnchor="middle"
          fill="var(--accent-violet-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          112/112
        </text>
        <text
          x="300"
          y="112"
          fill="var(--text-primary)"
          fontSize="12"
          fontWeight="700"
        >
          440 SP → Weapon Lv. 9
        </text>

        {/* 50 Normal / 62 Hard split */}
        <rect
          x="300"
          y="126"
          width="112"
          height="64"
          rx="6"
          fill="var(--bg-inset)"
          stroke="var(--accent-ocean)"
          strokeWidth="1"
        />
        <text
          x="356"
          y="150"
          textAnchor="middle"
          fill="var(--accent-ocean-strong)"
          fontSize="18"
          fontWeight="700"
        >
          50
        </text>
        <text
          x="356"
          y="167"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10"
          fontWeight="700"
        >
          Normal Mode
        </text>
        <text
          x="356"
          y="181"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="9"
        >
          Moogle, Jobs, Sim
        </text>

        <rect
          x="420"
          y="126"
          width="112"
          height="64"
          rx="6"
          fill="var(--bg-inset)"
          stroke="var(--accent-crimson)"
          strokeWidth="1"
        />
        <text
          x="476"
          y="150"
          textAnchor="middle"
          fill="var(--accent-crimson-strong)"
          fontSize="18"
          fontWeight="700"
        >
          62
        </text>
        <text
          x="476"
          y="167"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10"
          fontWeight="700"
        >
          Hard Mode
        </text>
        <text
          x="476"
          y="181"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="9"
        >
          Bosses &amp; Hard Jobs
        </text>

        {/* Per-character breakdown */}
        <rect
          x="300"
          y="198"
          width="232"
          height="54"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="312"
          y="216"
          fill="var(--text-primary)"
          fontSize="10"
          fontWeight="700"
        >
          16 Volumes per Party Member
        </text>
        <text
          x="312"
          y="231"
          fill="var(--text-secondary)"
          fontSize="9.5"
        >
          7 × 16 = 112 · Maxes all Folio cores
        </text>
        <text
          x="312"
          y="245"
          fill="var(--text-secondary)"
          fontSize="9.5"
        >
          Unlocks Lv. 3 Folio Limits
        </text>

        <rect
          x="300"
          y="260"
          width="232"
          height="26"
          rx="5"
          fill="var(--accent-violet-soft)"
          stroke="var(--accent-violet)"
          strokeWidth="1"
        />
        <text
          x="416"
          y="277"
          textAnchor="middle"
          fill="var(--accent-violet-strong)"
          fontSize="10"
          fontWeight="700"
        >
          Full Folio + 49 Weapon Abilities
        </text>

        {/* Pillar 3: Party EXP -> Lv. 10 (3,125 EXP) */}
        <rect
          x="558"
          y="64"
          width="264"
          height="234"
          rx="4"
          fill="var(--bg-elevated)"
          stroke="var(--accent-emerald)"
          strokeWidth="1.25"
        />
        <text
          x="570"
          y="86"
          fill="var(--accent-emerald-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.03em"
          className="font-atlas"
        >
          PARTY LEVEL 10
        </text>
        <rect
          x="738"
          y="71"
          width="72"
          height="20"
          rx="2"
          fill="var(--accent-emerald-soft)"
          stroke="var(--accent-emerald)"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <text
          x="774"
          y="85"
          textAnchor="middle"
          fill="var(--accent-emerald-strong)"
          fontSize="10"
          fontWeight="500"
          className="font-mono"
        >
          3,125 EXP
        </text>

        {PARTY_EXP_ROWS.map((row) => (
          <g key={row.label}>
            <text
              x="570"
              y={row.y + 8}
              fill="var(--text-primary)"
              fontSize="10.5"
              fontWeight="600"
            >
              {row.label}
            </text>
            <text
              x="810"
              y={row.y + 8}
              textAnchor="end"
              fill="var(--text-secondary)"
              fontSize="10.5"
              fontWeight="700"
            >
              {row.exp} EXP
            </text>
            <rect
              x="570"
              y={row.y + 14}
              width="240"
              height="9"
              rx="4"
              fill="var(--bg-inset)"
            />
            <rect
              x="570"
              y={row.y + 14}
              width={row.barWidth}
              height="9"
              rx="4"
              fill={row.accent}
            />
          </g>
        ))}

        <rect
          x="570"
          y="260"
          width="240"
          height="26"
          rx="5"
          fill="var(--accent-emerald-soft)"
          stroke="var(--accent-emerald)"
          strokeWidth="1"
        />
        <text
          x="690"
          y="277"
          textAnchor="middle"
          fill="var(--accent-emerald-strong)"
          fontSize="10"
          fontWeight="700"
        >
          1,700 + 1,005 + 360 + 60 = 3,125
        </text>

        {/* Pillar 4: Chadley VR Ladder (56 Bouts) */}
        <rect
          x="836"
          y="64"
          width="302"
          height="234"
          rx="4"
          fill="var(--bg-elevated)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.25"
        />
        <text
          x="848"
          y="86"
          fill="var(--accent-crimson-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.03em"
        >
          CHADLEY VR LADDER
        </text>
        <rect
          x="1054"
          y="71"
          width="72"
          height="20"
          rx="4"
          fill="var(--accent-crimson-soft)"
          stroke="var(--accent-crimson)"
          strokeWidth="1"
        />
        <text
          x="1090"
          y="85"
          textAnchor="middle"
          fill="var(--accent-crimson-strong)"
          fontSize="10"
          fontWeight="700"
        >
          56 BOUTS
        </text>

        {VR_TIERS.map((tier, idx) => (
          <g key={tier.title}>
            <rect
              x="848"
              y={tier.y}
              width="278"
              height="44"
              rx="6"
              fill={tier.accentSoft}
              stroke={tier.accent}
              strokeWidth="1.2"
            />
            <text
              x="860"
              y={tier.y + 18}
              fill={tier.accentStrong}
              fontSize="11"
              fontWeight="700"
            >
              {tier.title}
            </text>
            <text
              x="860"
              y={tier.y + 34}
              fill="var(--text-primary)"
              fontSize="10"
            >
              {tier.sub}
            </text>
            {idx < VR_TIERS.length - 1 && (
              <line
                x1="987"
                y1={tier.y + 44}
                x2="987"
                y2={tier.y + 55}
                stroke="var(--accent-crimson)"
                strokeWidth="1.75"
                markerEnd={`url(#${arrowCrimsonId})`}
              />
            )}
          </g>
        ))}

        <rect
          x="848"
          y="264"
          width="278"
          height="22"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="987"
          y="279"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize="9.5"
          fontWeight="600"
        >
          + 8 Shinra Manor VR Bouts (Ch. 12 Odd Job)
        </text>
      </svg>
    </div>
  );
});
