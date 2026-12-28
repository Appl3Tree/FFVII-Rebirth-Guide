import { ALL_SCOPES } from '../../lib/storage';
import type { GuideScopeTag } from '../../types/guide';

export interface ScopeOption {
  id: GuideScopeTag;
  label: string;
  shortLabel: string;
}

export const SCOPE_OPTIONS: readonly ScopeOption[] = [
  { id: 'main-story', label: 'Main Story (Ch. 1–14)', shortLabel: 'Main Story' },
  { id: 'world-intel', label: 'World Intel (169)', shortLabel: 'World Intel' },
  { id: 'odd-jobs', label: 'Odd Jobs & Dates (36)', shortLabel: 'Odd Jobs' },
  { id: 'minigames-trove', label: 'Minigames & Trove (88)', shortLabel: 'Trove & Games' },
  { id: 'hard-mode', label: 'Hard Mode & Manuscripts', shortLabel: 'Hard Mode' },
  { id: 'vr-superboss', label: 'Combat Sim & Superbosses', shortLabel: 'Combat Sim' },
];

export function matchesScope(
  tags: readonly GuideScopeTag[],
  activeScopes: readonly GuideScopeTag[],
): boolean {
  if (activeScopes.length >= ALL_SCOPES.length) return true;
  if (tags.length === 0) return true;
  return tags.some((tag) => activeScopes.includes(tag));
}
