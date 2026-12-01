'use client';

import { useEffect, useState } from 'react';

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

export function useResource<T>(load: () => Promise<T>) {
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{ attempt: number; load: () => Promise<T>; state: ResourceState<T> }>();
  useEffect(() => {
    let active = true;
    load().then(
      data => { if (active) setResult({ attempt, load, state: { status: 'success', data } }); },
      (error: unknown) => {
        if (active) setResult({ attempt, load, state: { status: 'error', message: error instanceof Error ? error.message : 'Unable to load data.' } });
      },
    );
    return () => { active = false; };
  }, [attempt, load]);
  const state: ResourceState<T> = result?.attempt === attempt && result.load === load ? result.state : { status: 'loading' };
  return { state, retry: () => retry(value => value + 1) };
}
