import assert from 'node:assert/strict';
import { test } from 'node:test';
import { locations, locationsById } from '../data/kanto';
import { groupEncounters, loadEncounters, originalTypes, type EncounterDetail, type LocationArea } from '../lib/pokeapi';
import { emptyProgress, mergeProgress, parseProgress, toggleProgress } from '../lib/progress';

const resource = (name: string, url = '') => ({ name, url });
const area = { id: 295, name: 'Main area' };
const slot = (chance: number, method = 'walk', conditions: string[] = []): EncounterDetail => ({
  min_level: 3, max_level: 4, chance, method: resource(method), condition_values: conditions.map(name => resource(name)),
});
const sample: LocationArea = { pokemon_encounters: [
  {
    pokemon: resource('pidgey', 'https://pokeapi.co/api/v2/pokemon/16/'),
    version_details: [
      { version: resource('red'), encounter_details: [slot(20), slot(10), slot(5, 'walk', ['test-condition']), slot(60,'old-rod')] },
      { version: resource('blue'), encounter_details: [slot(30)] },
      { version: resource('yellow'), encounter_details: [slot(50)] },
    ],
  }, {
    pokemon: resource('rattata', 'https://pokeapi.co/api/v2/pokemon/19/'),
    version_details: [{ version: resource('blue'), encounter_details: [slot(5)] }],
  },
] };

test('version filtering matches Red and Blue exactly', () => {
  const red = groupEncounters(area, sample, 'red');
  const blue = groupEncounters(area, sample, 'blue');
  assert.deepEqual(red[0].species.map(species => species.id), [16]);
  assert.deepEqual(blue[0].species.map(species => species.id), [16, 19]);
  assert.deepEqual(blue[0].species[0].slots.map(slot => slot.chance), [30]);
});

test('encounters group by method and conditions and retain individual chances', () => {
  const groups = groupEncounters(area, sample, 'red');
  assert.deepEqual(groups.map(group => [group.method, group.conditions]), [
    ['walk', []], ['walk', ['test-condition']], ['old-rod', []],
  ]);
  assert.equal(groups[0].species.length, 1);
  assert.deepEqual(groups[0].species[0].slots.map(slot => slot.chance), [20, 10]);
});

test('multi-area locations retain distinct groups and share successful requests across versions', async context => {
  const fetch = context.mock.method(globalThis, 'fetch', async () => Response.json(sample));
  const areas = locationsById.get('mt-moon')!.areas!;
  const [red, blue] = await Promise.all([loadEncounters(areas, 'red'), loadEncounters(areas, 'blue')]);
  assert.deepEqual(red.map(entry => entry.area.name), ['1F', 'B1F', 'B2F']);
  assert.deepEqual(red.map(entry => entry.groups[0].area.id), [290, 326, 327]);
  assert.deepEqual(blue.map(entry => entry.groups[0].species.length), [2, 2, 2]);
  assert.equal(fetch.mock.callCount(), 3);
});

test('Generation I types prefer earliest historical snapshots and suppress unsupported modern types', () => {
  const type = (name: string, slot = 1) => ({ slot, type: resource(name) });
  assert.deepEqual(originalTypes({
    types: [type('steel', 2), type('electric')],
    past_types: [{ generation: resource('generation-i'), types: [type('electric')] }],
  }), ['electric']);
  assert.deepEqual(originalTypes({
    types: [type('fairy')],
    past_types: [{ generation: resource('generation-v'), types: [type('normal')] }],
  }), ['normal']);
  assert.deepEqual(originalTypes({ types: [type('fairy')], past_types: [] }), []);
  assert.deepEqual(originalTypes({ types: [type('flying', 2), type('normal')], past_types: [] }), ['normal', 'flying']);
});

test('progress import validates records and deduplicates valid entries', () => {
  const progress = emptyProgress();
  progress.red.visited = ['route-1', 'route-1'];
  assert.deepEqual(parseProgress(JSON.stringify(progress)).red.visited, ['route-1']);
  assert.throws(() => parseProgress('{'), /valid JSON/);
  assert.throws(() => parseProgress('{"schemaVersion":2}'), /unsupported format/);
  for (const invalid of [{ visited: ['wrong-town'] }, { badges: ['pallet-town'] }, { caught: [152] }, { caught: ['25'] }]) {
    assert.throws(() => parseProgress(JSON.stringify({ ...progress, blue: { ...progress.blue, ...invalid } })), /invalid/);
  }
});

test('progress round-trips and merges independently for each version', () => {
  const red = toggleProgress(emptyProgress(), 'red', { kind: 'badges', id: 'pewter-city' });
  const blue = toggleProgress(emptyProgress(), 'blue', { kind: 'caught', id: 25 });
  const restored = parseProgress(JSON.stringify(mergeProgress(red, blue)));
  assert.deepEqual(restored.red, { visited: [], badges: ['pewter-city'], caught: [] });
  assert.deepEqual(restored.blue, { visited: [], badges: [], caught: [25] });
  assert.deepEqual(toggleProgress(restored, 'red', { kind: 'badges', id: 'pewter-city' }).red.badges, []);
});

test('schematic data has valid connections and all eight gyms', () => {
  assert.equal(locations.filter(location => location.gym).length, 8);
  for (const location of locations) {
    assert.ok(location.position.every(coordinate => coordinate >= 0 && coordinate <= 1));
    for (const id of location.connections) assert.ok(locationsById.get(id)?.connections.includes(location.id));
  }
});

test('original graphics manifest resolves all asset paths and preserves native dimensions', async () => {
  const { readFile } = await import('node:fs/promises');
  const { pokeredAssets } = await import('../data/pokered-assets');
  const { trainers, badges, textFrame, pokemon, townMap, townMapThemes, redOverworld, nestIcon, caughtBall } = pokeredAssets;
  assert.equal(Object.keys(trainers).length, 8);
  assert.equal(Object.keys(badges).length, 8);
  assert.equal(Object.keys(pokemon).length, 151);
  const assets = [...Object.values(trainers), ...Object.values(badges), textFrame, ...Object.values(pokemon), townMap, ...Object.values(townMapThemes), redOverworld, nestIcon, caughtBall];
  assert.equal(new Set(assets.map(asset => asset?.src)).size, 174);
  for (const asset of assets) {
    assert.ok(asset);
    assert.ok(asset.src.startsWith('/assets/pokered/'));
    assert.ok(asset.sourcePaths.length && asset.conversion);
    const file = await readFile(new URL(`../public${asset.src}`, import.meta.url));
    assert.equal(file.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(file.readUInt32BE(16), asset.width);
    assert.equal(file.readUInt32BE(20), asset.height);
  }
  for (const { id, gym } of locations) {
    if (gym) {
      assert.ok(trainers[gym.leader.toLowerCase().replace(/\.\s+/, '-')]);
      assert.ok(badges[gym.badge.toLowerCase()]);
    }
    const point = pokeredAssets.townMapPoints[id];
    assert.ok(point?.length === 2);
    assert.ok(point[0] >= 20 && point[0] < townMap.width && point[1] >= 12 && point[1] < townMap.height);
    assert.equal((point[0] - 20) % 8, 0);
    assert.equal((point[1] - 12) % 8, 0);
  }
  assert.deepEqual(pokeredAssets.townMapPoints['pallet-town'], [36, 100]);
  assert.deepEqual(pokeredAssets.townMapPoints['saffron-city'], pokeredAssets.townMapPoints['silph-co']);
  assert.deepEqual([townMap.width, townMap.height], [160, 144]);
});

test('all atlas locations have a track and shared themes resolve to the same recording', async () => {
  const { locationTracks } = await import('../data/location-music');
  assert.equal(locationTracks.size, locations.length);
  for (const { id } of locations) assert.ok(locationTracks.get(id)?.src.endsWith('.mp3'));
  assert.equal(locationTracks.get('route-1')?.src, locationTracks.get('route-2')?.src);
  assert.equal(locationTracks.get('cerulean-city')?.src, locationTracks.get('fuchsia-city')?.src);
  assert.notEqual(locationTracks.get('route-3')?.src, locationTracks.get('route-11')?.src);
});
