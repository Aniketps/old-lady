import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Old Lady Path Game - Precision Puzzle Challenge',
  description:
    'Test your precision and skill in this challenging puzzle game. Draw a continuous path connecting the old lady to numbered points in order without touching other points or crossing lines.',
  keywords: [
    'puzzle game',
    'precision game',
    'drawing game',
    'browser game',
    'path game',
    'skill game',
  ],
  authors: [{ name: 'Old Lady Path Game' }],
  openGraph: {
    title: 'Old Lady Path Game - Precision Puzzle Challenge',
    description:
      'Test your precision and skill in this challenging puzzle game. Draw a continuous path connecting points in order.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Old Lady Path Game - Precision Puzzle Challenge',
    description:
      'Test your precision and skill in this challenging puzzle game.',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

