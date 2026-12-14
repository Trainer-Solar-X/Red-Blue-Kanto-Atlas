'use client';

import Image from 'next/image';
import { guideEntries } from '../data/print-guide';
import { Modal } from './modal';
import { withBasePath } from '../lib/base-path';

export function PrintGuide({ locationId, close }: { locationId: string; close: () => void }) {
  const entry = guideEntries[locationId];
  return <Modal title="Print guide" eyebrow="REFERENCE" close={close}>
    <div className="guide-overview">
      <Image src={withBasePath("/guide/nintendo-players-guide-cover.jpg")} alt="Cover of the Pokémon Official Nintendo Player’s Guide" width={94} height={117} unoptimized/>
      <div>
        <p><strong>Pokémon Official Nintendo Player’s Guide</strong></p>
        <p className="muted">Nintendo of America, 1998</p>
        <p>Page numbers refer to the printed guide.</p>
      </div>
    </div>
    <dl className="guide-pages">
      {entry && <div><dt>{entry.topic}</dt><dd>{entry.pages}</dd></div>}
      <div><dt>Region map</dt><dd>3</dd></div>
      <div><dt>Red and Blue differences</dt><dd>7</dd></div>
      <div><dt>Fishing reference</dt><dd>54</dd></div>
      <div><dt>Pokémon locator</dt><dd>103</dd></div>
    </dl>
  </Modal>;
}
