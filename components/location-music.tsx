'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { locationTracks } from '../data/location-music';

export function LocationMusic({ locationId }: { locationId: string }) {
  const track = locationTracks.get(locationId);
  const audio = useRef<HTMLAudioElement>(null);
  const pendingPlay = useRef(0);
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);

  const play = useCallback((player: HTMLAudioElement) => {
    const request = ++pendingPlay.current;
    setFailed(false);
    void player.play().catch(() => {
      if (request !== pendingPlay.current) return;
      setEnabled(false);
      setFailed(true);
    });
  }, []);

  const src = track?.src;
  useEffect(() => {
    const player = audio.current;
    if (enabled && player && src && player.getAttribute('src') !== src) {
      player.src = src;
      play(player);
    }
  }, [enabled, play, src]);

  if (!track) return null;
  const toggle = () => {
    const player = audio.current;
    if (!player) return;
    if (enabled) {
      pendingPlay.current++;
      player.pause();
      setEnabled(false);
      return;
    }
    if (player.getAttribute('src') !== track.src) player.src = track.src;
    player.volume = 0.25;
    setEnabled(true);
    play(player);
  };

  return <div className="location-music">
    <audio ref={audio} preload="none" loop />
    <button type="button" className="control" onClick={toggle}>{enabled ? 'Pause music' : 'Play music'}</button>
    <small>{track.title}</small>
    {failed && <span role="status">Music unavailable. Try again.</span>}
  </div>;
}
