# SweetMarket · Candy Loz

Candy Loz is an Arabic-first sweets storefront and order management app. Shoppers can browse the catalog, build a cart, check out, and track delivery. The staff portal supports order, catalog, and delivery zone management.

## Project at a glance

- **Storefront:** Arabic right-to-left UI built with Next.js and React.
- **Server:** Next.js App Router endpoints, with a local JSON store for development and an optional Django REST Framework backend.
- **Checks:** TypeScript, linting, and automated tests for storefront logic and API behavior.

## Run locally

Use Node.js 20 or newer and npm:

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the storefront. Use development data only; the local JSON store is not intended for production.

## Verify changes

```sh
npm run check
npm run build
```

Run just the unit tests with `npm run test:unit`. The runner discovers TypeScript test files under `src/`, including tests in bracket-named route directories, without downloading a separate runner at test time.

See the [developer guide](DEVELOPER.md) for the project structure, backend setup, and environment configuration.
