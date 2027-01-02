import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { PageTitleStrategy } from './core/services/page-title.strategy';
import { registerLocales } from './core/i18n/register-locales';
import { TitleStrategy, provideRouter } from '@angular/router';
import { routes } from './app.routes';

registerLocales();

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
  ],
};
