import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { CartService } from './core/services/cart.service';
import { LanguageService } from './core/services/language.service';
import { clearStoreStorage } from './core/testing/storage';

describe('App routing', () => {
  beforeEach(() => {
    clearStoreStorage();
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });
  afterEach(() => clearStoreStorage());

  it('navigates catalog, product and cart and updates titles in both languages', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    router.initialNavigation();
    await router.navigateByUrl('/catalog');
    await fixture.whenStable();
    expect(document.title).toBe('Product catalog · TechStore');
    await router.navigateByUrl('/product/1');
    await fixture.whenStable();
    expect(document.title).toBe('Laptop · TechStore');
    TestBed.inject(LanguageService).language.set('ru');
    await fixture.whenStable();
    expect(document.title).toBe('Ноутбук · TechStore');
    await router.navigateByUrl('/cart');
    await fixture.whenStable();
    expect(document.title).toBe('Корзина · TechStore');
  });

  it('updates a reused product route when its ID changes', async () => {
    const harness = await RouterTestingHarness.create('/product/1');
    const productPage = harness.routeDebugElement?.componentInstance;
    expect(harness.routeNativeElement?.textContent).toContain('Laptop');

    await harness.navigateByUrl('/product/2');
    expect(harness.routeDebugElement?.componentInstance).toBe(productPage);
    expect(harness.routeNativeElement?.textContent).toContain('Smartphone');
    expect(harness.routeNativeElement?.textContent).toContain('$599');
    expect(harness.routeNativeElement?.textContent).toContain('In stock: 5');
  });

  it('redirects empty checkout and renders not found for unknown products and paths', async () => {
    const router = TestBed.inject(Router);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/checkout');
    expect(router.url).toBe('/cart');
    await harness.navigateByUrl('/product/999');
    expect(router.url).toBe('/not-found');
    expect(harness.routeNativeElement?.textContent).toContain('Page not found');
    await harness.navigateByUrl('/unknown');
    expect(harness.routeNativeElement?.textContent).toContain('Page not found');
  });

  it('permits checkout when the cart has products', async () => {
    const { PRODUCTS } = await import('./core/data/products');
    TestBed.inject(CartService).add(PRODUCTS[0]);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/checkout');
    expect(harness.routeNativeElement?.querySelector('form')).toBeTruthy();
  });
});
