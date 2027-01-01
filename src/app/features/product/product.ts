import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { availableStock } from '../../core/models/product-stock';
import { PRODUCTS } from '../../core/data/products';
import { CartService } from '../../core/services/cart.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-product',
  imports: [CurrencyPipe, RouterLink],
  template: `
    @if (product) {
      <article>
        <a routerLink="/catalog">{{ i18n.text().backToCatalog }}</a>
        <h1>{{ product.text[i18n.language()].name }}</h1>
        <p>{{ product.text[i18n.language()].description }}</p>
        <p>{{ product.price | currency: 'USD' : 'symbol' : '1.0-0' : i18n.locale() }}</p>
        <p>
          {{ stock > 0 ? i18n.text().stock + ': ' + stock : i18n.text().unavailable }}
        </p>
        <p aria-live="polite">{{ i18n.text().inCart }}: {{ quantity }} / {{ stock }}</p>
        <button
          type="button"
          [disabled]="stock === 0 || quantity >= stock"
          (click)="cart.add(product)"
        >
          {{ i18n.purchaseLabel(stock, quantity) }}
        </button>
      </article>
    }
  `,
})
export class ProductPage {
  readonly i18n = inject(LanguageService);
  readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  get stock() {
    return availableStock(this.product?.stock ?? 0);
  }
  get quantity() {
    return this.cart.quantitiesById().get(this.product?.id ?? -1) ?? 0;
  }
  get product() {
    return PRODUCTS.find((item) => String(item.id) === this.route.snapshot.paramMap.get('id'));
  }
}
