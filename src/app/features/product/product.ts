import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { availableStock } from '../../core/models/product-stock';
import { findProductById } from '../../core/data/products';
import { CartService } from '../../core/services/cart.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-product',
  imports: [CurrencyPipe, RouterLink],
  template: `
    @if (product(); as selected) {
      <article>
        <a routerLink="/catalog">{{ i18n.text().backToCatalog }}</a>
        <h1>{{ selected.text[i18n.language()].name }}</h1>
        <p>{{ selected.text[i18n.language()].description }}</p>
        <p>{{ selected.price | currency: 'USD' : 'symbol' : '1.0-0' : i18n.locale() }}</p>
        <p>
          {{ stock() > 0 ? i18n.text().stock + ': ' + stock() : i18n.text().unavailable }}
        </p>
        <p aria-live="polite">{{ i18n.text().inCart }}: {{ quantity() }} / {{ stock() }}</p>
        <button
          type="button"
          [disabled]="stock() === 0 || quantity() >= stock()"
          (click)="cart.add(selected)"
        >
          {{ i18n.purchaseLabel(stock(), quantity()) }}
        </button>
      </article>
    }
  `,
})
export class ProductPage {
  readonly i18n = inject(LanguageService);
  readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  readonly product = computed(() => findProductById(this.params().get('id')));
  readonly stock = computed(() => availableStock(this.product()?.stock ?? 0));
  readonly quantity = computed(() => this.cart.quantitiesById().get(this.product()?.id ?? -1) ?? 0);
}
