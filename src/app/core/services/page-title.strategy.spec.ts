import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { convertToParamMap, PRIMARY_OUTLET, RouterStateSnapshot } from '@angular/router';
import { LanguageService } from './language.service';
import { PageTitleStrategy } from './page-title.strategy';
import { clearStoreStorage } from '../testing/storage';
import { PageTitleKey } from '../i18n/page-title-key';

function routeState(titleKey?: PageTitleKey, id?: string, title?: string): RouterStateSnapshot {
  const primary = {
    outlet: PRIMARY_OUTLET,
    children: [],
    data: titleKey ? { titleKey } : {},
    title,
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
    strategy.updateTitle(routeState('product', '1'));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Laptop · TechStore');

    strategy.updateTitle(routeState('product', '2'));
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
  ] as const)('sets the %s page title', (key, expected) => {
    const strategy = TestBed.inject(PageTitleStrategy);
    strategy.updateTitle(routeState(key));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe(expected);
  });

  it('uses titleKey rather than an ordinary route title', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    strategy.updateTitle(routeState('cart', undefined, 'Custom route title'));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Cart · TechStore');
  });

  it('falls back to the catalog title when a route has no titleKey', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    strategy.updateTitle(routeState(undefined, undefined, 'Custom route title'));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Product catalog · TechStore');
  });

  it('falls back to the catalog title when the product ID is unknown', () => {
    const strategy = TestBed.inject(PageTitleStrategy);
    strategy.updateTitle(routeState('product', '999'));
    TestBed.tick();
    expect(TestBed.inject(Title).getTitle()).toBe('Product catalog · TechStore');
  });
});
