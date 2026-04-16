//=============================================================================
// RootLayout — Global HTML wrapper for the application
//
// Sets up the <html> and <body> tags with:
//   • Google Fonts: Syne (uppercase titles) + Space Grotesk (body) via next/font
//   • Global CSS import (custom styles)
//   • Dark background and white text defaults
//   • Hidden overflow to prevent native scroll (Lenis handles it)
//   • SEO metadata (title + description)
//=============================================================================

//-- Imports ------------------------------------------------------------------
import type { Metadata } from 'next';
import { Space_Grotesk, Syne } from 'next/font/google';
import '@/styles/globals.scss';

//-- Fonts (self-hosted, no external requests) --------------------------------
const syne = Syne({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

//-- Metadata -----------------------------------------------------------------
export const metadata: Metadata = {
  title: 'AETHER — Immersive 3D Experience',
  description:
    'Scroll through four chapters of procedurally generated 3D worlds. A journey through digital consciousness built with WebGL.',
  metadataBase: new URL('https://aether-experience.com'),
  openGraph: {
    title: 'AETHER',
    description: 'A journey through digital consciousness',
    siteName: 'AETHER',
    type: 'website',
    locale: 'en_US',
  },
  robots: { index: true, follow: true },
  keywords: [
    'three.js',
    'react',
    'nextjs',
    'webgl',
    '3d',
    'elemental',
  ],
  authors: [{ name: 'TheLeon' }],
  icons: {
    icon: [{ url: '/image/logo-opaque.svg', type: 'image/svg+xml' }],
    apple: '/image/logo-opaque.svg',
  },
};

//-- Component ----------------------------------------------------------------
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${spaceGrotesk.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
