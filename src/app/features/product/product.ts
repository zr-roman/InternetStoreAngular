import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
        <h1>{{ i18n.product(product).name }}</h1>
        <p>{{ i18n.product(product).description }}</p>
        <p>{{ product.price | currency: 'USD' : 'symbol' : '1.0-0' : i18n.locale() }}</p>
        <p>
          {{
            product.stock > 0 ? i18n.text().stock + ': ' + product.stock : i18n.text().unavailable
          }}
        </p>
        <button type="button" [disabled]="product.stock <= 0" (click)="cart.add(product)">
          {{ i18n.text().buy }}
        </button>
      </article>
    }
  `,
})
export class ProductPage {
  readonly i18n = inject(LanguageService);
  readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  get product() {
    return PRODUCTS.find((item) => String(item.id) === this.route.snapshot.paramMap.get('id'));
  }
}
