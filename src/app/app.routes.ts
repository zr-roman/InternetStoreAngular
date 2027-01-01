import { inject } from '@angular/core';
import { Routes, Router } from '@angular/router';
import { PRODUCTS } from './core/data/products';
import { CartService } from './core/services/cart.service';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  {
    path: 'catalog',
    title: 'catalog',
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'product/:id',
    title: 'product',
    canActivate: [
      (route) => {
        const valid = PRODUCTS.some((product) => String(product.id) === route.paramMap.get('id'));
        return valid || inject(Router).parseUrl('/not-found');
      },
    ],
    loadComponent: () => import('./features/product/product').then((m) => m.ProductPage),
  },
  {
    path: 'cart',
    title: 'cart',
    loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
  },
  {
    path: 'checkout',
    title: 'checkout',
    canActivate: [() => !inject(CartService).isEmpty() || inject(Router).parseUrl('/cart')],
    loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'not-found',
    title: 'notFound',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
  {
    path: '**',
    title: 'notFound',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
