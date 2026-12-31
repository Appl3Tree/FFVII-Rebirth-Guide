import { ALL_SCOPES } from './storage';
import type { GuideScopeTag } from '../types/guide';

export const POSTGAME_START_ORDER = 30;
const CH1_SCOPES: readonly GuideScopeTag[] = ['main-story'];
const FIRST_RUN_SCOPES: readonly GuideScopeTag[] = ['main-story', 'world-intel', 'odd-jobs', 'minigames-trove'];
const CH13_FIRST_RUN_SCOPES: readonly GuideScopeTag[] = [...FIRST_RUN_SCOPES, 'vr-superboss'];

export function isStoryCleared(checked: Readonly<Record<string, true>>): boolean {
  return Boolean(checked['step-29'] || checked['ach-15']);
}

export function shouldShowPostgameDetails(stepOrder: number, storyCleared: boolean): boolean {
  return storyCleared || stepOrder >= POSTGAME_START_ORDER;
}

export function getVisibleScopesForChapter(chapter: number, storyCleared: boolean): readonly GuideScopeTag[] {
  if (storyCleared || chapter >= 14) return ALL_SCOPES;
  if (chapter === 1) return CH1_SCOPES;
  if (chapter <= 12) return FIRST_RUN_SCOPES;
  return CH13_FIRST_RUN_SCOPES;
}

export function getEffectiveActiveScopes(
  chapter: number,
  storyCleared: boolean,
  activeScopes: readonly GuideScopeTag[],
): readonly GuideScopeTag[] {
  const visible = getVisibleScopesForChapter(chapter, storyCleared);
  if (storyCleared || chapter >= 14) return activeScopes;
  const activeVisible = activeScopes.filter((scope) => visible.includes(scope));
  return activeVisible.length > 0 ? activeVisible : visible;
}

export function toggleVisibleScope(
  activeScopes: readonly GuideScopeTag[],
  visibleScopes: readonly GuideScopeTag[],
  scope: GuideScopeTag,
): GuideScopeTag[] {
  const hiddenActive = activeScopes.filter((s) => !visibleScopes.includes(s));
  const rawVisibleActive = activeScopes.filter((s) => visibleScopes.includes(s));
  const currentVisible = rawVisibleActive.length > 0 ? rawVisibleActive : [...visibleScopes];
  const exists = currentVisible.includes(scope);
  if (exists && currentVisible.length <= 1) {
    return [...currentVisible, ...hiddenActive];
  }
  const nextVisible = exists
    ? currentVisible.filter((s) => s !== scope)
    : [...currentVisible, scope];
  return [...nextVisible, ...hiddenActive];
}
