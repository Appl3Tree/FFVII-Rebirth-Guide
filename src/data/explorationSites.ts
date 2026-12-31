import type { GaiaRegion } from '../types/guide';

export interface ExplorationSite {
  id: string;
  kind: 'Chocobo Stop' | 'Cache';
  name: string;
  chapter: number;
  region: Exclude<GaiaRegion, 'Story / Dungeon'>;
  stepId: string;
  directions: string;
  chests?: readonly string[];
}

type ExplorationRegion = ExplorationSite['region'];

type StopSeed = readonly [id: string, name: string, directions: string];

type CacheSeed = readonly [
  id: string,
  name: string,
  chests: readonly string[],
  directions: string,
];

function stops(
  chapter: number,
  region: ExplorationRegion,
  stepId: string,
  entries: readonly StopSeed[],
): ExplorationSite[] {
  return entries.map(([id, name, directions]) => ({
    id,
    kind: 'Chocobo Stop',
    name,
    chapter,
    region,
    stepId,
    directions,
  }));
}

function caches(
  chapter: number,
  region: ExplorationRegion,
  stepId: string,
  entries: readonly CacheSeed[],
): ExplorationSite[] {
  return entries.map(([id, name, chests, directions]) => ({
    id,
    kind: 'Cache',
    name,
    chapter,
    region,
    stepId,
    directions,
    chests,
  }));
}

export const EXPLORATION_SITES: readonly ExplorationSite[] = [
  // ============================================================
  // CHOCOBO STOPS (48: stop-01..stop-48)
  // ============================================================

  // ---- GRASSLANDS (8 stops — Ch. 2, step-03) ----
  ...stops(2, 'Grasslands', 'step-03', [
    [
      'stop-01',
      'Viaduct Road (S of Plains Tower)',
      'Requires wrangling Piko at Bill\'s Ranch before signs can be raised. Ride southeast from Plains Tower onto the southbound road hugging the ruined brick viaduct in the northern plains.',
    ],
    [
      'stop-02',
      'Dual Bridges River Bend',
      'Requires Piko. In the central plains just south of the two stone bridges crossing the southern loop of the S-shaped river, tucked behind roadside trees.',
    ],
    [
      'stop-03',
      'Bill\'s Ranch White Cliff',
      'Requires Piko (you pass this shelter on the way to Bill\'s Ranch, then return once Piko is caught). Southwest of Bill\'s Chocobo Ranch and east of the Abandoned Dock against a low white cliff.',
    ],
    [
      'stop-04',
      'SE Cliff Fork (near Bearer of Grudges)',
      'Requires Piko. Far south of Eastern Seaboard Tower and northeast of Fiend Intel 2 (Bearer of Grudges), sitting against the cliff base beside the southbound fork.',
    ],
    [
      'stop-05',
      'NE Coastal Bay Spur',
      'Requires Piko. Follow the east-west cliff road above the northeastern bay; check the short side spur just west of the trail descending to the beach.',
    ],
    [
      'stop-06',
      'Arid NW Entry (S of Kalm)',
      'Requires Piko. At the eastern entrance of the arid northwestern zone directly south of Kalm (northwest of Phenomenon Intel 2, northeast of Fiend Intel 5); take the southwest fork toward the next crossroads.',
    ],
    [
      'stop-07',
      'Arid NW Ruined Highway',
      'Requires Piko. In the northwestern badlands along the ground road running beside the collapsed elevated highway, southwest of the Phenomenon Intel 3 building.',
    ],
    [
      'stop-08',
      'Far NW Mako Pipe Crest',
      'Requires Piko. Climb the valley road out of the arid northwest toward the far northwestern corner; the shelter sits at the hilltop overlooking the massive concrete pipes near Mako Pipe Junction.',
    ],
  ]),

  // ---- JUNON (8 stops — Ch. 4, step-06) ----
  ...stops(4, 'Junon', 'step-06', [
    [
      'stop-09',
      'NW Coastal Bay (ENE of Gabe\'s Ranch)',
      'Accessible on arrival before Priscilla\'s dolphin ride. Head east-northeast from Gabe\'s Ranch to the northern tip of the nearby coastal bay.',
    ],
    [
      'stop-10',
      'Crater Peninsula West Coast',
      'On the western shore of the central crater-pocked peninsula, south-southwest of Buffeted Cape Tower, north-northwest of Excavation Intel (The Scars of War), and west of Phenomenon Intel 1, tucked behind rocks off the trail.',
    ],
    [
      'stop-11',
      'Eastern Shipwreck Bay Rim',
      'On the northern cliff overlooking the eastern shipwreck bay, east-southeast of Batteryhill Tower and west-northwest of Fiend Intel 2 (Zemze Breaks), just west of the stairs down to the water.',
    ],
    [
      'stop-12',
      'Mariner Moogle Cliff Base',
      'East-southeast of Piedmont Tower along the east-west road running along the foot of the cliff that supports the Mariner Moogle House.',
    ],
    [
      'stop-13',
      'NE River Canyon Upper Ledge',
      'Requires Belle the Mountain Chocobo (Odd Job: Stuck in a Rut). Enter the northeastern river canyon east of Piedmont Tower from its southwest mouth, slide down two cliffs, climb the upstream cliff, climb right of the waterfall and the next right wall, cross the log bridge left, scale one final cliff, and curve left.',
    ],
    [
      'stop-14',
      'Crow\'s Nest Hilltop Fork',
      'East-northeast of Piedmont Tower, east of Mountain Outpost Lifespring, and south-southeast of Fiend Intel 3 (Scorched Earth). At the hilltop approach to Crow\'s Nest, take the downhill left fork instead of curving right into town; sits beside a climbable cliff.',
    ],
    [
      'stop-15',
      'Crow\'s Nest South Gate Cliff',
      'Requires either clearing When Words Won\'t Do (after the Under Junon Inn night) to pass through Crow\'s Nest and exit its South Gate (stop sits left on the cliff edge), or riding Belle via Prospect Tower -> Ruined Treasury -> swim to the container wreck -> climb lighthouse island -> cross the rope bridge north.',
    ],
    [
      'stop-16',
      'Cape Junon Lighthouse Island',
      'Requires either clearing When Words Won\'t Do (exit Crow\'s Nest South Gate and cross the long rope bridge south; stop sits on your right) or taking Belle\'s eastern backroute from Prospect Tower and Ruined Treasury across the container wreck up the island cliffs.',
    ],
  ]),

  // ---- COREL NORTH (3 stops — Ch. 7, step-11) ----
  ...stops(7, 'Corel', 'step-11', [
    [
      'stop-17',
      'Valve Factory Ruins Road',
      'Northern Corel (sweep before climbing Mt. Corel; rent a Chocobo at Costa del Sol\'s Rent-a-Bird Stables — free via Rendezvous in Costa del Sol — for faster travel). Northwest Corel Coastline, north of Seashell Coast Tower and east of Tropical Moogle House, right beside the road ascending to Excavation Intel 1 (Valve Factory Ruins).',
    ],
    [
      'stop-18',
      'Mt. Corel Junction Pond',
      'Northern Corel (before Mt. Corel). Western Corel Coastline, south of Tropical Moogle House and northwest of Seashell Coast Tower; beside the small pond on the east side of the Mt. Corel junction near the base of Zipline NC-8.',
    ],
    [
      'stop-19',
      'SW Coastline Rock Arch',
      'Northern Corel (before Mt. Corel). Southwest of Seashell Coast Tower, southeast of Alexander Sanctuary α, and northwest of Fiend Intel 2 (Seahorsing Around); atop the cliff by a natural rock arch just west of the beach trail.',
    ],
  ]),

  // ---- COREL SOUTH (5 stops — Ch. 9, step-15) ----
  ...stops(9, 'Corel', 'step-15', [
    [
      'stop-20',
      'SW Desert Southern Cliffs',
      'Requires the Buggy (Ch. 9 start after Ch. 8). Southwestern Corel Desert along the east-west southern cliff road, south of Wasteland Tower and the cactus-overgrown reactor, west of Oasis Lifespring, and east of Fiend Intel 3 (Top of the Pecking Order).',
    ],
    [
      'stop-21',
      'NW Desert North–South Road',
      'Requires the Buggy (Ch. 9). Northwestern Corel Desert, south of Gold Saucer, east of Outcast Underpass, and north of Wasteland Tower right along the north-south desert road.',
    ],
    [
      'stop-22',
      'Gold Saucer Parking Garage Rocks',
      'Requires the Buggy (Ch. 9). Northern Corel Desert, south-southeast of Gold Saucer Parking Garage and north-northwest of Fiend Intel 5 (Fish out of Water); tucked behind a large boulder formation hidden from the garage road.',
    ],
    [
      'stop-23',
      'Eastern Coastal Cliff Tip',
      'Requires the Buggy (Ch. 9). Far east of Stonearch Tower along the eastern coastal cliffs, east of Cactuar Rock II and northeast of Fiend Intel 4 (Death from Below); follow the eastern cliff edge north all the way to its northern tip.',
    ],
    [
      'stop-24',
      'SE Peninsula Cliff Drop',
      'Requires the Buggy (Ch. 9) and Grappling Hook (Ch. 7). Southeast of Wasteland Moogle House: grapple up to the Ravine Tower upper road, drive the Buggy southeast then northeast to the circular plateau, climb the right-hand slope, turn right, and drop off the cliff; the stop sits on your right below.',
    ],
  ]),

  // ---- GONGAGA EARLY (3 stops — Ch. 9, step-17) ----
  ...stops(9, 'Gongaga', 'step-17', [
    [
      'stop-25',
      'Rugged Shoals Beach',
      'Accessible on foot on arrival before Gongaga Village. At the northernmost beach (Rugged Shoals), follow the two converging eastern sand trails south between two boulders; the shelter sits on the south side of the eastern rock.',
    ],
    [
      'stop-26',
      'Northern Jungle (S of Mushroom Storage)',
      'Accessible on foot on arrival before Gongaga Reactor. Central northern forest between Kujata Sanctuary α and Izo\'s Smithery, atop a short cliff with a rickety wooden bridge (quickest: exit south through the Mushroom Storage tunnel and turn left).',
    ],
    [
      'stop-27',
      'Old Pipeline River Valley',
      'Accessible on foot along the valley toward Gongaga Reactor before entering the dungeon. East of Old Pipeline Tower, west of Fiend Intel 2 (Mean Green Mother), and north of Excavation Intel 1; follow the river east from the tower to a rickety bridge and look right between two rocks.',
    ],
  ]),

  // ---- GONGAGA POST-REACTOR (5 stops — Ch. 9, step-16) ----
  ...stops(9, 'Gongaga', 'step-16', [
    [
      'stop-28',
      'Magon Hill Grassy Clearing',
      'Requires Forest Chocobo and completing Gongaga Reactor (opens the South Gate). Exit Gongaga Village\'s South Gate, turn right through the newly opened gate, cross the wooden bridge southwest to Magon Hill, ride downhill right past the bounce mushrooms, then turn right between two rock walls into a grassy clearing.',
    ],
    [
      'stop-29',
      'NW of Woodland Moogle House',
      'Requires Forest Chocobo and post-reactor access. Northwest of Woodland Moogle House, east of Fungi Forest Tower, and south of Fiend Intel 5 (A Two-Pronged Assault); cross the river north from the Moogle House, bounce over the pink mushrooms, follow the upper path right into a tunnel, and exit via the left doorway.',
    ],
    [
      'stop-30',
      'Observation Tower Rock Gap',
      'Requires Forest Chocobo and post-reactor access. From Verdant Plateau Tower, bounce east off the pink mushroom onto the cliffs above Valefloor Lifespring, grind the southwest vine, circle left around the Observation Tower, descend the stone steps, and turn left twice through the rock gap.',
    ],
    [
      'stop-31',
      'Gongaga Ruins Shinra Cave',
      'Requires Forest Chocobo and post-reactor access (reach the SW ruins via the vine route from Verdant Plateau Tower). From Gongaga Ruins Tower, head north then west past the Chimera Mimic and Amphidex fight, and enter the northern ruin doorway into a cave holding a Shinra facility; the stop overlooks the ravine.',
    ],
    [
      'stop-32',
      'Gongaga Ruins Southern Slope',
      'Requires Forest Chocobo and post-reactor access. From Gongaga Ruins Tower in the southwestern ruins, face south, ride up the cliffside slope, and follow the path upward to the right.',
    ],
  ]),

  // ---- COSMO CANYON (8 stops — Ch. 10, step-19) ----
  ...stops(10, 'Cosmo Canyon', 'step-19', [
    [
      'stop-33',
      'Kamaria\'s Ranch Upper Cliff',
      'Available on first arrival before entering Cosmo Canyon town (no Chocobo needed; also reachable post-Cave of the Gi). From Kamaria\'s Ranch Tower, head northeast uphill past the Skeeskee and Basilisks, then veer west toward the cliff face; hidden behind a rock outcrop on the left.',
    ],
    [
      'stop-34',
      'NW Lower Basin Canyon Slope',
      'First optional field pass before entering Cosmo Canyon town: unlock Aponi the Sky Chocobo via Bonds of Trust at Kamaria\'s Ranch (or use the north town elevator once in town). Drop straight down from Gliding Range No. 1, head northwest through the canyon past Basilisks to two Desert Sahagins, and climb the sandy slope north.',
    ],
    [
      'stop-35',
      'Cliff Trail East of Spiritwastes Tower',
      'Reach the lower basin on Aponi (Bonds of Trust) before entering town, or via the north town elevator. Directly east of Spiritwastes Tower and northwest of Fiend Intel 5 (The Shapeless Assassin); follow the cliffside east through bushes.',
    ],
    [
      'stop-36',
      'Far NE Lower Basin Dividing Rock',
      'Reach the lower basin on Aponi (Bonds of Trust) before entering town, or via the north town elevator. In the far northeastern corner of the lower basin, north of Gulch Lifespring and east-northeast of Spiritwastes Tower; circle around the north side of the massive dividing rock formation to its back face.',
    ],
    [
      'stop-37',
      'SW Basin Metal Panel Alcove',
      'Reach the lower basin on Aponi (Bonds of Trust) before entering town, or via the north town elevator. In the southwestern basin southeast of Cosmo Canyon Airstrip, northwest of Fiend Intel 1 (Wizards of the Waste), and southwest of Plateau Ruins Lifespring; slip behind the angled right-hand metal panel at the southern cliff corner and turn left.',
    ],
    [
      'stop-38',
      'Central Basin Ruin Tunnel',
      'Reach the lower basin on Aponi (Bonds of Trust) before entering town, or via the north town elevator. Central southern desert directly north of Gliding Range Tower and southwest of Fiend Intel 6 (Forgotten Toys); sits at the eastern mouth of the tunnel piercing the central ruin ridge.',
    ],
    [
      'stop-39',
      'SE Basin Canyon (S of Dried Oasis Tower)',
      'Reach the lower basin on Aponi (Bonds of Trust) before entering town, or via the north town elevator. Southeast lower basin, southwest of Fiend Intel 4 (Too Hot to Handle), east-northeast of Blustercave Lifespring, and east-southeast of Highlands Moogle House; ride south from Dried Oasis Tower to canyon\'s end, crest the right hill, and check the south face of the large right-hand rock.',
    ],
    [
      'stop-40',
      'SE Elevated Gliding Plateau',
      'Requires Aponi the Sky Chocobo (Bonds of Trust at Kamaria\'s Ranch; clear on the first field pass before town or after Cave of the Gi). South of Gliding Range Tower, glide Ranges No. 6 -> No. 7 east over the fans, climb wooden steps to No. 13 (west) -> No. 14 (west), follow the road south then north uphill skipping No. 15, turn right at the red-and-green cactus past Survey Station No. 5 to the cliff edge, then right.',
    ],
  ]),

  // ---- NIBEL (8 stops — Ch. 11, step-21) ----
  ...stops(11, 'Nibel', 'step-21', [
    [
      'stop-41',
      'Nibel Airstrip North Corner',
      'No Chocobo needed; available immediately on landing before entering Nibelheim (or after Roche). Follow the Nibel Airstrip runway northwest, then turn right past shipping containers and a red-and-black crane.',
    ],
    [
      'stop-42',
      'SW Mainland Beach Alcove',
      'No Chocobo needed (on mainland; clear before committing to Mt. Nibel or after Roche). Southwest of Chocobo Intel (Feathered Waverunners) and northeast of Whitecap Reef Tower, inside a walled-off alcove at the northwest corner of the beach south of the Chocobo Intel site.',
    ],
    [
      'stop-43',
      'Upper Ocean Middle Island Shack',
      'Requires Selena the Ocean Chocobo (Odd Job: Esoteric Secrets of the Elders at Chocobo Sage\'s Manor; clear before Mt. Nibel or after Roche). Cross the ocean to the middle island of the four upper western islands (west of Whitecap Reef Tower, southeast of Odin Sanctuary γ); check the west side of the abandoned southern beach shack.',
    ],
    [
      'stop-44',
      'SW Delta Island Middle Peak',
      'Requires Selena the Ocean Chocobo (Esoteric Secrets of the Elders). Cross the southwestern ocean to the wide three-peak island; sits on the western flank of the middle peak just west of Delta Island Lifespring (guarded by three Kyuvilduns).',
    ],
    [
      'stop-45',
      'SW Mainland C-Shaped Beach Cliff',
      'Reachable on foot without Selena (Selena speeds travel). At the southwestern tip of the Nibel mainland, southwest of Coastal Lifespring and northwest of Odin Sanctuary β; climb the cliffs above the C-shaped beach and slip through a gap in the rock wall.',
    ],
    [
      'stop-46',
      'River Mouth SW of Nibel Port',
      'Reachable on foot without Selena. Eastern edge of the southwestern mainland, east of Gull Bridge Tower, north of Highland Moogle House, and southwest of Nibel Port; head south from the tall metal tower near Nibel Port toward the river mouth (stop sits on your right).',
    ],
    [
      'stop-47',
      'Uphill Road North of Gjallar Bridge',
      'Reachable on foot without Selena. North-northwest of Gull Bridge Tower, northeast of Fiend Intel 1 (Roaring Flames), and west of Fiend Intel 2 (Gluttonous Devourer); from the west end of the stone Gjallar Bridge, follow the road north uphill past the fork and around the bend (stop on right).',
    ],
    [
      'stop-48',
      'NE Nibelheim Rocky Flats',
      'Reachable on foot without Selena before committing to the Mt. Nibel ascent (or after defeating Roche). Cross Gjallar Bridge into the northeastern Nibelheim sector and explore the open rocky flats east of Shinra Manor and northeast of Nibelheim; tucked inside large tan rock formations just west of the northeastern mako facility.',
    ],
  ]),

  // ============================================================
  // CACHE LOCATIONS (49: cache-01..cache-49 — 113 chests total)
  // ============================================================

  // ---- GRASSLANDS (6 caches at step-03 + Marshy Mire at step-04) ----
  ...caches(2, 'Grasslands', 'step-03', [
    [
      'cache-01',
      'Mako Pipe Junction',
      ['Lea Titanium x5', 'Grenade x3'],
      'In the arid northwest west of Kalm and east of the far-NW Chocobo Stop, where the rusted mako pipeline dips underground; open one chest at the western dip and the second where the pipe re-emerges east.',
    ],
    [
      'cache-02',
      'Thresher Waterwheel',
      ['Mist Potion', 'Hi-Potion'],
      'East of Kalm and northwest of Plains Tower at the broken waterwheel on the west side of the brick viaduct; check the south side of the wheel and beside the southeastern brick pillar.',
    ],
    [
      'cache-03',
      'Grassy Viaduct',
      ['Potion x3', 'Emerald', 'Phoenix Down x3'],
      'Atop the ruined brick viaduct east of Kalm and northwest of Plains Tower; climb the yellow handholds on the east/south face and sweep all three chests along the upper deck.',
    ],
    [
      'cache-04',
      'Forgotten Treads',
      ['Hi-Potion', '1,000 Gil'],
      'Western Grasslands plain at the cliff base northeast of Abandoned Dock around a derelict tank; check beside both the northern and southern treads.',
    ],
    [
      'cache-05',
      'Jadewind Hill',
      ['Potion', 'Mixed Potion', 'Ether'],
      'Eastern plain east-southeast of Bill\'s Ranch and west of Eastern Seaboard Tower along the north-south row of four brick windmills; check the western bases of the second, third, and fourth windmills.',
    ],
    [
      'cache-06',
      'Mistveil Reservoir',
      ['Beastman Armband', 'Hi-Potion', 'Ether'],
      'Requires Piko to swim south down the western side of the marsh to the red stairs. Loot behind the lower basin structure, on the upper deck in front of the building, and up the ladder by the roof railing.',
    ],
  ]),
  ...caches(2, 'Grasslands', 'step-04', [
    [
      'cache-07',
      'Marshy Mire',
      ['Hi-Ether', 'Ruby'],
      'Requires Piko and defeating Midgardsormr (sweep before entering Mythril Mine, or return via fast travel later). Swim down the eastern side of the marsh past the Midgardsormr arena, then follow the eastern river north to the viaduct dead-end; one chest sits on each side of the wide arch.',
    ],
  ]),

  // ---- JUNON (8 caches — Ch. 4, step-06) ----
  ...caches(4, 'Junon', 'step-06', [
    [
      'cache-08',
      'Desolate Worksite',
      ['Hazardous Material x3', 'Hi-Potion x2'],
      'Sweep before accepting Priscilla\'s dolphin ride. Northwestern Junon, northeast of Seabreeze Tower and north of Gabe\'s Ranch; duck under the rusted pipe past orange barricades for one chest up the rocky slope and a second left beside a ground pipe.',
    ],
    [
      'cache-09',
      'Mako Reef',
      ['Emerald', 'Iron Ore'],
      'Small island in Junon\'s western bay; drop down the cliffs northeast of the island to loot one chest on the rocky east side and a second on the west side near the submerged ship mast.',
    ],
    [
      'cache-10',
      'Shinra Construction Site',
      ['980 Gil', 'Power Wristguards', 'Antidote x3'],
      'Central cratered peninsula directly east of Buffeted Cape Tower; enter via the western cone-and-yellow-bar gate behind the fence and search both sides of the metal wall plus the eastern metal structure.',
    ],
    [
      'cache-11',
      'Cargo Shipwreck',
      ['Mist Hi-Potion', 'Grenade x2', 'Salvation Badge'],
      'Eastern coast southeast of Batteryhill Tower at the split freighter; loot along the container path under the beam, climb yellow handholds up the western hull, and clear the upper deck container maze.',
    ],
    [
      'cache-12',
      'Republic Shipwreck',
      ['Ruby', 'Phoenix Down x3'],
      'Eastern bay between the northeastern island and the Prospect Tower shoreline; open one chest along the western bow walkway and the second on the lower deck between the chain winches.',
    ],
    [
      'cache-13',
      'Fishermen\'s Strait',
      ['Mist Seeds x3', 'Ether Onion x2'],
      'Northeastern river canyon northwest of Piedmont Tower by the riverside rock arch and tree; check the southern cliff-side base and southeastern river-side base of the arch.',
    ],
    [
      'cache-14',
      'Crows Camp',
      ['Smelling Salts x3', 'Hi-Ether'],
      'Requires Belle the Mountain Chocobo (Stuck in a Rut). Scale the sheer orange-arrow cliffs in the northern river canyon northwest of Piedmont Tower to reach the camp; loot left of the tent and behind the tent.',
    ],
    [
      'cache-15',
      'Ruined Treasury',
      ['780 Gil', 'Hi-Potion x2'],
      'Requires Belle the Mountain Chocobo (Stuck in a Rut). South of Prospect Tower, descend the ruined fortress stairs past the Fleetwing fight, drop off the western scaffolding, and slide down the sheer cliff on Belle; check left behind the ledge and straight ahead overlooking the sea.',
    ],
  ]),

  // ---- COREL NORTH (4 caches — Ch. 7, step-11) ----
  ...caches(7, 'Corel', 'step-11', [
    [
      'cache-16',
      'Seabreeze Storehouse',
      ['Circlet', 'Molotov Cocktail', 'Celeris'],
      'Northern Corel (sweep before Mt. Corel). Costa del Sol dock warehouses south of Rent-a-Bird Stables and northeast of Costa Port Tower; check beside the tanker truck, in the northeastern brick-and-fence corner, and atop the grey metal structure at the southern building.',
    ],
    [
      'cache-17',
      'Sunrise Plateau',
      ['Ether', 'Emerald', '2,000 Gil'],
      'Northern Corel (before Mt. Corel). West side of Costa Falls, west of Rent-a-Bird Stables, in a grassy hollow framed by two climbable cliffs; loot two chests on the rocks below and climb the right-hand yellow ledges for the third behind a tree.',
    ],
    [
      'cache-18',
      'Cape del Amor',
      ['Gold Dust x2', 'Ruby', 'Healing Carcanet'],
      'Northern Corel (before Mt. Corel). Wooden pier on the east side of the southern beach (southeast of the Scenic Spot, east of Clamshell Beach); check the western beach gazebo by Zipline NC-5, the pier-end gazebo, then swim under the pier from south of the end gazebo for chest 3.',
    ],
    [
      'cache-19',
      'Twilight Hill',
      ['Phoenix Down x2', 'Mixed Hi-Potion'],
      'Northern Corel (before Mt. Corel). Western coastline hill south of the Training Gym; grab one chest on the flat grass between the upper wooden ramps and the second along the rocky ledge left of the summit downhill stairs.',
    ],
  ]),

  // ---- COREL SOUTH (6 caches — Ch. 9, step-15) ----
  ...caches(9, 'Corel', 'step-15', [
    [
      'cache-20',
      'Sandswept Modular Reactor',
      ['Armor-Piercing Grenade x3', 'Ruby'],
      'Requires the Buggy (Ch. 9). Northeastern Corel Desert west of Gold Saucer Parking Garage and the borderland river; open one chest beside the pipe on the reactor\'s northwest side and the second inside the mouth of the huge grey pipe north of the reactor.',
    ],
    [
      'cache-21',
      'Rustladen Reservoir',
      ['Mist Hi-Potion', 'Moogle Medal x3', 'Swallowsong Bracer'],
      'Requires the Buggy (Ch. 9). Northern desert southeast of Gold Saucer and west-southwest of Fiend Intel 5; climb onto the blue shipping container, search inside the barbed-wire yard by the shack, and check the north wall of the standalone northern shack.',
    ],
    [
      'cache-22',
      'Sundappled Storehouses',
      ['Ice Materia Earrings', '3,000 Gil', 'Mythril Ore'],
      'Requires the Buggy (Ch. 9). Northeast of Oasis Lifespring and northwest of Corel Desert Waypoint; check the northeastern fence guarded by fiends, by the water tanks at the northwestern building, and the corner of the southern building.',
    ],
    [
      'cache-23',
      'Drainwater Drift',
      ['Emerald', 'Gold Dust x3'],
      'Requires the Buggy (Ch. 9). Eastern coastal canyon east of Corel Desert Waypoint and Watermain Lifespring beneath the massive overhead pipe; check the base of the northern canyon wall and pass through the fence door beneath the pipe to its right end.',
    ],
    [
      'cache-24',
      'Desert Watermain',
      ['Mega-Potion', 'Ether Onion', 'Ether'],
      'Requires the Buggy (Ch. 9). Southeastern desert, east-southeast of Riverside Tower and west of Wasteland Moogle House; search the northeastern fence of the central boat-shaped building, between the pipes on its north side, and at the western end of the western pipe.',
    ],
    [
      'cache-25',
      'Smuggler\'s Truck',
      ['Mythril Ore', 'Celeris', 'Phoenix Down'],
      'Requires the Buggy (Ch. 9). Southeastern rocky slopes, north-northeast of Ravine Tower and southwest of Wasteland Moogle House; open the first chest on the eastern platform with the purple truck, then climb down two sets of yellow handholds on the cliff for chests 2 and 3.',
    ],
  ]),

  // ---- GONGAGA (9 caches — Ch. 9; caches 26..28 & 30 at step-17, caches 29 & 31..34 at step-16) ----
  ...caches(9, 'Gongaga', 'step-17', [
    [
      'cache-26',
      'Mushroom Storage',
      ['Mega-Potion', 'Maiden\'s Kiss x3'],
      'Accessible on foot on arrival before Gongaga Village. Inside the northern Gongaga tunnel just north of Stop #26 and east-southeast of Midriver Isle Tower; check the eastern wall near the southern entrance and the dark alcove on the western wall.',
    ],
    [
      'cache-27',
      'Fishing Hole',
      ['Ruby', 'Mist Hi-Potion x2', 'Maiden\'s Kiss x2'],
      'Accessible on foot on arrival. Southeastern corner of northern Gongaga along the rocky eastern lake shore, south-southeast of Izo\'s Smithery and east-southeast of Clearwater Lifespring; loot the rear ledge, climb the northwest rock for chest 2, then climb west and up two northeast ledges for chest 3.',
    ],
    [
      'cache-28',
      'Watchman\'s Lookout',
      ['Ether x3', 'Big Horn Bracelet'],
      'Accessible on foot along the approach north of Gongaga Village, northwest of Torgan\'s Farm and southwest of Clearwater Lifespring; loot midway up the tower stairs behind the raised grass and crates, then in the right corner at the very top.',
    ],
  ]),
  ...caches(9, 'Gongaga', 'step-16', [
    [
      'cache-29',
      'Reactor Construction Site',
      ['Armor-Piercing Grenade x3', 'Poison Materia Earrings'],
      'Requires Forest Chocobo and completing Gongaga Reactor ("State of Things"). Eastern southern Gongaga, east of Fiend Intel 5 and south of Old Pipeline Tower; head north from Woodland Moogle House through the industrial yard and continue east to check the north corner of the easternmost building and the metal platform between the two towers.',
    ],
  ]),
  ...caches(9, 'Gongaga', 'step-17', [
    [
      'cache-30',
      'Mako Wastes',
      ['Sapphire', 'Phoenix Down x2'],
      'Requires the Forest Chocobo handed to Tifa\'s squad at the stables during "Race to the Reactor" (Tifa\'s second run to Gongaga Reactor, after Cloud\'s squad goes on foot; grab both chests along the mushroom cliff path before entering the reactor, or revisit post-reactor via the cliff mushrooms). East-northeast of Fallbasin Lifespring; check the rock-wall corner and the cliff edge beside the metal tower.',
    ],
  ]),
  ...caches(9, 'Gongaga', 'step-16', [
    [
      'cache-31',
      'Verdant Vista',
      ['Emerald', 'Remedy'],
      'Requires Forest Chocobo and completing Gongaga Reactor ("State of Things"). Elevated grassy field southeast of Gongaga Village, northwest of Magon Hill, and east of Gongaga Airstrip; climb into the main field and check behind the central tree on the left rock and in the right bushes.',
    ],
    [
      'cache-32',
      'Cliffside Storehouse',
      ['3,000 Gil', 'Elixir', 'Protective Boots'],
      'Requires Forest Chocobo and completing Gongaga Reactor ("State of Things"). Southern coastal industrial yard; loot at the base of the eastern red crane, climb red -> white shipping containers to reach the blue container top, and look inside the container shelter on the right.',
    ],
    [
      'cache-33',
      'Woodsprite Haven',
      ['Sapphire', 'Mythril Ore'],
      'Requires Forest Chocobo and completing Gongaga Reactor ("State of Things"). Grind the long vine starting south of Valefloor Lifespring and north of Fungi Forest Tower, then head southwest of Gongaga Ruins Tower where the canyon forks; both chests rest at the roots of the two thickest trees on the western ledge of the western branch.',
    ],
    [
      'cache-34',
      'Forested Ruins',
      ['Mega-Potion', 'Phoenix Draft'],
      'Requires Forest Chocobo and completing Gongaga Reactor ("State of Things"). Reach southwestern Gongaga via the vine south of Valefloor Lifespring and follow the road toward Kujata Sanctuary γ past the Grangalan and Frightflower fight; cross the bridge, turn right for chest 1 along the shaded left column wall, then exit the tunnel for chest 2 behind a cliff-edge tree.',
    ],
  ]),

  // ---- COSMO CANYON (7 caches — Ch. 10, step-19) ----
  ...caches(10, 'Cosmo Canyon', 'step-19', [
    [
      'cache-35',
      'Salt Miners\' Shack',
      ['3,000 Gil', 'Cosmotite Ore'],
      'Available immediately on landing before entering Cosmo Canyon town (no Chocobo needed). East side of Cosmo Canyon Airstrip next to the Telephone Booth; smash crates behind the smallest shack nearest the booth and climb wooden ledges right of the red door onto the farthest shack\'s roof.',
    ],
    [
      'cache-36',
      'Galeswept Valley',
      ['Cosmotite Ore', 'Hi-Ether'],
      'Requires Aponi the Sky Chocobo (Bonds of Trust at Kamaria\'s Ranch; clear on the first field pass before town or after Cave of the Gi). Upper western canyon north of the Airstrip: glide south from Gliding Range No. 1, turn left at Range No. 2 into the wooden wall structure for chest 1, then glide Ranges No. 2 and No. 3 to the southern east side for chest 2.',
    ],
    [
      'cache-37',
      'The Celestica',
      ['Ruby', 'Giga-Potion', 'Backbone Bracelet'],
      'Requires Aponi the Sky Chocobo (Bonds of Trust). High cliff southeast of Kamaria\'s Ranch and north of Fiend Intel 2 (Fury Takes Flight): launch southwest from Gliding Range No. 5 (224m) northwest of Cosmo Canyon village\'s entry bridge (Range No. 1 lacks height). Loot the southwest bushes, enter the wooden ship from its south end, and climb eastern yellow handholds onto the deck.',
    ],
    [
      'cache-38',
      'Ancient Baths',
      ['Celeris (stone archway chest)', 'Elixir'],
      'Requires Aponi the Sky Chocobo (Bonds of Trust). Western basin above Bahamut Arisen Sanctuary α and southeast of Crimson Earth Tower; leap off Gliding Range No. 4 (11m) to the east and turn left immediately to land at the stone stairs leading through the cave tunnel. Take Celeris from the chest around the left corner just past the stone archway. Climb to the roof for Elixir, opposite the stairs.',
    ],
    [
      'cache-39',
      'Font Shrine',
      ['Gold Dust x3', '5,000 Gil'],
      'Requires Aponi the Sky Chocobo (reach Capital Ruins first). From Capital Ruins head northeast into the stone structure, glide west from Gliding Range No. 21 (78m), ride the wooden Ruins Elevator west, and cross rooftops to the ruined building left of the shrine; check the southern corner past the stairs and smash crates on the roof cliff side.',
    ],
    [
      'cache-40',
      'Capital Ruins',
      ['Giga-Potion x2', 'Sapphire'],
      'Requires Aponi the Sky Chocobo (Bonds of Trust). High southwestern ruins west of Ancient Capital Tower: south of Gliding Range Tower, glide Ranges No. 6 -> No. 7 -> climb to No. 13 -> No. 14, skip No. 15 and climb north to No. 16 (using the yellow fan balloon) to reach Ancient Capital Tower, then climb west steps onto the ruined building roof for both chests.',
    ],
    [
      'cache-41',
      'Oldewyrm Clearing',
      ['Emerald', 'Phoenix Down x2', 'Remedy'],
      'Southern basin east of Gliding Range Tower and north of Highlands Moogle House; Aponi is required for chest 3. Loot atop the northern cliff\'s wooden ruin and up the nearby yellow handholds, then reach Gliding Range No. 7 (via Range No. 6 south of Gliding Range Tower), dive sharply left into the hollow rock top for Remedy, and pull the interior lever to exit.',
    ],
  ]),

  // ---- NIBEL (4 caches — Ch. 11, step-21) ----
  ...caches(11, 'Nibel', 'step-21', [
    [
      'cache-42',
      'Cliffs of Abjuration',
      ['Cosmotite Ore', 'Giga-Potion', 'Mythril Ore'],
      'Requires Selena the Ocean Chocobo (Esoteric Secrets of the Elders at Chocobo Sage\'s Manor; clear before Mt. Nibel or after Roche). Water-jet over the ocean directly west of Nibel Airstrip to the western face of the mountain rock; grab two chests on the main platform and drop to the lower northern ledge for the third.',
    ],
    [
      'cache-43',
      'Nidhogg Grotto',
      ['Ruby', 'Valkyrian Bangle', '3,300 Gil'],
      'Requires Selena the Ocean Chocobo (Esoteric Secrets of the Elders). At the southwestern ocean island, use Chocojet to ascend through the southwestern water tunnel to the top of the western rock peak; check behind crates on the left and right, plus in front of the rear crates.',
    ],
    [
      'cache-44',
      'Stowaway Cove',
      ['Celeris', 'Sapphire', 'Remedy'],
      'Swimmable on foot without Selena, though Selena is much faster (clear before Mt. Nibel or after Roche). Southern tip of the Nibel mainland south of Odin Sanctuary β and east of Excavation Intel (Island Base); check behind six crates on the north beach, four crates at the back, and in the open on the south beach.',
    ],
    [
      'cache-45',
      'Hraesvelgr Perch',
      ['Emerald', 'Gold Dust x5'],
      'Requires Selena the Ocean Chocobo (Esoteric Secrets of the Elders). Elevated cliff ledge at the eastern end of the central river, east of Gull Bridge Tower, northeast of Highland Moogle House, and south-southeast of Nibel Port; use Chocojet to boost up the cliff for chests at the west and east ends.',
    ],
  ]),

  // ---- MERIDIAN OCEAN (4 caches — Ch. 12, step-22) ----
  ...caches(12, 'Meridian Ocean', 'step-22', [
    [
      'cache-46',
      'Pirate King\'s Grotto α',
      ['Pirate\'s Relic α'],
      'Requires Chapter 12 Tiny Bronco and the Pirate\'s Treasure Map (open the purple crossed-swords chest at the end of Costa del Sol Port dock). Sail to the southwestern Meridian Ocean along Gongaga\'s eastern coast, dock in the bay framed by two rock clusters, and defeat Ogre Raider (weak: Ice) to unlock the purple chest.',
    ],
    [
      'cache-47',
      'Pirate King\'s Grotto β',
      ['Pirate\'s Relic β'],
      'Requires Chapter 12 Tiny Bronco and the Pirate\'s Treasure Map from Costa del Sol Port. Sail to the southeastern Meridian Ocean at the southern tip of Junon\'s Abandoned Lighthouse island (southeast of Under Junon port), dock, and defeat Brineborn Demon (weak: Fire; stagger during Counterstance to stop Graviga).',
    ],
    [
      'cache-48',
      'Pirate King\'s Grotto γ',
      ['Pirate\'s Relic γ'],
      'Requires Chapter 12 Tiny Bronco and the Pirate\'s Treasure Map from Costa del Sol Port. Sail northeast of Corel into the narrow sea channel separating the mainland from the offshore archipelago, dock on the northwestern bank, and defeat Hueyacoatl (weak: Wind; attack while Supercharged to pressure).',
    ],
    [
      'cache-49',
      'Pirate King\'s Grotto δ',
      ['Pirate\'s Relic δ'],
      'Requires Chapter 12 Tiny Bronco and the Pirate\'s Treasure Map from Costa del Sol Port. Sail to the northern Meridian Ocean island (west of Grasslands, northeast of Corel, near the Gilgamesh Island approach), enter the small northern-bank inlet from the west tip, and defeat Sea Dragon (weak: Lightning; inflict Poison during Galvanizing Flames to pressure).',
    ],
  ]),
];
