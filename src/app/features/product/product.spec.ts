import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ProductPage } from './product';
import { CartService } from '../../core/services/cart.service';
import { clearStoreStorage } from '../../core/testing/storage';

describe('ProductPage', () => {
  beforeEach(() => clearStoreStorage());
  afterEach(() => clearStoreStorage());
  it('shows the selected product and adds it to the cart', () => {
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
    const cart = TestBed.inject(CartService);
    expect(cart.totalQuantity()).toBe(1);
    for (let i = 1; i < 10; i++) fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Stock limit reached');
    cart.decrease(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button').disabled).toBe(false);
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
