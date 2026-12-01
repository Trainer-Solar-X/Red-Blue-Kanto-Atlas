import type { GameVersion } from './kanto';
import manifest from './pokered-assets.generated.json';

export interface PokeredAsset {
  src: string;
  width: number;
  height: number;
  sourcePaths: readonly string[];
  conversion: string;
}

interface PokeredManifest {
  sourceCommit: string;
  textFrame: PokeredAsset;
  badges: Readonly<Record<string, PokeredAsset | undefined>>;
  trainers: Readonly<Record<string, PokeredAsset | undefined>>;
  pokemon: Readonly<Record<number, PokeredAsset | undefined>>;
  townMap: PokeredAsset;
  townMapThemes: Readonly<Record<GameVersion, PokeredAsset>>;
  redOverworld: PokeredAsset;
  nestIcon: PokeredAsset;
  caughtBall: PokeredAsset;
  townMapPoints: Readonly<Record<string, readonly number[] | undefined>>;
  townMapPointSource: string;
}

export const pokeredAssets: PokeredManifest = manifest;

export function trainerPortrait(leader: string) {
  return pokeredAssets.trainers[leader.toLowerCase().replace(/\.\s+/, '-')];
}
