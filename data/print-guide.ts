// Printed page numbers from the 1998 Nintendo Player's Guide.
type GuideEntry = { pages: string; topic: string };

export const guideEntries: Readonly<Record<string, GuideEntry | undefined>> = {
  'pallet-town': { pages: '16', topic: 'Pallet Town and Professor Oak’s lab' },
  'route-1': { pages: '17', topic: 'Route 1 and jumping ledges' },
  'viridian-city': { pages: '18', topic: 'Viridian City walkthrough' },
  'pewter-city': { pages: '21', topic: 'Pewter City, Brock, and the museum' },
  'route-3': { pages: '22', topic: 'Route 3 and the Pokémon Center' },
  'mt-moon': { pages: '22–23', topic: 'Mt. Moon walkthrough' },
  'route-4': { pages: '24', topic: 'Route 4 and version-exclusive encounters' },
  'cerulean-city': { pages: '25', topic: 'Cerulean City walkthrough' },
  'vermilion-city': { pages: '29', topic: 'Vermilion City walkthrough' },
  'lavender-town': { pages: '34', topic: 'Lavender Town walkthrough' },
  'celadon-city': { pages: '36', topic: 'Celadon City walkthrough' },
  'saffron-city': { pages: '42', topic: 'Saffron City walkthrough' },
  'fuchsia-city': { pages: '48', topic: 'Fuchsia City walkthrough' },
  'route-19': { pages: '54', topic: 'Routes 19 and 20' },
  'route-20': { pages: '54', topic: 'Routes 19 and 20' },
  'seafoam-islands': { pages: '55–57', topic: 'Seafoam Islands walkthrough' },
  'cinnabar-island': { pages: '58', topic: 'Cinnabar Island walkthrough' },
  'indigo-plateau': { pages: '62', topic: 'Indigo Plateau walkthrough' },
};
