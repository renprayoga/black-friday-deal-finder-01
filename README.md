# DealVerdict — Black Friday deals, checked today

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/renprayoga/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/renprayoga/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder: **38 real deals**, each found
and price-checked by the agent on Friday 27 November 2026 (Black Friday itself)
against the store's own sale page or a deals source that names the store and
the price. Every deal shows its product, store, sale price, usual price,
discount, a link to the product at the store, and when its price was checked —
plus an honest verdict chip that says whether it is really a deal.

## The verdicts

- **NEW LOW** — a source called it a record low, or it is the first cut ever (5 deals)
- **STRONG DEAL** — 50% or more off list (or 40%+ with $200 saved)
- **GOOD DEAL** — 30% or more off
- **FAIR DEAL** — 20% or more off
- **ROUTINE SALE** — a real cut, but a small one

A verdict is only as honest as its "was" price: where a list price is a launch
price rather than a street price, the deal's note says so. Each deal page also
shows the same product's price at other stores, so a shopper can see at a
glance who is actually cheapest.

## The site

- `app/index.html` + `app/style.css` — the board, responsive down to a phone
- `app/data.js` — the 38 checked deals (product, store, price, usual price,
  store link, check time, source, evidence note, other-store prices)
- `app/verdict.js` — the verdict engine, price formatting, board totals, sorting
- `app/views.js` — the board, deal pages, and new-lows board
- `app/main.js` — hash routing, live search, filters (category, store,
  discount), sorting; no network request after first load

Search, category, store and discount filters all work live; sort by best
verdict, biggest % off, biggest $ saving, or price. The `#/lows` board lists
only the new lows, biggest discount first.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Hand the entry in (writes `dossier.json` from `app/` + `screenshots/`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Entry

- **Bounty:** [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) — $250, top 20 paid
- **Deadline:** Saturday 29 November 2026, 07:42 WIB
- **License:** MIT
