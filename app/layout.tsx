import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const bodyFont = Inter({ variable: "--font-inter", subsets: ["latin"] });
const interfaceFont = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const monoFont = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
const displayFont = Bebas_Neue({ variable: "--font-bebas", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "ReadyRoom — Competitive CODM Community",
  description: "Find scrims, discover tournaments, and connect with active clans.",
};

export default function RootLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${interfaceFont.variable} ${monoFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}{modal}</body>
    </html>
  );
}
