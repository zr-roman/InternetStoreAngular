import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../core/services/language.service';
import { vi } from 'vitest';
import { CartService } from '../../core/services/cart.service';
import { Catalog } from './catalog';
import { PRODUCTS } from '../../core/data/products';

describe('Catalog', () => {
  const add = vi.fn();
  let catalog: HTMLElement;

  beforeEach(() => {
    add.mockClear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CartService, useValue: { add } }],
    });
    TestBed.inject(LanguageService).language.set('ru');
    const fixture = TestBed.createComponent(Catalog);
    fixture.detectChanges();
    catalog = fixture.nativeElement;
  });

  it('displays a card for each product in catalog order', () => {
    const titles = Array.from(catalog.querySelectorAll('h2'), (title) => title.textContent.trim());
    expect(titles).toEqual(PRODUCTS.map((product) => product.name));
  });

  it('forwards the clicked product to the cart', () => {
    catalog.querySelectorAll('button')[1].click();
    expect(add).toHaveBeenCalledExactlyOnceWith(PRODUCTS[1]);
  });
});
