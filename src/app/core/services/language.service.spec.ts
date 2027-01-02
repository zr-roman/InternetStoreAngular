import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PRODUCTS } from '../data/products';
import { MESSAGES } from '../i18n/messages';
import { LanguageService } from './language.service';
import { LANGUAGE_STORAGE_KEY } from '../storage-keys';
import { clearStoreStorage } from '../testing/storage';

describe('LanguageService', () => {
  beforeEach(() => clearStoreStorage());
  afterEach(() => {
    vi.restoreAllMocks();
    clearStoreStorage();
  });

  it('defaults to English and switches locale and all UI labels', () => {
    const service = TestBed.inject(LanguageService);
    expect(service.language()).toBe('en');
    expect(service.locale()).toBe('en-US');
    expect(service.text()).toBe(MESSAGES.en);
    service.language.set('ru');
    expect(service.locale()).toBe('ru-RU');
    expect(service.text()).toBe(MESSAGES.ru);
    TestBed.tick();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ru');
  });

  it.each(['en', 'ru'] as const)('restores saved language %s', (language) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    expect(TestBed.inject(LanguageService).language()).toBe(language);
  });

  it('uses English for unsupported saved preferences', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');
    expect(TestBed.inject(LanguageService).language()).toBe('en');
  });

  it('provides nonempty UI strings and both translations for every product', () => {
    for (const language of ['en', 'ru'] as const) {
      for (const text of Object.values(MESSAGES[language])) expect(text.trim()).not.toBe('');
      for (const product of PRODUCTS) {
        expect(product.text[language].name.trim()).not.toBe('');
        expect(product.text[language].description.trim()).not.toBe('');
      }
    }
    expect(PRODUCTS.map((product) => product.text.en.name)).toEqual([
      'Laptop',
      'Smartphone',
      'Headphones',
    ]);
  });

  it('allows switching when browser storage is blocked', () => {
    const denied = () => {
      throw new Error('Storage blocked');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied);
    const service = TestBed.inject(LanguageService);
    expect(service.language()).toBe('en');
    service.language.set('ru');
    expect(() => TestBed.tick()).not.toThrow();
    expect(service.text().catalog).toBe('Каталог товаров');
  });

  it.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'treats invalid stock %s as unavailable in both languages',
    (stock) => {
      const service = TestBed.inject(LanguageService);
      expect(service.purchaseLabel(stock, 0)).toBe('Out of stock');
      service.language.set('ru');
      expect(service.purchaseLabel(stock, 0)).toBe('Нет в наличии');
    },
  );
  it('provides localized purchase labels for each availability state', () => {
    const service = TestBed.inject(LanguageService);
    expect(service.purchaseLabel(0, 0)).toBe('Out of stock');
    expect(service.purchaseLabel(2, 2)).toBe('Stock limit reached');
    expect(service.purchaseLabel(2, 1)).toBe('Add to cart');
    service.language.set('ru');
    expect(service.purchaseLabel(0, 0)).toBe('Нет в наличии');
    expect(service.purchaseLabel(2, 2)).toBe('Достигнут лимит');
    expect(service.purchaseLabel(2, 1)).toBe('В корзину');
  });
});
