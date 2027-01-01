import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../core/services/language.service';
import { vi } from 'vitest';
import { ProductCard } from './product-card';
import { clearStoreStorage } from '../../../core/testing/storage';

describe('ProductCard', () => {
  beforeEach(() => clearStoreStorage());
  afterEach(() => clearStoreStorage());
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));
  const product = {
    id: 1,
    text: {
      en: { name: 'Ноутбук', description: '16 ГБ RAM' },
      ru: { name: 'Ноутбук', description: '16 ГБ RAM' },
    },
    price: 89990,
    stock: 2,
  };
  let fixture: ComponentFixture<ProductCard>;
  let card: HTMLElement;

  beforeEach(() => {
    TestBed.inject(LanguageService).language.set('ru');
    fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();
    card = fixture.nativeElement;
  });

  it('renders product details, price and availability', () => {
    expect(card.querySelector('h2')?.textContent).toContain(product.text.ru.name);
    expect(card.textContent).toContain(product.text.ru.description);
    expect(card.querySelector('strong')?.textContent?.replace(/\D/g, '')).toBe('89990');
    expect(card.textContent).toContain('В наличии: 2');
  });

  it('emits the selected product once per click', () => {
    const listener = vi.fn();
    fixture.componentInstance.addToCart.subscribe(listener);
    card.querySelector('button')!.click();
    expect(listener).toHaveBeenCalledExactlyOnceWith(product);
  });

  it.each([0, -1, 1.5, NaN])('disables purchases for invalid or unavailable stock %s', (stock) => {
    const listener = vi.fn();
    fixture.componentInstance.addToCart.subscribe(listener);
    fixture.componentRef.setInput('product', { ...product, stock });
    fixture.detectChanges();
    expect(card.textContent).toContain('Нет в наличии');
    const button = card.querySelector('button')!;
    expect(button.disabled).toBe(true);
    button.click();
    expect(listener).not.toHaveBeenCalled();
  });
  it('shows the limit and re-enables adding after quantity decreases', () => {
    const listener = vi.fn();
    fixture.componentInstance.addToCart.subscribe(listener);
    fixture.componentRef.setInput('inCartQuantity', 2);
    fixture.detectChanges();
    const button = card.querySelector('button')!;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Достигнут лимит');
    expect(card.querySelector('[aria-live]')?.textContent).toContain('2 / 2');
    button.click();
    expect(listener).not.toHaveBeenCalled();
    fixture.componentRef.setInput('inCartQuantity', 1);
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    expect(button.textContent).toContain('В корзину');
  });
});
