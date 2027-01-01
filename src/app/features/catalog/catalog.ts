import { Component } from '@angular/core';
import { ProductCard } from './product-card/product-card';
import { PRODUCTS } from './products';
import { Product } from '../../core/models/product';

@Component({
  selector: 'app-catalog',
  imports: [ProductCard],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss'
})

export class Catalog {
  readonly products = PRODUCTS;

  addToCart(product: Product): void {
    console.log('Добавление товара', product);
  }
}