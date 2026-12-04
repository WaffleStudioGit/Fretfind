import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Syne } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
import { ThemeScript } from "@/components/ThemeScript";
import { getIdentity } from "../../cursor/identity";
import { headers } from "next/headers";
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

export const metadata: Metadata = {
  title: "Fretfind — guitar tabs",
  description:
    "Search guitar tabs and chords, view practice tabs with real fret numbers and diagrams, and save favorites.",
  applicationName: "Fretfind",
  manifest: "/manifest.webmanifest",
  themeColor: "#282828",
  icons: {
    icon: [
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/fretfind-icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-transparent-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Fretfind",
    statusBarStyle: "black-translucent",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const h = await headers();
  const identity = await getIdentity(h);
  const viewerName = identity.verified ? identity.name || identity.email : null;

  return (
    <html lang="en" data-theme="gruvbox-dark" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}
      >
        <SiteNav viewerName={viewerName} />
        <main>{children}</main>
        <footer className="mx-auto mt-16 max-w-6xl border-t border-[var(--border)] px-4 py-8 text-xs text-[var(--fg-dim)]">
          <p>
            Fretfind is an independent guitar practice app. Not affiliated with
            Ultimate Guitar or Songsterr. Search uses Songsterr’s public song API
            (guitar tracks only) when available; practice tabs are Fretfind-authored
            from metadata + open chord fingerings (
            <code>@tombatossals/chords-db</code>).
          </p>
        </footer>
      </body>
    </html>
  );
}
