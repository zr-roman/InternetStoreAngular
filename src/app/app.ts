import { Component, effect, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Header } from './layout/header/header';
import { LanguageService } from './core/services/language.service';
import { PRODUCTS } from './core/data/products';

@Component({
  selector: 'app-root',
  imports: [Header, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  private readonly i18n = inject(LanguageService);
  private readonly document = inject(DOCUMENT);
  private readonly navigation = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );

  constructor() {
    effect(() => {
      this.navigation();
      const route = this.router.routerState.snapshot.root.firstChild;
      const page = route?.data['page'];
      const product = PRODUCTS.find((item) => String(item.id) === route?.paramMap.get('id'));
      const labels = this.i18n.text();
      const titles: Record<string, string> = {
        catalog: labels.catalog,
        cart: labels.cart,
        checkout: labels.checkout,
        notFound: labels.notFound,
      };
      let title = titles[page] ?? labels.catalog;
      if (page === 'product' && product) title = this.i18n.product(product).name;
      this.document.title = title + ' · TechStore';
    });
  }
}
