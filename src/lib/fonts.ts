import { Bricolage_Grotesque, Figtree, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  weight: ["400", "500", "600"],
  display: "swap",
});

/* Font del tabellone prezzi, ripresi dalla bozza 1 */
export const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["500", "600", "700"],
  display: "swap",
});

export const fontVariables = `${bricolage.variable} ${figtree.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`;
