# TechStore

**English** · [Русский](README.ru.md)

[![Build](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/build.yml)
[![Tests](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/tests.yml)
[![Static analysis](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/static-analysis.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/static-analysis.yml)
[![Security](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/security.yml)
[![Accessibility](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/accessibility.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/accessibility.yml)
[![Lighthouse CI](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/lighthouse.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/lighthouse.yml)

TechStore is a bilingual Angular 22 storefront built to explore standalone components, Signals and automated testing. It runs entirely in the browser with a local catalog of three products. You can add items, change quantities up to the available stock, remove individual items or clear the cart with an undo option. The cart shows unit prices and line totals.

English is the default. Switch between **EN** and **RU** in the header. Prices stay in USD. The cart and language preference persist in `localStorage` when browser storage is available.

## Quick start

Use Node.js 26, as in CI, and npm 11. The project specifies npm 11.21.3 in [package.json](package.json).

```sh
git clone https://github.com/zr-roman/InternetStoreAngular.git
cd InternetStoreAngular
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). If that port is busy, run `npm start -- --port 4201` and open [localhost:4201](http://localhost:4201/).

**Try it out.** Add two laptops and one pair of headphones. The header should show three items. Open the cart using the header link and check that it shows two rows totalling **$1,897**. Switch to Russian and reload. The quantities, total and selected language should persist.

## Store pages

- `/catalog` lists products. Select a product name to open `/product/:id`.
- `/cart` shows the basket. The header link displays the item count.
- `/checkout` provides demo checkout for a non-empty basket. Delivery requires an address, while pickup does not. Successful submission displays a demo order number and clears the basket. No data is sent.
- Unknown URLs or products display the not-found page.

When deploying the SPA, configure the server to return `index.html` for direct requests to routes such as `/cart`.

## How the store works

- [Catalog](src/app/features/catalog/catalog.ts) renders [local product data](src/app/core/data/products.ts). Each [product card](src/app/features/catalog/product-card/product-card.ts) receives a product through `input()` and emits an `output()` event when the customer adds it.
- [CartService](src/app/core/services/cart.service.ts) owns the cart signal. The [header](src/app/layout/header/header.ts) and [cart](src/app/features/cart/cart.ts) read computed quantities and totals. Changes are saved to browser storage.
- [LanguageService](src/app/core/services/language.service.ts) stores the selected language and derives the active UI dictionary and formatting locale. TypeScript checks [UI dictionaries](src/app/core/i18n/messages.ts) against the English keys.
- Product names and descriptions live in `text.en` and `text.ru` within [each catalog entry](src/app/core/data/products.ts). Supply both translations and a unique ID when adding a product. The `Product` type requires both languages.
- [PageTitleStrategy](src/app/core/services/page-title.strategy.ts) uses the route's `title` field and updates the document title and `html.lang` on navigation and language changes. The initial HTML declares `lang="en"` and uses the language-neutral title `TechStore`. After JavaScript loads, `main.ts` applies the saved language to `html.lang` before Angular bootstrap.
- [Localization constants](src/app/core/i18n/language.ts) define the default language and language-to-locale mapping. Russian locale data is registered during application configuration and test setup. Pipes receive the active locale explicitly so currency formatting updates without reloading.

## Local checks

Run these commands from the repository root. Install Chromium once for the Playwright suites with `npx playwright install --only-shell chromium`. On Linux CI, add `--with-deps`. E2E and accessibility use the development server on port `4317`. The production smoke test serves the built files on port `4318`; build first with `npm run build`.

| Command                      | Purpose                                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm test`                   | Run Angular tests in watch mode                                                                                          |
| `npm run test:coverage`      | Run Vitest once and enforce V8 coverage thresholds                                                                       |
| `npm run test:mutation`      | Run Stryker against [core services and page titles](stryker.config.json)                                                 |
| `npm run test:e2e`           | Run [store scenarios](tests/e2e/store.spec.ts) in desktop and mobile Chromium                                            |
| `npm run test:smoke`         | Check a direct route and cart persistence in the [production bundle](tests/production/smoke.spec.ts)                     |
| `npm run test:accessibility` | Check [storefront states](tests/accessibility/store.spec.ts) with axe-core                                               |
| `npm run analyze`            | Run ESLint, SonarJS, Angular and TypeScript checks, then Knip                                                            |
| `npm run check:architecture` | Detect cycles and [forbidden dependencies](.dependency-cruiser.json)                                                     |
| `npm run check:duplicates`   | Scan source and tests for duplication with jscpd                                                                         |
| `npm run lint:tests`         | Lint E2E and unit tests with Playwright and Vitest rules without running tests                                           |
| `npm run lint`               | Lint Angular code, tests and root TS/JS configuration files                                                              |
| `npm run format`             | Format source, tests, docs, configuration and workflows with Prettier                                                    |
| `npm run format:check`       | Check the same files without writing changes, as in CI                                                                   |
| `npm run security`           | Run Gitleaks, npm audit and license-checker. Install [Gitleaks](https://github.com/gitleaks/gitleaks) on your PATH first |
| `npm run build`              | Build production files into `dist/internet-store/browser/`                                                               |
| `npm run lighthouse`         | Build and measure mobile performance using a local Chrome installation                                                   |

## Continuous integration

[GitHub Actions](https://github.com/zr-roman/InternetStoreAngular/actions) runs the following workflows on pushes to `main` and pull requests targeting it.

| Workflow                                                 | Checks and limits                                                                                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Build](.github/workflows/build.yml)                     | Initial bundle up to 1 MB and individual component styles up to 8 kB                                                                                |
| [Tests](.github/workflows/tests.yml)                     | E2E scenarios, production smoke, coverage ≥ 80% for lines, statements and functions and ≥ 75% for branches. Stryker runs on main pushes or manually |
| [Static analysis](.github/workflows/static-analysis.yml) | Prettier, linting, type checks, unused code, architecture rules and ≤ 3% duplication                                                                |
| [Security](.github/workflows/security.yml)               | npm audit, license checks, Gitleaks, CodeQL and Dependency Review. CodeQL also runs weekly                                                          |
| [Accessibility](.github/workflows/accessibility.yml)     | Automated axe-core checks on desktop and mobile                                                                                                     |
| [Lighthouse](.github/workflows/lighthouse.yml)           | Median of three runs per metric. Performance ≥ 90, LCP ≤ 2.5 s, TBT ≤ 200 ms and CLS ≤ 0.1                                                          |

## Local reports

| Tool          | HTML report                          |
| ------------- | ------------------------------------ |
| Vitest        | `coverage/internet-store/index.html` |
| Stryker       | `reports/mutation/mutation.html`     |
| Playwright    | `playwright-report/index.html`       |
| axe-core      | `accessibility-report/index.html`    |
| Lighthouse CI | `lighthouse-report/*.html`           |
