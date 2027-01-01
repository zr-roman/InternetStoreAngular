import { Component } from '@angular/core';
import { Header } from './layout/header/header';
import { Catalog } from './features/catalog/catalog';
import { Cart } from './features/cart/cart';

@Component({
  selector: 'app-root',
  imports: [Header, Catalog, Cart],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
