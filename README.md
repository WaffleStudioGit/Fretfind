# Fretfind

Guitar tabs & chords web app with a Gruvbox dark theme. Search songs via Songsterr’s public JSON API (guitar tracks only), render Fretfind-authored practice tabs with real fret numbers, browse full guitar chord fingerings from `@tombatossals/chords-db`, and save favorites in the browser (localStorage). Optional email/username + password accounts sync saves to MySQL/MariaDB via PHP on static hosts (InfinityFree).

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

Local Cursor `publish-app` auth is simulated via `cursor/identity.dev.ts` when that path is used. For the static + PHP FTP deploy, accounts are optional: copy `public/api/config.example.php` → `htdocs/api/config.local.php`, fill InfinityFree MySQL host/user/pass/name, and import `migrations/schema-mysql.sql` (also at `api/schema-mysql.sql` after deploy). Without DB config, search/practice/chords/themes and localStorage saves keep working.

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

- **Static FTP (live):** `npm run build` → upload `out/` to InfinityFree `htdocs`. PHP under `api/` handles Songsterr proxy + optional auth/saved-tabs.
- **Cursor publish-app:** `cursor-app.json` (`database: postgres`), Postgres migrations, and app identity helpers under `cursor/` remain available for that path.
