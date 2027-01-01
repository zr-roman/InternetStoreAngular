import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { PageTitleStrategy } from './core/services/page-title.strategy';
import { DEFAULT_LANGUAGE, LOCALES } from './core/i18n/language';
import { registerLocales } from './core/i18n/register-locales';
import { TitleStrategy, provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { LOCALE_ID } from '@angular/core';

registerLocales();

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    { provide: LOCALE_ID, useValue: LOCALES[DEFAULT_LANGUAGE] },
  ],
};
