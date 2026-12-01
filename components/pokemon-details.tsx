'use client';

import { useCallback, useState } from 'react';
import type { GameVersion } from '../data/kanto';
import { numberLabel, pokemonName } from '../data/pokemon';
import { loadPokemon, originalTypes, type Pokemon } from '../lib/pokeapi';
import { useResource } from '../lib/use-resource';
import { Icon } from './icons';
import { CaughtBall } from './caught-ball';
import { Modal } from './modal';
import { PixelArt } from './pixel-art';
import { pokeredAssets } from '../data/pokered-assets';

function ApiSprite({ url, alt }: { url?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) return <div className="sprite-placeholder"><Icon name="ball"/><small>Sprite unavailable</small></div>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="pixel-art" src={url} alt={alt} width="112" height="112" onError={() => setFailed(true)}/>
  );
}

function Sprite({ id, pokemon, loading, name }: { id: number; pokemon?: Pokemon; loading: boolean; name: string }) {
  const local = pokeredAssets.pokemon[id];
  const redBlue = pokemon?.sprites.versions?.['generation-i']?.['red-blue'];
  const url = redBlue?.front_transparent ?? redBlue?.front_default;
  const alt = `${name} in Pokémon Red and Blue`;
  const fallback = loading
    ? <div className="sprite-placeholder"><Icon name="ball"/></div>
    : <ApiSprite key={url} url={url} alt={alt}/>;
  return <div className="sprite">
    {local ? <PixelArt asset={local} alt={alt} scale={2} fallback={fallback}/> : fallback}
  </div>;
}

export function PokemonDetails({ id, version, caught, toggleCaught, replayCry, cryUnavailable, close }: { id: number; version: GameVersion; caught: boolean; toggleCaught: () => void; replayCry: () => void; cryUnavailable: boolean; close: () => void }) {
  const load = useCallback(() => loadPokemon(id), [id]);
  const { state, retry } = useResource(load);
  const name = pokemonName(id);
  const flavor = state.status === 'success' ? state.data.species.flavor_text_entries.find(entry => entry.language.name === 'en' && entry.version.name === version)?.flavor_text.replace(/\s+/g, ' ') : undefined;
  return <Modal title={name} eyebrow={`NATIONAL POKÉDEX · #${numberLabel(id)}`} close={close}>
    {state.status === 'loading' && <p className="status-note" role="status">Loading Pokémon data…</p>}
    {state.status === 'error' && <div className="status-note" role="alert">{state.message}<button className="control" type="button" onClick={retry}>Retry Pokémon details</button></div>}
    <div className="pokemon-overview">
        <Sprite id={id} pokemon={state.status === 'success' ? state.data.pokemon : undefined} loading={state.status === 'loading'} name={name}/>
        {state.status === 'success' && <div>
          <h3>Generation I typing</h3><p className="type-list">{originalTypes(state.data.pokemon).map(type => <span key={type}>{type}</span>)}</p>
          {!originalTypes(state.data.pokemon).length && <p className="muted">Original typing unavailable.</p>}
          <dl><div><dt>Height</dt><dd>{state.data.pokemon.height / 10} m</dd></div><div><dt>Weight</dt><dd>{state.data.pokemon.weight / 10} kg</dd></div></dl>
        </div>}
    </div>
    {state.status === 'success' && <>
      {flavor && <div className="flavor"><span className="version-tag">{version}</span><p>{flavor}</p></div>}
      <details className="modern"><summary>Current PokéAPI types and base stats</summary>
        <p className="type-list">{state.data.pokemon.types.map(({ type }) => <span key={type.name}>{type.name}</span>)}</p>
        <dl>{state.data.pokemon.stats.map(stat => <div key={stat.stat.name}><dt>{stat.stat.name.replaceAll('-', ' ')}</dt><dd>{stat.base_stat}</dd></div>)}</dl>
      </details>
    </>}
    <div className="progress-actions">
    <button className="control" type="button" onClick={replayCry}>Play cry</button>
    <button className="control primary" type="button" aria-pressed={caught} onClick={toggleCaught}>{caught ? <CaughtBall decorative/> : <Icon name="ball"/>}{caught ? 'Caught' : 'Mark caught'} in {version === 'red' ? 'Red' : 'Blue'}</button>
    </div>
    {cryUnavailable && <p className="status-note" role="status">Pokémon cry unavailable. Try playing it again.</p>}
  </Modal>;
}
