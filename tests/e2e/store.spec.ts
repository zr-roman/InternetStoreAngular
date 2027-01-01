import { expect, test, type Page } from '@playwright/test';

function store(page: Page) {
  const catalog = page.locator('app-catalog');
  const cart = page.locator('app-cart');
  const header = page.getByRole('banner');
  const rows = cart.getByRole('article');
  const total = cart.getByRole('heading', { level: 3 });
  const clear = cart.getByRole('button', { name: 'Очистить корзину' });

  function buy(name: string) {
    return catalog
      .getByRole('article')
      .filter({ hasText: name })
      .getByRole('button', { name: 'В корзину' })
      .click();
  }

  async function expectEmpty() {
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
  await expect(page.getByRole('heading', { name: 'Каталог товаров' })).toBeVisible();
});

test('shows the catalog with prices, stock and an empty cart', async ({ page }) => {
  const { catalog, expectEmpty } = store(page);
  const cards = catalog.getByRole('article');
  await expect(cards).toHaveCount(3);
  for (const product of [
    { name: 'Ноутбук', price: '89 990 ₽', stock: 10 },
    { name: 'Смартфон', price: '59 990 ₽', stock: 5 },
    { name: 'Наушники', price: '9 990 ₽', stock: 15 },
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
  await expect(total).toHaveText('Итого: 189 970 ₽');
  const laptop = rows.filter({ hasText: 'Ноутбук' });
  await expect(laptop).toContainText('179 980 ₽');
  await laptop.getByRole('button', { name: 'Удалить' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('Наушники');
  await expect(header).toContainText('Корзина (1)');
  await expect(total).toHaveText('Итого: 9 990 ₽');
});

test('updates quantity and removes the final unit with minus', async ({ page }) => {
  const { buy, rows, total, header, expectEmpty } = store(page);
  await buy('Наушники');
  await rows.getByRole('button', { name: '+' }).click();
  await expect(header).toContainText('Корзина (2)');
  await expect(total).toHaveText('Итого: 19 980 ₽');
  const minus = rows.getByRole('button', { name: '−' });
  await minus.click();
  await expect(total).toHaveText('Итого: 9 990 ₽');
  await minus.click();
  await expectEmpty();
});

test('enforces stock limits from both the catalog and the cart', async ({ page }) => {
  const { buy, rows, header, total } = store(page);
  for (let i = 0; i < 5; i++) {
    await buy('Смартфон');
  }
  const plus = rows.getByRole('button', { name: '+' });
  await expect(plus).toBeDisabled();
  await buy('Смартфон');
  await expect(header).toContainText('Корзина (5)');
  await expect(total).toHaveText('Итого: 299 950 ₽');
  await rows.getByRole('button', { name: '−' }).click();
  await expect(plus).toBeEnabled();
  await expect(header).toContainText('Корзина (4)');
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
  await expect(total).toHaveText('Итого: 79 970 ₽');
  await clear.click();
  await expectEmpty();
  await page.reload();
  await expectEmpty();
});

test('recovers from corrupt saved data and accepts new purchases', async ({ page }) => {
  const { buy, header, expectEmpty } = store(page);
  await page.evaluate(() => localStorage.setItem('tech-store-cart', '{'));
  await page.reload();
  await expectEmpty();
  await buy('Ноутбук');
  await expect(header).toContainText('Корзина (1)');
  await page.reload();
  await expect(header).toContainText('Корзина (1)');
});
