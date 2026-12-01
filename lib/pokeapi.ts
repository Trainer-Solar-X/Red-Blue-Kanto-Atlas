import type { EncounterArea, GameVersion } from '../data/kanto';

interface Resource { name: string; url: string }
interface TypeSlot { slot: number; type: Resource }
export interface Pokemon {
  height: number;
  weight: number;
  types: TypeSlot[];
  past_types: { generation: Resource; types: TypeSlot[] }[];
  stats: { base_stat: number; stat: Resource }[];
  sprites: {
    front_default: string | null;
    versions?: Record<string, Record<string, Record<string, string | null>>>;
  };
}
export interface Species {
  flavor_text_entries: { flavor_text: string; version: Resource; language: Resource }[];
}
export interface EncounterDetail {
  min_level: number;
  max_level: number;
  chance: number | null;
  method: Resource;
  condition_values: Resource[];
}
export interface LocationArea {
  pokemon_encounters: {
    pokemon: Resource;
    version_details: { version: Resource; encounter_details: EncounterDetail[] }[];
  }[];
}
export interface EncounterGroup {
  area: EncounterArea;
  method: string;
  conditions: string[];
  species: { id: number; slots: EncounterDetail[] }[];
}

const base = 'https://pokeapi.co/api/v2';
const requests = new Map<string, Promise<unknown>>();
function get<T>(path: string): Promise<T> {
  const existing = requests.get(path);
  if (existing) return existing as Promise<T>;

  const request = fetch(`${base}/${path}/`, { signal: AbortSignal.timeout(12000) })
    .then(response => {
      if (!response.ok) throw new Error(`PokéAPI returned HTTP ${response.status}.`);
      return response.json();
    })
    .catch((error: unknown) => {
      requests.delete(path);
      if (error instanceof Error && error.message.startsWith('PokéAPI')) throw error;
      throw new Error('PokéAPI could not be reached. Check your connection and try again.');
    });
  requests.set(path, request);
  return request as Promise<T>;
}

const excludedMethods = new Set(['gift', 'gift-egg', 'npc-trade']);
export function groupEncounters(area: EncounterArea, data: LocationArea, version: GameVersion): EncounterGroup[] {
  const groups = new Map<string, EncounterGroup>();
  for (const encounter of data.pokemon_encounters) {
    const id = Number(encounter.pokemon.url.match(/\/(\d+)\/?$/)?.[1]);
    if (!Number.isInteger(id) || id < 1 || id > 151) continue;
    for (const detail of encounter.version_details) {
      if (detail.version.name !== version) continue;
      for (const slot of detail.encounter_details) {
        const method = slot.method.name;
        if (excludedMethods.has(method)) continue;
        const conditions = slot.condition_values.map(condition => condition.name).sort();
        const key = JSON.stringify([method, conditions]);
        let group = groups.get(key);
        if (!group) {
          group = { area, method, conditions, species: [] };
          groups.set(key, group);
        }
        const species = group.species.find(entry => entry.id === id);
        if (species) species.slots.push(slot);
        else group.species.push({ id, slots: [slot] });
      }
    }
  }
  return [...groups.values()].sort((a, b) => {
    const methodOrder = ['walk', 'surf', 'old-rod', 'good-rod', 'super-rod', 'static', 'pokeflute'];
    return methodOrder.indexOf(a.method) - methodOrder.indexOf(b.method);
  });
}

export async function loadEncounters(areas: EncounterArea[], version: GameVersion) {
  return Promise.all(areas.map(async area =>
    ({ area, groups: groupEncounters(area, await get<LocationArea>(`location-area/${area.id}`), version) })));
}

export async function loadPokemon(id: number) {
  const [pokemon, species] = await Promise.all([get<Pokemon>(`pokemon/${id}`), get<Species>(`pokemon-species/${id}`)]);
  return { pokemon, species };
}

const generations = ['generation-i', 'generation-ii', 'generation-iii', 'generation-iv', 'generation-v', 'generation-vi', 'generation-vii', 'generation-viii', 'generation-ix'];
export function originalTypes(pokemon: Pick<Pokemon, 'types' | 'past_types'>): string[] {
  const earliest = pokemon.past_types
    .filter(entry => generations.includes(entry.generation.name))
    .sort((a, b) => generations.indexOf(a.generation.name) - generations.indexOf(b.generation.name))[0];
  const types = [...(earliest?.types ?? pokemon.types)].sort((a,b) => a.slot - b.slot).map(slot => slot.type.name);
  return types.some(type => ['fairy', 'steel', 'dark'].includes(type)) ? [] : types;
}
