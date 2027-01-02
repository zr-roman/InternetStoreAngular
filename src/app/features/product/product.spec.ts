import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { ProductPage } from './product';
import { CartService } from '../../core/services/cart.service';
import { clearStoreStorage } from '../../core/testing/storage';

describe('ProductPage', () => {
  beforeEach(() => clearStoreStorage());
  afterEach(() => clearStoreStorage());
  it('shows the selected product and adds it to the cart', () => {
    const paramMap = convertToParamMap({ id: '1' });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap }, paramMap: of(paramMap) } },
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

  it('updates the same view when the route parameter changes', async () => {
    const params = new BehaviorSubject(convertToParamMap({ id: '1' }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: params.value }, paramMap: params.asObservable() },
        },
      ],
    });
    const fixture = TestBed.createComponent(ProductPage);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(fixture.nativeElement.textContent).toContain('Laptop');
    fixture.nativeElement.querySelector('button').click();
    expect(page.quantity()).toBe(1);

    params.next(convertToParamMap({ id: '2' }));
    await fixture.whenStable();
    expect(fixture.componentInstance).toBe(page);
    expect(fixture.nativeElement.textContent).toContain('Smartphone');
    expect(fixture.nativeElement.textContent).toContain('$599');
    expect(fixture.nativeElement.textContent).toContain('In stock: 5');
    expect(page.quantity()).toBe(0);
    expect(fixture.nativeElement.querySelector('button').disabled).toBe(false);
  });

  it('does not render a product for an unknown identifier', () => {
    const paramMap = convertToParamMap({ id: '999' });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap }, paramMap: of(paramMap) } },
      ],
    });
    const fixture = TestBed.createComponent(ProductPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('article')).toBeNull();
  });
});
