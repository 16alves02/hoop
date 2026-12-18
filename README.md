# HOOP

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![React Router](https://img.shields.io/badge/React%20Router-7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Copyright](https://img.shields.io/badge/Code-Proprietary-111111?style=flat-square)](LICENSE)

> Basketball, culture and e-commerce in one digital experience.

**Academic project:** HOOP is a fictional basketball store created for educational purposes. It does not represent a real shop, process real purchases or have a commercial relationship with the brands and products shown in the interface.

## Overview

HOOP simulates the experience of discovering and buying basketball products online. Users can browse a catalogue, view product details, manage favourites and a cart, explore an account area and complete a simulated checkout flow.

The project was built to practise React architecture, reusable components, typed data and shared state across pages. The first versions date to **December 2025**, with continued development and refinement through **2026**.

**[Open the live demo](https://hoop-16alves02.netlify.app)**

## Features

- **Homepage:** rotating hero slides, featured products, promotional content and responsive layout.
- **Product discovery:** relevance-ranked, accent-insensitive search across name, player, team, brand, type, category, gender, colours and description, with filters for type, gender (including unisex), size, price, brand, colour, new arrivals and promotions. Filter options and counts derive from the catalogue data, and URL parameters are canonicalised so shared links stay stable.
- **Sorting and pagination:** sort by price, name or newest items, with filter state reflected in the URL.
- **Product details:** image gallery, product facts (brand, player, team, category, gender, colours), prices with promotion discounts, available sizes, favourites, cart actions, related products and a review area.
- **Favourites:** save products locally for later.
- **Shopping cart:** add and remove items, select sizes, change quantities, calculate totals and clear the cart.
- **Account area:** simulated login, registration and profile, with the session persisted locally.
- **Multi-step checkout:** login, delivery, payment and confirmation screens, with simulated card, MB WAY, Multibanco, PayPal, Apple Pay and Google Pay options.
- **Supporting pages:** About, Contact, FAQ, Buying Guide, Size Guide, Terms and Conditions, and Privacy Policy.

**Authentication and checkout are simulations only.** There is no real authentication provider, commerce backend or payment processor.

## Architecture

The source code is organised into reusable components, pages, shared contexts, pure business-logic helpers, product data, styles and routing.

```text
src/
├── components/
├── context/
│   ├── AuthContext
│   ├── CarrinhoContext
│   ├── carrinhoLogic
│   ├── checkoutAccess
│   ├── checkoutValidation
│   ├── FavoritosContext
│   ├── favoritosLogic
│   ├── pagination
│   ├── productFilters
│   ├── storage
│   └── ToastContext
├── data/
│   ├── produtos.json
│   └── produtos.ts
├── pages/
│   ├── Home
│   ├── Produtos
│   ├── Pesquisa
│   ├── ProdutoDetalhes
│   ├── Carrinho
│   ├── Favoritos
│   ├── Checkout
│   └── institutional pages
├── styles/
├── Layout.tsx
└── main.tsx
```

React Context shares the cart, favourites, authentication and toast-notification state across the application. Cart, favourites, catalogue filters, search, pagination, checkout validation and storage operations are separated into reusable helpers and covered by automated tests. The simulated session, cart, favourites and order history are saved in browser `localStorage` between visits, storing only minimal references (product id, quantity, size) that are rebuilt against the catalogue on load. Cart, favourites and session stay in sync across open tabs, and logging out clears the cart, favourites and the delivery draft. Cart variants are identified by product and size, so changing or removing one size does not affect another.

## SEO and prerendering

Public routes (home, catalogue, institutional pages and every product) are prerendered at build time: `npm run build` type-checks, builds the client, builds a server entry (`src/entry-server.tsx`) and runs `scripts/prerender.mjs`, which writes static HTML with real content plus per-route metadata from a single source (`src/seo/routes.ts`): title, description, canonical, Open Graph/Twitter cards, LCP image preloads, route CSS and JSON-LD. The sitemap and robots.txt are generated from the same source. Private and search routes are served by a `noindex` SPA shell, reinforced by `X-Robots-Tag` headers in `public/_headers`, and unknown product ids return a real 404.

Because HOOP is an academic demo, product JSON-LD deliberately omits `offers` and `aggregateRating`: there is nothing for sale and the catalogue reviews are illustrative, so the markup never claims real prices, availability or ratings to search engines.

## Security and demo limits

- **Payments are simulated.** The card form accepts only well-known test card numbers (for example `4111 1111 1111 1111`); real cards are rejected, nothing is transmitted or stored, and autocomplete is disabled on payment fields. PayPal, Apple Pay, Google Pay, MB WAY and Multibanco are visual simulations, not real payment methods.
- **Authentication is simulated.** Login and registration never ask for or store passwords; the local session only gates the demo profile and checkout screens and is not a security boundary.
- **Checkout data stays local.** Delivery details live in navigation state plus a tab-scoped `sessionStorage` draft (cleared on completion and logout); only a simulation summary (order id, items, total, date) is kept in `localStorage`, capped at the 50 most recent orders per account.
- **Hosting headers** (`public/_headers`): a restrictive Content-Security-Policy (own resources plus the Spotify embed on the About page), `nosniff`, referrer and permissions policies, and cache rules (immutable hashed assets, 7-day images).
- **Dependencies:** the CI workflow reports all advisories and fails on high or critical production advisories.

## Decisions worth noting

- **Prerendered public routes:** product and institutional pages ship as static HTML with real metadata, so search engines and social previews see content instead of an empty shell, while private routes stay behind a noindex SPA shell.
- **No fake commerce signals:** product structured data deliberately omits prices and ratings, because nothing is for sale and illustrative reviews must not look like real ones to search engines.
- **Minimal local storage:** cart and favourites persist only ids, quantities and sizes, rebuilt against the catalogue on load, so stale prices can never survive a catalogue update.
- **Test cards only:** the simulated checkout rejects real card numbers by design. A demo should be impossible to misuse, not just labelled as a demo.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based user interface |
| TypeScript 5 | Static typing for application code and product data |
| Vite 7 | Development server and production build |
| React Router DOM 7 | Client-side routing and nested pages |
| React Context API | Shared state for cart, favourites, authentication and notifications |
| React Icons | Interface icons |
| ESLint | Code quality and linting |

The project uses `useState` for local and provider state, `useEffect` to synchronise cart and favourites with `localStorage`, `useContext` to access shared contexts and `useNavigate` for programmatic navigation. Routing also uses `BrowserRouter`, `Routes`, `Route`, `Link` and `Outlet`.

## Run locally

You need Node.js and npm installed.

```bash
git clone https://github.com/16alves02/hoop.git
cd hoop
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

### Other commands

```bash
npm run build
npm run preview
npm run lint
npm test
```

- `npm run build` type-checks, builds the client and server entries, and prerenders the public routes into `dist/`.
- `npm run preview` serves the production build locally.
- `npm run lint` runs ESLint.
- `npm test` runs the Node.js built-in test runner. The suite covers cart and favourites logic, pagination, catalogue filters and canonical URL parameters, search, catalogue data integrity (ids, prices, promotions, image files), checkout validation and access rules, SEO metadata generators, and resilient browser storage.

## Screenshots

### Home

![HOOP Home](public/img/screenshots/home.PNG)

### Product

![HOOP Product](public/img/screenshots/produto.PNG)

### Cart

![HOOP Cart](public/img/screenshots/carrinho.PNG)

## Visual identity

HOOP uses a premium basketball-store aesthetic with a near-black background, yellow accents, dark-grey cards, high-contrast typography and product imagery. The hero layers court-line artwork and condensed sport typography over the photography, product cards carry seals, ratings, colour dots and quick-add actions, categories appear as campaign blocks, filters use pill controls, and the product page keeps a persistent buy bar on mobile. Responsive styling is designed to keep the interface usable across screen sizes, from 320px phones to large desktops.

## Future improvements

- Add component and end-to-end tests for rendered journeys, including search, filters, cart and checkout.
- Complete manual accessibility testing with keyboard-only navigation, screen readers and browser zoom.
- Consider a real backend and secure authentication only if the project moves beyond its academic simulation.
- Test a payment-provider integration in a controlled environment before considering real transactions.
- Review image loading, code splitting and route-level lazy loading for performance.
- Decide the fate of catalogue-adjacent images that ship in `public/img` but are not referenced yet (extra colourways and FPB duplicates) and consider WebP/AVIF re-encoding for the largest PNG sets.
- Add server-side validation and persistence if the project evolves beyond a client-side demonstration.

## Project history

- **December 2025:** first HOOP Store versions committed.
- **January 2026:** major development phase, including routing, TypeScript fixes, project structure and store features.
- **2026:** continued work on product data, screenshots, documentation and presentation.

## Author

**Leonardo Alves** · [@16alves02](https://github.com/16alves02)

## License and copyright

Copyright (c) 2025-2026 Leonardo Alves (16alves02). All rights reserved.

This project is **not open source**. The source code is published for viewing and educational reference. It may not be copied, redistributed, modified for public or commercial use, sublicensed, sold, or presented as someone else's work without prior written permission.

See [LICENSE](./LICENSE) for the full terms.
