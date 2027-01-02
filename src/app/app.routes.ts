import { inject } from '@angular/core';
import { Routes, Router } from '@angular/router';
import { findProductById } from './core/data/products';
import { CartService } from './core/services/cart.service';
import { PageTitleKey } from './core/i18n/page-title-key';

const titleData = (titleKey: PageTitleKey) => ({ titleKey });

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  {
    path: 'catalog',
    data: titleData('catalog'),
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'product/:id',
    data: titleData('product'),
    canActivate: [
      (route) => {
        const valid = !!findProductById(route.paramMap.get('id'));
        return valid || inject(Router).parseUrl('/not-found');
      },
    ],
    loadComponent: () => import('./features/product/product').then((m) => m.ProductPage),
  },
  {
    path: 'cart',
    data: titleData('cart'),
    loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
  },
  {
    path: 'checkout',
    data: titleData('checkout'),
    canActivate: [() => !inject(CartService).isEmpty() || inject(Router).parseUrl('/cart')],
    loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'not-found',
    data: titleData('notFound'),
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
  {
    path: '**',
    data: titleData('notFound'),
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
