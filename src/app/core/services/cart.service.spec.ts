import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Product } from '../models/product';
import { PRODUCTS } from '../data/products';
import { CART_CATALOG, CartService } from './cart.service';
import { CART_STORAGE } from './cart-storage';
import { CART_STORAGE_KEY, LEGACY_CART_STORAGE_KEY } from '../storage-keys';
import { clearStoreStorage } from '../testing/storage';

describe('CartService', () => {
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
    clearStoreStorage();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [book, pen] }],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearStoreStorage();
  });

  it('uses current catalog data when migrating a legacy cart', () => {
    const product = { ...book, name: 'Old name', price: 999 };
    localStorage.setItem(LEGACY_CART_STORAGE_KEY, JSON.stringify([{ product, quantity: 2 }]));
    const cart = TestBed.inject(CartService);
    expect(cart.totalQuantity()).toBe(2);
    expect(cart.totalPrice()).toBe(700);
    expect(cart.items()[0].product.text).toEqual(book.text);
    expect(localStorage.getItem(LEGACY_CART_STORAGE_KEY)).toBeNull();
  });

  it('uses the bundled catalog when no catalog override is provided', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    expect(TestBed.inject(CART_CATALOG)).toBe(PRODUCTS);
    const cart = TestBed.inject(CartService);
    cart.add(PRODUCTS[0]);
    expect(cart.items()).toEqual([{ product: PRODUCTS[0], quantity: 1 }]);
  });

  it('uses an in-memory cart without browser storage on the server', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: CART_CATALOG, useValue: [book] },
      ],
    });
    const storage = TestBed.inject(CART_STORAGE);
    expect(storage.getItem(CART_STORAGE_KEY)).toBeNull();
    const cart = TestBed.inject(CartService);
    cart.add(book);
    expect(cart.totalPrice()).toBe(350);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
    cart.clear();
    expect(cart.isEmpty()).toBe(true);
  });

  it('uses an in-memory cart when browser storage access is blocked', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: CART_CATALOG, useValue: [book] },
        {
          provide: DOCUMENT,
          useValue: {
            defaultView: {
              get localStorage() {
                throw new Error('Storage denied');
              },
            },
          },
        },
      ],
    });
    const cart = TestBed.inject(CartService);
    cart.add(book);
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });

  it('keeps a free product in the cart with a zero total', () => {
    const free = { ...book, price: 0 };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [free] }],
    });
    const cart = TestBed.inject(CartService);
    cart.add(free);
    expect(cart.items()).toEqual([{ product: free, quantity: 1 }]);
    expect(cart.totalPrice()).toBe(0);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe(
      JSON.stringify([{ productId: free.id, quantity: 1 }]),
    );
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
    expect(cart.canUndoClear()).toBe(false);
  });

  it('undoes a bulk clear once and discards undo after another edit', () => {
    const cart = TestBed.inject(CartService);
    addCopies(cart, book, 2);
    cart.add(pen);
    cart.clearWithUndo();
    expect(cart.isEmpty()).toBe(true);
    expect(cart.canUndoClear()).toBe(true);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe('[]');

    cart.undoClear();
    expect(cart.items()).toEqual([
      { product: book, quantity: 2 },
      { product: pen, quantity: 1 },
    ]);
    expect(cart.totalPrice()).toBe(750);
    expect(cart.canUndoClear()).toBe(false);

    cart.clearWithUndo();
    cart.add(book);
    expect(cart.canUndoClear()).toBe(false);
    cart.undoClear();
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
  });

  it('drops the undo option after another tab changes the cart', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    cart.clearWithUndo();
    expect(cart.canUndoClear()).toBe(true);

    const data = JSON.stringify([{ productId: pen.id, quantity: 1 }]);
    localStorage.setItem(CART_STORAGE_KEY, data);
    window.dispatchEvent(
      new StorageEvent('storage', { key: CART_STORAGE_KEY, storageArea: localStorage }),
    );

    expect(cart.items()).toEqual([{ product: pen, quantity: 1 }]);
    expect(cart.canUndoClear()).toBe(false);
  });

  it('ignores operations on unknown product IDs', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    cart.remove(99);
    cart.decrease(99);
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
  });

  it('does not write when an unknown product is removed or decreased', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    const write = vi.spyOn(TestBed.inject(CART_STORAGE), 'setItem');
    cart.remove(999);
    cart.decrease(999);
    expect(write).not.toHaveBeenCalled();
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
  });

  it('rejects an unknown product and a catalog product with no stock', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [{ ...book, stock: 0 }] }],
    });
    const cart = TestBed.inject(CartService);
    cart.add({ ...book, id: 999 });
    cart.add(book);
    expect(cart.items()).toEqual([]);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });

  it('clears the undo option without writing when the cart is already empty', () => {
    const cart = TestBed.inject(CartService);
    const write = vi.spyOn(TestBed.inject(CART_STORAGE), 'setItem');
    cart.clear();
    expect(write).not.toHaveBeenCalled();

    cart.add(book);
    cart.clearWithUndo();
    expect(cart.canUndoClear()).toBe(true);
    write.mockClear();
    cart.clear();
    expect(cart.canUndoClear()).toBe(false);
    expect(write).not.toHaveBeenCalled();
  });

  it('keeps one undo snapshot when clear is repeated on an empty cart', () => {
    const cart = TestBed.inject(CartService);
    cart.add(book);
    cart.clearWithUndo();
    const write = vi.spyOn(TestBed.inject(CART_STORAGE), 'setItem');
    cart.clearWithUndo();
    expect(cart.canUndoClear()).toBe(true);
    expect(write).not.toHaveBeenCalled();
    cart.undoClear();
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
  });

  it('clamps an undone quantity to the current catalog stock', () => {
    const limited = { ...book };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [limited] }],
    });
    const cart = TestBed.inject(CartService);
    addCopies(cart, limited, 2);
    cart.clearWithUndo();
    limited.stock = 1;
    cart.undoClear();
    expect(cart.items()).toEqual([{ product: limited, quantity: 1 }]);
  });

  it('persists changes and restores the cart in a fresh injector', () => {
    const cart = TestBed.inject(CartService);
    addCopies(cart, book, 2);
    TestBed.tick();
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY)!)).toEqual([
      { productId: book.id, quantity: 2 },
    ]);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [book, pen] }],
    });
    const restored = TestBed.inject(CartService);
    expect(restored.totalPrice()).toBe(700);
    restored.clear();
    TestBed.tick();
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe('[]');
  });

  it.each(['{', 'null', '{}'])('starts empty for invalid storage value %s', (value) => {
    localStorage.setItem(CART_STORAGE_KEY, value);
    expect(TestBed.inject(CartService).items()).toEqual([]);
  });

  it('normalizes duplicates, removed products, invalid quantities and reduced stock', () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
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

  it('keeps valid stored lines while rejecting malformed IDs and quantities', () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        null,
        7,
        'invalid',
        {},
        { productId: '1', quantity: 1 },
        { productId: 1.5, quantity: 1 },
        { productId: Number.NaN, quantity: 1 },
        { productId: null, quantity: 1 },
        { productId: book.id, quantity: '1' },
        { productId: book.id, quantity: 0 },
        { productId: book.id, quantity: null },
        { productId: book.id, quantity: Number.NaN },
        { productId: pen.id, quantity: 2 },
      ]),
    );
    expect(TestBed.inject(CartService).items()).toEqual([{ product: pen, quantity: 2 }]);
  });

  it('keeps valid legacy lines when other product snapshots are malformed', () => {
    localStorage.setItem(
      LEGACY_CART_STORAGE_KEY,
      JSON.stringify([
        { product: null, quantity: 1 },
        { product: 7, quantity: 1 },
        { product: 'invalid', quantity: 1 },
        { product: { id: '1' }, quantity: 1 },
        { product: { id: book.id }, quantity: 1 },
      ]),
    );
    const cart = TestBed.inject(CartService);
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
    expect(localStorage.getItem(LEGACY_CART_STORAGE_KEY)).toBeNull();
  });

  it.each([0, -1, 1.5, NaN, null])('drops catalog stock %s without losing other lines', (stock) => {
    const unavailable = { ...book, stock: stock as number };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [unavailable, pen] }],
    });
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        { productId: book.id, quantity: 1 },
        { productId: pen.id, quantity: 1 },
      ]),
    );
    expect(TestBed.inject(CartService).items()).toEqual([{ product: pen, quantity: 1 }]);
  });

  it('drops products that have no remaining stock', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CART_CATALOG, useValue: [{ ...book, stock: 0 }] }],
    });
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{ productId: book.id, quantity: 1 }]));
    expect(TestBed.inject(CartService).items()).toEqual([]);
  });

  it('preserves old data and the in-memory cart when migration cannot be saved', () => {
    localStorage.setItem(LEGACY_CART_STORAGE_KEY, JSON.stringify([{ product: book, quantity: 1 }]));
    vi.spyOn(TestBed.inject(CART_STORAGE), 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cart = TestBed.inject(CartService);
    expect(cart.totalQuantity()).toBe(1);
    expect(localStorage.getItem(LEGACY_CART_STORAGE_KEY)).not.toBeNull();
  });

  it('removes a stranded legacy key after the next successful cart update', () => {
    localStorage.setItem(LEGACY_CART_STORAGE_KEY, JSON.stringify([{ product: book, quantity: 1 }]));
    vi.spyOn(TestBed.inject(CART_STORAGE), 'removeItem').mockImplementationOnce(() => {
      throw new Error('Removal blocked once');
    });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cart = TestBed.inject(CartService);
    expect(cart.items()).toEqual([{ product: book, quantity: 1 }]);
    expect(localStorage.getItem(CART_STORAGE_KEY)).not.toBeNull();
    expect(localStorage.getItem(LEGACY_CART_STORAGE_KEY)).not.toBeNull();
    expect(warn).toHaveBeenCalledWith('Could not remove legacy cart from storage');

    cart.add(pen);
    expect(cart.totalQuantity()).toBe(2);
    expect(localStorage.getItem(LEGACY_CART_STORAGE_KEY)).toBeNull();
  });

  it('syncs external changes without writing them back and removes its listener on destroy', () => {
    const cart = TestBed.inject(CartService);
    const data = JSON.stringify([{ productId: book.id, quantity: 1 }]);
    localStorage.setItem(CART_STORAGE_KEY, data);
    const write = vi.spyOn(TestBed.inject(CART_STORAGE), 'setItem');
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: CART_STORAGE_KEY,
        newValue: data,
        storageArea: localStorage,
      }),
    );
    expect(cart.totalQuantity()).toBe(1);
    expect(write).not.toHaveBeenCalled();
    TestBed.resetTestingModule();
    localStorage.setItem(CART_STORAGE_KEY, '[]');
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: CART_STORAGE_KEY,
        newValue: '[]',
        storageArea: localStorage,
      }),
    );
    expect(cart.totalQuantity()).toBe(1);
  });

  it('ignores storage events for other keys and other storage areas', () => {
    const cart = TestBed.inject(CartService);
    const data = JSON.stringify([{ productId: book.id, quantity: 1 }]);
    localStorage.setItem(CART_STORAGE_KEY, data);

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: LEGACY_CART_STORAGE_KEY,
        newValue: data,
        storageArea: localStorage,
      }),
    );
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: CART_STORAGE_KEY,
        newValue: data,
        storageArea: sessionStorage,
      }),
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
    vi.spyOn(TestBed.inject(CART_STORAGE), 'getItem').mockImplementation(() => {
      throw new Error('Read denied');
    });

    window.dispatchEvent(
      new StorageEvent('storage', { key: CART_STORAGE_KEY, storageArea: localStorage }),
    );

    expect(cart.totalQuantity()).toBe(1);
    expect(warn).toHaveBeenCalledWith('Could not read cart from storage');
  });

  it('keeps the cart usable when storage is unavailable', () => {
    vi.spyOn(TestBed.inject(CART_STORAGE), 'getItem').mockImplementation(() => {
      throw new Error('Read denied');
    });
    vi.spyOn(TestBed.inject(CART_STORAGE), 'setItem').mockImplementation(() => {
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
