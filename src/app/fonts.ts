import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
// Used for small data labels only, so it does not compete with the headline for bandwidth.
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", preload: false });

export const fontVariables = [display.variable, sans.variable, mono.variable].join(" ");
