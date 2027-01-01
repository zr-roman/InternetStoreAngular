import { LanguageService } from '../../../core/services/language.service';
import { Component, inject, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../../core/models/product';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  readonly i18n = inject(LanguageService);
  readonly product = input.required<Product>();
  readonly addToCart = output<Product>();
}
