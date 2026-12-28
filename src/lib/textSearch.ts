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
