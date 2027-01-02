import { inject, Injectable } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { CartService } from './cart.service';

export interface OrderDetails {
  name: string;
  email: string;
  delivery: 'delivery' | 'pickup';
  address: string;
}

export interface OrderConfirmation {
  id: string;
  details: OrderDetails;
  items: readonly CartItem[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly cart = inject(CartService);

  async placeOrder(details: OrderDetails): Promise<OrderConfirmation> {
    if (this.cart.isEmpty()) throw new Error('Cart is empty');

    // Demo checkout: no order is sent to a server.
    const confirmation = {
      id: 'DEMO-' + Date.now().toString(36).toUpperCase(),
      details,
      items: this.cart.items(),
      total: this.cart.totalPrice(),
    };
    this.cart.clear();
    return confirmation;
  }
}
