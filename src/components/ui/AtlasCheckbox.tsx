import { memo } from 'react';
import { Check } from 'lucide-react';

interface AtlasCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
}

export const AtlasCheckbox = memo(function AtlasCheckbox({
  id,
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: AtlasCheckboxProps) {
  return (
    <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={ariaLabel}
        className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className={`atlas-checkbox-box pointer-events-none inline-flex h-6 w-6 items-center justify-center rounded border-2 transition-colors ${
          checked
            ? 'border-[var(--primary-fill)] bg-[var(--primary-fill)] text-[var(--accent-emerald-ink)]'
            : 'border-[var(--border-control)] bg-[var(--bg-inset)] text-transparent peer-hover:border-[var(--border-emerald)]'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[3]" />
      </span>
    </span>
  );
});
