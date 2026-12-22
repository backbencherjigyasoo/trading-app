# Architecture

Frontend-only trading simulator built with Next.js (App Router) and TypeScript. This is the plan; it is updated as features are built.

## Pages

| Path | Page | Feature |
| --- | --- | --- |
| `/` | Redirects to `/market` | |
| `/market` | Live prices for all 10 stocks | Live prices |
| `/watchlists` | Manage watchlists and their stocks | Watchlist |
| `/holdings` | Owned stocks with live P&L | Holdings |
| `/orders` | Order history, newest first | Buy/Sell ticket |
| `/orders/[id]` | Order confirmation | Buy/Sell ticket |
| `/alerts` | Create, list and delete alerts | Price alerts |

- The **Buy/Sell ticket** is a side panel, not a page. It opens from a watchlist or holdings row.
- The **root layout** holds the top bar (wallet balance, navigation), the price feed, the ticket and the notifications.

## Data flow

```
Stock list -> Mock feed (Web Worker) -> Price store -> Screens
                      |
                      +-> Alert engine -> Notification

Ticket -> Order rules -> Saved stores -> localStorage -> Other tabs
```

## Folder structure

```
src/
  app/          # routes
  features/     # components and hooks, one folder per feature
  market/       # stock list, feed, price store
  domain/       # money, order, portfolio and alert rules (no React)
  stores/       # persisted Zustand stores
  components/   # shared UI
```

## Key decisions

- One mock feed is the only source of prices.
- Money is stored as whole paise (integers).
- Each price cell subscribes only to its own value.
- The screen updates at most once per frame; alerts check every tick.
- Saved data lives in `localStorage` and syncs across tabs.
- Each tab runs its own feed. Sharing one feed across tabs is a possible next step.

## Build steps

- [x] Project setup
- [x] Money helpers and tests
- [x] Stock list, mock feed and price store
- [x] Market page
- [x] Order rules and tests, Buy/Sell ticket, order history
- [x] Holdings
- [x] Watchlists
- [x] Price alerts
- [ ] Edge cases, load testing, README and deployment
- [ ] Walkthrough video
