import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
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
