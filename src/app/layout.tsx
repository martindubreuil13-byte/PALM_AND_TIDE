import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

// The optical-size axis keeps Bodoni's hairlines sturdy at small sizes.
const display = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  title: "Palm & Tide Boutique Resort · Koh Samui (a MINDRA showcase)",
  description: "A quieter kind of luxury. A fictional boutique resort, created by MINDRA as a hospitality design showcase.",
  // A fictional property with generated photography should not surface in search.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#243B32" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body>
        <noscript>
          <style>{"[data-motion]{transform:none!important;clip-path:none!important}"}</style>
        </noscript>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
