import { LanguageService } from '../../core/services/language.service';
import { Component, inject } from '@angular/core';
import { ProductCard } from './product-card/product-card';
import { PRODUCTS } from '../../core/data/products';
import { Product } from '../../core/models/product';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-catalog',
  imports: [ProductCard],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
})
export class Catalog {
  readonly i18n = inject(LanguageService);
  private readonly cartService = inject(CartService);

  readonly products = PRODUCTS;

  addToCart(product: Product): void {
    this.cartService.add(product);
  }
}
