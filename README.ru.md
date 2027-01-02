# TechStore

[English](README.md) · **Русский**

[![Build](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/build.yml)
[![Tests](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/tests.yml)
[![Static analysis](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/static-analysis.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/static-analysis.yml)
[![Security](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/security.yml)
[![Accessibility](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/accessibility.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/accessibility.yml)
[![Lighthouse CI](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/lighthouse.yml/badge.svg?branch=main)](https://github.com/zr-roman/InternetStoreAngular/actions/workflows/lighthouse.yml)

TechStore — учебный интернет-магазин на Angular 22 с двумя языками интерфейса. На его примере можно изучить standalone-компоненты, Signals и автоматическое тестирование. Магазин работает в браузере с локальным каталогом из трёх товаров. Можно добавлять товары, менять количество в пределах остатка, удалять отдельные позиции и очищать корзину с возможностью отмены. В корзине показаны цена за штуку и сумма позиции.

По умолчанию интерфейс открывается на английском. Переключатель **EN / RU** находится в шапке. Цены на обоих языках указаны в долларах США. Если браузер разрешает доступ к `localStorage`, магазин сохраняет корзину и выбранный язык.

## Быстрый старт

Для запуска подойдут Node.js 26, как в CI, и npm 11. В [package.json](package.json) указана версия npm 11.21.3.

```sh
git clone https://github.com/zr-roman/InternetStoreAngular.git
cd InternetStoreAngular
npm ci
npm start
```

Открой [localhost:4200](http://localhost:4200/). Если порт занят, выполни `npm start -- --port 4201` и открой [localhost:4201](http://localhost:4201/).

**Пример покупки.** Добавь два ноутбука и одни наушники. В корзине будут две позиции на сумму **$1,897**. Переключись на русский и обнови страницу. Количество товаров, сумма и выбранный язык должны сохраниться.

## Страницы магазина

- `/catalog` — каталог. Нажми на название товара, чтобы открыть `/product/:id`.
- `/cart` — корзина. Ссылка в шапке показывает количество товаров.
- `/checkout` — демонстрационное оформление для непустой корзины. Доставка требует адрес, при самовывозе он необязателен. После успешного заполнения форма показывает номер и очищает корзину. Данные никому не отправляются.
- Неизвестный адрес или товар открывает страницу 404.

При публикации SPA настрой сервер на возврат `index.html` для прямых запросов к маршрутам, например `/cart`.

## Как устроен магазин

- [Каталог](src/app/features/catalog/catalog.ts) отображает [локальные данные товаров](src/app/core/data/products.ts). Каждая [карточка](src/app/features/catalog/product-card/product-card.ts) получает товар через `input()` и передаёт событие добавления в корзину через `output()`.
- [CartService](src/app/core/services/cart.service.ts) хранит позиции корзины в сигнале. [Шапка](src/app/layout/header/header.ts) и [корзина](src/app/features/cart/cart.ts) читают количество и сумму из вычисляемых сигналов. При изменениях сервис сохраняет корзину в браузере.
- [LanguageService](src/app/core/services/language.service.ts) хранит выбранный язык и вычисляет текущий словарь и локаль. [UI-словари](src/app/core/i18n/messages.ts) проверяются TypeScript по ключам английского языка.
- Названия и описания хранятся в `text.en` и `text.ru` [каждого товара](src/app/core/data/products.ts). Для нового товара укажи оба перевода и уникальный ID. Тип `Product` требует оба языка.
- [PageTitleStrategy](src/app/core/services/page-title.strategy.ts) использует поле `title` маршрута, обновляет заголовок вкладки и `html.lang` при навигации и переключении языка. В исходном HTML указан `lang="en"` и нейтральный к языку заголовок `TechStore`. После загрузки JavaScript файл `main.ts` применяет сохранённый язык к `html.lang` перед запуском Angular.
- [Константы локализации](src/app/core/i18n/language.ts) задают язык по умолчанию и соответствие языков локалям. Русская локаль регистрируется при настройке приложения и в setup тестов. Пайпы получают текущую локаль явно, чтобы формат цен менялся без перезагрузки.

## Локальные проверки

Выполняй команды из корня репозитория. Перед первым запуском Playwright установи Chromium командой `npx playwright install --only-shell chromium`. В Linux для CI добавь флаг `--with-deps`. E2E и проверка доступности используют сервер разработки на порту `4317`. Production smoke обслуживает готовую сборку на порту `4318`; сначала выполни `npm run build`.

| Команда                      | Назначение                                                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                   | Запуск тестов Angular с перезапуском при изменении файлов                                                                           |
| `npm run test:coverage`      | Однократный запуск Vitest с проверкой порогов покрытия V8                                                                           |
| `npm run test:mutation`      | Мутационное тестирование [сервисов и заголовков страниц](stryker.config.json) через Stryker                                         |
| `npm run test:e2e`           | [Сценарии магазина](tests/e2e/store.spec.ts) в настольном и мобильном профилях Chromium                                             |
| `npm run test:smoke`         | Проверка прямого маршрута и сохранения корзины в [production-сборке](tests/production/smoke.spec.ts)                                |
| `npm run test:accessibility` | Проверка [состояний магазина](tests/accessibility/store.spec.ts) через axe-core                                                     |
| `npm run analyze`            | ESLint, SonarJS, проверки Angular и TypeScript, поиск неиспользуемого кода через Knip                                               |
| `npm run check:architecture` | Поиск циклов и [запрещённых зависимостей](.dependency-cruiser.json)                                                                 |
| `npm run check:duplicates`   | Поиск дублирования в коде и тестах через jscpd                                                                                      |
| `npm run lint:tests`         | Проверка E2E- и unit-тестов правилами Playwright и Vitest, без выполнения тестов                                                    |
| `npm run lint`               | ESLint для Angular, тестов и корневых конфигураций TS/JS                                                                            |
| `npm run format`             | Применить Prettier к исходникам, тестам, документации, настройкам и workflow                                                        |
| `npm run format:check`       | Проверить форматирование без записи изменений, как в CI                                                                             |
| `npm run security`           | Gitleaks, npm audit и license-checker. Предварительно установи [Gitleaks](https://github.com/gitleaks/gitleaks) и добавь его в PATH |
| `npm run build`              | Production-сборка в `dist/internet-store/browser/`                                                                                  |
| `npm run lighthouse`         | Сборка и замеры мобильной производительности. Требуется установленный Chrome                                                        |

## Непрерывная интеграция

[GitHub Actions](https://github.com/zr-roman/InternetStoreAngular/actions) запускает проверки при push в `main` и при создании или обновлении Pull Request в эту ветку.

| Рабочий процесс                                          | Проверки и пороги                                                                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [Build](.github/workflows/build.yml)                     | Начальный пакет до 1 МБ, стили отдельного компонента до 8 КБ                                                                   |
| [Tests](.github/workflows/tests.yml)                     | E2E, production smoke, покрытие строк, инструкций и функций ≥ 80%, ветвей ≥ 75%. Stryker запускается при push в main и вручную |
| [Static analysis](.github/workflows/static-analysis.yml) | Prettier, линтинг, типизация, неиспользуемый код, архитектурные правила и дублирование ≤ 3%                                    |
| [Security](.github/workflows/security.yml)               | npm audit, проверка лицензий, Gitleaks, CodeQL и Dependency Review. CodeQL также запускается еженедельно                       |
| [Accessibility](.github/workflows/accessibility.yml)     | Автоматические проверки axe-core в настольном и мобильном профилях                                                             |
| [Lighthouse](.github/workflows/lighthouse.yml)           | Медиана трёх замеров для каждой метрики. Performance ≥ 90, LCP ≤ 2,5 с, TBT ≤ 200 мс, CLS ≤ 0,1                                |

## Локальные отчёты

| Инструмент    | HTML-отчёт                           |
| ------------- | ------------------------------------ |
| Vitest        | `coverage/internet-store/index.html` |
| Stryker       | `reports/mutation/mutation.html`     |
| Playwright    | `playwright-report/index.html`       |
| axe-core      | `accessibility-report/index.html`    |
| Lighthouse CI | `lighthouse-report/*.html`           |
