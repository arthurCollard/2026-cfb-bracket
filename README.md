# 2026 CFP Team Builder

React app for the 2026–27 College Football Playoff: an ESPN-style bracket, side-by-side team comparisons, and Madden-style depth-chart lineups for all 12 teams.

Live site: https://arthurcollard.github.io/2026-cfb-bracket/

## Data
- Depth charts: Ourlads · Rosters, 2026 player stats and team stats with national ranks: ESPN · Star ratings: 247Sports (Dec 6, 2026)
- All-conference honors: official All-ACC and All-Big 12; USA TODAY All-SEC and All-Big Ten until the official teams are released
- Raw data lives in `src/data/*.txt` and is parsed at startup (`src/lib/data.js`)

## Player OVR (`src/lib/rating.js`)
Talent (247 rating) blended with 2026 production percentile across all 12 teams (talent weight 60% FR → 30% SR/GR), small depth-role and experience adjustments that never penalize starters or juniors and up, then an honors boost (1st +2%, 2nd +1.5%, 3rd +1%, award +1%; doubled for players without stats). Range 60–99. A user-set OVR overrides it.

## Code layout
- `src/lib/` — pure logic: parsing, layout, ratings, stats, bracket, storage (unit tested)
- `src/state.js` — reducer for every user action, with undo snapshots
- `src/components/` — Bracket, Compare, Lineup (rail, tabs, board, cards), Drawer (depth chart, edit form, roster), Tooltip
- Saved state uses the same `localStorage` key and shape as the original single-file site, so existing picks and lineups carry over

## Scripts
```bash
npm install
npm run dev        # local dev server
npm test           # Vitest unit + component tests
npm run build      # production build to dist/
npm run e2e        # build preview + Cypress end-to-end tests
```

CI (`.github/workflows/ci.yml`) runs the unit tests and Cypress on every push, then deploys `dist/` to GitHub Pages from `main`.
