export const GUIDE_SLUG = 'ff7-rebirth';

export function acceptsGuideSlug(value: string | undefined): boolean {
  const slug = value?.trim();
  return !slug || slug === GUIDE_SLUG;
}
