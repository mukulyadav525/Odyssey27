import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dhol — wedding mini element',
  description: 'A playable dhol React component for wedding pages.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
