# Cabasta — agent guide

## Next.js

This is **not** the Next.js you know from training data. This project uses **Next.js 16** with breaking API and file-structure changes. Before writing or changing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` and follow deprecation notices there.

Common patterns in this repo:

- App Router under `app/`
- Server Components by default; `"use client"` only where needed (map, explorer state)
- `searchParams` and `params` are **Promises** — always `await` them in page/layout handlers
- Pages that hit the DB use `export const dynamic = "force-dynamic"`

## What this app does

Cabasta imports **active BOE property auctions** (inmuebles) from [subastas.boe.es](https://subastas.boe.es), stores them in PostgreSQL, and exposes a map + list UI with filters. The UI reads from the database only; it does not scrape BOE at request time.

**Single data source today:** BOE portal (HTML scrape in `lib/boe/`). No official BOE API exists.

## Architecture

```
lib/boe/          Scrape + parse + normalize + sync pipeline
lib/properties.ts DB queries, filters, serialization
lib/coordinates.ts Geocoding fallbacks, MapProperty, viewport bounds
lib/auction.ts    Expiry helpers, date formatting
lib/home-url.ts   List/map navigation query strings
prisma/           Schema, migrations, seed
app/page.tsx      Map view (default) vs list view (?view=grid)
components/       UI; PropertyMap + PropertyExplorer are client-side Leaflet
```

**Sync entry points**

| Path / script | Purpose |
| --- | --- |
| `npm run sync:boe:daily` | Full sync + reconcile + expired cleanup (~1000+ listings) |
| `npm run sync:boe` | Incremental sync (few pages) |
| `GET /api/cron/sync-boe` | Production cron (requires `Authorization: Bearer $CRON_SECRET`) |
| `POST /api/sync-boe` | Manual incremental sync (no auth in dev) |

Production cron: `vercel.json` → daily 06:00 UTC. Route `maxDuration` is 300s; full sync may exceed that on Vercel.

## Environment

Copy `.env.example` → `.env`. **Never commit `.env`.**

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL |
| `CRON_SECRET` | Production | Random string; Vercel Cron sends it as Bearer token |

Optional: `SYNC_*` tuning vars (see `scripts/sync-boe.ts`).

After schema changes: `npx prisma migrate deploy` for production, `npm run db:migrate` locally.

## UI conventions (preserve unless asked to change)

- **Language:** UI copy is **Spanish** (es-ES dates/prices via `Intl`).
- **Map view (default):** Hybrid layout — sidebar list + map. Sidebar list is filtered by **map viewport bounds**. Type filter auto-applies; no province filter on map view.
- **List view:** `/?view=grid` — compact rows, province filter available, scroll inside `main`.
- **Header:** Property count next to Mapa/Lista toggle; map view shows `X de Y` when zoomed in (`MapViewShell` + `onVisibleCountChange`).
- **Detail:** Map uses overlay (`PropertyDetailOverlay`); list uses `/property/[id]`. Back link from detail respects `view=grid` via `lib/home-url.ts`.
- **Images:** BOE does not provide photos. Use `PropertyTypeVisual` / Lucide icons, not placeholders expecting real images.
- **Status:** Do not show generic “Activa” pills; use `AuctionDaysPill` for days remaining.
- **Expired listings:** Removed during sync (`lib/boe/sync.ts`, `lib/auction.ts`), not filtered only in UI.

## Map / Leaflet gotchas

- **`PropertyMap.tsx`** uses `leaflet.markercluster` for performance (1000+ pins). Do not render unclustered markers at country zoom.
- **Scroll leak:** Leaflet panes can inflate document height. Root layout uses `overflow: hidden` on `html`/`body`; map pages use `fixed inset-0` shells. Keep `.leaflet-container { overflow: hidden }` in `globals.css`.
- **Popups:** Price pills use `popupAnchor` on the div icon so the bubble sits **above** the pin. Pin click pans with vertical offset (`MARKER_PAN_OFFSET_Y`) so popups are not clipped.
- **Pin click:** Pan to marker (with offset), open popup, sync sidebar via `onSelect`. Do not pan/zoom the map on pin click beyond that.
- **Coordinates:** Many listings only have province-center fallbacks (`lib/coordinates.ts`); `approximate` / `accuracy` flags exist for UI messaging.

## Code style

- TypeScript strict; prefer existing helpers over new one-off utilities.
- Tailwind CSS 4 (`@import "tailwindcss"` in `globals.css`).
- Minimize scope — match surrounding patterns, avoid over-abstraction.
- Prisma client: `lib/db/prisma.ts` singleton.
- Property filters: `parsePropertyFilters` + URL search params (`type`, `province`, `minPrice`, `maxPrice`, `view`).

## Commands

```bash
npm run dev              # Dev server
npm run build            # Production build (run before considering a task done)
npm run db:migrate       # Local Prisma migrate dev
npm run db:seed          # 4 sample SEED-* listings
npm run sync:boe:daily   # Full BOE import (slow, needs network)
```

## Do not

- Commit secrets (`.env`, connection strings, `CRON_SECRET` values).
- Add unrelated refactors when fixing a focused bug.
- Assume Idealista/BOE provide listing images.
- Re-enable full-page document scroll on map view without fixing Leaflet overflow.
- Use `prisma migrate dev` against production — use `migrate deploy`.
