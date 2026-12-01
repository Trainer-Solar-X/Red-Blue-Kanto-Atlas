export type GameVersion = 'red' | 'blue';
export type LocationCategory = 'town' | 'route' | 'dungeon' | 'landmark';
export interface GymTeamMember { speciesId: number; level: number }
export interface Gym { leader: string; badge: string; type: string; team: GymTeamMember[] }
export interface Landmark { name: string; description: string }
export interface EncounterArea { id: number; name: string }
export interface MapConnection { from: string; to: string }
export interface KantoLocation {
  id: string;
  name: string;
  category: LocationCategory;
  description: string;
  position: readonly [number, number];
  landmarks: Landmark[];
  areas: EncounterArea[] | null;
  gym?: Gym;
  notes?: Partial<Record<GameVersion, string>>;
  encounterGaps?: string[];
  connections: string[];
}

type LocationSeed = Omit<KantoLocation, 'connections'>;
type AreaSeed = number | readonly [number, string];
const makeArea = (area: AreaSeed): EncounterArea => typeof area === 'number'
  ? { id: area, name: 'Main area' }
  : { id: area[0], name: area[1] };
const gym = (leader: string, badge: string, type: string, ...team: [number, number][]): Gym =>
  ({ leader, badge, type, team: team.map(([speciesId, level]) => ({ speciesId, level })) });
const place = (
  id: string, name: string, category: LocationCategory, x: number, y: number,
  areas: AreaSeed[] | null, description: string, landmarks: [string, string][] = [], leader?: Gym,
): LocationSeed => ({
  id, name, category, position: [x / 800, y / 620], description, areas: areas?.map(makeArea) ?? null,
  landmarks: landmarks.map(([name, description]) => ({ name, description })), gym: leader,
});

const route = (number: number, x: number, y: number, description: string, ...areas: AreaSeed[]) =>
  place(`route-${number}`, `Route ${number}`, 'route', x, y, areas, description);

const seeds: LocationSeed[] = [
  place('pallet-town', 'Pallet Town', 'town', 186, 482, [285], 'A quiet coastal town and the starting point of your Kanto journey. Professor Oak’s lab sits just south of your home.', [
    ['Professor Oak’s Lab', 'Choose Bulbasaur, Charmander, or Squirtle and begin your Pokédex.'],
    ['Player’s House', 'Visit home before heading north toward Viridian City.'],
  ]),
  route(1, 186, 423, 'The short woodland path between Pallet Town and Viridian City. Its tall grass is the first place to meet wild Pokémon.', 295),
  place('pewter-city', 'Pewter City', 'town', 186, 188, [], 'A stone-built city at the foot of Mt. Moon. Brock’s gym is the first badge challenge on the usual route through Kanto.', [
    ['Pewter Museum of Science', 'See fossil exhibits and a space shuttle display.'],
    ['Pewter Gym', 'Challenge Brock for the Boulder Badge.'],
  ], gym('Brock', 'Boulder', 'Rock', [74,12], [95,14])),
  place('viridian-city', 'Viridian City', 'town', 186, 368, [280], 'A crossroads with paths to Pallet Town, Viridian Forest, and the Pokémon League.', [['Viridian Gym', 'The gym opens late in the journey.']], gym('Giovanni', 'Earth', 'Ground', [111,45], [51,42], [31,44], [34,45], [112,50])),
  place('cerulean-city', 'Cerulean City', 'town', 451, 155, [281], 'A riverside city below Nugget Bridge and the northern cape.', [['Bike Shop', 'Trade a Bike Voucher for a Bicycle.']], gym('Misty', 'Cascade', 'Water', [120,18], [121,21])),
  place('vermilion-city', 'Vermilion City', 'town', 451, 445, [282,[349,'S.S. Anne dock']], 'Kanto’s southern port is home to the S.S. Anne and Lt. Surge’s electric gym.', [['S.S. Anne', 'Find the ship captain to obtain HM01 Cut.'], ['Pokémon Fan Club', 'Speak to the chairman for a Bike Voucher.']], gym('Lt. Surge', 'Thunder', 'Electric', [100,21], [25,18], [26,24])),
  place('celadon-city', 'Celadon City', 'town', 333, 315, [283], 'A busy city with a department store, rooftop drinks, and a Game Corner with a secret beneath it.', [['Department Store', 'Shop across several floors and visit the rooftop vending machines.'], ['Game Corner', 'Look behind the poster to find Team Rocket’s hideout.']], gym('Erika', 'Rainbow', 'Grass', [71,29], [114,24], [45,29])),
  place('fuchsia-city', 'Fuchsia City', 'town', 451, 531, [284], 'A southern city where the Safari Zone meets the coast.', [['Safari Zone gate', 'Enter the reserve to find rare Pokémon, the Gold Teeth, and HM03 Surf.']], gym('Koga', 'Soul', 'Poison', [109,37], [89,39], [109,37], [110,43])),
  place('saffron-city', 'Saffron City', 'town', 451, 315, [], 'Central Kanto’s largest crossroads surrounds the Silph Co. headquarters.', [['Silph Co.', 'Investigate Team Rocket’s takeover of the headquarters.'], ['Fighting Dojo', 'Choose Hitmonlee or Hitmonchan after defeating the dojo.']], gym('Sabrina', 'Marsh', 'Psychic', [64,38], [122,37], [49,38], [65,43])),
  place('cinnabar-island', 'Cinnabar Island', 'town', 186, 572, [279], 'An island settlement with a fossil laboratory and an abandoned mansion.', [['Pokémon Lab', 'Bring a fossil to have it revived.']], gym('Blaine', 'Volcano', 'Fire', [58,42], [77,40], [78,42], [59,47])),
  place('lavender-town', 'Lavender Town', 'town', 658, 315, [], 'A small eastern town at the foot of Pokémon Tower.', [['Volunteer Pokémon House', 'Mr. Fuji looks after abandoned Pokémon here.']]),
  place('indigo-plateau', 'Indigo Plateau', 'town', 74, 139, [], 'The Pokémon League’s headquarters sits above Victory Road.', [['Pokémon League', 'Challenge the Elite Four and the Champion.']]),
  route(2,186,282,'The road north of Viridian runs on both sides of Viridian Forest.', [296,'Viridian side'],[320,'Pewter side']),
  route(3,253,188,'A trainer-lined trail from Pewter City to the western entrance of Mt. Moon.',297),
  {
    ...route(4,380,155,'The ledges east of Mt. Moon lead downhill toward Cerulean City.',298),
    notes: { red: 'Look for Ekans in the grass.', blue: 'Look for Sandshrew in the grass.' },
    encounterGaps: ['Fishing'],
  },
  route(5,451,238,'Head south from Cerulean toward Saffron or take the Underground Path.',299),
  route(6,451,386,'This route links Saffron and Vermilion near the Underground Path’s southern exit.',300),
  route(7,392,315,'A short road between Celadon and Saffron.',301),
  route(8,552,315,'An east–west road between Saffron and Lavender with a passage to Route 7.',302),
  route(9,554,155,'A rugged path heads east from Cerulean toward Rock Tunnel.',303),
  route(10,658,196,'The river beside Rock Tunnel leads to the Power Plant.',304),
  route(11,552,445,'This road runs east from Vermilion past the entrance to Diglett’s Cave.',305),
  route(12,658,393,'A long fishing walkway south of Lavender. A sleeping Snorlax blocks the junction.',276),
  route(13,658,480,'A waterfront path winding through fences and trainers.',306),
  route(14,658,531,'The eastern road turns toward Fuchsia below the coastal maze.',307),
  route(15,554,531,'A fenced road leads west to Fuchsia City.',308),
  route(16,270,315,'The west road out of Celadon leads to the upper end of Cycling Road.',309),
  route(17,270,437,'A sloping cycle path where a Bicycle is required.',310),
  route(18,350,531,'The foot of Cycling Road meets Fuchsia’s western gate.',311),
  route(19,451,580,'A stretch of open sea south of Fuchsia City.',277),
  route(20,329,580,'The sea route between Fuchsia’s coast and Cinnabar passes through Seafoam Islands.',278),
  route(21,186,531,'A sea channel links Pallet Town and Cinnabar Island.',312),
  route(22,126,368,'A westbound path from Viridian leads to the League gate.',313),
  route(23,74,307,'Badge checkpoints guard the road to Victory Road.',329),
  route(24,451,88,'Nugget Bridge carries travelers north from Cerulean City.',314),
  route(25,563,88,'The northern cape is home to Bill’s Sea Cottage.',315),
  place('viridian-forest','Viridian Forest','dungeon',186,231,[321],'A dense woodland between the two ends of Route 2.'),
  place('mt-moon','Mt. Moon','dungeon',316,165,[[290,'1F'],[326,'B1F'],[327,'B2F']],'A mountain passage from Pewter to Cerulean, with fossils on its deepest floor.'),
  place('rock-tunnel','Rock Tunnel','dungeon',658,248,[[293,'1F'],[328,'B1F']],'A dark cave linking the two ends of Route 10. Flash makes the passage easier to navigate.'),
  place('digletts-cave','Diglett’s Cave','dungeon',310,391,[317],'A tunnel between Route 2 and the outskirts of Vermilion City.'),
  place('pokemon-tower','Pokémon Tower','dungeon',724,333,[[336,'3F'],[337,'4F'],[338,'5F'],[339,'6F'],[340,'7F']],'Lavender’s memorial tower is haunted. The Silph Scope reveals the ghosts’ identities.'),
  place('power-plant','Power Plant','landmark',731,203,[330],'An abandoned power station reached by surfing along Route 10.',[['Zapdos', 'A stationary legendary encounter waits inside.']]),
  place('safari-zone','Safari Zone','landmark',459,487,[[345,'Center'],[346,'Area 1 · East'],[347,'Area 2 · North'],[348,'Area 3 · West']],'Fuchsia’s reserve uses Safari Balls and special catching rules.'),
  place('seafoam-islands','Seafoam Islands','dungeon',279,572,[[258,'1F'],[259,'B1F'],[260,'B2F'],[261,'B3F'],[262,'B4F']],'A network of caves and strong currents interrupts Route 20.',[['Articuno', 'Look for Articuno on the deepest floor.']]),
  place('pokemon-mansion','Pokémon Mansion','dungeon',109,555,[[341,'1F'],[342,'2F'],[343,'3F'],[344,'B1F']],'An abandoned mansion on Cinnabar Island holds the key to its gym.'),
  place('victory-road','Victory Road','dungeon',74,216,[[331,'1F'],[332,'2F'],[333,'3F']],'The final cave before the Pokémon League uses boulder puzzles.',[['Moltres', 'A stationary legendary encounter waits on 2F.']]),
  place('cerulean-cave','Cerulean Cave','dungeon',391,91,[[323,'1F'],[324,'2F'],[325,'B1F']],'A postgame cave near Cerulean City with powerful wild Pokémon.',[['Mewtwo', 'Find Mewtwo on the lowest floor.']]),
  place('rocket-hideout','Rocket Hideout','landmark',327,265,[],'Team Rocket’s underground base below the Celadon Game Corner.'),
  place('silph-co','Silph Co.','landmark',501,359,[],'A Saffron office tower filled with warp tiles and Team Rocket grunts.'),
  place('ss-anne','S.S. Anne','landmark',389,465,[],'A cruise ship moored at Vermilion. The dock’s encounters are listed under Vermilion City.'),
  place('underground-path','Underground Path','landmark',506,251,[],'Pedestrian tunnels bypass Saffron between Routes 5 and 6 and between Routes 7 and 8.'),
];

const paths = [
  'pallet-town route-1 viridian-city route-2 viridian-forest pewter-city route-3 mt-moon route-4 cerulean-city route-9 route-10 rock-tunnel lavender-town route-12 route-13 route-14 route-15 fuchsia-city route-19 route-20 seafoam-islands cinnabar-island route-21 pallet-town',
  'viridian-city route-22 route-23 victory-road indigo-plateau',
  'cerulean-city route-24 route-25', 'cerulean-city cerulean-cave',
  'cerulean-city route-5 saffron-city route-6 vermilion-city route-11 route-12',
  'lavender-town route-8 saffron-city route-7 celadon-city route-16 route-17 route-18 fuchsia-city',
  'route-10 power-plant', 'route-2 digletts-cave route-11', 'lavender-town pokemon-tower',
  'fuchsia-city safari-zone', 'cinnabar-island pokemon-mansion', 'celadon-city rocket-hideout',
  'saffron-city silph-co', 'vermilion-city ss-anne', 'route-5 underground-path route-6',
  'route-7 underground-path route-8',
];

export const connections: MapConnection[] = paths.flatMap(path => {
  const ids = path.split(' ');
  return ids.slice(1).map((to, index) => ({ from: ids[index], to }));
});

const additionalGaps: Record<string, string[]> = {
  'cerulean-city': ['Cerulean Gym fishing'],
  'cerulean-cave': ['2F fishing'],
};

export const locations: KantoLocation[] = seeds.map(seed => ({
  ...seed,
  encounterGaps: seed.encounterGaps ?? additionalGaps[seed.id],
  connections: connections.flatMap(({ from, to }) => from === seed.id ? [to] : to === seed.id ? [from] : []),
}));
export const locationsById = new Map(locations.map(location => [location.id, location]));
export const categories: Record<LocationCategory, string> = {
  town: 'Settlement', route: 'Route', dungeon: 'Dungeon', landmark: 'Landmark',
};
