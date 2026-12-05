import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Syne } from "next/font/google";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Providers } from "@/components/Providers";
import { PwaRegister } from "@/components/PwaRegister";
import { SiteNav } from "@/components/SiteNav";
import { ThemeScript } from "@/components/ThemeScript";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const body = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const viewport: Viewport = {
  themeColor: "#282828",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Fretfind — guitar tabs",
  description:
    "Search guitar tabs and chords, view practice tabs with real fret numbers and diagrams, and save favorites.",
  applicationName: "Fretfind",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/v2/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/v2/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/fretfind-ff.svg", type: "image/svg+xml" },
      { url: "/icons/v2/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/v2/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/v2/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Fretfind",
    // Translucent status bar + viewport-fit=cover; .site-header pads with safe-area-inset-top
    statusBarStyle: "black-translucent",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "mobile-web-app-capable": "yes",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="gruvbox-dark" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}
      >
        <Providers>
          <SiteNav />
          <main className="app-main">{children}</main>
          <footer className="app-footer shell mt-16 border-t border-[var(--border)] py-8 text-xs text-[var(--fg-dim)] print:hidden">
            <p className="shell-prose">
              Fretfind — solo guitar practice. Songsterr metadata via PHP proxy;
              tabs authored from open chord fingerings. Optional account sync
              available. Practice pack: tuner, follow-playhead, speed trainer,
              setlists, share URLs, stage mode, lefty diagrams, notes, PWA.
              Press <kbd>?</kbd> for shortcuts.
            </p>
          </footer>
          <MobileBottomNav />
          <PwaRegister />
        </Providers>
      </body>
    </html>
  );
}
