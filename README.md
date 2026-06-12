# Cabasta

Discover Spanish public property auctions from the BOE (Boletín Oficial del Estado).

Spain’s official auction portal lists hundreds of active property subastas — foreclosures, tax seizures, and other public sales — but finding them on [subastas.boe.es](https://subastas.boe.es) is slow and easy to miss. Cabasta pulls those listings into a searchable database and shows them on an interactive map or in a compact list, with filters for property type, province, and price. Zoom the map to see what’s in your area, open a listing for key details, and jump straight to the official BOE page when you’re ready to bid.

![Cabasta map view](docs/cabasta_screenshot.png)

## Stack

- Next.js 16 (App Router)
- TypeScript, Tailwind CSS 4
- Prisma 6 + PostgreSQL (Neon)
- Leaflet for the map view

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Required variables:

- `DATABASE_URL` — Neon PostgreSQL connection string
- `CRON_SECRET` — random string used to protect the daily sync cron route in production

### 3. Set up the database

```bash
npm run db:migrate
npm run db:seed
```

### 4. Import BOE listings (optional)

```bash
npm run sync:boe:daily
```

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed sample data |
| `npm run sync:boe` | Incremental BOE sync |
| `npm run sync:boe:daily` | Full sync with reconcile |

## Deploying (Vercel)

1. Connect this repository to Vercel.
2. Set `DATABASE_URL` and `CRON_SECRET` in the project environment variables.
3. Deploy — `postinstall` runs `prisma generate` automatically.
4. Run migrations against your production database after the first deploy.

The daily sync runs via Vercel Cron at 06:00 UTC (`/api/cron/sync-boe`).

## Project structure

- `app/` — pages and API routes
- `components/` — UI (map explorer, filters, detail overlay)
- `lib/boe/` — BOE scraping and sync pipeline
- `lib/coordinates.ts` — map coordinates and viewport helpers
- `prisma/` — schema, migrations, seed data
