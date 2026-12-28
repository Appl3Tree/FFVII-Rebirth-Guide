// Strictly ZERO runtime imports so Arsenal/Items views can resolve bestiary links
// without pulling the 230-entry enemyIntelBestiary chunk into the bundle.

export interface BestiaryDropTarget {
  id: string;
  name: string;
  bucket: string;
  spoilerSafeName?: string;
}

/**
 * Verbatim lookup covering every unique enemy name referenced in
 * ITEMS[].bestiarySources and TRANSMUTER_RECIPES[].bestiarySources.
 * Every id, name, and bucket matches ENEMY_INTEL_BESTIARY verbatim.
 */
export const BESTIARY_DROP_LOOKUP: Readonly<Record<string, BestiaryDropTarget>> = {
  'Security Officer': {
    id: 'ei-001',
    name: 'Security Officer',
    bucket: 'Story & Finale',
  },
  Grenadier: {
    id: 'ei-004',
    name: 'Grenadier',
    bucket: 'Story & Finale',
  },
  'Riot Trooper': {
    id: 'ei-006',
    name: 'Riot Trooper',
    bucket: 'Story & Finale',
  },
  'Slug-Ray': {
    id: 'ei-015',
    name: 'Slug-Ray',
    bucket: 'Story & Finale',
  },
  'Tonberry King': {
    id: 'ei-052',
    name: 'Tonberry King',
    bucket: 'Corel',
  },
  Bomb: {
    id: 'ei-057',
    name: 'Bomb',
    bucket: 'Corel',
  },
  'Gigant Bomb': {
    id: 'ei-058',
    name: 'Gigant Bomb',
    bucket: 'Corel',
  },
  'Great Malboro': {
    id: 'ei-059',
    name: 'Great Malboro',
    bucket: 'Gongaga',
  },
  'King Zu': {
    id: 'ei-064',
    name: 'King Zu',
    bucket: 'Nibel',
  },
  'Sea Dragon': {
    id: 'ei-070',
    name: 'Sea Dragon',
    bucket: 'Meridian Ocean',
  },
  Quetzalcoatl: {
    id: 'ei-080',
    name: 'Quetzalcoatl',
    bucket: 'Grasslands',
  },
  Hueyacoatl: {
    id: 'ei-081',
    name: 'Hueyacoatl',
    bucket: 'Meridian Ocean',
  },
  'Ogre Raider': {
    id: 'ei-093',
    name: 'Ogre Raider',
    bucket: 'Meridian Ocean',
  },
  Mindflayer: {
    id: 'ei-100',
    name: 'Mindflayer',
    bucket: 'Junon',
  },
  Maloceros: {
    id: 'ei-143',
    name: 'Maloceros',
    bucket: 'Gongaga',
  },
  Jabberwock: {
    id: 'ei-152',
    name: 'Jabberwock',
    bucket: 'Cosmo Canyon',
  },
  Stinger: {
    id: 'ei-154',
    name: 'Stinger',
    bucket: 'Cosmo Canyon',
  },
  'Brineborn Demon': {
    id: 'ei-157',
    name: 'Brineborn Demon',
    bucket: 'Meridian Ocean',
  },
  Scrutineye: {
    id: 'ei-181',
    name: 'Scrutineye',
    bucket: 'Nibel',
  },
  'Daemonic Entity': {
    id: 'ei-184',
    name: 'Daemonic Entity',
    bucket: 'Nibel',
  },
  'Necrotic Entity': {
    id: 'ei-185',
    name: 'Necrotic Entity',
    bucket: 'Nibel',
  },
};
