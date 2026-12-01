'use client';

import { useId, useState } from 'react';
import type { GameVersion } from '../data/kanto';
import { matchesPokemon, numberLabel, pokedex } from '../data/pokemon';
import { CaughtBall } from './caught-ball';
import { Icon } from './icons';
import { PixelArt } from './pixel-art';
import { pokeredAssets } from '../data/pokered-assets';

export function CaughtList({ caught, version, openPokemon, panel = false }: {
  caught: number[]; version: GameVersion; openPokemon: (id: number) => void; panel?: boolean;
}) {
  const titleId = useId();
  const [query, setQuery] = useState('');
  const matches = pokedex.filter(pokemon => caught.includes(pokemon.id) && matchesPokemon(pokemon, query));
  return <section className={panel ? "panel caught-list caught-panel" : "caught-list"} aria-labelledby={titleId}>
      <div className="group-title"><CaughtBall decorative/><h3 id={titleId}>Caught Pokémon</h3><span className="version-tag">{version}</span></div>
      <label className="input-wrap"><Icon name="search"/><input type="search" aria-label="Find caught Pokémon"
        placeholder="Search by name or Pokédex number…" value={query} onChange={event => setQuery(event.target.value)}/></label>
      {matches.length ? <ul>{matches.map(pokemon => {
        const sprite = pokeredAssets.pokemon[pokemon.id];
        return <li key={pokemon.id}>
          <button type="button" onClick={() => openPokemon(pokemon.id)}>
            <span className="pokemon-thumbnail">{sprite && <PixelArt asset={sprite} alt="" fallback={<CaughtBall decorative/>}/>}</span>
            <CaughtBall decorative/><span>{pokemon.name}</span><small>#{numberLabel(pokemon.id)}</small><Icon name="chevron"/>
          </button>
        </li>;
      })}</ul> : <p className="status-note" role="status">{caught.length ? 'No caught Pokémon match your search.' : 'No Pokémon caught in this version yet.'}</p>}
    </section>;
}
