import { registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';

export function registerLocales(): void {
  registerLocaleData(localeRu);
}
