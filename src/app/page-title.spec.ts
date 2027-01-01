import { TestBed } from '@angular/core/testing';
import { Router, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { PRODUCTS } from './core/data/products';
import { CartService } from './core/services/cart.service';
import { LanguageService } from './core/services/language.service';
import { LANGUAGE_STORAGE_KEY } from './core/storage-keys';
import { clearStoreStorage } from './core/testing/storage';

describe('PageTitleStrategy', () => {
  const originalTitle = document.title;
  const originalLang = document.documentElement.lang;

  beforeEach(() => {
    clearStoreStorage();
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });
  afterEach(() => {
    clearStoreStorage();
    document.title = originalTitle;
    document.documentElement.lang = originalLang;
  });

  it('updates document metadata on navigation, parameter changes and language changes', async () => {
    const harness = await RouterTestingHarness.create('/catalog');
    TestBed.tick();
    expect(document.title).toBe('Product catalog · TechStore');
    expect(document.documentElement.lang).toBe('en');
    await harness.navigateByUrl('/product/1');
    TestBed.tick();
    expect(document.title).toBe('Laptop · TechStore');
    await harness.navigateByUrl('/product/2');
    TestBed.tick();
    expect(document.title).toBe('Smartphone · TechStore');
    TestBed.inject(LanguageService).language.set('ru');
    TestBed.tick();
    expect(document.title).toBe('Смартфон · TechStore');
    expect(document.documentElement.lang).toBe('ru');
    await harness.navigateByUrl('/cart');
    TestBed.tick();
    expect(document.title).toBe('Корзина · TechStore');
    TestBed.inject(CartService).add(PRODUCTS[0]);
    await harness.navigateByUrl('/checkout');
    TestBed.tick();
    expect(document.title).toBe('Оформление заказа · TechStore');
    await harness.navigateByUrl('/missing');
    TestBed.tick();
    expect(document.title).toBe('Страница не найдена · TechStore');
  });

  it('uses saved Russian before navigation and localizes the empty-cart redirect', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ru');
    TestBed.inject(TitleStrategy);
    TestBed.tick();
    expect(document.documentElement.lang).toBe('ru');
    const harness = await RouterTestingHarness.create('/checkout');
    TestBed.tick();
    expect(TestBed.inject(Router).url).toBe('/cart');
    expect(document.title).toBe('Корзина · TechStore');
    expect(harness.routeNativeElement?.textContent).toContain('Корзина пуста');
  });
});
