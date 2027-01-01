import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CartService } from '../../core/services/cart.service';
import { Header } from './header';

describe('Header', () => {
  it('reacts to changes in total quantity', async () => {
    const totalQuantity = signal(0);
    TestBed.configureTestingModule({
      providers: [{ provide: CartService, useValue: { totalQuantity } }],
    });
    const fixture = TestBed.createComponent(Header);
    const header: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(header.textContent).toContain('Корзина (0)');
    totalQuantity.set(3);
    await fixture.whenStable();
    expect(header.textContent).toContain('Корзина (3)');
  });
});
