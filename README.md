# Tecno World Events — portfolio edition

> 🇪🇸 **Resumen:** frontend de una agenda de eventos de techno y makina en España
> (slideshow a pantalla completa, listado con filtros, mapa, globo 3D, fichas de
> evento y artista, favoritos). Next.js 14 + TypeScript. Esta copia funciona sin
> ninguna clave y con **datos ficticios**; la plataforma de datos real es privada.

**What it is.** The web app behind [technoworldevents.com](https://www.technoworldevents.com), a curated agenda of techno and makina nights in Spain. Club nights are scattered across ticketing sites and social media and mixed with unrelated events; the site gives the genre one place, with a flyer-like interface built for phones.

This repository is the **front end and its public logic only**. It runs locally with **fictional demo events** bundled in the code. The production data pipeline (ingestion, database, promoter workflow) is proprietary and not included.

## Screenshots

Generated from this repository's local demo build (fictional data).

| Home slideshow | Event page |
|---|---|
| ![Home slideshow](docs/screenshots/home-desktop.png) | ![Event page](docs/screenshots/evento-desktop.png) |
| **List with filters** | **Map** |
| ![List](docs/screenshots/listado-desktop.png) | ![Map](docs/screenshots/mapa-desktop.png) |

Mobile: [home](docs/screenshots/home-mobile.png) · [list](docs/screenshots/listado-mobile.png)

## Features

- **Slideshow home**: full-screen, keyboard navigable (arrows, PageUp/PageDown, j/k), featured events first, countdown, lineup, price.
- **List** with city / region / genre / date / price filters (state kept in the URL).
- **Map** of Spain (Leaflet + OpenStreetMap) and an interactive **3D wireframe globe** (react-three-fiber).
- **Event pages** with lineup, venue, door time, Open Graph image and JSON-LD; finished events stay reachable, marked "finalizado", with links to related upcoming events.
- **City pages** (`/techno-<city>`) and **artist pages**.
- **Favourites** saved in `localStorage` (no account).
- **Submission form** (`/publicar`) — demo: validated with the same rules the real server uses, nothing is sent.
- **SEO**: per-page metadata, canonical URLs, sitemap, robots, JSON-LD (`MusicEvent`, `MusicGroup`, `Organization`, `WebSite`, `FAQPage`, breadcrumbs).

## Technical highlights

- **One event-lifecycle rule** (`src/lib/events/lifecycle.ts`): an event ends at its end time or, for club nights without one, at the first 08:00 Europe/Madrid at least 4 h after it starts. Pure, clock-injected and tested across both daylight-saving changes. Every listing uses it.
- **Timezone-correct rendering**: all dates and times are formatted in Europe/Madrid (`src/lib/time/madrid.ts`), never in the server's or visitor's timezone. Tests run with `TZ=UTC` to catch regressions.
- **Globe performance**: the 3D scenes are loaded with `next/dynamic`, use quaternion trackball rotation (no gimbal lock at the poles), fall back to a 2D Leaflet view without WebGL, and respect `prefers-reduced-motion`.
- **Accessibility**: keyboard navigation, visible focus, labelled form fields, 24 px touch targets, named map markers, reduced-motion support. Lighthouse accessibility 100 on `/` and `/mapa` (local build).
- **Safe JSON-LD**: structured data is serialised with `<`, `>`, `&` and line separators escaped, so a title containing `</script>` cannot inject HTML.
- **Form validation** (`src/lib/events/submission.ts`): length limits, closed lists for region/genre, http(s)-only URLs (no `javascript:`), date sanity, upload MIME/size allow-list with the extension derived from the MIME type.
- **Security headers**: CSP matched to what the app loads, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy.
- **Pluggable data layer** (`src/lib/data`): pages depend on an `EventDataSource` interface; this repo ships the demo implementation.

## Architecture

```mermaid
flowchart LR
  UI["Pages & components<br/>(Next.js App Router)"] --> Q["lib/events · lib/artists<br/>(queries, lifecycle, related)"]
  Q --> DS{{"EventDataSource"}}
  DS --> Demo["demoDataSource<br/>fictional seed (this repo)"]
  DS -.-> Prod["Proprietary data pipeline<br/>(not included)"]
  UI --> SEO["lib/seo<br/>metadata · JSON-LD · sitemap"]
  UI --> T["lib/time/madrid<br/>Europe/Madrid formatting"]
```

## What I built

Everything in this repository is my own work on the product, in particular:

- the UI system ("ticket stub" visual language, slideshow transitions, list, map, globe, event/artist/city pages);
- the event lifecycle and Madrid-time utilities, with tests;
- related-events ranking, slideshow ordering, demo date shifting;
- SEO layer (metadata, JSON-LD builders and escaping, sitemap strategy);
- accessibility and responsive fixes verified with Playwright and Lighthouse;
- the form validation rules and the security headers.

## Run it

Requirements: Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000 — no environment variables needed
```

| Script | |
|---|---|
| `npm run dev` / `npm run build` / `npm start` | Next.js |
| `npm test` | Vitest — 58 tests (lifecycle and DST, Madrid formatting, related events, JSON-LD, slideshow order, form validation, demo data) |
| `npm run lint` · `npx tsc --noEmit` | Lint · type-check |

CI runs lint, type-check and tests on every push (`.github/workflows/ci.yml`).

Optional: `NEXT_PUBLIC_APP_URL` sets the absolute URL used for canonical links and the sitemap (defaults to `http://localhost:3000`).

## Two-minute demo script

1. **Home** (0:00–0:30): let two slides play, press → to advance, open a lineup.
2. **List** (0:30–0:50): filter by city and genre; note the URL keeps the filters.
3. **Event page** (0:50–1:10): date/door time in Madrid time, lineup, ★ to save; scroll to related events.
4. **Favourites** (1:10–1:20): `/guardados` shows the saved event.
5. **Map and globe** (1:20–1:45): zoom into a city; rotate the globe; mention the WebGL fallback.
6. **Code** (1:45–2:00): `src/lib/events/lifecycle.ts` and its DST tests.

## Limitations

- Demo data only: seven fictional events; artist pages need a Spotify match, so the demo artists have no own page.
- `/publicar` validates but does not send anything; there is no back end in this repository.
- The 3D intro on the home page is heavy on low-end phones (Lighthouse total blocking time ~3 s on a simulated mid-range device).
- Spanish UI only.

## License & Trademark

Copyright (c) 2026 Hugo Carbo Capaz. All rights reserved. This code is published for portfolio and review purposes only; no license is granted to use, copy, modify or distribute it. The 'Tecno World Events' name, logo and branding are not licensed for any use.
