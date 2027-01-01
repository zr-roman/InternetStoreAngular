import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ProductPage } from './product';
import { CartService } from '../../core/services/cart.service';

describe('ProductPage', () => {
  beforeEach(() => localStorage.removeItem('tech-store-preferred-language'));
  afterEach(() => localStorage.removeItem('tech-store-preferred-language'));
  it('shows the selected product and adds it to the cart', () => {
    localStorage.removeItem('tech-store-cart-v1');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map([['id', '1']]) } } },
      ],
    });
    const fixture = TestBed.createComponent(ProductPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Laptop');
    fixture.nativeElement.querySelector('button').click();
    expect(TestBed.inject(CartService).totalQuantity()).toBe(1);
    localStorage.removeItem('tech-store-cart-v1');
  });

  it('does not render a product for an unknown identifier', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: new Map([['id', '999']]) } } },
      ],
    });
    const fixture = TestBed.createComponent(ProductPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('article')).toBeNull();
  });
});
