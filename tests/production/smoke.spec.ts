import { expect, test } from '@playwright/test';

test('serves a direct product route and persists a purchase from the production build', async ({
  page,
}) => {
  await page.goto('/product/1');
  await expect(page.getByRole('heading', { name: 'Laptop' })).toBeVisible();
  await expect(page).toHaveTitle('Laptop · TechStore');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByRole('banner')).toContainText('Cart (1)');
  await page.reload();
  await expect(page.getByRole('article')).toContainText('Laptop');
  await expect(page.getByRole('banner')).toContainText('Cart (1)');
});
