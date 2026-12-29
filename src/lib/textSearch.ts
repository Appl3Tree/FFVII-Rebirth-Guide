import type { GuideSectionGroup } from '../types/guide';

export function flattenGuideGroupText(guide?: GuideSectionGroup): string {
  if (!guide) return '';
  const parts: string[] = [guide.label];
  if (guide.badge) parts.push(guide.badge);
  for (const section of guide.sections) {
    parts.push(section.heading);
    if (section.badge) parts.push(section.badge);
    if (section.intro) parts.push(section.intro);
    if (section.steps) parts.push(...section.steps);
    if (section.rows) {
      for (const row of section.rows) parts.push(row.label, row.detail);
    }
    if (section.note) parts.push(section.note);
  }
  return parts.join(' ');
}

/**
 * Unicode NFKD diacritic & punctuation folder so queries like "Gotterdammerung"
 * match "Götterdämmerung" and "Queens Blood" matches "Queen's Blood".
 */
export function foldSearch(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘`"“”]/g, '')
    .replace(/[-–—/·•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function tokenizeQuery(query: string): string[] {
  const folded = foldSearch(query);
  if (!folded) return [];
  return folded.split(' ').filter(Boolean);
}

export function matchesFoldedTokens(haystack: string, tokens: readonly string[]): boolean {
  if (tokens.length === 0) return true;
  for (let i = 0; i < tokens.length; i += 1) {
    if (!haystack.includes(tokens[i]!)) return false;
  }
  return true;
}
