import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '../../core/services/language.service';
import { CartService } from '../../core/services/cart.service';
import { Header } from './header';

describe('Header', () => {
  it('reacts to changes in total quantity', async () => {
    const totalQuantity = signal(0);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CartService, useValue: { totalQuantity } }],
    });
    TestBed.inject(LanguageService).language.set('ru');
    const fixture = TestBed.createComponent(Header);
    const header: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(header.textContent).toContain('Корзина (0)');
    totalQuantity.set(3);
    await fixture.whenStable();
    expect(header.textContent).toContain('Корзина (3)');
  });
});
