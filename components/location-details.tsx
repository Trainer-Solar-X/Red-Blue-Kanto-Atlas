'use client';

import { useCallback } from 'react';
import { categories, locationsById, type EncounterArea, type GameVersion, type KantoLocation } from '../data/kanto';
import { numberLabel, pokemonName } from '../data/pokemon';
import { loadEncounters } from '../lib/pokeapi';
import type { VersionProgress } from '../lib/progress';
import { useResource } from '../lib/use-resource';
import { Icon } from './icons';
import { CaughtBall } from './caught-ball';
import { PixelArt } from './pixel-art';
import { pokeredAssets, trainerPortrait } from '../data/pokered-assets';

const pretty = (value: string) => value.replaceAll('-', ' ');
const level = (min: number, max: number) => min === max ? min : `${min}–${max}`;
const methodLabels: Record<string, string> = { walk: 'Walking', surf: 'Surfing', static: 'Stationary', pokeflute: 'Poké Flute' };

function WildEncounters({ areas, version, caught, openPokemon }: { areas: EncounterArea[]; version: GameVersion; caught: number[]; openPokemon: (id: number) => void }) {
  const load = useCallback(() => loadEncounters(areas, version), [areas, version]);
  const { state, retry } = useResource(load);
  if (state.status === 'loading') return <p className="status-note" role="status">Loading {version} encounters…</p>;
  if (state.status === 'error') return <div className="status-note" role="alert">{state.message}<button type="button" className="control" onClick={retry}>Retry encounters</button></div>;
  if (!state.data.some(area => area.groups.length)) return <p className="status-note">No wild encounters in {version === 'red' ? 'Red' : 'Blue'}.</p>;
  return <div className="encounters" aria-live="polite">
    {state.data.map(({ area, groups }) => <div key={area.id}>
      {areas.length > 1 && <h4>{area.name}</h4>}
      {!groups.length && <p className="status-note">No wild encounters in this area.</p>}
      {groups.map(group => <details key={JSON.stringify([group.method, group.conditions])} className="encounter-group" open={group.method === 'walk' || group.method === 'old-rod'}>
        <summary><span>{methodLabels[group.method] ?? pretty(group.method)}{group.conditions.length > 0 && <small> · {group.conditions.map(pretty).join(', ')}</small>}</span><span className="method-count">{group.species.length}</span></summary>
        {group.species.map(({ id, slots }) => {
          const sprite = pokeredAssets.pokemon[id];
          return <div key={id} className="encounter-species">
            <button type="button" onClick={() => openPokemon(id)}>
              <b className="pokemon-row-name">
                {pokemonName(id)}{caught.includes(id) && <CaughtBall/>}
              </b>
              <span className="encounter-preview">
                {sprite && <span className="pokemon-thumbnail"><PixelArt asset={sprite} alt=""/></span>}
                <span className="encounter-level">Lv. {level(Math.min(...slots.map(slot => slot.min_level)), Math.max(...slots.map(slot => slot.max_level)))}</span>
              </span>
            </button>
            <details className="slots"><summary>Encounter slots</summary>
              <ul>{slots.map((slot, index) => <li key={index}>Level {level(slot.min_level, slot.max_level)}{slot.chance != null && ` · ${slot.chance}% slot chance`}</li>)}</ul>
            </details>
          </div>;
        })}
      </details>)}
    </div>)}
  </div>;
}

export function LocationDetails({ location, version, progress, ready, visit, badge, select, openPokemon }: {
  location: KantoLocation; version: GameVersion; progress: VersionProgress; ready: boolean; visit: () => void;
  badge: () => void; select: (id: string) => void; openPokemon: (id: number) => void;
}) {
  const portrait = location.gym && trainerPortrait(location.gym.leader);
  const badgeSprite = location.gym && pokeredAssets.badges[location.gym.badge.toLowerCase()];
  const visited = progress.visited.includes(location.id);
  const earned = progress.badges.includes(location.id);
  return <article className="panel details-panel" aria-labelledby="location-title">
    <div className="section-bar"><div><Icon name="pin"/><h2>Location details</h2></div></div>
    <div className="details-scroll">
      <div className="location-intro">
        <span className="location-type"><Icon name={location.category}/>{categories[location.category]}</span>
        <h3 id="location-title" tabIndex={-1}>{location.name}</h3>
        <p>{location.description}</p>
        {location.notes?.[version] && <p>{location.notes[version]}</p>}
        <button className="control visit-button" type="button" aria-pressed={visited} onClick={visit}><Icon name={visited ? 'check' : 'flag'}/>{visited ? 'Visited' : 'Mark visited'}</button>
      </div>
      {location.gym && <section className="detail-section">
        <div className="group-title"><Icon name="landmark"/><h3>Gym challenge</h3></div>
        <div className="gym-card">
          <div className="gym-heading">
            <div className="gym-leader"><b>{location.gym.leader}</b><small>{location.gym.type} specialist</small>
              <span className="badge-label">{location.gym.badge} Badge{badgeSprite && <PixelArt asset={badgeSprite} alt="" className="badge-sprite"/>}</span></div>
            {portrait && <PixelArt asset={portrait} alt={`${location.gym.leader}’s Red and Blue trainer portrait`} className="trainer-portrait"/>}
          </div>
          <ul>{location.gym.team.map(({ speciesId, level }, index) => <li key={index}><button type="button" onClick={() => openPokemon(speciesId)}><span className="pokemon-row-name"><small>#{numberLabel(speciesId)}</small> {pokemonName(speciesId)}{progress.caught.includes(speciesId) && <CaughtBall/>}</span><span>Lv. {level} <Icon name="chevron"/></span></button></li>)}</ul>
          <button className="control" type="button" aria-pressed={earned} onClick={badge}><Icon name={earned ? 'check' : 'landmark'}/>{earned ? 'Badge earned' : 'Mark badge earned'}</button>
        </div>
      </section>}
      {location.landmarks.length > 0 && <section className="detail-section">
        <div className="group-title"><Icon name="landmark"/><h3>Landmarks</h3></div>
        <ul className="landmark-list">{location.landmarks.map(landmark => <li key={landmark.name}><b>{landmark.name}</b><small>{landmark.description}</small></li>)}</ul>
      </section>}
      <section className="detail-section">
        <div className="group-title"><PixelArt asset={pokeredAssets.nestIcon} alt="" scale={2} fallback={<Icon name="ball"/>}/><h3>Wild encounters</h3><span className="version-tag">{version}</span></div>
        {location.areas === null ? <p className="status-note">Data not yet available.</p> : location.areas.length ? (ready ? <WildEncounters areas={location.areas} version={version} caught={progress.caught} openPokemon={openPokemon}/> : <p className="status-note" role="status">Loading encounters…</p>) : <p className="status-note">No wild encounters in this location.</p>}
        {location.encounterGaps?.map(gap => <p className="status-note gap-note" key={gap}>{gap} · Data not yet available.</p>)}
      </section>
      <section className="detail-section">
        <div className="group-title"><Icon name="route"/><h3>Connected locations</h3></div>
        <div className="connected-links">{location.connections.map(id => <a key={id} className="control"
          href={`?location=${id}&version=${version}`} onClick={event => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            select(id);
            requestAnimationFrame(() => document.getElementById('location-title')?.focus());
          }}>{locationsById.get(id)?.name}<Icon name="chevron"/></a>)}</div>
      </section>
    </div>
  </article>;
}
