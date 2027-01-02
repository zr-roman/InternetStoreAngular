import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { convertToParamMap, PRIMARY_OUTLET, RouterStateSnapshot } from '@angular/router';
import { vi } from 'vitest';
import { LanguageService } from './language.service';
import { PageTitleStrategy } from './page-title.strategy';
import { clearStoreStorage } from '../testing/storage';

function routeState(id?: string): RouterStateSnapshot {
  const primary = {
    outlet: PRIMARY_OUTLET,
    children: [],
    paramMap: convertToParamMap(id ? { id } : {}),
  };
  const auxiliary = {
    outlet: 'sidebar',
    children: [],
    paramMap: convertToParamMap({ id: '3' }),
  };
  return { root: { children: [auxiliary, primary] } } as unknown as RouterStateSnapshot;
}

describe('PageTitleStrategy without routed components', () => {
  const originalTitle = document.title;
  const originalLang = document.documentElement.lang;

  beforeEach(() => {
    clearStoreStorage();
    TestBed.configureTestingModule({ providers: [PageTitleStrategy] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearStoreStorage();
    document.title = originalTitle;
    document.documentElement.lang = originalLang;
  });

  it('uses the catalog title before navigation', () => {
    TestBed.inject(PageTitleStrategy);
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Product catalog · TechStore');
    expect(document.documentElement.lang).toBe('en');
  });

  it('updates product titles for route parameter and language changes', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    const titleKey = vi.spyOn(strategy, 'buildTitle').mockReturnValue('product');
    strategy.updateTitle(routeState('1'));
    TestBed.tick();
    expect(titleKey).toHaveBeenCalled();
    expect(TestBed.inject(Title).getTitle()).toBe('Laptop · TechStore');

    strategy.updateTitle(routeState('2'));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Smartphone · TechStore');

    TestBed.inject(LanguageService).language.set('ru');
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Смартфон · TechStore');
    expect(document.documentElement.lang).toBe('ru');
  });

  it.each([
    ['cart', 'Cart · TechStore'],
    ['checkout', 'Checkout · TechStore'],
    ['notFound', 'Page not found · TechStore'],
  ])('sets the %s page title', (key, expected) => {
    const strategy = TestBed.inject(PageTitleStrategy);
    vi.spyOn(strategy, 'buildTitle').mockReturnValue(key);
    strategy.updateTitle(routeState());
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe(expected);
  });

  it('falls back to the catalog title when the product ID is unknown', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    vi.spyOn(strategy, 'buildTitle').mockReturnValue('product');
    strategy.updateTitle(routeState('999'));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Product catalog · TechStore');
  });
});
