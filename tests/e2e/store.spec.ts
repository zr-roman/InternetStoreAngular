import { expect, test, type Page } from '@playwright/test';
import { CART_STORAGE_KEY, LEGACY_CART_STORAGE_KEY } from '../../src/app/core/storage-keys';

function store(page: Page) {
  const catalog = page.locator('app-catalog');
  const cart = page.locator('app-cart');
  const header = page.getByRole('banner');
  const rows = cart.getByRole('article');
  const total = cart.locator('.cart-total');
  const clear = cart.getByRole('button', { name: 'Очистить корзину' });

  async function buy(name: string) {
    if (!page.url().endsWith('/catalog')) {
      await header.getByRole('link', { name: 'Каталог товаров' }).click();
      await expect(page).toHaveURL(/\/catalog$/);
    }
    await catalog
      .getByRole('article')
      .filter({ hasText: name })
      .getByRole('button', { name: 'В корзину' })
      .click();
    await header.getByRole('link', { name: 'Корзина' }).click();
    await expect(page).toHaveURL(/\/cart$/);
  }

  async function expectEmpty() {
    if (!page.url().endsWith('/cart')) await header.getByRole('link', { name: 'Корзина' }).click();
    await expect(header).toContainText('Корзина (0)');
    await expect(cart.getByText('Корзина пуста')).toBeVisible();
    await expect(rows).toHaveCount(0);
    await expect(total).toHaveCount(0);
    await expect(clear).toHaveCount(0);
  }

  return { catalog, header, rows, total, clear, buy, expectEmpty };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Product catalog' })).toBeVisible();
  await page.getByRole('button', { name: 'Русский' }).click();
  await expect(page.getByRole('heading', { name: 'Каталог товаров' })).toBeVisible();
});

test('shows the catalog with prices, stock and an empty cart', async ({ page }) => {
  const { catalog, expectEmpty } = store(page);
  const cards = catalog.getByRole('article');
  await expect(cards).toHaveCount(3);
  for (const product of [
    { name: 'Ноутбук', price: '899 $', stock: 10 },
    { name: 'Смартфон', price: '599 $', stock: 5 },
    { name: 'Наушники', price: '99 $', stock: 15 },
  ]) {
    const card = cards.filter({ hasText: product.name });
    await expect(card).toContainText(product.price);
    await expect(card).toContainText('В наличии: ' + product.stock);
    await expect(card.getByRole('button', { name: 'В корзину' })).toBeEnabled();
  }
  await expectEmpty();
});

test('merges duplicate products and recalculates totals after removal', async ({ page }) => {
  const { buy, rows, header, total } = store(page);
  await buy('Ноутбук');
  await buy('Наушники');
  await buy('Ноутбук');
  await expect(rows).toHaveCount(2);
  await expect(header).toContainText('Корзина (3)');
  await expect(total).toHaveText('Итого: 1 897 $');
  const laptop = rows.filter({ hasText: 'Ноутбук' });
  await expect(laptop).toContainText('1 798 $');
  await laptop.getByRole('button', { name: 'Удалить: Ноутбук' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Наушники');
  await expect(header).toContainText('Корзина (1)');
  await expect(total).toHaveText('Итого: 99 $');
});

test('updates quantity and removes the final unit with minus', async ({ page }) => {
  const { buy, rows, total, header, expectEmpty } = store(page);
  await buy('Наушники');
  await rows.getByRole('button', { name: 'Увеличить количество: Наушники' }).click();
  await expect(header).toContainText('Корзина (2)');
  await expect(total).toHaveText('Итого: 198 $');
  const minus = rows.getByRole('button', { name: 'Уменьшить количество: Наушники' });
  await minus.click();
  await expect(total).toHaveText('Итого: 99 $');
  await minus.click();
  await expectEmpty();
});

test('enforces stock limits from both the catalog and the cart', async ({ page }) => {
  const { buy, rows, header, total } = store(page);
  for (let i = 0; i < 5; i++) {
    await buy('Смартфон');
  }
  const plus = rows.getByRole('button', { name: 'Увеличить количество: Смартфон' });
  await expect(plus).toBeDisabled();
  await header.getByRole('link', { name: 'Каталог товаров' }).click();
  const card = page.getByRole('article').filter({ hasText: 'Смартфон' });
  await expect(card.getByRole('button', { name: 'Достигнут лимит' })).toBeDisabled();
  await expect(card.getByText('В корзине: 5 / 5')).toBeVisible();
  await card.getByRole('link', { name: 'Смартфон' }).click();
  await expect(page.getByRole('button', { name: 'Достигнут лимит' })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Достигнут лимит' })).toBeDisabled();
  await header.getByRole('link', { name: 'Корзина' }).click();
  await expect(header).toContainText('Корзина (5)');
  await expect(total).toHaveText('Итого: 2 995 $');
  await rows.getByRole('button', { name: 'Уменьшить количество: Смартфон' }).click();
  await expect(plus).toBeEnabled();
  await expect(header).toContainText('Корзина (4)');
  await header.getByRole('link', { name: 'Каталог товаров' }).click();
  await expect(card.getByRole('button', { name: 'В корзину' })).toBeEnabled();
  await card.getByRole('link', { name: 'Смартфон' }).click();
  await expect(page).toHaveURL(/\/product\/2$/);
  await expect(
    page.locator('app-product').getByRole('button', { name: 'В корзину' }),
  ).toBeEnabled();
});

test('restores the cart after reload and persists clearing it', async ({ page }) => {
  const { buy, rows, header, total, clear, expectEmpty } = store(page);
  await buy('Смартфон');
  await buy('Наушники');
  await buy('Наушники');
  await expect(header).toContainText('Корзина (3)');
  await page.reload();
  await expect(rows).toHaveCount(2);
  await expect(header).toContainText('Корзина (3)');
  await expect(total).toHaveText('Итого: 797 $');
  await clear.click();
  await expectEmpty();
  await page.reload();
  await expectEmpty();
  await expect(page.getByRole('button', { name: 'Отменить' })).toHaveCount(0);
});

test('undoes bulk clearing and exposes product-specific actions', async ({ page }) => {
  const { buy, rows, clear, total } = store(page);
  await buy('Ноутбук');
  await buy('Наушники');
  await expect(rows.getByRole('button', { name: 'Удалить: Ноутбук' })).toBeVisible();
  await expect(rows.getByRole('button', { name: 'Удалить: Наушники' })).toBeVisible();
  await expect(rows.filter({ hasText: 'Ноутбук' })).toContainText('За штуку: 899 $');

  await clear.click();
  await expect(page.getByRole('status')).toHaveText('Корзина очищена.');
  await page.getByRole('button', { name: 'Отменить' }).click();
  await expect(rows).toHaveCount(2);
  await expect(total).toHaveText('Итого: 998 $');
  await expect(page.getByRole('button', { name: 'Отменить' })).toHaveCount(0);
});

test('recovers from corrupt saved data and accepts new purchases', async ({ page }) => {
  const { buy, header, expectEmpty } = store(page);
  await page.evaluate((key) => localStorage.setItem(key, '{'), CART_STORAGE_KEY);
  await page.reload();
  await expectEmpty();
  await buy('Ноутбук');
  await expect(header).toContainText('Корзина (1)');
  await page.reload();
  await expect(header).toContainText('Корзина (1)');
});

test('switches languages without losing the cart and restores the selection', async ({ page }) => {
  const cart = page.locator('app-cart');
  await page.getByRole('button', { name: 'В корзину' }).first().click();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Product catalog' })).toBeVisible();
  await expect(page.getByText('16 GB RAM, 512 GB SSD')).toBeVisible();
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(cart).toContainText('Laptop');
  await expect(cart).toContainText('$899');
  await page.reload();
  await expect(page.getByRole('banner')).toContainText('Cart (1)');
  await page.getByRole('link', { name: 'Product catalog' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(cart.getByRole('article')).toHaveCount(1);
  await expect(cart).toContainText('$1,798');
  await page.getByRole('button', { name: 'Русский' }).click();
  await expect(cart).toContainText('Ноутбук');
  await expect(cart).toContainText('1 798 $');
  await expect(page.getByRole('banner')).toContainText('Корзина (2)');
});

test('migrates a legacy cart and normalizes obsolete product snapshots', async ({ page }) => {
  await page.evaluate(
    ({ cartKey, legacyKey }) => {
      localStorage.removeItem(cartKey);
      localStorage.setItem(
        legacyKey,
        JSON.stringify([
          { product: { id: 1, name: 'Old name', price: 89990, stock: 99 }, quantity: 8 },
          { product: { id: 1, name: 'Older name', price: 10, stock: 99 }, quantity: 8 },
          { product: { id: 999, name: 'Removed', price: 1, stock: 1 }, quantity: 1 },
        ]),
      );
    },
    { cartKey: CART_STORAGE_KEY, legacyKey: LEGACY_CART_STORAGE_KEY },
  );
  await page.reload();
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.locator('app-cart article')).toHaveCount(1);
  await expect(page.locator('app-cart article')).toContainText('Ноутбук');
  await expect(page.locator('app-cart .cart-total')).toHaveText('Итого: 8 990 $');
  const saved = await page.evaluate(
    ({ cartKey, legacyKey }) => ({
      legacy: localStorage.getItem(legacyKey),
      current: JSON.parse(localStorage.getItem(cartKey)!),
    }),
    { cartKey: CART_STORAGE_KEY, legacyKey: LEGACY_CART_STORAGE_KEY },
  );
  expect(saved).toEqual({ legacy: null, current: [{ productId: 1, quantity: 10 }] });
});

test('synchronizes purchases and clearing across tabs', async ({ page, context }) => {
  const second = await context.newPage();
  await second.goto('/');
  await expect(second.getByRole('heading', { name: 'Каталог товаров' })).toBeVisible();
  await page.getByRole('button', { name: 'В корзину' }).first().click();
  await expect(second.getByRole('banner')).toContainText('Корзина (1)');
  await second.getByRole('link', { name: 'Корзина' }).click();
  await second.getByRole('button', { name: 'Очистить корзину' }).click();
  await expect(page.getByRole('banner')).toContainText('Корзина (0)');
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.getByText('Корзина пуста')).toBeVisible();
});

test('navigates to product details, handles unknown routes and localizes page titles', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'Ноутбук' }).click();
  await expect(page).toHaveURL(/\/product\/1$/);
  await expect(page.getByRole('heading', { name: 'Ноутбук' })).toBeVisible();
  await expect(page).toHaveTitle('Ноутбук · TechStore');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page).toHaveTitle('Laptop · TechStore');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Laptop' })).toBeVisible();
  await page.goto('/product/999');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.goto('/unknown');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to catalog' }).click();
  await expect(page).toHaveURL(/\/catalog$/);
});

test('validates demo checkout and confirms an order', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page).toHaveURL(/\/cart$/);
  await page.getByRole('link', { name: 'Каталог товаров' }).click();
  await page.getByRole('button', { name: 'В корзину' }).first().click();
  await page.getByRole('link', { name: 'Корзина' }).click();
  await page.getByRole('link', { name: 'Оформление заказа' }).click();
  await expect(page).toHaveTitle('Оформление заказа · TechStore');
  await expect(page.getByRole('heading', { name: 'Состав заказа' })).toBeVisible();
  await expect(page.locator('.order-summary')).toContainText('Ноутбук × 1');
  await expect(page.locator('.order-summary')).toContainText('Итого: 899 $');
  await expect(page.getByRole('link', { name: 'Вернуться в корзину' })).toHaveAttribute(
    'href',
    '/cart',
  );
  await page.getByRole('button', { name: 'Оформить заказ' }).click();
  await expect(page.getByLabel('Имя')).toBeFocused();
  await expect(page.getByText('Заполните это поле')).toHaveCount(2);
  await page.getByLabel('Имя').fill('Alex');
  await page.getByLabel('Электронная почта').fill('alex@example.com');
  await page.getByLabel('Способ получения').selectOption('pickup');
  await expect(page.getByLabel('Адрес доставки')).toHaveCount(0);
  await page.getByRole('button', { name: 'Оформить заказ' }).click();
  await expect(page.getByRole('status')).toContainText('DEMO-');
  await expect(page.getByRole('banner')).toContainText('Корзина (0)');
  await page.getByRole('link', { name: 'Вернуться в каталог' }).click();
  await expect(page).toHaveURL(/\/catalog$/);
});

test('browser back returns from the cart to the catalog with cart contents intact', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'В корзину' }).first().click();
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/catalog$/);
  await expect(page.getByRole('banner')).toContainText('Корзина (1)');
});

test('updates product availability after another tab changes the cart', async ({
  page,
  context,
}) => {
  const { buy } = store(page);
  for (let i = 0; i < 5; i++) await buy('Смартфон');
  await page.goto('/product/2');
  await expect(page.getByRole('button', { name: 'Достигнут лимит' })).toBeDisabled();
  const other = await context.newPage();
  await other.goto('/cart');
  await other.getByRole('button', { name: 'Очистить корзину' }).click();
  await expect(page.getByRole('button', { name: 'В корзину' })).toBeEnabled();
  await expect(page.getByText('В корзине: 0 / 5')).toBeVisible();
});

test('restores Russian names, document language and page title on a direct product URL', async ({
  page,
}) => {
  await page.goto('/product/2');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page).toHaveTitle('Смартфон · TechStore');
  await expect(page.getByRole('heading', { name: 'Смартфон' })).toBeVisible();
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByText('OLED display, 256 GB')).toBeVisible();
  await expect(page).toHaveTitle('Smartphone · TechStore');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Smartphone · TechStore');
});
