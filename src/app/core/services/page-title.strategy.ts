import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';
import { PRIMARY_OUTLET, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { LanguageService } from './language.service';
import { PRODUCTS } from '../data/products';

@Injectable()
export class PageTitleStrategy extends TitleStrategy {
  private readonly language = inject(LanguageService);
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);
  private readonly snapshot = signal<RouterStateSnapshot | null>(null);

  constructor() {
    super();
    effect(() => {
      const language = this.language.language();
      const state = this.snapshot();
      let route = state?.root;
      while (route?.children.some((child) => child.outlet === PRIMARY_OUTLET)) {
        route = route.children.find((child) => child.outlet === PRIMARY_OUTLET);
      }
      const key = state ? this.buildTitle(state) : undefined;
      const product = PRODUCTS.find((item) => String(item.id) === route?.paramMap.get('id'));
      const labels = this.language.text();
      let heading: string = labels.catalog;
      if (key === 'product' && product) heading = product.text[language].name;
      else if (key === 'cart') heading = labels.cart;
      else if (key === 'checkout') heading = labels.checkout;
      else if (key === 'notFound') heading = labels.notFound;
      this.document.documentElement.lang = language;
      this.title.setTitle(heading + ' · TechStore');
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.snapshot.set(snapshot);
  }
}
