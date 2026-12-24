import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Note Udaana — wedding mini element',
  description: 'A playable note udaana (shower the notes!) React component for wedding pages.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
