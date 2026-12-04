import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Syne } from "next/font/google";
import { SiteNav } from "@/components/SiteNav";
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
  title: "Fretfind — guitar & bass tabs",
  description:
    "Search guitar and bass tabs and chords, view practice sheets with diagrams, and save favorites.",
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
    <html lang="en">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}
      >
        <SiteNav viewerName={viewerName} />
        <main>{children}</main>
        <footer className="mx-auto mt-16 max-w-6xl border-t border-[var(--border)] px-4 py-8 text-xs text-[var(--fg-dim)]">
          <p>
            Fretfind is an independent guitar &amp; bass practice app. Not
            affiliated with Ultimate Guitar or Songsterr. Search uses Songsterr’s
            public song API (guitar/bass tracks only) when available; chord
            fingerings from the open <code>@tombatossals/chords-db</code> guitar
            database.
          </p>
        </footer>
      </body>
    </html>
  );
}
