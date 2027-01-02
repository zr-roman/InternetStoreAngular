import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PRODUCTS } from '../data/products';
import { clearStoreStorage } from '../testing/storage';
import { CartService } from './cart.service';
import { OrderDetails, OrderService } from './order.service';

const details: OrderDetails = {
  name: 'Alex',
  email: 'alex@example.com',
  delivery: 'pickup',
  address: '',
};

describe('OrderService', () => {
  beforeEach(() => clearStoreStorage());
  afterEach(() => {
    vi.restoreAllMocks();
    clearStoreStorage();
  });

  it('returns a snapshot of the demo order and clears the cart after confirmation', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const cart = TestBed.inject(CartService);
    cart.add(PRODUCTS[0]);

    const confirmation = await TestBed.inject(OrderService).placeOrder(details);

    expect(confirmation).toEqual({
      id: 'DEMO-RS',
      details,
      items: [{ product: PRODUCTS[0], quantity: 1 }],
      total: 899,
    });
    expect(cart.isEmpty()).toBe(true);
  });

  it('rejects an empty cart without creating an order', async () => {
    const cart = TestBed.inject(CartService);
    await expect(TestBed.inject(OrderService).placeOrder(details)).rejects.toThrow('Cart is empty');
    expect(cart.isEmpty()).toBe(true);
  });
});
