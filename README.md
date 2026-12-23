# Trading App

A simulated stock trading web app for 10 Indian stocks. It runs entirely in the browser: there is no backend, and a mock market-data feed generates the live prices. No real money or real market data is involved.

> **Status:** all five features are built and deployed.

| | Link |
| --- | --- |
| Live app | https://grow-trade-silk.vercel.app/market |
| Walkthrough video | https://drive.google.com/file/d/1cE_Haui6pYuKeEsOG11vknniP6U7w7aB/view?usp=drive_link |

## Features

| Feature | Page | Description |
| --- | --- | --- |
| Watchlists | `/watchlists` | Create, rename and delete multiple watchlists. Add, remove and reorder stocks by drag or keyboard. Changes sync across browser tabs. |
| Live prices | `/market` | Last traded price, change and change % for all 10 stocks, with a green or red flash on each update. The tick rate can be set from 1 to 500 per second. |
| Buy/Sell ticket | side panel, `/orders` | Simulated market orders, checked against the wallet balance (Buy) or quantity held (Sell). Order history and confirmation pages. |
| Holdings | `/holdings` | Live profit and loss per stock and for the whole portfolio, sortable by P&L, symbol or current value. |
| Price alerts | `/alerts` | A toast when a price crosses a target, above or below. Each alert fires once, then moves to a Triggered list. |

Watchlists, wallet balance, orders, holdings and alerts persist across page reloads.

**Stocks:** RELIANCE, TCS, INFY, HDFCBANK, ICICIBANK, SBIN, ITC, LT, BHARTIARTL, AXISBANK

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19 and TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Zustand](https://github.com/pmndrs/zustand) for state
- [dnd-kit](https://dndkit.com) for drag and drop
- [Sonner](https://sonner.emilkowal.ski) for notifications
- [Vitest](https://vitest.dev) for tests

## Getting started

### Prerequisites

- Node.js 24 (the version is pinned in `.nvmrc`)
- npm

### Run locally

```bash
git clone https://github.com/backbencherjigyasoo/trading-app.git
cd trading-app
nvm use        # optional, if you use nvm
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build (run `build` first) |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate route types and check TypeScript |
| `npm test` | Run tests |

## Architecture

Feature-based folders with a pure domain layer, Zustand stores and a Web Worker price feed. See [architecture.md](architecture.md) for the pages, data flow and folder structure.

```
src/
  app/          routes
  features/     UI, one folder per feature
  market/       stock list, feed (Web Worker), price store, tick bus
  domain/       money, order, portfolio, holdings, watchlist and alert rules (no React)
  stores/       persisted Zustand stores
  components/   shared UI
```

## Design decisions

- **One price source.** A single mock feed supplies every screen, so a stock shows the same price everywhere. It runs in a Web Worker so the UI thread stays free.
- **Money as integer paise.** Prices and balances are whole numbers, which avoids floating-point drift. Partial sells remove cost proportionally with BigInt.
- **Targeted re-renders.** Each price cell subscribes only to the value it displays, so a tick re-renders only the cells that changed.
- **Batched screen updates, unbatched alerts.** The screen updates at most once per frame, but alerts check every tick, so a quick crossing is never missed.
- **Pure rules, thin stores.** Order, holdings, watchlist and alert rules are plain functions with unit tests. The stores only call them.
- **Safe persistence.** Saved data is validated on load. Damaged data is ignored instead of crashing, and screens show "—" or "Loading…" until saved data is ready, never made-up values.
- **Multi-tab safe.** Stores re-read saved data before changing it and listen for changes from other tabs, so tabs do not overwrite each other.
- **Alerts fire once.** An alert is marked triggered as it fires, and the saved data is re-checked first, so it does not repeat on reload.
- **Non-modal ticket.** The Buy/Sell panel does not block the page, so you can switch pages while it is open.

## Testing

- `npm test` runs 170 unit tests: money, order rules, holdings, watchlists, alerts, tick bus and the stores.
- The UI was also checked in a real Chrome browser: ticket flow, persistence, damaged saved data, 500 ticks per second with 60 fps, and alert behaviour.

## Known limitations

- Each browser tab runs its own feed, so prices can differ between tabs. An alert fires, and shows its toast, only in the tab whose price crosses first. The other tab shows it as Triggered. Sharing one feed between tabs is a possible next step.
- Only market orders are supported, at the current price.
- There is no backend or login: the wallet starts at a fixed balance and everything is stored in the browser.
