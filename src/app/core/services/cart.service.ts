import { computed, Injectable, signal, effect } from '@angular/core';
import { PRODUCTS } from '../../features/catalog/products';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';

@Injectable({
  providedIn: 'root'
})

export class CartService {

 constructor() {
  effect(() => {
    const items = this.items();

    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify(items)
      );
    } catch {
      console.warn('Не удалось сохранить корзину');
    }
  });
}

  private readonly storageKey = 'tech-store-cart';

  private readonly cartItems = signal<CartItem[]>(
    this.loadCart()
  );

  private loadCart(): CartItem[] {
  try {
    const savedCart = localStorage.getItem(this.storageKey);

    if (!savedCart) {
      return [];
    }

    const items: unknown = JSON.parse(savedCart);

    if (!Array.isArray(items)) {
      return [];
    }

    const valid: CartItem[] = items.filter(item =>
      item?.product &&
      Number.isInteger(item.product.id) &&
      typeof item.product.name === 'string' &&
      Number.isFinite(item.product.price) &&
      item.product.price >= 0 &&
      Number.isInteger(item.product.stock) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      item.quantity <= item.product.stock
    );

    // Refresh saved prices, including carts created before the switch to USD.
    return valid.map(item => {
      const current = PRODUCTS.find(product => product.id === item.product.id && product.name === item.product.name);
      return current ? { product: current, quantity: item.quantity } : item;
    });
  } catch {
    return [];
  }
}

  readonly items = this.cartItems.asReadonly();

  readonly totalQuantity = computed(() =>
    this.items().reduce(
      (sum, item) => sum + item.quantity,
      0
    )
  );

  readonly totalPrice = computed(() =>
    this.items().reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )
  );

  readonly isEmpty = computed(() => this.items().length === 0);

  add(product: Product): void {
    if (product.stock <= 0) {
      return;
    }

    this.cartItems.update(items => {
      const existingItem = items.find(
        item => item.product.id === product.id
      );

      if (!existingItem) {
        return [...items, { product, quantity: 1 }];
      }

      if (existingItem.quantity >= product.stock) {
        return items;
      }

      return items.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    });
  }

  decrease(productId: number): void {
    this.cartItems.update(items =>
      items
        .map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  remove(productId: number): void {
    this.cartItems.update(items =>
      items.filter(item => item.product.id !== productId)
    );
  }

  clear(): void {
    this.cartItems.set([]);
  }
}