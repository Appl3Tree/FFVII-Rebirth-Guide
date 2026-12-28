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
 * Every id, name, bucket, and spoilerSafeName matches ENEMY_INTEL_BESTIARY verbatim.
 */
export const BESTIARY_DROP_LOOKUP: Readonly<Record<string, BestiaryDropTarget>> = {
  'Security Officer': {
    id: 'ei-001',
    name: 'Security Officer',
    bucket: 'Story & Finale',
  },
  'Elite Security Officer': {
    id: 'ei-002',
    name: 'Elite Security Officer',
    bucket: 'Story & Finale',
  },
  'Special Forces Operator': {
    id: 'ei-003',
    name: 'Special Forces Operator',
    bucket: 'Story & Finale',
  },
  Grenadier: {
    id: 'ei-004',
    name: 'Grenadier',
    bucket: 'Story & Finale',
  },
  'Elite Grenadier': {
    id: 'ei-005',
    name: 'Elite Grenadier',
    bucket: 'Story & Finale',
  },
  'Riot Trooper': {
    id: 'ei-006',
    name: 'Riot Trooper',
    bucket: 'Story & Finale',
  },
  Flametrooper: {
    id: 'ei-007',
    name: 'Flametrooper',
    bucket: 'Story & Finale',
  },
  '2-C SOLDIER Operator': {
    id: 'ei-008',
    name: '2-C SOLDIER Operator',
    bucket: 'Story & Finale',
  },
  'Slug-Ray': {
    id: 'ei-015',
    name: 'Slug-Ray',
    bucket: 'Story & Finale',
  },
  'Type G Slug-Ray': {
    id: 'ei-016',
    name: 'Type G Slug-Ray',
    bucket: 'Story & Finale',
  },
  'J-Unit Sweeper': {
    id: 'ei-017',
    name: 'J-Unit Sweeper',
    bucket: 'Story & Finale',
  },
  'Modded Sweeper': {
    id: 'ei-018',
    name: 'Modded Sweeper',
    bucket: 'Grasslands',
  },
  Deathwheel: {
    id: 'ei-019',
    name: 'Deathwheel',
    bucket: 'Story & Finale',
  },
  Cavestalker: {
    id: 'ei-020',
    name: 'Cavestalker',
    bucket: 'Nibel',
  },
  'Corneo Lackey': {
    id: 'ei-022',
    name: 'Corneo Lackey',
    bucket: 'Corel',
  },
  Thug: {
    id: 'ei-023',
    name: 'Thug',
    bucket: 'Corel',
  },
  Bandit: {
    id: 'ei-024',
    name: 'Bandit',
    bucket: 'Grasslands',
  },
  'Devil Rider': {
    id: 'ei-025',
    name: 'Devil Rider',
    bucket: 'Grasslands',
  },
  Beck: {
    id: 'ei-026',
    name: 'Beck',
    bucket: 'Grasslands',
  },
  Butch: {
    id: 'ei-027',
    name: 'Butch',
    bucket: 'Grasslands',
  },
  Burke: {
    id: 'ei-028',
    name: 'Burke',
    bucket: 'Grasslands',
  },
  Burt: {
    id: 'ei-029',
    name: 'Burt',
    bucket: 'Grasslands',
  },
  'Grasslands Wolf': {
    id: 'ei-030',
    name: 'Grasslands Wolf',
    bucket: 'Grasslands',
  },
  Thunderclaw: {
    id: 'ei-031',
    name: 'Thunderclaw',
    bucket: 'Grasslands',
  },
  'White Terror': {
    id: 'ei-032',
    name: 'White Terror',
    bucket: 'Grasslands',
  },
  'Nibel Wolf': {
    id: 'ei-033',
    name: 'Nibel Wolf',
    bucket: 'Nibel',
  },
  Pyretail: {
    id: 'ei-034',
    name: 'Pyretail',
    bucket: 'Nibel',
  },
  Toxirat: {
    id: 'ei-036',
    name: 'Toxirat',
    bucket: 'Grasslands',
  },
  Venorat: {
    id: 'ei-037',
    name: 'Venorat',
    bucket: 'Grasslands',
  },
  'Cyclone Drake': {
    id: 'ei-038',
    name: 'Cyclone Drake',
    bucket: 'Corel',
  },
  'Sandstorm Drake': {
    id: 'ei-039',
    name: 'Sandstorm Drake',
    bucket: 'Junon',
  },
  Citripinefish: {
    id: 'ei-040',
    name: 'Citripinefish',
    bucket: 'Corel',
  },
  'Citripine Schoolmaster': {
    id: 'ei-041',
    name: 'Citripine Schoolmaster',
    bucket: 'Corel',
  },
  Bloatfloat: {
    id: 'ei-042',
    name: 'Bloatfloat',
    bucket: 'Corel',
  },
  'Sea Terpsicolt': {
    id: 'ei-043',
    name: 'Sea Terpsicolt',
    bucket: 'Corel',
  },
  'Heliopora Terpsicolt': {
    id: 'ei-044',
    name: 'Heliopora Terpsicolt',
    bucket: 'Corel',
  },
  'Sandhog Pie': {
    id: 'ei-045',
    name: 'Sandhog Pie',
    bucket: 'Corel',
  },
  'Crystalline Crab': {
    id: 'ei-046',
    name: 'Crystalline Crab',
    bucket: 'Grasslands',
  },
  Barnaclaw: {
    id: 'ei-047',
    name: 'Barnaclaw',
    bucket: 'Corel',
  },
  'Desert Sahagin': {
    id: 'ei-048',
    name: 'Desert Sahagin',
    bucket: 'Cosmo Canyon',
  },
  'Sahagin Warrior': {
    id: 'ei-049',
    name: 'Sahagin Warrior',
    bucket: 'Cosmo Canyon',
  },
  Tonberry: {
    id: 'ei-050',
    name: 'Tonberry',
    bucket: 'Corel',
  },
  Donberry: {
    id: 'ei-051',
    name: 'Donberry',
    bucket: 'Corel',
  },
  'Tonberry King': {
    id: 'ei-052',
    name: 'Tonberry King',
    bucket: 'Corel',
  },
  Levrikon: {
    id: 'ei-053',
    name: 'Levrikon',
    bucket: 'Grasslands',
  },
  Aggrevrikon: {
    id: 'ei-054',
    name: 'Aggrevrikon',
    bucket: 'Grasslands',
  },
  Levridon: {
    id: 'ei-055',
    name: 'Levridon',
    bucket: 'Gongaga',
  },
  'Twin Brain': {
    id: 'ei-056',
    name: 'Twin Brain',
    bucket: 'Nibel',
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
  Zu: {
    id: 'ei-060',
    name: 'Zu',
    bucket: 'Nibel',
  },
  Tonadu: {
    id: 'ei-062',
    name: 'Tonadu',
    bucket: 'Junon',
  },
  Fonadu: {
    id: 'ei-063',
    name: 'Fonadu',
    bucket: 'Junon',
  },
  'King Zu': {
    id: 'ei-064',
    name: 'King Zu',
    bucket: 'Nibel',
  },
  Fleetwing: {
    id: 'ei-065',
    name: 'Fleetwing',
    bucket: 'Junon',
  },
  Stormwing: {
    id: 'ei-066',
    name: 'Stormwing',
    bucket: 'Junon',
  },
  Daggerwing: {
    id: 'ei-067',
    name: 'Daggerwing',
    bucket: 'Gongaga',
  },
  Velociwing: {
    id: 'ei-068',
    name: 'Velociwing',
    bucket: 'Nibel',
  },
  Dragon: {
    id: 'ei-069',
    name: 'Dragon',
    bucket: 'Nibel',
  },
  'Sea Dragon': {
    id: 'ei-070',
    name: 'Sea Dragon',
    bucket: 'Meridian Ocean',
  },
  Kyuvildun: {
    id: 'ei-071',
    name: 'Kyuvildun',
    bucket: 'Nibel',
  },
  Carnifex: {
    id: 'ei-072',
    name: 'Carnifex',
    bucket: 'Nibel',
  },
  Mu: {
    id: 'ei-073',
    name: 'Mu',
    bucket: 'Grasslands',
  },
  Mi: {
    id: 'ei-074',
    name: 'Mi',
    bucket: 'Grasslands',
  },
  Mandragora: {
    id: 'ei-075',
    name: 'Mandragora',
    bucket: 'Grasslands',
  },
  Mandrake: {
    id: 'ei-076',
    name: 'Mandrake',
    bucket: 'Grasslands',
  },
  Elphadunk: {
    id: 'ei-077',
    name: 'Elphadunk',
    bucket: 'Grasslands',
  },
  Enmidunk: {
    id: 'ei-078',
    name: 'Enmidunk',
    bucket: 'Grasslands',
  },
  Mastodon: {
    id: 'ei-079',
    name: 'Mastodon',
    bucket: 'Gongaga',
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
  Griffon: {
    id: 'ei-082',
    name: 'Griffon',
    bucket: 'Cosmo Canyon',
  },
  Shirdal: {
    id: 'ei-083',
    name: 'Shirdal',
    bucket: 'Cosmo Canyon',
  },
  Crawler: {
    id: 'ei-084',
    name: 'Crawler',
    bucket: 'Grasslands',
  },
  Nidhogg: {
    id: 'ei-085',
    name: 'Nidhogg',
    bucket: 'Cosmo Canyon',
  },
  Archdragon: {
    id: 'ei-086',
    name: 'Archdragon',
    bucket: 'Grasslands',
  },
  'Mystic Dragon': {
    id: 'ei-087',
    name: 'Mystic Dragon',
    bucket: 'Junon',
  },
  'Ancient Dragon': {
    id: 'ei-088',
    name: 'Ancient Dragon',
    bucket: 'Story & Finale',
  },
  Flan: {
    id: 'ei-089',
    name: 'Flan',
    bucket: 'Grasslands',
  },
  'White Mousse': {
    id: 'ei-090',
    name: 'White Mousse',
    bucket: 'Junon',
  },
  Orc: {
    id: 'ei-091',
    name: 'Orc',
    bucket: 'Grasslands',
  },
  Ogre: {
    id: 'ei-092',
    name: 'Ogre',
    bucket: 'Grasslands',
  },
  'Ogre Raider': {
    id: 'ei-093',
    name: 'Ogre Raider',
    bucket: 'Meridian Ocean',
  },
  Zemzelett: {
    id: 'ei-094',
    name: 'Zemzelett',
    bucket: 'Junon',
  },
  Whymzelett: {
    id: 'ei-095',
    name: 'Whymzelett',
    bucket: 'Junon',
  },
  Ignilisk: {
    id: 'ei-096',
    name: 'Ignilisk',
    bucket: 'Junon',
  },
  Lavalisk: {
    id: 'ei-097',
    name: 'Lavalisk',
    bucket: 'Junon',
  },
  Capparwire: {
    id: 'ei-098',
    name: 'Capparwire',
    bucket: 'Junon',
  },
  Pyrowire: {
    id: 'ei-099',
    name: 'Pyrowire',
    bucket: 'Cosmo Canyon',
  },
  Mindflayer: {
    id: 'ei-100',
    name: 'Mindflayer',
    bucket: 'Junon',
  },
  Grangalan: {
    id: 'ei-101',
    name: 'Grangalan',
    bucket: 'Gongaga',
  },
  'Grangalan Junior': {
    id: 'ei-102',
    name: 'Grangalan Junior',
    bucket: 'Gongaga',
  },
  'Baby Grangalan': {
    id: 'ei-103',
    name: 'Baby Grangalan',
    bucket: 'Gongaga',
  },
  Shoalopod: {
    id: 'ei-104',
    name: 'Shoalopod',
    bucket: 'Corel',
  },
  Shankhalopod: {
    id: 'ei-105',
    name: 'Shankhalopod',
    bucket: 'Corel',
  },
  'Crown Lance': {
    id: 'ei-106',
    name: 'Crown Lance',
    bucket: 'Corel',
  },
  'Gorgon Mane': {
    id: 'ei-107',
    name: 'Gorgon Mane',
    bucket: 'Gongaga',
  },
  Spearhawk: {
    id: 'ei-108',
    name: 'Spearhawk',
    bucket: 'Corel',
  },
  Saberhawk: {
    id: 'ei-109',
    name: 'Saberhawk',
    bucket: 'Corel',
  },
  'Sea Devil': {
    id: 'ei-110',
    name: 'Sea Devil',
    bucket: 'Corel',
  },
  Heatseeker: {
    id: 'ei-111',
    name: 'Heatseeker',
    bucket: 'Corel',
  },
  'Poison Cap': {
    id: 'ei-112',
    name: 'Poison Cap',
    bucket: 'Nibel',
  },
  Noxicap: {
    id: 'ei-113',
    name: 'Noxicap',
    bucket: 'Grasslands',
  },
  Bagnadrana: {
    id: 'ei-114',
    name: 'Bagnadrana',
    bucket: 'Corel',
  },
  Dranabarga: {
    id: 'ei-115',
    name: 'Dranabarga',
    bucket: 'Nibel',
  },
  Cockatrice: {
    id: 'ei-116',
    name: 'Cockatrice',
    bucket: 'Corel',
  },
  'Death Claw': {
    id: 'ei-117',
    name: 'Death Claw',
    bucket: 'Corel',
  },
  'Dark Claw': {
    id: 'ei-118',
    name: 'Dark Claw',
    bucket: 'Corel',
  },
  'Two Face': {
    id: 'ei-119',
    name: 'Two Face',
    bucket: 'Cosmo Canyon',
  },
  Landworm: {
    id: 'ei-120',
    name: 'Landworm',
    bucket: 'Corel',
  },
  Duneworm: {
    id: 'ei-121',
    name: 'Duneworm',
    bucket: 'Corel',
  },
  Gigaworm: {
    id: 'ei-122',
    name: 'Gigaworm',
    bucket: 'Cosmo Canyon',
  },
  Sandspitter: {
    id: 'ei-123',
    name: 'Sandspitter',
    bucket: 'Corel',
  },
  Bladefin: {
    id: 'ei-124',
    name: 'Bladefin',
    bucket: 'Corel',
  },
  Chimera: {
    id: 'ei-125',
    name: 'Chimera',
    bucket: 'Corel',
  },
  'Silver Chimera': {
    id: 'ei-126',
    name: 'Silver Chimera',
    bucket: 'Corel',
  },
  Joker: {
    id: 'ei-127',
    name: 'Joker',
    bucket: 'Corel',
  },
  Grandhorn: {
    id: 'ei-128',
    name: 'Grandhorn',
    bucket: 'Gongaga',
  },
  'Grandhorn Warden': {
    id: 'ei-129',
    name: 'Grandhorn Warden',
    bucket: 'Gongaga',
  },
  'Savage Grandhorn': {
    id: 'ei-130',
    name: 'Savage Grandhorn',
    bucket: 'Gongaga',
  },
  Gagighandi: {
    id: 'ei-131',
    name: 'Gagighandi',
    bucket: 'Gongaga',
  },
  'Fulvum Varanus': {
    id: 'ei-132',
    name: 'Fulvum Varanus',
    bucket: 'Gongaga',
  },
  Cthonilizard: {
    id: 'ei-133',
    name: 'Cthonilizard',
    bucket: 'Story & Finale',
  },
  Amphidex: {
    id: 'ei-134',
    name: 'Amphidex',
    bucket: 'Gongaga',
  },
  'Pastel Amphidex': {
    id: 'ei-135',
    name: 'Pastel Amphidex',
    bucket: 'Gongaga',
  },
  'Blight Frog': {
    id: 'ei-136',
    name: 'Blight Frog',
    bucket: 'Story & Finale',
  },
  Frightflower: {
    id: 'ei-137',
    name: 'Frightflower',
    bucket: 'Gongaga',
  },
  Brumeflower: {
    id: 'ei-138',
    name: 'Brumeflower',
    bucket: 'Gongaga',
  },
  Gigantoad: {
    id: 'ei-139',
    name: 'Gigantoad',
    bucket: 'Gongaga',
  },
  'Insectoid Chimera': {
    id: 'ei-140',
    name: 'Insectoid Chimera',
    bucket: 'Nibel',
  },
  'Chimera Mimic': {
    id: 'ei-141',
    name: 'Chimera Mimic',
    bucket: 'Gongaga',
  },
  'Threadspinner Chimera': {
    id: 'ei-142',
    name: 'Threadspinner Chimera',
    bucket: 'Cosmo Canyon',
  },
  Maloceros: {
    id: 'ei-143',
    name: 'Maloceros',
    bucket: 'Gongaga',
  },
  Irasceros: {
    id: 'ei-144',
    name: 'Irasceros',
    bucket: 'Cosmo Canyon',
  },
  Skeeskee: {
    id: 'ei-145',
    name: 'Skeeskee',
    bucket: 'Cosmo Canyon',
  },
  Drohdroh: {
    id: 'ei-146',
    name: 'Drohdroh',
    bucket: 'Cosmo Canyon',
  },
  'Stone Golem': {
    id: 'ei-147',
    name: 'Stone Golem',
    bucket: 'Cosmo Canyon',
  },
  'Elder Golem': {
    id: 'ei-148',
    name: 'Elder Golem',
    bucket: 'Cosmo Canyon',
  },
  Basilisk: {
    id: 'ei-149',
    name: 'Basilisk',
    bucket: 'Cosmo Canyon',
  },
  Bashfulisk: {
    id: 'ei-150',
    name: 'Bashfulisk',
    bucket: 'Cosmo Canyon',
  },
  Reapertail: {
    id: 'ei-151',
    name: 'Reapertail',
    bucket: 'Cosmo Canyon',
  },
  Jabberwock: {
    id: 'ei-152',
    name: 'Jabberwock',
    bucket: 'Cosmo Canyon',
  },
  'Gi Specter': {
    id: 'ei-153',
    name: 'Gi Specter',
    bucket: 'Cosmo Canyon',
  },
  Stinger: {
    id: 'ei-154',
    name: 'Stinger',
    bucket: 'Cosmo Canyon',
  },
  Valron: {
    id: 'ei-155',
    name: 'Valron',
    bucket: 'Nibel',
  },
  'Marquis Valron': {
    id: 'ei-156',
    name: 'Marquis Valron',
    bucket: 'Nibel',
  },
  'Brineborn Demon': {
    id: 'ei-157',
    name: 'Brineborn Demon',
    bucket: 'Meridian Ocean',
  },
  Disgorgon: {
    id: 'ei-158',
    name: 'Disgorgon',
    bucket: 'Nibel',
  },
  'Suevite Disgorgon': {
    id: 'ei-159',
    name: 'Suevite Disgorgon',
    bucket: 'Nibel',
  },
  'Guard Bee': {
    id: 'ei-160',
    name: 'Guard Bee',
    bucket: 'Nibel',
  },
  'Queen Bee': {
    id: 'ei-161',
    name: 'Queen Bee',
    bucket: 'Nibel',
  },
  'Bahba Velamyu': {
    id: 'ei-162',
    name: 'Bahba Velamyu',
    bucket: 'Nibel',
  },
  'Black Bat': {
    id: 'ei-163',
    name: 'Black Bat',
    bucket: 'Nibel',
  },
  'Berserker Bee': {
    id: 'ei-164',
    name: 'Berserker Bee',
    bucket: 'Story & Finale',
  },
  Kelzmelzer: {
    id: 'ei-165',
    name: 'Kelzmelzer',
    bucket: 'Story & Finale',
  },
  'Panthera Protector': {
    id: 'ei-166',
    name: 'Panthera Protector',
    bucket: 'Story & Finale',
  },
  Hecteyes: {
    id: 'ei-167',
    name: 'Hecteyes',
    bucket: 'Story & Finale',
  },
  'Moss-Grown Adamantoise': {
    id: 'ei-168',
    name: 'Moss-Grown Adamantoise',
    bucket: 'Story & Finale',
  },
  Ironclad: {
    id: 'ei-169',
    name: 'Ironclad',
    bucket: 'Story & Finale',
  },
  'Sanguine Scourge': {
    id: 'ei-170',
    name: 'Sanguine Scourge',
    bucket: 'Nibel',
  },
  'Floating Death': {
    id: 'ei-171',
    name: 'Floating Death',
    bucket: 'Story & Finale',
  },
  Cactuar: {
    id: 'ei-172',
    name: 'Cactuar',
    bucket: 'Corel',
  },
  'Gold Cactuar': {
    id: 'ei-173',
    name: 'Gold Cactuar',
    bucket: 'Corel',
  },
  Cactrot: {
    id: 'ei-174',
    name: 'Cactrot',
    bucket: 'Corel',
  },
  'Orange Cactrot': {
    id: 'ei-175',
    name: 'Orange Cactrot',
    bucket: 'Corel',
  },
  Gigantuar: {
    id: 'ei-177',
    name: 'Gigantuar',
    bucket: 'Corel',
  },
  Gargantuar: {
    id: 'ei-178',
    name: 'Gargantuar',
    bucket: 'Corel',
  },
  'Kid G': {
    id: 'ei-179',
    name: 'Kid G',
    bucket: 'Corel',
  },
  Screamer: {
    id: 'ei-180',
    name: 'Screamer',
    bucket: 'Nibel',
  },
  Scrutineye: {
    id: 'ei-181',
    name: 'Scrutineye',
    bucket: 'Nibel',
  },
  'Experimental Varghidpolis': {
    id: 'ei-182',
    name: 'Experimental Varghidpolis',
    bucket: 'Nibel',
  },
  Shrieker: {
    id: 'ei-183',
    name: 'Shrieker',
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
  Amalgam: {
    id: 'ei-186',
    name: 'Amalgam',
    bucket: 'Nibel',
  },
  Rictus: {
    id: 'ei-187',
    name: 'Rictus',
    bucket: 'Nibel',
  },
  Adjudicator: {
    id: 'ei-189',
    name: 'Adjudicator',
    bucket: 'Nibel',
  },
  Roche: {
    id: 'ei-191',
    name: 'Roche',
    bucket: 'Story & Finale',
    spoilerSafeName: 'Recurring Rival Duelist',
  },
  Reno: {
    id: 'ei-192',
    name: 'Reno',
    bucket: 'Story & Finale',
    spoilerSafeName: 'Chapter 13 Executive Operative A',
  },
  Rude: {
    id: 'ei-193',
    name: 'Rude',
    bucket: 'Story & Finale',
    spoilerSafeName: 'Executive Operative B',
  },
  Abzu: {
    id: 'ei-215',
    name: 'Abzu',
    bucket: 'Story & Finale',
    spoilerSafeName: 'Chapter 12 Arena Ambush Beast',
  },
};
