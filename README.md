# Plump Scorekeeper

Plump Scorekeeper is a small offline-first Progressive Web App for keeping score in the card game Plump.

The app is designed for one scorekeeper device at the table. It stores the current game locally in the browser, supports English and Swedish text, and can be hosted as static files.

## Features

- Set up players and choose the round sequence.
- Record bids and tricks for each round.
- Calculate round scores and running totals with the family rule: exact bid gets a trailing zero, otherwise the score is the tricks taken.
- Review the latest round, scoreboard, and round history.
- Resume an unfinished game from local browser storage.
- Reset or delete saved game data after confirmation.
- Installable PWA metadata and offline asset caching through Vite PWA.

## Local development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Run the test suite:

```bash
npm test
```

Build the production bundle:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Static deployment

The app has no backend. After `npm run build`, deploy the generated `dist/` directory to any static host that supports single-page apps and service workers.

Recommended checks before publishing:

1. Serve the built `dist/` output over HTTPS, or use `localhost` for local testing.
2. Open the app and create a new game.
3. Complete at least three rounds and confirm totals.
4. Refresh during bidding and during result entry to confirm local restore.
5. Finish the game and start a new one after confirmation.
6. Test with a Swedish browser language and with an English fallback.
7. Open the installed/offline version and confirm the app reloads.
8. Check small and large screen layouts.

## Data storage

The current game is saved in `localStorage` on the device running the browser. Clearing site data or using the in-app delete action removes the saved game.

## Localization

The app selects Swedish when the browser language starts with `sv`; otherwise it uses English.

## Icons and PWA metadata

The app includes SVG and PNG icons under `public/icons/`. PWA manifest values are defined in `src/pwa/pwaMetadata.ts` and wired into `vite.config.ts`.

## Agent workflow

This repository includes an agent delivery team package. See `AGENTS.md` and `docs/agent-delivery-runbook.md` for one-step implementation rules, review expectations, and ChatGPT zip workflow guidance.
