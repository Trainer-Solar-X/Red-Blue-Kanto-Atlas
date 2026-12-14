'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { locationsById, type KantoLocation } from '../data/kanto';
import { VisitedMarker } from './visited-marker';
import { Icon } from './icons';
import { withBasePath } from '../lib/base-path';

// Read from the supplied composite, in a 3200 × 3200 reference grid.
const points: Readonly<Record<string, readonly [number, number] | undefined>> = {
  'indigo-plateau': [385, 423], 'pewter-city': [740, 850], 'viridian-city': [756, 1620],
  'pallet-town': [743, 2080], 'cinnabar-island': [754, 2825], 'cerulean-city': [2015, 741],
  'celadon-city': [1570, 1240], 'saffron-city': [2005, 1250], 'lavender-town': [2662, 1215],
  'vermilion-city': [2015, 1710], 'fuchsia-city': [1590, 2400],
  'viridian-forest': [943, 1300], 'mt-moon': [1390, 520], 'pokemon-tower': [2950, 1285],
  'power-plant': [2660, 523], 'safari-zone': [1850, 2775], 'silph-co': [2340, 2550],
  'route-1': [741, 1850], 'route-17': [1165, 1830],
};

export function OverworldMap({ selected, visited }: { selected: KantoLocation; visited: readonly string[] }) {
  const [zoom, setZoom] = useState(1);
  const viewport = useRef<HTMLDivElement>(null);
  const center = useRef<readonly [number, number]>([0.5, 0.5]);
  const point = points[selected.id];

  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const [x, y] = center.current;
    node.scrollTo(x * node.scrollWidth - node.clientWidth / 2, y * node.scrollHeight - node.clientHeight / 2);
  }, [zoom]);

  function changeZoom(next: number) {
    const node = viewport.current;
    if (!node) return;
    center.current = zoom === 1 ? [0.5, 0.5] : [(node.scrollLeft + node.clientWidth / 2) / node.scrollWidth,
      (node.scrollTop + node.clientHeight / 2) / node.scrollHeight];
    setZoom(next);
  }

  function showLocation() {
    if (!point) return;
    const [x, y] = point.map(value => value / 3200);
    center.current = [x, y];
    if (zoom < 8) setZoom(8);
    else {
      const node = viewport.current;
      if (node) node.scrollTo(x * node.scrollWidth - node.clientWidth / 2, y * node.scrollHeight - node.clientHeight / 2);
    }
  }

  return <figure className="overworld-map">
    <div className="overworld-controls" role="group" aria-label="Overworld zoom">
      <button type="button" className="control" aria-label="Zoom in" onClick={() => changeZoom(zoom * 2)} disabled={zoom === 16}><Icon name="plus"/></button>
      <button type="button" className="control" aria-label="Zoom out" onClick={() => changeZoom(zoom / 2)} disabled={zoom === 1}><Icon name="minus"/></button>
      <button type="button" className="control" onClick={() => changeZoom(1)} disabled={zoom === 1}>Fit map</button>
      {point && <button type="button" className="control" onClick={showLocation}>Find {selected.name}</button>}
    </div>
    <div className="overworld-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Scrollable overworld map">
      <div className="overworld-image" style={{ width: `calc(min(100cqw, 100cqh) * ${zoom})` }}>
        <Image src={withBasePath("/assets/maps/kanto-overworld.png")} alt="Grayscale composite of the Kanto overworld and separate building, cave, and dungeon interiors"
          width={7200} height={7200} unoptimized/>
        {visited.map(id => {
          const coordinates = points[id];
          if (!coordinates) return null;
          return <span key={id} className="overworld-visited" role="img" aria-label={`${locationsById.get(id)?.name} visited`}
            style={{ left: `${coordinates[0] / 32}%`, top: `${coordinates[1] / 32}%` }}><VisitedMarker/></span>;
        })}
        {point && zoom >= 4 && <span className="overworld-pin" aria-hidden="true"
          style={{ left: `${point[0] / 32}%`, top: `${point[1] / 32}%` }}/>}
      </div>
    </div>
    <figcaption><a href="https://blog.vjeux.com/2023/project/pokemon-red-blue-map.html">Overworld composite by Christopher Chedeau</a></figcaption>
  </figure>;
}
