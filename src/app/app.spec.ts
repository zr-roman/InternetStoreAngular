import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  beforeEach(() => {
    localStorage.removeItem('tech-store-cart');
    localStorage.removeItem('tech-store-cart-v1');
    localStorage.removeItem('tech-store-preferred-language');
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  afterEach(() => {
    localStorage.removeItem('tech-store-cart');
    localStorage.removeItem('tech-store-cart-v1');
    localStorage.removeItem('tech-store-preferred-language');
  });

  it('keeps the catalog, header and cart in sync through a purchase and removal', async () => {
    const fixture = TestBed.createComponent(App);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.querySelector('h1')?.textContent).toContain('Product catalog');
    const buy = page.querySelector<HTMLButtonElement>('app-product-card button')!;
    buy.click();
    buy.click();
    await fixture.whenStable();
    expect(page.querySelector('header')?.textContent).toContain('Cart (2)');
    expect(page.querySelectorAll('app-cart article')).toHaveLength(1);
    expect(page.querySelector('app-cart strong')?.textContent).toContain('Laptop');
    const total = page.querySelector('app-cart h3')!.textContent.replace(/\s/g, '');
    expect(total).toBe('Total:$1,798');
    page.querySelector<HTMLButtonElement>('app-cart section > button')!.click();
    await fixture.whenStable();
    expect(page.querySelector('header')?.textContent).toContain('Cart (0)');
    expect(page.querySelector('app-cart')?.textContent).toContain('Your cart is empty');
  });
});
