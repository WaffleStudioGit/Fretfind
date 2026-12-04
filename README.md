# Fretfind

Guitar tabs & chords web app with a Gruvbox dark theme. Search songs via Songsterr’s public JSON API, browse full guitar chord fingerings from `@tombatossals/chords-db`, and save favorites with Cursor app identity + Postgres.

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

Local auth is simulated via `cursor/identity.dev.ts` (not a real signed-in user). Saved tabs use in-memory PGlite when `DATABASE_URL` is unset.

## Data sources

- **Search / song metadata:** `https://www.songsterr.com/api/songs` and `/api/song/{id}` (keyless public JSON; non-commercial use). No Ultimate Guitar HTML/private API scraping.
- **Chord fingerings:** `@tombatossals/chords-db` (open MIT guitar chord database, thousands of voicings).
- **Demo fallback:** original Fretfind practice sheets in `src/lib/demo-tabs.ts` when the live API is unavailable or `FRETFIND_FORCE_MOCK=1`.

Songsterr results show metadata + a Fretfind-authored practice sheet (not a scraped note-for-note transcription). Full interactive GP playback remains on Songsterr.

## Brand

Logo slot is reserved in the UI (`data-brand-slot="logo"`). Drop concepts under the project store `media/logo-concepts/` — do not treat placeholder SVG as final art until Lincoln picks one.

## Publish

Configured for Cursor `publish-app` with `cursor-app.json` (`database: postgres`), migrations, and app identity helpers under `cursor/`.
