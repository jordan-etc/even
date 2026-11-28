import { Oswald, Source_Sans_3 } from "next/font/google";

// Self-hosted at build time. Oswald approximates the condensed bold lettering on the packs.
export const headingFont = Oswald({ subsets: ["latin"], display: "swap", variable: "--font-heading" });
export const bodyFont = Source_Sans_3({ subsets: ["latin"], display: "swap", variable: "--font-body" });
