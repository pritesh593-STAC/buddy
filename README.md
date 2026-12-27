# AI Coding Journey

A self-paced AI engineering roadmap with 13 chapters and 246 checkable topics.
Built with Next.js, TypeScript, Tailwind CSS, and Lucide icons.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000.

## Production and verification

```sh
npm run lint
npm run build
npm start
```

Browser regression tests run against the production build on port 3100:

```sh
npx playwright install chromium
npm run test:e2e
```

Tests cover checkbox and keyboard interaction, saved-progress recovery, refresh
persistence, search, filters, reset confirmation, theme persistence, mobile layout,
and the timetable's daily reset.

## Progress and privacy

Progress, theme, and timetable sessions are stored in the visitor's LocalStorage.
Each browser has its own progress. No accounts or server database are required.
Data is specific to the site's address and browser, and does not sync across devices.

The existing `agentpath-*` storage keys are retained. The tracker also recovers
completed-topic IDs saved with the incorrect `topic-` prefix by earlier versions.

## Curriculum

Edit `src/lib/curriculum.ts` to add or update topics. Keep existing IDs stable
when editing titles or reordering topics so saved progress continues to work.

Reusable UI components live in `src/components/`; persistence and date handling
are in `src/lib/` and `src/hooks/`.
