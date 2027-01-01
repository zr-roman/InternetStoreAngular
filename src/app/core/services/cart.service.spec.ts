import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Product } from '../models/product';
import { CartService } from './cart.service';

describe('CartService', () => {
  const key = 'tech-store-cart';
  const book: Product = { id: 1, name: 'Книга', description: 'Том 1', price: 350, stock: 2 };
  const pen: Product = { ...book, id: 2, name: 'Ручка', price: 50, stock: 5 };

  function addCopies(cart: CartService, product: Product, count: number) {
    for (let index = 0; index < count; index++) {
      cart.add(product);
    }
  }

  beforeEach(() => {
    localStorage.removeItem(key);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(key);
  });

  it('refreshes ruble prices from the USD catalog when restoring an older cart', () => {
    const product = { ...book, name: 'Ноутбук', price: 89990 };
    localStorage.setItem(key, JSON.stringify([{ product, quantity: 2 }]));
    const cart = TestBed.inject(CartService);
    expect(cart.totalQuantity()).toBe(2);
    expect(cart.totalPrice()).toBe(1798);
  });

  it('starts empty and updates computed totals for different products', () => {
    const cart = TestBed.inject(CartService);
    expect(cart.isEmpty()).toBe(true);
    expect(cart.totalQuantity()).toBe(0);
    expect(cart.totalPrice()).toBe(0);

    cart.add(book);
    cart.add(pen);
    cart.add({ ...book });
    expect(cart.items()).toEqual([
      { product: book, quantity: 2 },
      { product: pen, quantity: 1 },
    ]);
    expect(cart.isEmpty()).toBe(false);
    expect(cart.totalQuantity()).toBe(3);
    expect(cart.totalPrice()).toBe(750);
  });

  it('rejects unavailable products and caps quantity at stock', () => {
    const cart = TestBed.inject(CartService);
    cart.add({ ...pen, stock: 0 });
    addCopies(cart, book, book.stock + 1);
    expect(cart.items()).toEqual([{ product: book, quantity: 2 }]);
  });

  it('decrements only the selected line and drops it at zero', () => {
    const cart = TestBed.inject(CartService);
    addCopies(cart, book, 2);
    cart.add(pen);
    cart.decrease(book.id);
    expect(cart.totalPrice()).toBe(400);
    cart.decrease(book.id);
    expect(cart.items()).toEqual([{ product: pen, quantity: 1 }]);
    expect(cart.totalQuantity()).toBe(1);
  });

  it('removes an entire line and resets totals on clear', () => {
    const cart = TestBed.inject(CartService);
    addCopies(cart, book, 2);
    cart.add(pen);
    cart.remove(book.id);
    expect(cart.totalPrice()).toBe(50);
    cart.clear();
    expect(cart.items()).toEqual([]);
    expect(cart.isEmpty()).toBe(true);
    expect(cart.totalPrice()).toBe(0);
    expect(cart.totalQuantity()).toBe(0);
  });

  it('ignores operations on unknown product IDs', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    cart.remove(99);
    cart.decrease(99);
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
  });

  it('persists changes and restores the cart in a fresh injector', () => {
    const cart = TestBed.inject(CartService);
    addCopies(cart, book, 2);
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([{ product: book, quantity: 2 }]);

    TestBed.resetTestingModule();
    const restored = TestBed.inject(CartService);
    expect(restored.totalPrice()).toBe(700);
    restored.clear();
    TestBed.tick();
    expect(localStorage.getItem(key)).toBe('[]');
  });

  it.each(['{', 'null', '{}'])('starts empty for invalid storage value %s', (value) => {
    localStorage.setItem(key, value);
    expect(TestBed.inject(CartService).items()).toEqual([]);
  });

  it('restores only valid lines from a partially corrupted cart', () => {
    const valid = { product: pen, quantity: 1 };
    localStorage.setItem(
      key,
      JSON.stringify([
        null,
        {},
        valid,
        { product: book, quantity: 0 },
        { product: book, quantity: 1.5 },
        { product: book, quantity: 3 },
        { product: { ...book, price: -1 }, quantity: 1 },
        { product: { ...book, id: '1' }, quantity: 1 },
        { product: { ...book, stock: null }, quantity: 1 },
        { product: { ...book, name: null }, quantity: 1 },
      ]),
    );
    expect(TestBed.inject(CartService).items()).toEqual([valid]);
  });

  it('keeps the cart usable when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Read denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Write denied');
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cart = TestBed.inject(CartService);
    cart.add(book);
    TestBed.tick();
    expect(cart.totalPrice()).toBe(350);
    expect(warn).toHaveBeenCalled();
  });
});
