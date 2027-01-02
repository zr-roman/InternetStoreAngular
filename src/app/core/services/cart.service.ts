import { computed, DestroyRef, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { PRODUCTS } from '../data/products';
import { CartItem } from '../models/cart-item';
import { availableStock } from '../models/product-stock';
import { Product } from '../models/product';
import { CART_STORAGE_KEY, LEGACY_CART_STORAGE_KEY } from '../storage-keys';

export const CART_CATALOG = new InjectionToken<readonly Product[]>('Cart catalog', {
  providedIn: 'root',
  factory: () => PRODUCTS,
});

interface StoredCartItem {
  productId: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly catalog = inject(CART_CATALOG);
  private readonly cartItems = signal<StoredCartItem[]>(this.loadCart());
  private readonly clearedCart = signal<StoredCartItem[] | null>(null);

  readonly items = computed<CartItem[]>(() =>
    this.cartItems().flatMap((item) => {
      const product = this.catalog.find((entry) => entry.id === item.productId);
      return product ? [{ product, quantity: item.quantity }] : [];
    }),
  );

  readonly quantitiesById = computed<ReadonlyMap<number, number>>(
    () => new Map(this.items().map((item) => [item.product.id, item.quantity])),
  );

  readonly totalQuantity = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly totalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  );

  readonly isEmpty = computed(() => this.items().length === 0);
  readonly canUndoClear = computed(() => this.clearedCart() !== null && this.isEmpty());

  constructor() {
    if (typeof window !== 'undefined') {
      const onStorage = (event: StorageEvent) => {
        try {
          if (
            event.storageArea !== window.localStorage ||
            (event.key !== CART_STORAGE_KEY && event.key !== null)
          )
            return;
          const value = window.localStorage.getItem(CART_STORAGE_KEY);
          this.cartItems.set(value === null ? [] : this.parseCart(value, false));
          this.clearedCart.set(null);
        } catch {
          console.warn('Could not read cart from storage');
        }
      };
      window.addEventListener('storage', onStorage);
      inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', onStorage));
    }
  }

  private normalize(value: unknown, legacy: boolean): StoredCartItem[] {
    if (!Array.isArray(value)) return [];
    const quantities = new Map<number, number>();

    for (const item of value) {
      if (typeof item !== 'object' || item === null) continue;
      const record = item as Record<string, unknown>;
      const productId = legacy
        ? (record['product'] as Record<string, unknown> | null)?.['id']
        : record['productId'];
      const quantity = record['quantity'];
      if (
        !Number.isSafeInteger(productId) ||
        !Number.isSafeInteger(quantity) ||
        (quantity as number) <= 0
      ) {
        continue;
      }
      const product = this.catalog.find((entry) => entry.id === productId);
      if (!product || availableStock(product.stock) === 0) continue;
      const previous = quantities.get(product.id) ?? 0;
      quantities.set(product.id, Math.min(product.stock, previous + (quantity as number)));
    }
    return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
  }

  private parseCart(value: string, legacy: boolean): StoredCartItem[] {
    try {
      return this.normalize(JSON.parse(value), legacy);
    } catch {
      return [];
    }
  }

  private loadCart(): StoredCartItem[] {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved !== null) return this.parseCart(saved, false);
      const legacy = localStorage.getItem(LEGACY_CART_STORAGE_KEY);
      if (legacy === null) return [];
      const items = this.parseCart(legacy, true);
      // Retain the old data if writing the new format fails.
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        this.removeLegacyCart();
      } catch {
        console.warn('Could not migrate cart in storage');
      }
      return items;
    } catch {
      return [];
    }
  }

  private removeLegacyCart(): void {
    try {
      localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
    } catch {
      console.warn('Could not remove legacy cart from storage');
    }
  }

  private update(items: StoredCartItem[]): void {
    this.clearedCart.set(null);
    this.cartItems.set(items);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      this.removeLegacyCart();
    } catch {
      console.warn('Could not save cart to storage');
    }
  }

  add(product: Product): void {
    const current = this.catalog.find((entry) => entry.id === product.id);
    if (!current || availableStock(current.stock) === 0) return;
    const items = this.cartItems();
    const existing = items.find((item) => item.productId === current.id);
    if (!existing) {
      this.update([...items, { productId: current.id, quantity: 1 }]);
    } else if (existing.quantity < current.stock) {
      this.update(
        items.map((item) =>
          item.productId === current.id ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      );
    }
  }

  decrease(productId: number): void {
    const items = this.cartItems();
    if (!items.some((item) => item.productId === productId)) return;
    this.update(
      items
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  remove(productId: number): void {
    const items = this.cartItems().filter((item) => item.productId !== productId);
    if (items.length !== this.cartItems().length) this.update(items);
  }

  clear(): void {
    if (this.cartItems().length) this.update([]);
    else this.clearedCart.set(null);
  }

  clearWithUndo(): void {
    const snapshot = this.cartItems();
    if (!snapshot.length) return;
    this.clear();
    this.clearedCart.set(snapshot);
  }

  undoClear(): void {
    const snapshot = this.clearedCart();
    if (snapshot === null) return;
    this.update(this.normalize(snapshot, false));
  }
}
