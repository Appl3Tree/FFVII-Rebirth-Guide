import { memo, useId } from 'react';

interface GameEmblemProps {
  className?: string;
}

interface GameEmblemMarkProps {
  size?: number;
  className?: string;
}

/**
 * Hand-crafted Final Fantasy VII Rebirth title-screen lockup:
 * Asymmetric Crimson-Amber & Obsidian Twin-Flame Meteor plunging over
 * Gaia mountain-horizon contour rings, astrolabe arcs, and Whisper-mist ribbons,
 * intersected by sculpted condensed "FINAL FANTASY VII" + crimson-gold "REBIRTH".
 */
export const GameEmblem = memo(function GameEmblem({ className }: GameEmblemProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `rb-${uid}-${name}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 -40 820 348"
      role="img"
      aria-label="Final Fantasy VII Rebirth — Crimson-Amber and Obsidian Twin-Flame Meteor emblem"
      focusable="false"
      className={className}
    >
      <defs>
        {/* Atmospheric horizon wash fading cleanly into the open canvas */}
        <radialGradient id={id('horizonGlow')} cx="46%" cy="56%" r="48%">
          <stop offset="0%" stopColor="var(--emblem-ember-glow)" stopOpacity="0.34" />
          <stop offset="48%" stopColor="var(--emblem-mako-glow)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--emblem-mako-glow)" stopOpacity="0" />
        </radialGradient>

        {/* Horizontal fade mask for open-horizon contour rings & ridges */}
        <linearGradient id={id('horizonFade')} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="16%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="84%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <mask id={id('stageMask')}>
          <rect x="0" y="-40" width="820" height="348" fill={`url(#${id('horizonFade')})`} />
        </mask>

        {/* Whisper-mist ethereal ribbons */}
        <linearGradient id={id('whisperGrad')} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--emblem-whisper)" stopOpacity="0" />
          <stop offset="28%" stopColor="var(--emblem-whisper)" stopOpacity="0.48" />
          <stop offset="68%" stopColor="var(--emblem-whisper-edge)" stopOpacity="0.38" />
          <stop offset="100%" stopColor="var(--emblem-whisper)" stopOpacity="0" />
        </linearGradient>

        {/* Sculpted obsidian-chrome Meteor outer relief shell */}
        <linearGradient id={id('obsidianShell')} x1="12%" y1="92%" x2="88%" y2="8%">
          <stop offset="0%" stopColor="var(--emblem-obsidian-deep)" />
          <stop offset="32%" stopColor="var(--emblem-obsidian-mid)" />
          <stop offset="64%" stopColor="var(--emblem-chrome-edge)" />
          <stop offset="100%" stopColor="var(--emblem-obsidian-mid)" />
        </linearGradient>

        {/* Specular bevel rim on Meteor shell */}
        <linearGradient id={id('chromeRim')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--emblem-chrome-bright)" stopOpacity="0.95" />
          <stop offset="52%" stopColor="var(--emblem-chrome-edge)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--emblem-crimson-core)" stopOpacity="0.85" />
        </linearGradient>

        {/* Inner Meteor Mako-Obsidian cavity */}
        <linearGradient id={id('makoCavity')} x1="25%" y1="88%" x2="78%" y2="14%">
          <stop offset="0%" stopColor="var(--emblem-crimson-deep)" />
          <stop offset="36%" stopColor="var(--emblem-mako-deep)" />
          <stop offset="72%" stopColor="var(--emblem-mako-mid)" />
          <stop offset="100%" stopColor="var(--emblem-obsidian-deep)" />
        </linearGradient>

        {/* Twin Flame #1: Surging Crimson Inferno */}
        <linearGradient id={id('crimsonFlame')} x1="18%" y1="96%" x2="74%" y2="28%">
          <stop offset="0%" stopColor="var(--emblem-crimson-bright)" stopOpacity="0.96" />
          <stop offset="48%" stopColor="var(--emblem-crimson-core)" stopOpacity="0.82" />
          <stop offset="100%" stopColor="var(--emblem-crimson-deep)" stopOpacity="0.08" />
        </linearGradient>

        {/* Twin Flame #2: Molten Amber-Gold Streak */}
        <linearGradient id={id('amberFlame')} x1="12%" y1="92%" x2="84%" y2="18%">
          <stop offset="0%" stopColor="var(--emblem-amber-bright)" stopOpacity="0.96" />
          <stop offset="46%" stopColor="var(--emblem-amber-core)" stopOpacity="0.72" />
          <stop offset="100%" stopColor="var(--emblem-amber-core)" stopOpacity="0" />
        </linearGradient>

        {/* Detached Materia orb radial glint */}
        <radialGradient id={id('materiaOrb')} cx="36%" cy="34%" r="64%">
          <stop offset="0%" stopColor="var(--emblem-chrome-bright)" />
          <stop offset="36%" stopColor="var(--emblem-mako-glow)" />
          <stop offset="78%" stopColor="var(--emblem-obsidian-deep)" />
          <stop offset="100%" stopColor="var(--emblem-obsidian-mid)" />
        </radialGradient>

        {/* Sculpted FINAL FANTASY VII condensed chrome-to-mako wordmark gradient */}
        <linearGradient id={id('ffWordmark')} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--emblem-wordmark-top)" />
          <stop offset="54%" stopColor="var(--emblem-wordmark-mid)" />
          <stop offset="100%" stopColor="var(--emblem-wordmark-bot)" />
        </linearGradient>

        {/* Tapered sword-rule bar beneath FINAL FANTASY VII */}
        <linearGradient id={id('swordRule')} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--emblem-wordmark-bot)" stopOpacity="0.2" />
          <stop offset="12%" stopColor="var(--emblem-wordmark-top)" stopOpacity="0.95" />
          <stop offset="50%" stopColor="var(--emblem-amber-bright)" stopOpacity="0.96" />
          <stop offset="88%" stopColor="var(--emblem-wordmark-top)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--emblem-crimson-bright)" stopOpacity="0.25" />
        </linearGradient>

        {/* Crimson-Gold REBIRTH subtitle gradient */}
        <linearGradient id={id('rebirthWord')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--emblem-rebirth-start)" />
          <stop offset="55%" stopColor="var(--emblem-rebirth-mid)" />
          <stop offset="100%" stopColor="var(--emblem-rebirth-end)" />
        </linearGradient>

        {/* Clip path for interior Meteor Twin-Flame turbulence */}
        <clipPath id={id('meteorInnerClip')}>
          <path d="M248 242c-40-15-64-56-56-98 7-39 39-70 84-79 34-7 76-4 128-23 58-21 124-44 196-55-39 22-72 44-96 63 32-11 66-21 102-28-44 26-84 53-118 79 26-8 55-14 82-18-56 38-114 78-168 122-40 33-108 55-154 37Z" />
        </clipPath>
      </defs>

      {/* Soft atmospheric horizon halo */}
      <ellipse cx="386" cy="166" rx="340" ry="128" fill={`url(#${id('horizonGlow')})`} />

      {/* LAYER 1: Gaia Mountain-Horizon Contour Rings & Ridge Silhouettes */}
      <g mask={`url(#${id('stageMask')})`}>
        {/* Topographic Gaia horizon elevation arcs */}
        <g
          fill="none"
          stroke="var(--emblem-contour)"
          strokeWidth="1.05"
          strokeOpacity="0.34"
        >
          <path d="M18 246c92-30 184-46 286-34 94 11 168 38 268 28 74-7 150-30 230-42" />
          <path d="M26 264c102-24 196-36 300-22 86 12 162 32 256 20 76-10 144-24 212-30" />
          <path
            d="M44 112c78-44 172-64 276-48 82 13 158 34 252 14 76-16 146-40 212-46"
            strokeDasharray="4 6"
            strokeOpacity="0.26"
          />
        </g>

        {/* Distant Cosmo Canyon & Nibel mountain ridge silhouette */}
        <path
          d="M12 268L92 232l44 16 62-28 54 20 78-18 68 24 88-34 52 22 72-32 66 26 62-20 70 28v32H12v-8Z"
          fill="var(--emblem-ridge)"
          fillOpacity="0.24"
        />

        {/* Celestial Folio / Pause Menu concentric astrolabe arcs */}
        <g fill="none" stroke="var(--emblem-astrolabe)" strokeOpacity="0.28">
          <circle cx="348" cy="154" r="118" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="348" cy="154" r="148" strokeWidth="0.9" strokeOpacity="0.18" />
          <path d="M222 154h14M460 154h14M348 28v14M348 266v14" strokeWidth="1.2" />
        </g>

        {/* LAYER 2: Whisper-Mist Ribbons coiling around the Meteor trajectory */}
        <path
          d="M78 248c64-56 144-86 242-92 104-6 218-26 334-94 36-21 76-36 120-44-48 26-96 58-146 84-98 52-204 72-304 82-92 9-168 34-246 64Z"
          fill={`url(#${id('whisperGrad')})`}
        />
        <path
          d="M156 276c84-26 168-36 262-66 86-27 172-76 286-138-58 46-124 94-202 128-92 40-192 52-346 76Z"
          fill={`url(#${id('whisperGrad')})`}
          opacity="0.72"
        />
      </g>

      {/* LAYER 3: Asymmetric Crimson-Amber & Obsidian Twin-Flame Meteor */}
      <g>
        {/* Outer sculpted Obsidian-Chrome Meteor body & fractured plunging tail */}
        <path
          d="M236 262c-54-16-86-66-76-118 10-52 56-91 116-99 42-6 86-4 148-22 68-20 144-44 232-54 20-2 38-1 56 2-52 24-96 47-132 69 44-13 88-23 136-30-56 32-104 64-146 94 34-9 68-15 104-18-76 48-150 100-220 152-52 38-142 56-218 24Z"
          fill={`url(#${id('obsidianShell')})`}
          stroke={`url(#${id('chromeRim')})`}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Carved inner cavity: Mako-Obsidian depth + Twin-Flame Crimson & Amber surges */}
        <path
          d="M248 242c-40-15-64-56-56-98 7-39 39-70 84-79 34-7 76-4 128-23 58-21 124-44 196-55-39 22-72 44-96 63 32-11 66-21 102-28-44 26-84 53-118 79 26-8 55-14 82-18-56 38-114 78-168 122-40 33-108 55-154 37Z"
          fill={`url(#${id('makoCavity')})`}
        />

        {/* Twin-Flame interior ribbons clipped cleanly inside the Meteor cavity */}
        <g clipPath={`url(#${id('meteorInnerClip')})`}>
          {/* Crimson primary flame plume surging from lower crescent */}
          <path
            d="M174 226c34 42 114 54 176 24 68-33 136-86 218-142-62 28-124 58-184 74-52 14-106 20-144-6-22-15-34-44-22-78-30 22-56 76-44 128Z"
            fill={`url(#${id('crimsonFlame')})`}
          />
          {/* Molten Amber-Gold secondary twin flame intertwining along the upper-inner curl */}
          <path
            d="M214 238c46 18 106 10 156-24 58-40 124-88 212-146-70 36-138 68-200 94-48 20-104 38-142 14-24-15-28-46-12-74-24 22-40 74-14 136Z"
            fill={`url(#${id('amberFlame')})`}
          />
          {/* Sculpted obsidian cloud-curl tongues biting into the Meteor crescent (Amano homage) */}
          <path
            d="M192 144c26-14 56-16 82-2-18 5-32 14-36 26 24-4 50 2 68 16-24 2-46 12-56 26 16-2 36 2 48 12-34 8-72-2-94-26-16-17-20-38-12-52Z"
            fill="var(--emblem-obsidian-deep)"
            fillOpacity="0.88"
          />
          {/* Mako-cyan Lifestream filament winding through upper tail */}
          <path
            d="M278 106c66-8 144-26 238-68-74 42-148 76-214 88-18 3-30-10-24-20Z"
            fill="var(--emblem-mako-glow)"
            fillOpacity="0.34"
          />
        </g>

        {/* Crisp faceted metallic crescent rim & upper-tail fracture highlights */}
        <path
          d="M236 260c-50-16-80-62-72-112 7-44 46-82 102-92"
          fill="none"
          stroke="var(--emblem-chrome-bright)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />
        <path
          d="M424 44l106-30M476 74l122-42M438 146l126-66"
          fill="none"
          stroke="var(--emblem-chrome-bright)"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeOpacity="0.58"
        />

        {/* Signature Detached Materia Orb floating above upper-right tail */}
        <g>
          <circle
            cx="526"
            cy="40"
            r="14.5"
            fill="var(--emblem-obsidian-deep)"
            stroke="var(--emblem-chrome-bright)"
            strokeWidth="2"
          />
          <circle cx="526" cy="40" r="9.8" fill={`url(#${id('materiaOrb')})`} />
          <circle cx="522.4" cy="36.2" r="2.7" fill="var(--emblem-chrome-bright)" fillOpacity="0.9" />
        </g>

        {/* Ember sparks & Lifestream motes along Meteor wake */}
        <g>
          <circle cx="662" cy="46" r="2.3" fill="var(--emblem-amber-bright)" fillOpacity="0.9" />
          <circle cx="628" cy="86" r="1.8" fill="var(--emblem-crimson-bright)" fillOpacity="0.85" />
          <circle cx="578" cy="112" r="2.1" fill="var(--emblem-mako-glow)" fillOpacity="0.8" />
          <circle cx="294" cy="264" r="2" fill="var(--emblem-crimson-bright)" fillOpacity="0.88" />
          <circle cx="192" cy="108" r="1.7" fill="var(--emblem-amber-bright)" fillOpacity="0.75" />
          <polygon
            points="690,26 692.2,31.2 697.4,33.4 692.2,35.6 690,40.8 687.8,35.6 682.6,33.4 687.8,31.2"
            fill="var(--emblem-amber-bright)"
            fillOpacity="0.88"
          />
        </g>
      </g>

      {/* LAYER 4: Overlapping / Intersecting Sculpted FINAL FANTASY VII + REBIRTH Wordmark */}
      <g>
        {/* Tall condensed sculpted serif FINAL FANTASY VII intersecting Meteor belly */}
        <g transform="translate(410 178) scale(0.73 1.24)">
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="78"
            fontWeight="700"
            letterSpacing="4.5"
            fill={`url(#${id('ffWordmark')})`}
            stroke="var(--emblem-wordmark-stroke)"
            strokeWidth="5.2"
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            FINAL FANTASY VII
          </text>
          {/* Crisp inner chrome edge highlight */}
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="78"
            fontWeight="700"
            letterSpacing="4.5"
            fill={`url(#${id('ffWordmark')})`}
            stroke="var(--emblem-wordmark-rim)"
            strokeWidth="0.9"
          >
            FINAL FANTASY VII
          </text>
        </g>

        {/* Tapered Sword-Rule horizontal divider slicing cleanly beneath FINAL FANTASY VII */}
        <path
          d="M42 200h736"
          stroke="var(--emblem-wordmark-stroke)"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M44 200h732"
          stroke={`url(#${id('swordRule')})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Diamond glint anchors on sword-rule */}
        <polygon points="44,196.5 49,200 44,203.5 39,200" fill="var(--emblem-wordmark-top)" />
        <polygon points="776,196.5 781,200 776,203.5 771,200" fill="var(--emblem-amber-bright)" />

        {/* Wide-tracked Crimson-Gold REBIRTH intersecting the lower-right Meteor tail */}
        <text
          x="764"
          y="246"
          textAnchor="end"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="36"
          fontWeight="700"
          letterSpacing="12"
          fill={`url(#${id('rebirthWord')})`}
          stroke="var(--emblem-rebirth-halo)"
          strokeWidth="4.8"
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          REBIRTH
        </text>
        <text
          x="764"
          y="246"
          textAnchor="end"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="36"
          fontWeight="700"
          letterSpacing="12"
          fill={`url(#${id('rebirthWord')})`}
          stroke="var(--emblem-amber-bright)"
          strokeWidth="0.65"
        >
          REBIRTH
        </text>
      </g>
    </svg>
  );
});

/**
 * Compact Twin-Flame Meteor Crest for the PS5 Pause Menu Wing, Mobile Header, and Loading State.
 */
export const GameEmblemMark = memo(function GameEmblemMark({
  size = 36,
  className,
}: GameEmblemMarkProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `rbm-${uid}-${name}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={id('shell')} x1="12%" y1="90%" x2="88%" y2="10%">
          <stop offset="0%" stopColor="var(--emblem-obsidian-deep)" />
          <stop offset="55%" stopColor="var(--emblem-chrome-edge)" />
          <stop offset="100%" stopColor="var(--emblem-chrome-bright)" />
        </linearGradient>
        <linearGradient id={id('flame')} x1="18%" y1="90%" x2="84%" y2="18%">
          <stop offset="0%" stopColor="var(--emblem-crimson-bright)" />
          <stop offset="48%" stopColor="var(--emblem-amber-bright)" />
          <stop offset="100%" stopColor="var(--emblem-mako-glow)" />
        </linearGradient>
      </defs>

      {/* Astrolabe outer bezel */}
      <circle
        cx="32"
        cy="32"
        r="29.5"
        fill="var(--emblem-mark-bg)"
        stroke="var(--accent-gold)"
        strokeWidth="1.6"
        strokeOpacity="0.85"
      />
      <circle
        cx="32"
        cy="32"
        r="25"
        fill="none"
        stroke="var(--menu-blade-cyan)"
        strokeWidth="0.9"
        strokeDasharray="2.5 3"
        strokeOpacity="0.65"
      />

      {/* Plunging Twin-Flame Meteor */}
      <path
        d="M21 49c-9-3-14-12-12-21 2-9 10-16 20-17 9-1 17-3 28-8-8 6-14 11-18 16 7-2 14-4 20-5-10 8-19 16-27 25-7 7-15 12-11 10Z"
        fill={`url(#${id('shell')})`}
        stroke="var(--emblem-chrome-bright)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M23 45c-6-3-9-9-8-15 1-6 7-11 14-12 7-1 14-3 22-7-7 6-13 11-18 16 5-1 10-2 14-3-8 6-14 13-20 18-3 2-5 4-4 3Z"
        fill={`url(#${id('flame')})`}
      />
      {/* Carved obsidian curl */}
      <path
        d="M16 29c5-2 10-2 14 1-4 1-6 3-7 6 4-1 8 1 10 4-6 3-13 1-16-4-2-3-2-5-1-7Z"
        fill="var(--emblem-obsidian-deep)"
      />
      {/* Detached Materia orb */}
      <circle
        cx="40.5"
        cy="14.5"
        r="3.8"
        fill="var(--emblem-obsidian-deep)"
        stroke="var(--emblem-chrome-bright)"
        strokeWidth="1.2"
      />
      <circle cx="40.5" cy="14.5" r="2.1" fill="var(--emblem-mako-glow)" />
    </svg>
  );
});
