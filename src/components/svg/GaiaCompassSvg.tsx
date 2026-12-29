import { memo } from 'react';

interface GaiaCompassSvgProps {
  size?: number;
  className?: string;
}

const DEGREE_TICKS: ReadonlyArray<{ x1: number; y1: number; x2: number; y2: number; major: boolean }> = [
  { x1: 32, y1: 3.5, x2: 32, y2: 7.5, major: true },
  { x1: 60.5, y1: 32, x2: 56.5, y2: 32, major: true },
  { x1: 32, y1: 60.5, x2: 32, y2: 56.5, major: true },
  { x1: 3.5, y1: 32, x2: 7.5, y2: 32, major: true },
  { x1: 52.1, y1: 11.9, x2: 49.6, y2: 14.4, major: false },
  { x1: 52.1, y1: 52.1, x2: 49.6, y2: 49.6, major: false },
  { x1: 11.9, y1: 52.1, x2: 14.4, y2: 49.6, major: false },
  { x1: 11.9, y1: 11.9, x2: 14.4, y2: 14.4, major: false },
];

export const GaiaCompassSvg = memo(function GaiaCompassSvg({
  size = 32,
  className,
}: GaiaCompassSvgProps) {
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
      {/* Outer brass-and-Lifestream survey ring */}
      <circle
        cx="32"
        cy="32"
        r="29"
        fill="var(--bg-atlas)"
        stroke="var(--accent-gold)"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        fill="var(--bg-inset)"
        stroke="var(--accent-emerald)"
        strokeWidth="1.25"
      />
      {/* Dashed planetology latitude graticule */}
      <circle
        cx="32"
        cy="32"
        r="17.5"
        fill="none"
        stroke="var(--accent-ocean)"
        strokeWidth="1.1"
        strokeDasharray="3 2.5"
      />

      {/* Cardinal & intercardinal azimuth tick marks */}
      {DEGREE_TICKS.map((tick, idx) => (
        <line
          key={idx}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          stroke={tick.major ? 'var(--accent-gold-strong)' : 'var(--border-control)'}
          strokeWidth={tick.major ? '1.8' : '1.2'}
          strokeLinecap="square"
        />
      ))}

      {/* Intercardinal compass rose points (NE, SE, SW, NW) */}
      <polygon
        points="47.5,16.5 35.8,31.2 32,32 32.8,28.2"
        fill="var(--accent-gold)"
      />
      <polygon
        points="47.5,47.5 32.8,35.8 32,32 35.8,32.8"
        fill="var(--accent-ocean)"
      />
      <polygon
        points="16.5,47.5 28.2,32.8 32,32 31.2,35.8"
        fill="var(--accent-gold)"
      />
      <polygon
        points="16.5,16.5 31.2,28.2 32,32 28.2,31.2"
        fill="var(--accent-ocean)"
      />

      {/* Faceted cardinal compass needles — Compass Brass North + Lifestream Teal E/S/W */}
      <polygon points="32,6.5 36.2,27.8 32,32" fill="var(--accent-gold)" />
      <polygon points="32,6.5 27.8,27.8 32,32" fill="var(--accent-gold-strong)" />

      <polygon points="57.5,32 36.2,36.2 32,32" fill="var(--accent-emerald)" />
      <polygon points="57.5,32 36.2,27.8 32,32" fill="var(--accent-emerald-strong)" />

      <polygon points="32,57.5 27.8,36.2 32,32" fill="var(--accent-emerald)" />
      <polygon points="32,57.5 36.2,36.2 32,32" fill="var(--accent-emerald-strong)" />

      <polygon points="6.5,32 27.8,27.8 32,32" fill="var(--accent-emerald)" />
      <polygon points="6.5,32 27.8,36.2 32,32" fill="var(--accent-emerald-strong)" />

      {/* Central Lifestream Materia jewel */}
      <circle
        cx="32"
        cy="32"
        r="7.4"
        fill="var(--bg-atlas)"
        stroke="var(--accent-gold)"
        strokeWidth="1.6"
      />
      <circle cx="32" cy="32" r="4.4" fill="var(--accent-emerald)" />
      <circle cx="30.5" cy="30.5" r="1.4" fill="var(--accent-emerald-ink)" />
    </svg>
  );
});
