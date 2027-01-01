import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Checkout } from './checkout';
import { CartService } from '../../core/services/cart.service';
import { PRODUCTS } from '../../core/data/products';
import { clearStoreStorage } from '../../core/testing/storage';

describe('Checkout', () => {
  beforeEach(() => {
    clearStoreStorage();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(CartService).add(PRODUCTS[0]);
  });
  afterEach(() => clearStoreStorage());

  it('blocks invalid submissions and requires address only for delivery', () => {
    const fixture = TestBed.createComponent(Checkout);
    const checkout = fixture.componentInstance;
    checkout.submit();
    expect(checkout.showError('name')).toBe(true);
    expect(checkout.showError('email')).toBe(true);
    expect(checkout.showError('address')).toBe(true);
    expect(checkout.confirmation()).toBe('');
    checkout.form.patchValue({ name: 'Alex', email: 'alex@example.com', delivery: 'pickup' });
    expect(checkout.form.valid).toBe(true);
    checkout.submit();
    expect(checkout.confirmation()).toContain('DEMO-');
    expect(checkout.cart.isEmpty()).toBe(true);
  });

  it('validates email and delivery address and keeps the cart when submission fails', () => {
    const checkout = TestBed.createComponent(Checkout).componentInstance;
    checkout.form.patchValue({ name: 'Alex', email: 'wrong', address: '   ' });
    checkout.submit();
    expect(checkout.showError('email')).toBe(true);
    expect(checkout.showError('address')).toBe(true);
    expect(checkout.cart.isEmpty()).toBe(false);
    checkout.form.patchValue({ email: 'alex@example.com', address: '123 Main Street' });
    checkout.submit();
    expect(checkout.confirmation()).toContain('DEMO-');
  });
});
