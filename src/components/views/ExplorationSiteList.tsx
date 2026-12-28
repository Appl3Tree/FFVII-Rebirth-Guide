import { memo, useCallback } from 'react';
import type { ExplorationSite } from '../../data/explorationSites';
import { cleanSpoilerText } from '../../lib/spoiler';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { SpoilerText } from '../ui/SpoilerText';

type OnToggle = (id: string) => void;

const ExplorationSiteRow = memo(function ExplorationSiteRow({
  site,
  checked,
  toggleChecked,
  spoilerSafe,
}: {
  site: ExplorationSite;
  checked: boolean;
  toggleChecked: OnToggle;
  spoilerSafe: boolean;
}) {
  const onChange = useCallback(() => toggleChecked(site.id), [site.id, toggleChecked]);
  const label = site.kind === 'Chocobo Stop' ? 'Repaired' : 'All chests opened';
  return (
    <li id={site.id} aria-labelledby={`${site.id}-title`} tabIndex={-1} className="atlas-inset flex items-start gap-2 p-3">
      <AtlasCheckbox
        id={`${site.id}-check`}
        checked={checked}
        onChange={onChange}
        ariaLabel={`${label}: ${cleanSpoilerText(site.name, spoilerSafe)}`}
      />
      <div className="min-w-0 space-y-1.5 text-sm">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h4 id={`${site.id}-title`} className="font-atlas font-bold"><SpoilerText text={site.name} spoilerSafe={spoilerSafe} /></h4>
          <span className="atlas-badge-ocean rounded px-1.5 py-0.5 text-xs">{site.kind} · Ch. {site.chapter}</span>
        </div>
        <p className="text-[var(--text-secondary)]"><SpoilerText text={site.directions} spoilerSafe={spoilerSafe} /></p>
        {site.chests && (
          <ul className="list-disc space-y-0.5 pl-4 text-xs" aria-label="Chest contents">
            {site.chests.map((chest) => (
              <li key={chest}><SpoilerText text={chest} spoilerSafe={spoilerSafe} /></li>
            ))}
          </ul>
        )}
        <span aria-hidden="true" className="block text-xs font-semibold text-[var(--text-primary)]">{label}</span>
      </div>
    </li>
  );
});

export function ExplorationSiteList({
  sites,
  checked,
  toggleChecked,
  spoilerSafe,
}: {
  sites: readonly ExplorationSite[];
  checked: Readonly<Record<string, true>>;
  toggleChecked: OnToggle;
  spoilerSafe: boolean;
}) {
  return (
    <ul className="grid gap-2 lg:grid-cols-2" role="list">
      {sites.map((site) => (
        <ExplorationSiteRow
          key={site.id}
          site={site}
          checked={Boolean(checked[site.id])}
          toggleChecked={toggleChecked}
          spoilerSafe={spoilerSafe}
        />
      ))}
    </ul>
  );
}
