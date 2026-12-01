import type { Metadata } from 'next';
import '@fontsource-variable/space-grotesk';
import '@fontsource/press-start-2p';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kanto Atlas · Red & Blue Field Guide',
  description: 'Explore the Kanto region, look up original Red and Blue encounters, and track your badges and Pokédex.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
