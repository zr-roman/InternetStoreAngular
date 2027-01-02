import { LanguageService } from '../../core/services/language.service';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { availableStock } from '../../core/models/product-stock';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart {
  readonly i18n = inject(LanguageService);
  readonly cartService = inject(CartService);
  readonly availableStock = availableStock;
}
