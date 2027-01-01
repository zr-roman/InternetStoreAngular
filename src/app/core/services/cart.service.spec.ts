import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Product } from '../models/product';
import { CART_CATALOG, CartService } from './cart.service';

describe('CartService', () => {
  const key = 'tech-store-cart-v1';
  const legacyKey = 'tech-store-cart';
  const book: Product = {
    id: 1,
    text: {
      en: { name: 'Книга', description: 'Том 1' },
      ru: { name: 'Книга', description: 'Том 1' },
    },
    price: 350,
    stock: 2,
  };
  const pen: Product = {
    ...book,
    id: 2,
    text: {
      en: { name: 'Pen', description: 'Ink' },
      ru: { name: 'Ручка', description: 'Чернила' },
    },
    price: 50,
    stock: 5,
  };

  function addCopies(cart: CartService, product: Product, count: number) {
    for (let index = 0; index < count; index++) {
      cart.add(product);
    }
  }

  beforeEach(() => {
    localStorage.removeItem(key);
    localStorage.removeItem(legacyKey);
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [book, pen] }],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(key);
    localStorage.removeItem(legacyKey);
  });

  it('refreshes ruble prices from the USD catalog when restoring an older cart', () => {
    const product = { ...book, name: 'Old name', price: 89990 };
    localStorage.setItem(legacyKey, JSON.stringify([{ product, quantity: 2 }]));
    const cart = TestBed.inject(CartService);
    expect(cart.totalQuantity()).toBe(2);
    expect(cart.totalPrice()).toBe(700);
    expect(cart.items()[0].product.text).toEqual(book.text);
    expect(localStorage.getItem(legacyKey)).toBeNull();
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
    cart.add({ ...pen, id: 99, stock: 0 });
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
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([{ productId: book.id, quantity: 2 }]);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [book, pen] }],
    });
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

  it('normalizes duplicates, removed products, invalid quantities and reduced stock', () => {
    localStorage.setItem(
      key,
      JSON.stringify([
        { productId: book.id, quantity: 1 },
        { productId: book.id, quantity: 9 },
        { productId: pen.id, quantity: 1 },
        { productId: 999, quantity: 1 },
        { productId: book.id, quantity: -1 },
        { productId: book.id, quantity: 1.5 },
        null,
      ]),
    );
    const cart = TestBed.inject(CartService);
    expect(cart.items()).toEqual([
      { product: book, quantity: 2 },
      { product: pen, quantity: 1 },
    ]);
  });

  it('drops products that have no remaining stock', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [{ ...book, stock: 0 }] }],
    });
    localStorage.setItem(key, JSON.stringify([{ productId: book.id, quantity: 1 }]));
    expect(TestBed.inject(CartService).items()).toEqual([]);
  });

  it('preserves old data and the in-memory cart when migration cannot be saved', () => {
    localStorage.setItem(legacyKey, JSON.stringify([{ product: book, quantity: 1 }]));
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cart = TestBed.inject(CartService);
    expect(cart.totalQuantity()).toBe(1);
    expect(localStorage.getItem(legacyKey)).not.toBeNull();
  });

  it('syncs external changes without writing them back and removes its listener on destroy', () => {
    const cart = TestBed.inject(CartService);
    const data = JSON.stringify([{ productId: book.id, quantity: 1 }]);
    localStorage.setItem(key, data);
    const write = vi.spyOn(Storage.prototype, 'setItem');
    window.dispatchEvent(
      new StorageEvent('storage', { key, newValue: data, storageArea: localStorage }),
    );
    expect(cart.totalQuantity()).toBe(1);
    expect(write).not.toHaveBeenCalled();
    TestBed.resetTestingModule();
    localStorage.setItem(key, '[]');
    window.dispatchEvent(
      new StorageEvent('storage', { key, newValue: '[]', storageArea: localStorage }),
    );
    expect(cart.totalQuantity()).toBe(1);
  });

  it('ignores storage events for other keys and other storage areas', () => {
    const cart = TestBed.inject(CartService);
    const data = JSON.stringify([{ productId: book.id, quantity: 1 }]);
    localStorage.setItem(key, data);

    window.dispatchEvent(
      new StorageEvent('storage', { key: legacyKey, newValue: data, storageArea: localStorage }),
    );
    window.dispatchEvent(
      new StorageEvent('storage', { key, newValue: data, storageArea: sessionStorage }),
    );

    expect(cart.isEmpty()).toBe(true);
  });

  it('reloads the cart when another tab clears storage', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    localStorage.clear();

    window.dispatchEvent(new StorageEvent('storage', { key: null, storageArea: localStorage }));

    expect(cart.isEmpty()).toBe(true);
  });

  it('keeps the current cart when reading an external change fails', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Read denied');
    });

    window.dispatchEvent(new StorageEvent('storage', { key, storageArea: localStorage }));

    expect(cart.totalQuantity()).toBe(1);
    expect(warn).toHaveBeenCalledWith('Could not read cart from storage');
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
  it('keeps the quantity lookup in sync with additions, removal and clearing', () => {
    const cart = TestBed.inject(CartService);
    expect(cart.quantitiesById().get(book.id)).toBeUndefined();
    cart.add(book);
    expect(cart.quantitiesById().get(book.id)).toBe(1);
    cart.add(pen);
    cart.remove(book.id);
    expect(cart.quantitiesById().get(book.id)).toBeUndefined();
    expect(cart.quantitiesById().get(pen.id)).toBe(1);
    cart.clear();
    expect(cart.quantitiesById().size).toBe(0);
  });
});
