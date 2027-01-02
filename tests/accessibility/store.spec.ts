import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function checkAccessibility(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();

  await test.info().attach('axe-results.json', {
    body: JSON.stringify(results, null, 2),
    contentType: 'application/json',
  });

  const issues = results.violations.map(({ id, help, helpUrl, nodes }) => ({
    id,
    help,
    helpUrl,
    elements: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }));
  expect(issues, 'axe-core detected accessibility violations').toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Русский' }).click();
  await expect(page.getByRole('heading', { name: 'Каталог товаров' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', /^ru(-|$)/i);
});

test('catalog and empty cart', async ({ page }) => {
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.getByText('Корзина пуста')).toBeVisible();
  await checkAccessibility(page);
});

test('cart with multiple products and quantity controls', async ({ page }) => {
  for (const name of ['Ноутбук', 'Наушники']) {
    await page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name }) })
      .getByRole('button', { name: 'В корзину' })
      .click();
  }
  await page.getByRole('link', { name: 'Корзина' }).click();
  await expect(page.getByRole('button', { name: 'Удалить: Ноутбук' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Удалить: Наушники' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Увеличить количество: Ноутбук' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Уменьшить количество: Ноутбук' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Корзина (2)' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Очистить корзину' })).toBeVisible();
  await checkAccessibility(page);
  await page.getByRole('button', { name: 'Очистить корзину' }).click();
  await expect(page.getByRole('status')).toHaveText('Корзина очищена.');
  await expect(page.getByRole('button', { name: 'Отменить' })).toBeVisible();
  await checkAccessibility(page);
});

test('English storefront with a populated cart', async ({ page }) => {
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Add to cart' }).first().click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByRole('button', { name: 'Clear cart' })).toBeVisible();
  await checkAccessibility(page);
});

test('checkout form accessibility', async ({ page }) => {
  await page.getByRole('button', { name: 'В корзину' }).first().click();
  await page.getByRole('link', { name: 'Корзина' }).click();
  await page.getByRole('link', { name: 'Оформление заказа' }).click();
  await expect(page.getByRole('heading', { name: 'Состав заказа' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Вернуться в корзину' })).toBeVisible();
  await checkAccessibility(page);
  await page.getByRole('button', { name: 'Оформить заказ' }).click();
  await expect(page.getByLabel('Имя')).toBeFocused();
  await checkAccessibility(page);
});
