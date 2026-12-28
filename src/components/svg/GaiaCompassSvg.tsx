import { memo } from 'react';

interface GaiaCompassSvgProps {
  size?: number;
  className?: string;
}

const INTERCARDINAL_NEEDLES: ReadonlyArray<{ x2: number; y2: number }> = [
  { x2: 28.5, y2: 11.5 },
  { x2: 28.5, y2: 28.5 },
  { x2: 11.5, y2: 28.5 },
  { x2: 11.5, y2: 11.5 },
];

export const GaiaCompassSvg = memo(function GaiaCompassSvg({
  size = 32,
  className,
}: GaiaCompassSvgProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Outer cartographic compass bezel */}
      <circle
        cx="20"
        cy="20"
        r="18"
        fill="var(--bg-inset)"
        stroke="var(--accent-emerald)"
        strokeWidth="1.6"
      />
      {/* Inner dashed planetology meridian ring */}
      <circle
        cx="20"
        cy="20"
        r="13.2"
        fill="none"
        stroke="var(--accent-ocean)"
        strokeWidth="1"
        strokeDasharray="2.6 2"
      />

      {/* Intercardinal diagonal bearings */}
      {INTERCARDINAL_NEEDLES.map((pt, idx) => (
        <line
          key={idx}
          x1="20"
          y1="20"
          x2={pt.x2}
          y2={pt.y2}
          stroke="var(--accent-gold)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      ))}

      {/* Cardinal compass rose needles (North accented gold, E/S/W Lifestream emerald) */}
      <polygon points="20,3.2 22.8,17.2 20,20 17.2,17.2" fill="var(--accent-gold-strong)" />
      <polygon points="20,36.8 22.8,22.8 20,20 17.2,22.8" fill="var(--accent-emerald)" />
      <polygon points="36.8,20 22.8,17.2 20,20 22.8,22.8" fill="var(--accent-emerald-strong)" />
      <polygon points="3.2,20 17.2,17.2 20,20 17.2,22.8" fill="var(--accent-emerald)" />

      {/* Central Lifestream Materia core */}
      <circle
        cx="20"
        cy="20"
        r="5.4"
        fill="var(--accent-emerald-soft)"
        stroke="var(--accent-emerald-strong)"
        strokeWidth="1.5"
      />
      <circle cx="20" cy="20" r="2.7" fill="var(--accent-emerald)" />
      <circle cx="18.8" cy="18.8" r="0.95" fill="var(--accent-ocean-strong)" />
    </svg>
  );
});
