'use client';

import { useState } from 'react';
import { connections, locations, locationsById, type GameVersion, type KantoLocation } from '../data/kanto';
import { Icon } from './icons';
import { LocationMusic } from './location-music';
import { OverworldMap } from './overworld-map';
import { IllustratedMap } from './illustrated-map';
import { TownMap } from './town-map';
import { PixelArt } from './pixel-art';
import { pokeredAssets, trainerPortrait } from '../data/pokered-assets';

const width = 800;
const height = 620;
const coastalPath = 'M0 0H800V416L768 417 760 443 723 448 716 485 695 497 706 523 681 547 632 550 613 569 578 565 555 579 505 571 471 557 423 560 402 545 361 552 336 529 310 532 285 514 250 519 220 505 195 509 165 499 126 510 102 490 51 499 24 479 0 485Z';
const position = (location: KantoLocation) => [location.position[0] * width, location.position[1] * height];
const labeled = new Set(['indigo-plateau','victory-road','pallet-town','viridian-city','pewter-city','viridian-forest','mt-moon','cerulean-city','rock-tunnel','power-plant','lavender-town','celadon-city','saffron-city','vermilion-city','fuchsia-city','seafoam-islands','cinnabar-island']);
const rightLabels = new Set(['indigo-plateau','victory-road','rock-tunnel']);
const labelOffset: Record<string, [number, number]> = {
  'viridian-forest': [-15, 4], 'mt-moon': [0,-20], 'power-plant': [0,-17],
  'cinnabar-island': [-1,30], 'saffron-city': [0,-23], 'lavender-town': [0,-21],
  'fuchsia-city': [0,29], 'seafoam-islands': [15,29], 'pallet-town': [0,26],
};
const trees = [[102,84],[127,95],[148,74],[203,92],[231,105],[258,89],[281,115],[95,254],[120,264],[134,237],[150,253],[208,248],[231,257],[250,230],[284,221],[491,203],[516,187],[558,212],[590,196],[620,217],[556,379],[576,398],[602,373],[93,410],[114,434],[147,416],[224,454],[232,476],[252,462],[719,281],[739,258],[758,283],[600,504],[620,520],[580,501],[115,317],[141,331],[220,313],[243,289]];

function Terrain() {
  return <>
    <defs>
      <pattern id="water-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="var(--map-label)" strokeOpacity=".18" strokeWidth="1"/></pattern>
      <pattern id="land-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="var(--map-label)" strokeOpacity=".18" strokeWidth="1"/></pattern>
      <pattern id="grass" width="13" height="12" patternUnits="userSpaceOnUse"><path d="M3 9h2m4-6h1" stroke="var(--version-mid)" strokeOpacity=".42"/></pattern>
      <symbol id="tree" viewBox="0 0 14 18"><path d="M6 0h2v3h2v4h2v4h2v3H8v4H6v-4H0v-3h2V7h2V3h2Z" fill="var(--version-mid)"/><path d="M6 1h2v3h2v4h2v4H3V9h2V5h1Z" fill="var(--version-light)"/></symbol>
      <symbol id="mountain" viewBox="0 0 38 30"><path d="m0 30 15-27 7 11 5-8 11 24Z" fill="var(--map-shadow)"/><path d="m8 29 7-23 6 11-5-2-4 6m9 8 6-20 7 20" fill="var(--version-light)"/><path d="m11 12 4-7 5 9-4-2-2 2" fill="var(--map-land)"/></symbol>
      <symbol id="wave" viewBox="0 0 25 10"><path d="M0 7h6l4-4 4 4h11" fill="none" stroke="var(--map-shadow)" strokeWidth="1.5"/></symbol>
    </defs>
    <rect width="800" height="620" fill="var(--map-water)"/>
    <rect width="800" height="620" fill="url(#water-grid)"/>
    <path d={coastalPath} transform="translate(0 7)" fill="var(--map-shadow)" stroke="var(--map-shadow)" strokeWidth="7"/>
    <path d={coastalPath} fill="var(--map-land)" stroke="var(--map-shadow)" strokeWidth="2"/>
    <path d={coastalPath} fill="url(#land-grid)"/>
    <g fill="var(--map-terrain)">
      <path d="M0 32 89 45 116 85 173 110 246 82 322 80 378 104 397 139 352 176 304 159 261 137 220 141 170 158 109 144 50 176 0 153Z"/>
      <path d="M94 220 133 185 175 217 220 218 272 238 252 276 213 290 164 270 118 291 84 258Z"/>
      <path d="M469 171 522 161 567 178 618 174 645 202 620 235 547 236 506 216Z"/>
      <path d="M42 390 82 374 124 397 170 395 153 446 111 468 52 451Z"/>
      <path d="M532 476 589 463 639 484 628 532 570 543 527 517Z"/>
      <path d="M697 247 748 231 800 257V333L748 319 706 292Z"/>
    </g>
    <path d="M35 199h112v143H35zM472 173h171v65H472zM690 255h85v63h-85zM560 460h85v64h-85z" fill="url(#grass)"/>
    <path d="m390 0 5 36 28 47-3 36 28 19 32-4 17-21 43 1 34-14 56 3 42 24 35 7 18 23-16 36 27 29 64 7v-13l-54-11-16-15 13-33-20-30-42-9-50-30-60 1-35 14-48-2-16 17-20 4-17-10 3-30-30-51-4-35Z" fill="var(--map-water)" stroke="var(--map-shadow)" strokeWidth="1.2"/>
    <path d="M395 0l7 32 29 50-4 33 23 16 23-4 17-18 46 1 37-15 57 2 46 26 39 8 18 26-14 35 22 22 59 11" fill="none" stroke="var(--map-land)" strokeWidth="3"/>
    <g opacity=".92">
      {[[25,42,48],[58,57,40],[85,29,45],[113,48,50],[163,29,52],[197,39,56],[238,51,46],[268,69,51],[310,68,51],[290,109,53],[322,101,64],[345,114,43],[26,159,33],[19,209,38],[51,178,32],[35,251,44],[48,282,40],[670,43,39],[710,52,50],[744,65,52]].map(([x,y,w]) => <use key={x+':'+y} href="#mountain" x={x} y={y} width={w} height={w*.8}/>)}
      {trees.map(([x,y]) => <use key={x+':'+y} href="#tree" x={x} y={y} width="14" height="18"/>)}
    </g>
    <path d="m146 554 18-15 42 3 11 12-3 34-30 11-33-12Z M248 574l8-18 26-7 23 11-5 20-28 10Z M97 549l17-9 17 11-8 17-22-2Z" fill="var(--map-land)" stroke="var(--map-shadow)" strokeWidth="2"/>
    {[[39,544],[63,585],[123,578],[224,549],[322,549],[367,591],[403,566],[490,590],[533,584],[609,591],[705,567],[738,509],[763,468],[751,599]].map(([x,y]) => <use key={x} href="#wave" x={x} y={y} width="25" height="10"/>)}
    <text x="610" y="598" className="sea-label">KANTO SEA</text>
    <g transform="translate(746 48)" className="compass"><text x="0" y="-16" textAnchor="middle">N</text><path d="M0-9 6 9 0 5-6 9Z" fill="currentColor"/><path d="M0 5v16m-9-5H9" stroke="currentColor" opacity=".5"/></g>
  </>;
}

export function KantoMap({ selected, visited, version, select }: { selected: KantoLocation; visited: readonly string[]; version: GameVersion; select: (id: string) => void }) {
  const [zoom, setZoom] = useState(1);
  const [view, setView] = useState<'overview' | 'schematic' | 'illustration' | 'overworld'>('overview');
  const gym = selected.gym;
  const portrait = gym && trainerPortrait(gym.leader);
  const badgeSprite = gym && pokeredAssets.badges[gym.badge.toLowerCase()];
  const [selectedX, selectedY] = position(selected);
  const viewWidth = width / zoom;
  const viewHeight = height / zoom;
  const offsetX = Math.max(0, Math.min(width - viewWidth, selectedX - viewWidth / 2));
  const offsetY = Math.max(0, Math.min(height - viewHeight, selectedY - viewHeight / 2));
  return <section className="panel map-panel" aria-labelledby="map-title">
    <div className="section-bar"><div><Icon name="map"/><h2 id="map-title">Region map</h2></div><div className="map-view-switch" role="group" aria-label="Map view">
        <button type="button" aria-pressed={view === 'overview'} onClick={() => setView('overview')}>Overview</button>
        <button type="button" aria-pressed={view === 'schematic'} onClick={() => setView('schematic')}>Schematic</button>
        <button type="button" aria-pressed={view === 'illustration'} onClick={() => setView('illustration')}>Illustration</button>
        <button type="button" aria-pressed={view === 'overworld'} onClick={() => setView('overworld')}>Overworld</button>
      </div></div>
    <div className="blue-map-frame">
      <div className="blue-frame-header" aria-hidden="true"/>
      <div className="blue-frame-window">
    {view === 'overview' && <TownMap selected={selected} visited={visited} version={version} select={select}/>}
    {view === 'illustration' && <IllustratedMap selected={selected} visited={visited} select={select}/>}
    {view === 'overworld' && <OverworldMap selected={selected} visited={visited}/>}
    {view === 'schematic' && <>
    <div className="map-stage">
      <svg className="region-svg" viewBox="0 0 800 620" aria-label="Interactive schematic of Kanto">
        <g transform={`scale(${zoom}) translate(${-offsetX} ${-offsetY})`}>
        <Terrain/>
        {connections.map(({ from, to }) => {
          const source = locationsById.get(from)!;
          const target = locationsById.get(to)!;
          const [x1,y1] = position(source);
          const [x2,y2] = position(target);
          const route = [source, target].find(location => location.category === 'route');
          const dashed = ['digletts-cave','underground-path'].some(id => id === from || id === to);
          const line = { x1,y1,x2,y2 };
          return <g key={from+'-'+to}>
            <line {...line} className="route-under" strokeDasharray={dashed ? '4 6' : undefined}/>
            <line {...line} className={dashed ? 'route-line tunnel' : 'route-line'}/>
            {route && <line {...line} className="route-hit" aria-hidden="true" onClick={() => select(route.id)}/>}
          </g>;
        })}
        {locations.map(location => {
          const [x,y] = position(location);
          const active = selected.id === location.id;
          const isVisited = visited.includes(location.id);
          const route = location.category === 'route';
          const [dx,dy] = labelOffset[location.id] ?? (rightLabels.has(location.id) ? [15,4] : [0,-18]);
          const visible = x >= offsetX && x <= offsetX + viewWidth && y >= offsetY && y <= offsetY + viewHeight;
          return <g key={location.id} transform={`translate(${x} ${y})`} className={`marker ${location.category}${active ? ' active' : ''}`}
            role="button" aria-hidden={!visible || undefined} aria-label={isVisited ? `${location.name}, visited` : location.name} aria-pressed={active} tabIndex={visible ? 0 : -1}
            onClick={() => select(location.id)} onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(location.id); }
            }}>
            <title>{location.name}</title>
            <circle r="16" fill="transparent"/>
            <circle r={route ? 13 : 17} className="marker-ring"/>
            {route ? <><rect x="-9" y="-7" width="18" height="14" rx="2" className="marker-shape"/><text className="route-number" textAnchor="middle" y="3">{location.id.split('-')[1]}</text></>
              : location.category === 'town' ? <><rect x="-9" y="-9" width="18" height="18" rx="2" className="marker-shape"/><path d="m-5 0 5-5 5 5M-3-1v6h6v-6" className="marker-glyph"/></>
              : location.category === 'dungeon' ? <><path d="m0-10 10 10-10 10-10-10Z" className="marker-shape"/><path d="m-4 3 4-6 4 6" className="marker-glyph"/></>
              : <><circle r="8" className="marker-shape"/><path d="M0-4v8m-4-4h8" className="marker-glyph"/></>}
            {isVisited && <g className="schematic-visited" transform="translate(10 -9)" aria-hidden="true">
              <circle r="7"/><path d="m-3 0 2 2 4-4"/>
            </g>}
            {labeled.has(location.id) && <text className="map-label" x={dx} y={dy} textAnchor={dx > 10 ? 'start' : dx < -10 ? 'end' : 'middle'}>{location.name}</text>}
          </g>;
        })}
        </g>
      </svg>
      <div className="zoom-controls" aria-label="Map zoom">
        <button type="button" aria-label="Zoom in" disabled={zoom >= 2.5} onClick={() => setZoom(z => z + .5)}><Icon name="plus"/></button>
        <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(z => z - .5)}><Icon name="minus"/></button>
        <button type="button" aria-label="Reset map zoom" onClick={() => setZoom(1)}><Icon name="reset"/></button>
      </div>
    </div>
    <div className="map-legend">
      <span><i className="legend-town"/>Settlement</span><span><i className="legend-route"/>Route</span><span><i className="legend-dungeon"/>Dungeon</span><span><i className="legend-landmark"/>Landmark</span>
      <span className="zoom-label">{Math.round(zoom * 100)}%</span>
    </div>
    </>}
      </div>
      <div className="blue-frame-footer" aria-hidden="true"/>
    </div>
    <div className="map-selection" aria-live="polite">
      <div><strong>{selected.name}</strong>{gym && <small>{gym.leader} · Gym Leader</small>}<LocationMusic locationId={selected.id}/></div>
      <div className="map-selection-actions">
        {gym && portrait && <PixelArt asset={portrait} alt={`${gym.leader}’s trainer sprite`} className="trainer-portrait"/>}
        {gym && badgeSprite && <PixelArt asset={badgeSprite} scale={2} alt={`${gym.badge} Badge`} className="badge-sprite"/>}
        <a className="control" href="https://mapgenie.io/pokemon-red-blue-yellow/maps/redblue?x=-0.9204813537910752&amp;y=0.9662263460977698&amp;zoom=9.407384787327672"
          target="_blank" rel="noopener noreferrer" aria-label="Open MapGenie in a new tab">MapGenie ↗</a>
      </div>
    </div>
  </section>;
}
