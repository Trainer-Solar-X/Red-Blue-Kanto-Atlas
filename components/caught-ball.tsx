import { pokeredAssets } from '../data/pokered-assets';
import { PixelArt } from './pixel-art';

export function CaughtBall({ decorative = false }: { decorative?: boolean }) {
  return <PixelArt asset={pokeredAssets.caughtBall} scale={2} className="caught-ball"
    alt={decorative ? '' : 'Caught'} fallback={decorative ? undefined : <small>Caught</small>}/>;
}
