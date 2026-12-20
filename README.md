# SaveGrid 365

A zero-cost, offline-first 365-number savings challenge tracker.

## Core rule

Each piggy bank has exactly 365 numbers: **1 through 365**.

- Pick any unused number.
- Save that amount somewhere outside the app.
- Record it in SaveGrid.
- That number becomes locked for that piggy bank.
- Every piggy bank has its own independent 1–365 board.
- Completing all numbers equals **₹66,795**.

The app does **not** move money, connect to banks, or process payments.

## Included features

- Multiple named piggy banks
- Independent 1–365 grids
- Duplicate-number prevention
- Save entry with date
- Dashboard statistics
- Progress bar and remaining amount
- Saving history
- Remove/edit mistake by deleting an entry
- Lucky/random unused number
- Saving streak
- Average saving
- Search history
- Light/dark theme
- Local browser persistence
- JSON backup/export and restore/import
- Responsive mobile + desktop UI
- PWA install support
- Offline service worker
- No backend required

## Run locally

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

For a production build:

```bash
npm run build
npm run preview
```

## Data

Data is stored in the browser's localStorage. Clearing browser/site data can remove it, so use the built-in **Export** backup occasionally.

## Future

Custom challenge sizes, cloud sync/login, reminders, and more advanced analytics can be added later. The current version intentionally stays fixed at 365.
