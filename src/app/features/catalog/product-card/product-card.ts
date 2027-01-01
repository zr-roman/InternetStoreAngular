import { LanguageService } from '../../../core/services/language.service';
import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { availableStock } from '../../../core/models/product-stock';
import { Product } from '../../../core/models/product';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  readonly i18n = inject(LanguageService);
  readonly product = input.required<Product>();
  readonly inCartQuantity = input(0);
  readonly stock = computed(() => availableStock(this.product().stock));
  readonly cannotAdd = computed(() => this.stock() === 0 || this.inCartQuantity() >= this.stock());
  readonly buttonLabel = computed(() =>
    this.i18n.purchaseLabel(this.stock(), this.inCartQuantity()),
  );
  readonly addToCart = output<Product>();
}
