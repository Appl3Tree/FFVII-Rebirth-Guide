import { memo, type SVGProps } from 'react';

export interface GameIconProps extends SVGProps<SVGSVGElement> {
  className?: string;
}

function baseSvgProps(props: GameIconProps): SVGProps<SVGSVGElement> {
  const { className, ...rest } = props;
  return {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true,
    focusable: 'false',
    className,
    ...rest,
  };
}

/** Hub (A0): Gaia Horizon Astrolabe Compass — horizon arc, orbital ring & 4-point survey star */
export const GaiaHorizonCompassIcon = memo(function GaiaHorizonCompassIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.82" />
      <path
        d="M3.4 14.5C6.1 12.6 9 11.75 12 11.75c3 0 5.9.85 8.6 2.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <polygon
        points="12,2.4 13.85,10.15 21.6,12 13.85,13.85 12,21.6 10.15,13.85 2.4,12 10.15,10.15"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <polygon points="12,2.4 13.6,10.4 12,12 10.4,10.4" fill="currentColor" />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" />
    </svg>
  );
});

/** Story Walkthrough (A1): Cloud's Buster Sword & Zack's SOLDIER Broadsword crossed with twin Materia slots */
export const BusterCrossedBladesIcon = memo(function BusterCrossedBladesIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Zack SOLDIER sword (back diagonal, top-left to bottom-right) */}
      <path
        d="M4.2 3.6L7.3 4.5l10.2 10.2-2.2 2.2L5.1 6.7 4.2 3.6Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 18.1l4.3-4.3M16.6 16.2l3.3 3.3"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      {/* Cloud Buster Sword (front diagonal, top-right to bottom-left, wide single-edged cleaver) */}
      <path
        d="M20.2 3.2L15.4 4.4 6.2 13.6l3.9 3.9 9.2-9.2.9-5.1Z"
        fill="currentColor"
        fillOpacity="0.26"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Twin Materia slots inside Buster Sword fuller */}
      <circle cx="15.3" cy="8.4" r="1.05" fill="currentColor" />
      <circle cx="13.1" cy="10.6" r="1.05" fill="currentColor" />
      {/* Buster Sword handguard & wrapped hilt */}
      <path
        d="M5.1 12.6l5.9 5.9M7.6 16.5l-3.7 3.7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
});

/** World Intel (A2): Chadley's Activation Intel Remnawave Tower with signal arcs */
export const RemnawaveTowerIcon = memo(function RemnawaveTowerIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Signal broadcast arcs */}
      <path
        d="M7.3 5.2a6.6 6.6 0 0 0 0 6.8M16.7 5.2a6.6 6.6 0 0 1 0 6.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M4.6 3.5a10 10 0 0 0 0 10.2M19.4 3.5a10 10 0 0 1 0 10.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.68"
      />
      {/* Emitter dish & core */}
      <circle cx="12" cy="8.6" r="2.1" fill="currentColor" />
      {/* Tapered Remnawave lattice pylon */}
      <path
        d="M12 10.7L7.6 21h8.8L12 10.7Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M9.3 16.8h5.4M5.5 21h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
});

/** Queen's Blood Card Game: Ornate card frame, crowned crest & emerald pawn-pip grid */
export const QueensBloodCardIcon = memo(function QueensBloodCardIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      <rect
        x="4.5"
        y="2.5"
        width="15"
        height="19"
        rx="1.8"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      {/* Top Queen's Blood crown crest */}
      <path
        d="M8.4 8.6L9.4 5.7l2.6 1.9 2.6-1.9 1 2.9H8.4Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* 3x3 tactical tile influence pips */}
      <rect x="8.1" y="11.4" width="2.1" height="2.1" rx="0.4" fill="currentColor" fillOpacity="0.55" />
      <rect x="10.95" y="11.4" width="2.1" height="2.1" rx="0.4" fill="currentColor" />
      <rect x="13.8" y="11.4" width="2.1" height="2.1" rx="0.4" fill="currentColor" fillOpacity="0.55" />
      <rect x="8.1" y="14.3" width="2.1" height="2.1" rx="0.4" fill="currentColor" />
      <polygon points="12,14.1 13.3,15.35 12,16.6 10.7,15.35" fill="currentColor" />
      <rect x="13.8" y="14.3" width="2.1" height="2.1" rx="0.4" fill="currentColor" />
      <rect x="10.95" y="17.2" width="2.1" height="2.1" rx="0.4" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
});

/** Folios & Weapon Manuscripts: Rebirth's celestial astrolabe skill-core constellation node */
export const FolioConstellationIcon = memo(function FolioConstellationIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Astrolabe orbital ring */}
      <circle
        cx="12"
        cy="12"
        r="8.8"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeDasharray="2.4 2"
        strokeOpacity="0.7"
      />
      {/* Lifestream constellation links */}
      <path
        d="M12 12L5.4 6.6M12 12l6.8-4.8M12 12l5.8 6.4M12 12l-6.4 5.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Satellite skill cores */}
      <circle cx="5.4" cy="6.6" r="1.75" fill="currentColor" />
      <circle cx="18.8" cy="7.2" r="1.75" fill="currentColor" />
      <circle cx="17.8" cy="18.4" r="1.75" fill="currentColor" />
      <circle cx="5.6" cy="17.6" r="1.75" fill="currentColor" />
      {/* Central ornate Rebirth Folio core */}
      <circle
        cx="12"
        cy="12"
        r="3.4"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <polygon points="12,9.7 14.3,12 12,14.3 9.7,12" fill="currentColor" />
    </svg>
  );
});

/** Trove, Minigames & Gold Saucer (A3): Skywheel Gondola Ring & Johnny's Treasure Trove Crown Chalice */
export const GoldSaucerTroveIcon = memo(function GoldSaucerTroveIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Gold Saucer Skywheel radiant halo */}
      <path
        d="M4.2 14.2a8.2 8.2 0 1 1 15.6 0"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M12 2.4v2.1M5.4 5.5l1.5 1.5M18.6 5.5l-1.5 1.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Johnny's 7-Star Trove Crown & Chalice */}
      <path
        d="M7.2 10.2l2.1 2.2L12 8.8l2.7 3.6 2.1-2.2-.9 5.3H8.1l-.9-5.3Z"
        fill="currentColor"
        fillOpacity="0.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.5v3.6M8.3 20.5h7.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
});

/** Enemy Intel Bestiary (A4): Tactical Assess Scanner Reticle & Stagger Diamond */
export const AssessReticleIcon = memo(function AssessReticleIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Corner tactical lock-on brackets */}
      <path
        d="M3.5 8V4.5H7M17 4.5h3.5V8M20.5 16v3.5H17M7 19.5H3.5V16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Scanning ring */}
      <circle cx="12" cy="12" r="6.1" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.82" />
      <path
        d="M12 4.2v2.4M12 17.4v2.4M4.2 12h2.4M17.4 12h2.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Central Assess stagger diamond */}
      <polygon
        points="12,8.6 15.4,12 12,15.4 8.6,12"
        fill="currentColor"
        fillOpacity="0.28"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.25" fill="currentColor" />
    </svg>
  );
});

/** Arsenal, Transmuter & Shops (A5): Linked Materia Orbs in Bracer Slot + Diagonal Weapon Blade */
export const MateriaArsenalIcon = memo(function MateriaArsenalIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Diagonal weapon blade silhouette behind Materia rack */}
      <path
        d="M19.8 3.4l-4.2 1.1-10.9 10.9 3 3L18.6 7.5l1.2-4.1Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M4.2 19.8l2.6-2.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      {/* Linked Materia slot bridge (exact Rebirth equipment HUD motif) */}
      <rect
        x="4.2"
        y="9.2"
        width="15.6"
        height="5.6"
        rx="2.8"
        fill="var(--bg-atlas)"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <line x1="9.6" y1="12" x2="14.4" y2="12" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="7.3" cy="12" r="2.05" fill="currentColor" />
      <circle cx="16.7" cy="12" r="2.05" fill="currentColor" />
    </svg>
  );
});

/** Trophies & Play Log (A6): Rebirth 7-Winged Play Log Platinum Chalice & Star Crest */
export const PlayLogTrophyIcon = memo(function PlayLogTrophyIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      {/* Cup body */}
      <path
        d="M7.2 4.2h9.6v5.1a4.8 4.8 0 0 1-9.6 0V4.2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      {/* Winged handles */}
      <path
        d="M7.2 5.6H4.4c0 3.1 1.3 4.8 3.3 5.2M16.8 5.6h2.8c0 3.1-1.3 4.8-3.3 5.2"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Center Play Log star */}
      <polygon
        points="12,5.8 12.85,7.7 14.9,7.95 13.35,9.3 13.8,11.3 12,10.25 10.2,11.3 10.65,9.3 9.1,7.95 11.15,7.7"
        fill="currentColor"
      />
      {/* Pedestal */}
      <path
        d="M12 14.1v3.7M9.2 17.8h5.6M7.6 20.4h8.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
});

/** Chadley Combat Simulator VR: Hexagonal holographic prism & crossed duel vectors */
export const ChadleyVrSimIcon = memo(function ChadleyVrSimIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      <polygon
        points="12,2.6 20.1,7.3 20.1,16.7 12,21.4 3.9,16.7 3.9,7.3"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <polygon
        points="12,6.4 16.8,9.2 16.8,14.8 12,17.6 7.2,14.8 7.2,9.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.72"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
});

/** Piano Outreach Association Sheet Music: Treble score sheet & Chocobo eighth-note */
export const PianoScoreIcon = memo(function PianoScoreIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      <path
        d="M5 4.5h14M5 8h14M5 11.5h6.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.62"
      />
      <path
        d="M12.5 17.2V6.8l6.5-1.6v10.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12.5 9.8l6.5-1.6" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="10.4" cy="17.5" rx="2.2" ry="1.7" fill="currentColor" />
      <ellipse cx="16.9" cy="15.7" rx="2.2" ry="1.7" fill="currentColor" />
    </svg>
  );
});

/** Active Menu Selection Cursor: Crisp Rebirth gold-tipped angled double chevron blade */
export const RebirthCursorChevron = memo(function RebirthCursorChevron(props: GameIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={props.className}
    >
      {/* Back cyan echo chevron */}
      <path
        d="M2 4.2L7.8 10 2 15.8"
        stroke="var(--menu-blade-cyan, currentColor)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Primary burnished-gold spearhead chevron */}
      <polygon
        points="6.2,2.4 14.6,10 6.2,17.6 8.9,10"
        fill="var(--accent-gold)"
        stroke="var(--accent-gold-strong)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
});

/** Inactive Menu Pip: Rebirth pause-menu hollow celestial diamond bullet */
export const RebirthMenuDiamondPip = memo(function RebirthMenuDiamondPip(props: GameIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={props.className}
    >
      <polygon
        points="6,1.6 10.4,6 6,10.4 1.6,6"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
});

/** Moogle Emporium & Regional Vendors: Moogle pom-pom crown & stall pennant */
export const MoogleShopIcon = memo(function MoogleShopIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      <circle cx="12" cy="4.2" r="1.9" fill="currentColor" />
      <path d="M12 6.1v2.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M4.2 11.4L6.2 8.2h11.6l2 3.2v1.6a2.4 2.4 0 0 1-2.4 2.4H6.6a2.4 2.4 0 0 1-2.4-2.4v-1.6Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M6.4 15.4V20h11.2v-4.6M10.2 20v-3.4h3.6V20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
});

/** Critical Expedition Watchpoint: Chamfered Meteor Hazard Diamond */
export const WatchpointSparkIcon = memo(function WatchpointSparkIcon(props: GameIconProps) {
  return (
    <svg {...baseSvgProps(props)}>
      <polygon
        points="12,2.4 21.6,12 12,21.6 2.4,12"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 7.6v5.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="12" cy="15.9" r="1.15" fill="currentColor" />
    </svg>
  );
});
