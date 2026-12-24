import { IBM_Plex_Sans, Bebas_Neue } from 'next/font/google';

/**
 * Font configurations for the application.
 *
 * Typography System - "Midnight Industrial":
 * - Body: IBM Plex Sans (technical refinement)
 * - Accent: Bebas Neue (industrial impact)
 *
 * The variables are set on <html> and mapped to the `font-sans` and
 * `font-accent` theme fonts in globals.css (`@theme inline`).
 */

const ibmPlexSans = IBM_Plex_Sans({
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-sans',
  subsets: ['latin'],
  display: 'swap',
  preload: true,
});

const bebasNeue = Bebas_Neue({
  weight: '400',
  variable: '--font-bebas-neue',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

/**
 * Font variable classes for the <html> element.
 */
export const fontVariables = `${ibmPlexSans.variable} ${bebasNeue.variable}`;
