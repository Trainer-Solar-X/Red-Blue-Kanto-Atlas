'use client';

import { useState } from 'react';
import { locations, type GameVersion } from '../data/kanto';
import { emptyProgress, mergeProgress, parseProgress, type Progress } from '../lib/progress';
import { Modal } from './modal';
import { CaughtList } from './caught-list';

export function ProgressDialog({ progress, version, openPokemon, update, close, storageMessage }: {
  progress: Progress; version: GameVersion; openPokemon: (id: number) => void; update: (change: (current: Progress) => Progress) => void; close: () => void; storageMessage: string;
}) {
  const [pending, setPending] = useState<Progress>();
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kanto-atlas-progress.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <Modal title="Your progress" eyebrow="TRAINER LOG" close={close}>
    <p className="muted">Progress is saved in this browser. Red and Blue have separate records.</p>
    {storageMessage && <p role="alert" className="status-note">{storageMessage}</p>}
    <div className="progress-versions">{(['red', 'blue'] as GameVersion[]).map(version => <section key={version} className="gym-card">
      <h3><span className={`version-tag ${version}`}>{version}</span></h3>
      <dl><div><dt>Locations visited</dt><dd>{progress[version].visited.length} / {locations.length}</dd></div>
        <div><dt>Badges earned</dt><dd>{progress[version].badges.length} / 8</dd></div><div><dt>Pokémon caught</dt><dd>{progress[version].caught.length} / 151</dd></div></dl>
    </section>)}</div>
    <CaughtList caught={progress[version].caught} version={version} openPokemon={openPokemon}/>
    <div className="progress-actions"><button className="control" type="button" onClick={exportFile}>Export JSON</button>
      <label className="control file-control">Import JSON<input type="file" accept=".json,application/json" onChange={async event => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;
        setConfirmReset(false);
        setPending(undefined);
        setMessage('');
        try { setPending(parseProgress(await file.text())); }
        catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to read this file.'); }
      }}/></label>
      <button className="control danger" type="button" onClick={() => { setPending(undefined); setMessage(''); setConfirmReset(true); }}>Reset progress</button></div>
    {pending && <div className="status-note">
      <p>Merge combines records for both versions. Replace overwrites both versions.</p>
      <div className="progress-actions">
        <button className="control" type="button" onClick={() => { update(current => mergeProgress(current, pending)); setPending(undefined); setMessage('Progress merged.'); }}>Merge</button>
        <button className="control danger" type="button" onClick={() => { update(() => pending); setPending(undefined); setMessage('Progress replaced.'); }}>Replace</button>
        <button className="control" type="button" onClick={() => setPending(undefined)}>Cancel</button>
      </div>
    </div>}
    {confirmReset && <div className="status-note">
      <p>Reset all Red and Blue progress?</p>
      <div className="progress-actions"><button className="control danger" type="button" onClick={() => { update(emptyProgress); setConfirmReset(false); setMessage('Progress reset.'); }}>Confirm reset</button><button type="button" className="control" onClick={() => setConfirmReset(false)}>Cancel</button></div>
    </div>}
    {message && <p role="status" className="status-note">{message}</p>}
  </Modal>;
}
