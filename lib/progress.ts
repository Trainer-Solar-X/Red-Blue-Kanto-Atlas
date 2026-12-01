import { locationsById, type GameVersion } from '../data/kanto';
export interface VersionProgress { visited: string[]; badges: string[]; caught: number[] }
export interface Progress { schemaVersion: 1; red: VersionProgress; blue: VersionProgress }
export const storageKey = 'kanto-atlas.progress';
const emptyVersion = (): VersionProgress => ({ visited: [], badges: [], caught: [] });
export const emptyProgress = (): Progress => ({ schemaVersion: 1, red: emptyVersion(), blue: emptyVersion() });
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

function parseVersion(data: unknown): VersionProgress {
  if (!object(data) || !Array.isArray(data.visited) || !Array.isArray(data.badges) || !Array.isArray(data.caught)
      || !data.visited.every(id => typeof id === 'string' && locationsById.has(id))
      || !data.badges.every(id => typeof id === 'string' && !!locationsById.get(id)?.gym)
      || !data.caught.every(id => Number.isInteger(id) && id >= 1 && id <= 151)) {
    throw new Error('Progress contains invalid location, badge, or Pokémon records.');
  }
  return { visited: [...new Set<string>(data.visited)], badges: [...new Set<string>(data.badges)], caught: [...new Set<number>(data.caught)] };
}
export function parseProgress(raw: string): Progress {
  let data: unknown;
  try { data = JSON.parse(raw); } catch { throw new Error('Choose a valid JSON progress file.'); }
  if (!object(data) || data.schemaVersion !== 1) throw new Error('This progress file has an unsupported format.');
  return { schemaVersion: 1, red: parseVersion(data.red), blue: parseVersion(data.blue) };
}
const union = <T>(a: T[], b: T[]) => [...new Set([...a, ...b])];
function mergeVersion(a: VersionProgress, b: VersionProgress): VersionProgress {
  return { visited: union(a.visited, b.visited), badges: union(a.badges, b.badges), caught: union(a.caught, b.caught) };
}
export function mergeProgress(a: Progress, b: Progress): Progress {
  return { schemaVersion: 1, red: mergeVersion(a.red, b.red), blue: mergeVersion(a.blue, b.blue) };
}
function toggle<T>(entries: T[], value: T): T[] {
  return entries.includes(value) ? entries.filter(entry => entry !== value) : [...entries, value];
}
export function toggleProgress(progress: Progress, version: GameVersion, entry:
  { kind: 'visited' | 'badges'; id: string } | { kind: 'caught'; id: number }): Progress {
  const record = progress[version];
  return { ...progress, [version]: entry.kind === 'caught'
    ? { ...record, caught: toggle(record.caught, entry.id) }
    : { ...record, [entry.kind]: toggle(record[entry.kind], entry.id) } };
}
