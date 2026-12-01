'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/icons';
import { CaughtBall } from '../components/caught-ball';
import { CaughtList } from '../components/caught-list';
import { PixelArt } from '../components/pixel-art';
import { pokeredAssets, trainerPortrait } from '../data/pokered-assets';
import { KantoMap } from '../components/kanto-map';
import { LocationDetails } from '../components/location-details';
import { PokemonDetails } from '../components/pokemon-details';
import { PrintGuide } from '../components/print-guide';
import { ProgressDialog } from '../components/progress-dialog';
import { categories, locations, locationsById, type GameVersion, type LocationCategory } from '../data/kanto';
import { matchesPokemon, numberLabel, pokedex } from '../data/pokemon';
import { emptyProgress, parseProgress, storageKey, toggleProgress, type Progress } from '../lib/progress';

const versionKey = 'kanto-atlas.version';
const defaultLocation = 'pallet-town';
const filters: { value: 'all' | LocationCategory; name: string }[] = [
  { value: 'all', name: 'All' }, { value: 'town', name: 'Towns' }, { value: 'route', name: 'Routes' },
  { value: 'dungeon', name: 'Dungeons' }, { value: 'landmark', name: 'Landmarks' },
];
const isVersion = (value: string | null): value is GameVersion => value === 'red' || value === 'blue';

export default function Atlas() {
  const [version, setVersion] = useState<GameVersion>('red');
  const [locationId, setLocationId] = useState(defaultLocation);
  const [category, setCategory] = useState<'all' | LocationCategory>('all');
  const [locationQuery, setLocationQuery] = useState('');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileList, setMobileList] = useState(false);
  const [modal, setModal] = useState<number | 'progress' | 'guide' | null>(null);
  const cryAudio = useRef<HTMLAudioElement | null>(null);
  const [cryUnavailable, setCryUnavailable] = useState(false);

  useEffect(() => () => cryAudio.current?.pause(), []);

  const playCry = (id: number) => {
    cryAudio.current?.pause();
    const audio = new Audio(`https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/legacy/${id}.ogg`);
    cryAudio.current = audio;
    audio.volume = 0.45;
    setCryUnavailable(false);
    void audio.play().catch(() => {
      if (cryAudio.current === audio) setCryUnavailable(true);
    });
  };
  const openPokemon = (id: number) => {
    playCry(id);
    setModal(id);
  };
  const [progress, setProgress] = useState(emptyProgress);
  const [storageMessage, setStorageMessage] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let fallback: GameVersion = 'red';
    const readUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const urlVersion = params.get('version');
      const location = params.get('location') ?? defaultLocation;
      setVersion(isVersion(urlVersion) ? urlVersion : fallback);
      setLocationId(locationsById.has(location) ? location : defaultLocation);
    };
    try {
      const stored = localStorage.getItem(versionKey);
      if (isVersion(stored)) fallback = stored;
      const raw = localStorage.getItem(storageKey);
      if (raw) setProgress(parseProgress(raw));
    } catch {
      setStorageMessage('Saved progress could not be read. The atlas can still track progress for this session.');
    }
    readUrl();
    setReady(true);
    window.addEventListener('popstate', readUrl);
    return () => window.removeEventListener('popstate', readUrl);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(versionKey, version); } catch { /* Version remains in the URL. */ }
    const url = new URL(window.location.href);
    if (!isVersion(url.searchParams.get('version')) || !locationsById.has(url.searchParams.get('location') ?? '')) {
      url.searchParams.set('version', version);
      url.searchParams.set('location', locationId);
      window.history.replaceState(null, '', url);
    }
  }, [ready, version, locationId]);

  const navigate = (nextId: string, nextVersion: GameVersion) => {
    if (!locationsById.has(nextId) || (nextId === locationId && nextVersion === version)) return;
    const url = new URL(window.location.href);
    url.searchParams.set('location', nextId);
    url.searchParams.set('version', nextVersion);
    window.history.pushState(null, '', url);
    setLocationId(nextId);
    setVersion(nextVersion);
  };
  const select = (id: string) => navigate(id, version);

  const update = (change: (current: Progress) => Progress) => {
    const next = change(progress);
    setProgress(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageMessage('');
    } catch { setStorageMessage('Browser storage is unavailable. Export JSON to keep a copy of your progress.'); }
  };
  const selected = locationsById.get(locationId)!;
  const record = progress[version];
  const earnedGyms = record.badges.map(id => locationsById.get(id)).filter(location => location?.gym);
  const visibleLocations = locations.filter(location => (category === 'all' || location.category === category)
    && location.name.toLowerCase().includes(locationQuery.trim().toLowerCase()));
  const term = query.trim().toLowerCase();
  const locationMatches = term ? locations.filter(location => location.name.toLowerCase().includes(term)).slice(0, 4) : [];
  const pokemonMatches = term ? pokedex.filter(pokemon => matchesPokemon(pokemon, term)).slice(0, 6) : [];
  const closeSearch = () => { setQuery(''); setSearchOpen(false); };
  return <div className={`atlas theme-${version}`}>
    <header className="masthead"><div className="masthead-inner">
      <div className="brand">
        <span className="brand-wordmark" role="img" aria-label="Pokémon"/>
        <div className="brand-icon">
          <PixelArt asset={pokeredAssets.redOverworld} alt="" scale={2} fallback={<Icon name="logo"/>}/>
        </div>
        <div><h1>KANTO ATLAS</h1><p>RED &amp; BLUE FIELD GUIDE</p></div>
      </div>
      <div className="header-tools">
        <div className="version-switch" role="group" aria-label="Game version">
          <button type="button" className="red" aria-pressed={version === 'red'} onClick={() => navigate(locationId, 'red')}><span>Red Version</span></button>
          <button type="button" className="blue" aria-pressed={version === 'blue'} onClick={() => navigate(locationId, 'blue')}><span>Blue Version</span></button>
        </div>
        <div className="global-search" onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget) && modal === null) setSearchOpen(false);
        }} onKeyDown={event => {
          if (event.key === 'Escape') {
            event.currentTarget.querySelector('input')?.focus();
            setSearchOpen(false);
          }
        }}>
          <label className="input-wrap"><Icon name="search"/><input type="search" value={query} placeholder="Search Kanto or Pokémon…" aria-label="Search Kanto or Pokémon" onFocus={() => setSearchOpen(true)} onChange={event => { setQuery(event.target.value); setSearchOpen(true); }}/></label>
          {searchOpen && term && <div className="search-results">
            {locationMatches.length > 0 && <><h2>Locations</h2>{locationMatches.map(location => <button type="button" key={location.id} onClick={() => { select(location.id); closeSearch(); }}><Icon name={location.category}/>{location.name}</button>)}</>}
            {pokemonMatches.length > 0 && <><h2>Pokédex</h2>{pokemonMatches.map(pokemon => <button type="button" key={pokemon.id} onClick={() => openPokemon(pokemon.id)}>{record.caught.includes(pokemon.id) ? <CaughtBall/> : <Icon name="ball"/>}{pokemon.name}<small>#{numberLabel(pokemon.id)}</small></button>)}</>}
            {!locationMatches.length && !pokemonMatches.length && <p role="status">No results found.</p>}
          </div>}
        </div>
        <button className="control progress-toggle" type="button" onClick={() => setModal('progress')}><Icon name="flag"/>Progress <span>{record.badges.length}/8</span></button>
      </div>
    </div></header>
    <main className="workspace">
      <div className="workspace-heading"><div><span className="eyebrow"><i/> KANTO REGION</span><h2>Explore Kanto</h2></div><p>ORIGINAL RED / BLUE</p></div>
      <div className="atlas-grid">
        <aside className="panel location-list" aria-labelledby="list-title">
          <div className="section-bar"><div><Icon name="list"/><h2 id="list-title">Locations</h2></div><span className="list-count">{locations.length}</span></div>
          <button type="button" className="mobile-list-toggle control" aria-expanded={mobileList} aria-controls="location-list-body" onClick={() => setMobileList(open => !open)}><Icon name="list"/>{mobileList ? 'Hide locations' : 'Browse locations'} <Icon name="down"/></button>
          <div className={`location-list-body${mobileList ? ' expanded' : ''}`} id="location-list-body">
            <div className="list-tools"><label className="input-wrap"><Icon name="search"/><input value={locationQuery} type="search" placeholder="Find a location…" aria-label="Find a location" onChange={event => setLocationQuery(event.target.value)}/></label>
              <div className="filters" aria-label="Location categories">{filters.map(filter => <button type="button" key={filter.value} aria-pressed={filter.value === category} onClick={() => setCategory(filter.value)}>{filter.name}</button>)}</div>
            </div>
            <ul className="location-items">{visibleLocations.map(location => <li key={location.id}>
              <button type="button" aria-current={location.id === locationId ? 'location' : undefined} onClick={() => select(location.id)}>
                <span className={`list-icon ${location.category}`}><Icon name={location.category}/></span><span><b>{location.name}</b><small>{categories[location.category]}</small></span>
                {record.visited.includes(location.id) ? <Icon className="list-end" name="check" aria-label="Visited" aria-hidden={false}/> : <Icon className="list-end" name="chevron"/>}
              </button>
            </li>)}</ul>
            {!visibleLocations.length && <p className="list-empty" role="status">No matching locations.</p>}
          </div>
        </aside>
        <KantoMap selected={selected} visited={record.visited} version={version} select={select}/>
        <LocationDetails key={selected.id} location={selected} version={version} progress={record} ready={ready}
          visit={() => update(current => toggleProgress(current, version, { kind: 'visited', id: selected.id }))}
          badge={() => update(current => toggleProgress(current, version, { kind: 'badges', id: selected.id }))}
          select={select} openPokemon={openPokemon}/>
      </div>
      <section className="panel earned-badges" aria-labelledby="earned-badges-title">
        <div className="group-title">
          <Icon name="landmark"/><h3 id="earned-badges-title">Earned Badges</h3>
          <span className="list-count" aria-label={`${earnedGyms.length} of 8 badges earned`}>{earnedGyms.length}/8</span>
          <span className="version-tag">{version}</span>
        </div>
        {earnedGyms.length ? <ul className="earned-badge-list">
          {earnedGyms.map(location => {
            if (!location?.gym) return null;
            const { badge, leader } = location.gym;
            const sprite = pokeredAssets.badges[badge.toLowerCase()];
            const portrait = trainerPortrait(leader);
            return <li key={location.id}>
              <div className="earned-badge-art">
                {portrait && <PixelArt asset={portrait} alt="" className="trainer-portrait"/>}
                {sprite && <PixelArt asset={sprite} alt="" scale={2} className="badge-sprite"/>}
              </div>
              <div><strong>{badge} Badge</strong><small>{leader} · {location.name}</small></div>
            </li>;
          })}
        </ul> : <p className="status-note">No badges earned in this version yet.</p>}
      </section>
      <CaughtList panel caught={record.caught} version={version} openPokemon={openPokemon}/>
    </main>
    <footer><div><span>KANTO ATLAS</span> <span>Unofficial fan project</span></div><div className="footer-sources"><span>Pokémon data from <a href="https://pokeapi.co/">PokéAPI</a></span><button type="button" onClick={() => setModal('guide')}>Print guide</button></div></footer>
    {typeof modal === 'number' && <PokemonDetails id={modal} replayCry={() => playCry(modal)} cryUnavailable={cryUnavailable} version={version} caught={record.caught.includes(modal)}
      toggleCaught={() => update(current => toggleProgress(current, version, { kind: 'caught', id: modal }))}
      close={() => setModal(null)}/>}
    {modal === 'guide' && <PrintGuide locationId={selected.id} close={() => setModal(null)}/>}
    {modal === 'progress' && <ProgressDialog progress={progress} version={version} openPokemon={openPokemon} storageMessage={storageMessage} update={update} close={() => setModal(null)}/>}
  </div>;
}
