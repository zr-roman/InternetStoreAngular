import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `<h1>{{ i18n.text().notFound }}</h1>
    <p>{{ i18n.text().notFoundDescription }}</p>
    <a routerLink="/catalog">{{ i18n.text().backToCatalog }}</a>`,
})
export class NotFound {
  readonly i18n = inject(LanguageService);
}
