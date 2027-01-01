import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { PRODUCTS } from './features/catalog/products';

describe('App', () => {
  beforeEach(() => {
    localStorage.removeItem('tech-store-cart');
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  afterEach(() => {
    localStorage.removeItem('tech-store-cart');
  });

  it('keeps the catalog, header and cart in sync through a purchase and removal', async () => {
    const fixture = TestBed.createComponent(App);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.querySelector('h1')?.textContent).toContain('Каталог товаров');
    const buy = page.querySelector<HTMLButtonElement>('app-product-card button')!;
    buy.click();
    buy.click();
    await fixture.whenStable();
    expect(page.querySelector('header')?.textContent).toContain('Корзина (2)');
    expect(page.querySelectorAll('app-cart article')).toHaveLength(1);
    expect(page.querySelector('app-cart strong')?.textContent).toContain(PRODUCTS[0].name);
    const total = page.querySelector('app-cart h3')!.textContent.replace(/\s/g, '');
    expect(total).toBe('Итого:' + PRODUCTS[0].price * 2 + '₽');
    page.querySelector<HTMLButtonElement>('app-cart section > button')!.click();
    await fixture.whenStable();
    expect(page.querySelector('header')?.textContent).toContain('Корзина (0)');
    expect(page.querySelector('app-cart')?.textContent).toContain('Корзина пуста');
  });
});
