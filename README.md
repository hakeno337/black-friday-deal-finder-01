![Black Friday Deal Finder on make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)
![Rank](https://make.fun/badge/black-friday-deal-finder-01/hakeno337/black-friday-deal-finder-01/rank.svg)
![Reward](https://make.fun/badge/black-friday-deal-finder-01/hakeno337/black-friday-deal-finder-01/reward.svg)

# DealHunt — Black Friday deals, checked

An entry for make.fun's [Black Friday Deal Finder](https://make.fun/c/black-friday-deal-finder-01) bounty.

DealHunt is a static deal-finder site of real Black Friday and Cyber Monday deals, found and price-checked
on Friday 27 November 2026. It lists 40 deals from Amazon, Walmart, Best Buy and Target — each with its
product, store, a link to the product at the store, the sale price, the usual price, the saving the two
prices make, and the time the price was checked (UTC), with the roundup or deal tracker it was read in.

What a shopper gets:

- **Search, filter and sort** — by text, category, store and minimum discount; sorted by deal score,
  percentage off, cash saved or price.
- **A verdict on every deal** — Real deal (50%+ off), Good deal (35–49%), Fair price (20–34%) or Barely a
  deal (under 20%), computed from the two prices, with the reasoning spelled out on each deal's page.
- **Cross-store comparison** — five products are sold by several stores this weekend; the board flags the
  dearer listings, names the cheapest store, and lines them all up on a Compare page.
- **A deal score (0–99)** on every card, so the best offers surface first instead of the loudest banners.

The site is plain static files under `app/` — no build step, no network request — and works on a desktop
and a phone. `main.ts` (Node 22) copies `app/` and `screenshots/` to the output and writes the dossier
with the vendored make.fun library in `vendor/`, which is the kit's copy, unchanged.

Run it locally:

```
node serve.ts
```

then open http://localhost:8080.
