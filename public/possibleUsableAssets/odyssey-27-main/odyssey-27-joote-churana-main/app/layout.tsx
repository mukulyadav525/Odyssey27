import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Joote Churana — wedding mini element',
  description: 'A playable joote churana (shoe-stealing) React component for wedding pages.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
