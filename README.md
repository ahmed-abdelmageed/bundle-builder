# Bundle Builder

**Live demo:** https://bundle-builder-umber-eta.vercel.app

A four-step bundle builder based on the [Figma design](https://www.figma.com/design/JYf61etQVqeseX7oY5alGz/Frontend-Test-Figma?node-id=68-8088).

Built with React, TypeScript and Vite. The product catalog is served by a small Laravel API.

## Getting Started

Requirements:
- Node.js 22.22.2+ or 24.15+
- PHP 8.4.1+
- Composer (for the API)

### Run frontend and API

```sh
npm install
composer install --working-dir=backend
npm run dev:full
```

Frontend: http://localhost:5173  
API: http://localhost:8001

### Run frontend only

```sh
npm install
npm run dev
```

In this mode, the frontend uses the local JSON catalog instead of the API. Vite may show a proxy error for `/api/bundle`, which is expected when the API is not running.

The API doesn't need a database or an `.env` file.

## Deployment

`vercel.json` deploys both parts as one Vercel project: Vite serves the frontend, and `/api` goes to the Laravel API in a container built from `backend/Dockerfile`. Import the repo in Vercel, no environment variables are needed.

## Scripts

```sh
npm test
npm run lint
npm run build
npm run preview
composer test --working-dir=backend
```

## Project Structure

| Path | Description |
|---|---|
| `src/data/bundle.json` | Product catalog, steps, prices, shipping, financing and initial selections |
| `src/lib/bundle.ts` | Pricing calculations and derived bundle data |
| `src/lib/reducer.ts` | Bundle state updates and quantity limits |
| `src/lib/api.ts` | Catalog loading from the API or local JSON |
| `src/lib/storage.ts` | Saving and restoring selections from localStorage |
| `src/components/builder/` | Builder steps, product cards and color options |
| `src/components/review/` | Review panel, totals, checkout dialog and save link |
| `src/components/shared/` | Shared price, quantity and icon components |
| `src/styles/` | Design tokens and component styles |
| `backend/` | Laravel API with a single `GET /api/bundle` endpoint |

## Implementation Notes

- **State:** The builder keeps product quantities in a map using `product:variant` keys, along with selected colors and the current step. The review panel, counters and totals are derived from this state.

- **Saving selections:** Data is saved to localStorage only when the user clicks the save link. On load, saved selections are checked against the current catalog to handle invalid data or products that are no longer available.

- **Catalog:** Both the frontend and Laravel API use the same JSON file. This keeps the catalog consistent and makes it easy to update products and prices. `BUNDLE_PATH` can be used to point the API to another file, while `API_URL` configures the Vite proxy.

- **Laravel API:** The API only serves the catalog, so there's no database or other Laravel services involved. Bundle saving is handled by the frontend.

- **Cam Pan v3 pricing:** The Figma design shows $34.98 on the product card, but $47.98 for two units in the review. The total of $187.89 also matches the second price. I used volume pricing: when buying two or more, each unit costs $23.99 instead of $34.98. This is configured in the JSON and can be changed if the design values are incorrect.

- **Responsive layout:** Frame 1735 was used as the desktop reference. Frame 1736 is described as a suggested tablet layout, so its split review panel was used as a reference between 700px and 1243px.

- **Mobile layout:** The mobile design has all steps collapsed. The first step is kept open to make the builder easier to use.

- **Font:** The design uses Gilroy, a commercial font. Only its Light weight is used here, from the free version, with a CSS stroke standing in for the heavier weights. It ships as a web font with its license in `src/assets/fonts`, and Urbanist is the fallback.

- **Quantity controls:** The minus button is visually disabled at one unit to match the design, but it still allows removing the last item.

- **Review colors:** Colors are shown in the review only when they're different from the default or when multiple colors of the same product are selected.

- **Steps 2–4:** The design doesn't show these steps expanded, so they use the same product card layout with short descriptions added for the items already in the review.

- **Accessibility:** Quantity controls use `aria-disabled` at their limits. When a review line is removed, focus moves to the review panel title.

- **Loading and errors:** A loading message appears when the catalog takes time to load. An error boundary provides a reload option if something goes wrong.

- **Sense Hub:** Its quantity is fixed at one because it's required by the design.

- **Plan line:** The review shows the plan without a quantity control, as in the design. It can be changed from its card in step 2.

- **Last step:** There's no Next button on step 4 because there's no step after it.

- **Empty system:** The plan, the memory card and the free hub are no use without a camera or sensor. When neither is selected, savings and financing are hidden and Checkout is disabled.

- **Totals:** The total includes the first month of the plan. Savings don't include free shipping.

- **Financing:** The design only shows `$19.19/mo`. I used 10 months at 4.6% APR to match that amount. Both values are configurable in the JSON.

## Known Limitations

- The "Learn More" links point to the Wyze homepage since no product URLs are provided in the design.
- Cam v4 and Cam Pan v3 keep the white product image across color options because the design only provides small color swatches.
- Checkout currently shows a confirmation dialog and doesn't continue to a payment flow.