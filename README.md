# CRISPR Design Studio

A dark, production-style genome engineering platform built with Next.js 16 for CRISPR/gRNA triage, local specificity-aware ranking, saved-run comparison, and structured scientific learning.

## Highlights

- Split-screen CRISPR analysis workspace
- Monospace sequence editor with PAM and invalid-character highlighting
- Server-backed guide ranking API
- Sortable guide table with filtering, export, copy, and compare controls
- Educational routes for CRISPR overview, gRNA design, off-target effects, editing mechanisms, and applications
- Saved analyses and compare mode using browser-local persistence for zero-config deployment compatibility
- Dark biotech UI with responsive layout and local visual assets

## Tech stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- TypeScript
- Playwright available for local browser checks

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Validation used

```bash
npm run lint
npm run build
```

## Notes

- Guide scores are heuristic and operate on the submitted fragment, not a full genome-wide reference index.
- Saved runs are stored in `localStorage` so the app remains deployable without adding infrastructure.
