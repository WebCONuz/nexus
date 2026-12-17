import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

// `subsets` lists what is preloaded. ʻ and ʼ are part of `latin`. The browser fetches the others,
// such as `latin-ext`, by itself when a page has one of their letters.
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  // Used for small data labels only, so it does not compete with the headline for bandwidth.
  preload: false,
  // JetBrains Mono has no ʻ. The size-adjusted Arial that Next.js adds would draw it, in place of
  // Space Grotesk, which globals.css puts next in the list.
  adjustFontFallback: false,
});

export const fontVariables = [display.variable, sans.variable, mono.variable].join(" ");
