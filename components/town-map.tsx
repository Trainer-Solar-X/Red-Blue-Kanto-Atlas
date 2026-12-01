'use client';

import { pokeredAssets } from '../data/pokered-assets';
import { locations, type GameVersion, type KantoLocation } from '../data/kanto';
import { PixelArt } from './pixel-art';
import { VisitedMarker } from './visited-marker';

const { townMap, townMapPoints } = pokeredAssets;
const locationsAtPoint = new Map<string, { x: number; y: number; entries: KantoLocation[] }>();
for (const location of locations) {
  const point = townMapPoints[location.id];
  if (!point) continue;
  const [x, y] = point;
  const key = `${x},${y}`;
  const group = locationsAtPoint.get(key);
  if (group) group.entries.push(location);
  else locationsAtPoint.set(key, { x, y, entries: [location] });
}

export function TownMap({ selected, visited, version, select }: { selected: KantoLocation; visited: readonly string[]; version: GameVersion; select: (id: string) => void }) {
  const selectedPoint = townMapPoints[selected.id];
  const selectedGroup = selectedPoint && locationsAtPoint.get(selectedPoint.join(','));
  return <>
    <div className="town-map-stage" aria-label="Original Red and Blue town map">
      <div className="town-map-canvas">
        <PixelArt asset={pokeredAssets.townMapThemes[version]} alt="Original Pokémon Red and Blue town map"
          fallback={<p className="town-map-error" role="alert">Town map image unavailable. Open the schematic to explore.</p>}/>
        {[...locationsAtPoint.values()].map(({ x, y, entries }) => {
          const current = entries.find(location => location.id === selected.id);
          const location = current ?? entries[0];
          const visitedNames = entries.filter(entry => visited.includes(entry.id)).map(entry => entry.name);
          return <button key={`${x},${y}`} type="button" className={`town-map-marker ${location.category}`}
            style={{ left: `${x / townMap.width * 100}%`, top: `${y / townMap.height * 100}%` }}
            title={entries.map(entry => entry.name).join(' / ')} aria-label={visitedNames.length ? `${location.name}. Visited: ${visitedNames.join(", ")}` : location.name} aria-pressed={!!current} onClick={() => select(location.id)}>
            <span className="town-marker-dot" aria-hidden="true"/>
            {visitedNames.length > 0 && <VisitedMarker/>}
          </button>;
        })}
      </div>
    </div>
    <div className="town-map-description">
      <span>Original town map · {version === 'red' ? 'Red' : 'Blue'} palette</span>
      {selectedGroup && selectedGroup.entries.length > 1 && <div className="town-map-shared" role="group" aria-label="Locations at this marker">
        {selectedGroup.entries.map(entry => <button type="button" key={entry.id} className="control"
          aria-pressed={selected.id === entry.id} aria-label={visited.includes(entry.id) ? `${entry.name}, visited` : entry.name} onClick={() => select(entry.id)}>{entry.name}</button>)}
      </div>}
    </div>
  </>;
}
