'use client';

import { useState, type ReactNode } from 'react';
import type { PokeredAsset } from '../data/pokered-assets';
import { withBasePath } from '../lib/base-path';

export function PixelArt({ asset, alt, scale = 1, fallback, className = '' }: {
  asset: PokeredAsset; alt: string; scale?: number; fallback?: ReactNode; className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState('');
  if (failedSrc === asset.src) return fallback ?? null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`pixel-art ${className}`} src={withBasePath(asset.src)} alt={alt} width={asset.width * scale}
      height={asset.height * scale} onError={() => setFailedSrc(asset.src)}/>
  );
}
