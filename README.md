# Fretfind

Guitar tabs & chords web app with a Gruvbox dark theme. Search songs via Songsterr’s public JSON API (guitar tracks only), render Fretfind-authored practice tabs with real fret numbers, browse full guitar chord fingerings from `@tombatossals/chords-db`, and save favorites with Cursor app identity + Postgres.

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

Local auth is simulated via `cursor/identity.dev.ts` (not a real signed-in user). Saved tabs use in-memory PGlite when `DATABASE_URL` is unset.

## Data sources

- **Search / song metadata:** `https://www.songsterr.com/api/songs` and `/api/song/{id}` (keyless public JSON; non-commercial use). No Ultimate Guitar scraping. No Songsterr GP/revision notation download.
- **Practice tabs:** Fretfind-authored ASCII/pro-style tabs built from song metadata + open chord fingerings (real fret numbers on string lines — not blank canvases).
- **Chord fingerings:** `@tombatossals/chords-db` (open MIT guitar chord database, thousands of voicings).
- **Demo fallback:** original Fretfind practice sheets in `src/lib/demo-tabs.ts` when the live API is unavailable or `FRETFIND_FORCE_MOCK=1`.

Scope is **guitar only**. Full interactive GP playback remains on Songsterr.

## Brand

Official wordmark: `public/brand/fretfind-logo.png` (Lincoln’s concept-01 — cream “Fretfind” with orange curved stem on the second f). Used in the top-right nav home control and hero brand slot.

App icon (icon-05-final): six-string grid + orange slash — transparent Chrome favicon (`public/icons/favicon-*.png`, `src/app/icon.svg`) and Gruvbox `#282828` PWA/apple-touch icons under `public/icons/`.

## Publish

Configured for Cursor `publish-app` with `cursor-app.json` (`database: postgres`), migrations, and app identity helpers under `cursor/`.
