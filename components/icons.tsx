import type { SVGProps } from 'react';
const paths = {
  logo: 'M3 11 11 3h10v10l-8 8H3z M7 16l6-7 4 4 M7 16h10',
  search: 'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  flag: 'M5 22V3m0 1c6-5 9 5 15 0v11c-6 5-9-5-15 0',
  pin: 'M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 1 1 14 0z M12 7v4m-2-2h4',
  map: 'm2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15m8-12v15',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  reset: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  town: 'm3 11 9-8 9 8M6 10v10h12V10m-8 10v-6h4v6',
  route: 'M3 6h13l4 4-4 4H3z M8 14v7m0-18v3',
  dungeon: 'm2 20 7-13 3 5 3-8 7 16z M9 20l3-5 3 5',
  landmark: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  chevron: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  check: 'm4 12 5 5L20 6',
  close: 'm5 5 14 14M19 5 5 19',
  ball: 'M2 12h7m6 0h7m0 0a10 10 0 1 1-20 0 10 10 0 0 1 20 0zm-7 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  list: 'M7 5h14M7 12h14M7 19h14M3 5h1M3 12h1M3 19h1',
} as const;
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name]} /></svg>;
}
