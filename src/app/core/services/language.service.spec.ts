import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PRODUCTS } from '../data/products';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  const key = 'tech-store-preferred-language';
  const originalTitle = document.title;
  const originalLang = document.documentElement.lang;

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(key);
    document.title = originalTitle;
    document.documentElement.lang = originalLang;
  });

  it('restores Russian and provides complete labels in both languages', () => {
    localStorage.setItem(key, 'ru');
    const service = TestBed.inject(LanguageService);
    expect(service.locale()).toBe('ru-RU');
    const russian = service.text();
    service.language.set('en');
    const english = service.text();
    expect(Object.keys(english)).toEqual(Object.keys(russian));
    for (const label of [...Object.values(russian), ...Object.values(english)]) {
      expect(label.trim()).not.toBe('');
    }
    TestBed.tick();
    expect(document.title).toBe('Product catalog · TechStore');
  });

  it('translates all product names and descriptions and restores the originals', () => {
    const service = TestBed.inject(LanguageService);
    expect(service.language()).toBe('en');
    const translated = PRODUCTS.map((product) => service.product(product));
    expect(translated.map((product) => product.name)).toEqual([
      'Laptop',
      'Smartphone',
      'Headphones',
    ]);
    for (const product of translated) {
      expect(product.description).toMatch(/[a-z]/i);
    }
    service.language.set('ru');
    expect(PRODUCTS.map((product) => service.product(product))).toEqual(PRODUCTS);
  });

  it('restores English and falls back to the original text for unknown products', () => {
    localStorage.setItem(key, 'en');
    const service = TestBed.inject(LanguageService);
    const product = { id: 99, name: 'USB', description: 'USB-C', price: 300, stock: 1 };
    expect(service.locale()).toBe('en-US');
    expect(service.product(product).name).toBe('USB');
    expect(service.product({ ...product, id: 1 }).name).toBe('Laptop');
    service.language.set('ru');
    TestBed.tick();
    expect(localStorage.getItem(key)).toBe('ru');
  });

  it('switches languages even when browser storage is blocked', () => {
    const denied = () => {
      throw new Error('Storage blocked');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied);
    const service = TestBed.inject(LanguageService);
    expect(service.language()).toBe('en');
    service.language.set('ru');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('ru');
    expect(document.title).toContain('Каталог товаров');
  });
});
