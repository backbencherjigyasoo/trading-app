# Trading App

A simulated stock trading web app for 10 Indian stocks. It runs entirely in the browser: there is no backend, and a mock market-data feed generates the live prices. No real money or real market data is involved.

> **Status:** in development. Live prices, watchlists, the Buy/Sell ticket, order history and holdings work; price alerts are not built yet.

## Planned features

| Feature | Description |
| --- | --- |
| Watchlists | Create, rename and delete multiple watchlists. Add, remove and reorder stocks by drag or keyboard. Changes sync across browser tabs. |
| Live prices | Last traded price, change and change % for all 10 stocks, with a green or red flash on each update. |
| Buy/Sell ticket | Simulated market orders, checked against the wallet balance (Buy) or quantity held (Sell). Includes order history. |
| Holdings | Live profit and loss per stock and for the whole portfolio, sortable by P&L, symbol or current value. |
| Price alerts | A notification when a price crosses a target, above or below. |

Watchlists, wallet balance, orders, holdings and alerts will persist across page reloads.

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

## Design decisions

These guide the implementation:

- **One price source.** A single mock feed supplies every screen, so a stock shows the same price everywhere.
- **Money as integer paise.** Prices and balances are whole numbers, which avoids floating-point drift.
- **Targeted re-renders.** Each price cell subscribes only to the value it displays.
