# Bundle Builder

A four-step security system builder with a live review panel, built from the
[Figma design](https://www.figma.com/design/JYf61etQVqeseX7oY5alGz/Frontend-Test-Figma?node-id=68-8088)
in React, TypeScript and Vite. A small Laravel API serves the catalog.

## Run it

Needs Node 22.12 or newer. The API also needs PHP 8.3 or newer and Composer.

**Frontend and API together**

```sh
npm install
composer install --working-dir=backend
npm run dev:full   # app on http://localhost:5173, API on http://localhost:8001
```

**Frontend only, without PHP**

```sh
npm install
npm run dev
```

The app then uses its own copy of the same JSON. Vite logs a proxy error for `/api/bundle`, which is
expected. The API needs no database and no `.env` file.

**Checks**

```sh
npm test         # frontend unit and interaction tests
npm run lint
npm run build    # type-check and production build in dist/
npm run preview  # serve the build
composer test --working-dir=backend
```

## How it fits together

| Path | What it holds |
| --- | --- |
| `src/data/bundle.json` | Steps, products, prices (in cents), shipping, financing and the starting selections |
| `src/lib/bundle.ts` | State reducer, pricing and everything derived from the selections |
| `src/lib/api.ts` | Loads the catalog from the API, or from the local copy |
| `src/lib/storage.ts` | Saving and restoring in `localStorage` |
| `src/components/` | Accordion step, product card, color chips, stepper, review panel |
| `backend/` | Laravel API with one endpoint, `GET /api/bundle` |

The state is one map of quantities keyed by `product:variant`, plus the chosen colors and the open
step. Cards, review lines, counters and totals are all calculated from that map, so they cannot
drift apart.

**Saving** happens only when the shopper clicks the link. It stores quantities, chosen colors and
the open step. On load the saved data is checked against the catalog, so a corrupt entry or a
removed product falls back safely.

## Decisions

- **One catalog file.** Laravel serves `src/data/bundle.json`, the same file the frontend falls back to,
  so the two cannot disagree. Edit it and reload to see the change. `BUNDLE_PATH` points the API at
  another file, and `API_URL` points Vite at another API.
- **A thin API.** It only reads the catalog, so I removed the parts of Laravel it does not use, such as
  the database, views and mail. Saving stays in `localStorage`, as the brief suggests.
- **Cam Pan v3 price.** The design shows $34.98 on the card but $47.98 for two in the review, and
  $187.89 only adds up with the second figure. I modelled it as volume pricing: from two units, in
  any mix of colors, each costs $23.99 (was $28.99). It lives in `volumePricing` in the JSON, so it
  is easy to remove if the design has a typo.
- **Desktop reference.** I matched Frame 1735. The designer's comment calls Frame 1736 a suggested
  tablet layout, so I used its split review panel as a guide between 700 and 1243px.
- **Phone.** The mobile frame shows every step collapsed. I kept step 1 open, as the brief asks.
- **Font.** The design uses Gilroy, which is commercial, so it is not in this repo. Urbanist stands
  in, scaled to match Gilroy's text widths. An installed copy of Gilroy is used automatically.
- **Minus button at 1.** The design mutes it on the card when one unit is selected. I kept that look,
  but it still works, so the shopper can remove the last unit.
- **Colors in the review.** A line names its color only when it is not the default or when several
  colors of the product are selected. The starting state therefore matches the design.
- **Steps 2 to 4.** The design does not show them open. They reuse the product card with the items
  already in the review panel, and I wrote their short descriptions.
- **Sense Hub.** It is marked as required, so its quantity is locked at one.
- **Totals.** As in the design, the total includes the first month of the plan, and the savings
  leave out the free shipping.
- **Financing.** The design gives only "$19.19/mo". Ten months at 4.6% APR reproduces it, and both
  numbers are assumptions stored in the JSON.

## Not finished

- "Learn More" links go to the Wyze home page, because the design has no product URLs.
- Cam v4 and Cam Pan v3 keep the white photo on the card for other colors. The design has only
  small swatches for those.
- Checkout opens a short confirmation and goes no further.
