const FIREBASE_AUTH_DOMAIN_PATTERN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function getValidFirebaseAuthOrigin(rawDomain: string | undefined): string | null {
  const trimmed = rawDomain?.trim();
  if (!trimmed || !FIREBASE_AUTH_DOMAIN_PATTERN.test(trimmed)) return null;
  try {
    const parsed = new URL(`https://${trimmed}`);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== trimmed.toLowerCase()) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}
