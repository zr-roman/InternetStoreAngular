import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageService } from '../../core/services/language.service';
import { CART_CATALOG, CartService } from '../../core/services/cart.service';
import { Cart } from './cart';

describe('Cart', () => {
  const product = {
    id: 1,
    text: { en: { name: 'Мышь', description: 'USB' }, ru: { name: 'Мышь', description: 'USB' } },
    price: 400,
    stock: 2,
  };
  let fixture: ComponentFixture<Cart>;
  let cart: CartService;
  let view: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem('tech-store-cart');
    localStorage.removeItem('tech-store-cart-v1');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: CART_CATALOG,
          useValue: [
            product,
            {
              ...product,
              id: 2,
              text: {
                en: { name: 'Keyboard', description: 'USB' },
                ru: { name: 'Клавиатура', description: 'USB' },
              },
            },
          ],
        },
      ],
    });
    TestBed.inject(LanguageService).language.set('ru');
    fixture = TestBed.createComponent(Cart);
    cart = TestBed.inject(CartService);
    view = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('tech-store-cart');
    localStorage.removeItem('tech-store-cart-v1');
  });

  function button(label: string) {
    return Array.from(view.querySelectorAll('button')).find(
      (element) => element.textContent.trim() === label,
    )!;
  }

  it('hides totals and actions for an empty cart', () => {
    expect(view.textContent).toContain('Корзина пуста');
    expect(view.querySelector('h2')).toBeNull();
    expect(view.querySelector('button')).toBeNull();
  });

  it('updates quantity, line price, total and stock controls', async () => {
    cart.add(product);
    await fixture.whenStable();
    expect(view.textContent).toContain(product.text.ru.name);
    button('+').click();
    await fixture.whenStable();
    expect(view.querySelector('.quantity span')?.textContent).toBe('2');
    expect(view.querySelector('article > span')?.textContent.replace(/\D/g, '')).toBe('800');
    expect(view.querySelector('h2')?.textContent.replace(/\D/g, '')).toBe('800');
    expect(button('+').disabled).toBe(true);
    button('−').click();
    await fixture.whenStable();
    expect(button('+').disabled).toBe(false);
    expect(cart.totalQuantity()).toBe(1);
    button('−').click();
    await fixture.whenStable();
    expect(view.textContent).toContain('Корзина пуста');
  });

  it('removes the selected line and clears the remaining cart', async () => {
    cart.add(product);
    cart.add({
      ...product,
      id: 2,
      text: {
        en: { name: 'Keyboard', description: 'USB' },
        ru: { name: 'Клавиатура', description: 'USB' },
      },
    });
    await fixture.whenStable();
    button('Удалить').click();
    await fixture.whenStable();
    expect(view.textContent).not.toContain(product.text.ru.name);
    expect(view.textContent).toContain('Клавиатура');
    button('Очистить корзину').click();
    await fixture.whenStable();
    expect(view.querySelectorAll('article')).toHaveLength(0);
    expect(cart.isEmpty()).toBe(true);
  });
});
