import { memo } from 'react';

export type SurveyMeterTone = 'emerald' | 'ocean' | 'gold' | 'violet' | 'crimson';

interface SurveyMeterSvgProps {
  value: number;
  max: number;
  tone?: SurveyMeterTone;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaValueText?: string;
  className?: string;
}

const MINOR_TICKS_PATH =
  'M24 11.5v3M48 11.5v3M72 11.5v3M96 11.5v3M144 11.5v3M168 11.5v3M192 11.5v3M216 11.5v3';
const MAJOR_TICKS_PATH =
  'M0.5 1.5v13M60 1.5v13M120 1.5v13M180 1.5v13M239.5 1.5v13';

export const SurveyMeterSvg = memo(function SurveyMeterSvg({
  value,
  max,
  tone = 'emerald',
  ariaLabel,
  ariaLabelledBy,
  ariaValueText,
  className,
}: SurveyMeterSvgProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const fillWidth = Number(((clamped / safeMax) * 238).toFixed(2));
  const markerX = Number((1 + fillWidth).toFixed(2));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-valuetext={ariaValueText}
      data-survey={tone}
      className={`atlas-survey-meter-wrap${className ? ` ${className}` : ''}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 16 16"
        width="14"
        height="14"
        aria-hidden="true"
        focusable="false"
        className="atlas-meter-star shrink-0"
      >
        <polygon
          points="8,1 10.1,5.9 15,8 10.1,10.1 8,15 5.9,10.1 1,8 5.9,5.9"
          fill="var(--meter-ink)"
        />
        <circle cx="8" cy="8" r="2.1" fill="var(--bg-atlas)" />
      </svg>

      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 240 16"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className="atlas-survey-meter"
      >
        <rect
          x="0.5"
          y="4.5"
          width="239"
          height="7"
          fill="var(--bg-inset)"
          stroke="var(--border-control)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="atlas-meter-track atlas-meter-rule"
        />
        {fillWidth > 0 && (
          <rect x="1" y="5" width={fillWidth} height="6" fill="var(--meter-ink)" />
        )}
        <path
          d={MINOR_TICKS_PATH}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="atlas-meter-rule"
        />
        <path
          d={MAJOR_TICKS_PATH}
          fill="none"
          stroke="var(--border-control)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="atlas-meter-rule"
        />
        <line
          x1={markerX}
          y1="1"
          x2={markerX}
          y2="15"
          stroke="var(--accent-gold)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          className="atlas-meter-needle"
        />
      </svg>
    </div>
  );
});
