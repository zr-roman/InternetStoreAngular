import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageService } from '../../core/services/language.service';
import { vi } from 'vitest';
import { CartService } from '../../core/services/cart.service';
import { Catalog } from './catalog';
import { PRODUCTS } from '../../core/data/products';

describe('Catalog', () => {
  const add = vi.fn();
  let catalog: HTMLElement;
  let fixture: ComponentFixture<Catalog>;
  const quantitiesById = signal<ReadonlyMap<number, number>>(new Map());

  beforeEach(() => {
    add.mockClear();
    quantitiesById.set(new Map());
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CartService, useValue: { add, quantitiesById } }],
    });
    TestBed.inject(LanguageService).language.set('ru');
    fixture = TestBed.createComponent(Catalog);
    fixture.detectChanges();
    catalog = fixture.nativeElement;
  });

  it('displays a card for each product in catalog order', () => {
    const titles = Array.from(catalog.querySelectorAll('h2'), (title) => title.textContent.trim());
    expect(titles).toEqual(PRODUCTS.map((product) => product.text.ru.name));
  });

  it('forwards the clicked product to the cart', () => {
    catalog.querySelectorAll('button')[1].click();
    expect(add).toHaveBeenCalledExactlyOnceWith(PRODUCTS[1]);
  });
  it('passes current cart quantities to the product cards', () => {
    quantitiesById.set(new Map([[PRODUCTS[0].id, PRODUCTS[0].stock]]));
    fixture.detectChanges();
    const button = catalog.querySelector('button')!;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Достигнут лимит');
    quantitiesById.set(new Map());
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
  });
});
