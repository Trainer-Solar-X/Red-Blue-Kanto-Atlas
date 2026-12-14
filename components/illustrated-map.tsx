import Image from 'next/image';
import { VisitedMarker } from './visited-marker';
import { illustratedMap } from '../data/illustrated-map';
import { locationsById, type KantoLocation } from '../data/kanto';
import { withBasePath } from '../lib/base-path';

export function IllustratedMap({ selected, visited, select }: { selected: KantoLocation; visited: readonly string[]; select: (id: string) => void }) {
  const { src, width, height, points } = illustratedMap;
  return <figure className="illustrated-map">
    <div className="illustration-canvas">
      <Image src={withBasePath(src)} width={width} height={height} unoptimized
        alt="Illustrated aerial map of Kanto with northern mountains, towns linked by paths, and islands off the southern coast"/>
      {Object.entries(points).map(([id, [x, y]]) => {
        const location = locationsById.get(id);
        if (!location) return null;
        const isVisited = visited.includes(id);
        return <button key={id} type="button" className={`illustration-marker ${location.category}`}
          style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%` }}
          aria-label={isVisited ? `${location.name}, visited` : location.name} title={location.name} aria-pressed={id === selected.id}
          onClick={() => select(id)}><span className="illustration-marker-dot" aria-hidden="true"/>{isVisited && <VisitedMarker/>}</button>;
      })}
    </div>
    <figcaption>
      <span>Kanto illustration · Approximate marker positions</span>
    </figcaption>
  </figure>;
}
