import { registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';
import { Language } from './language';

const localeData = { ru: localeRu } satisfies Record<Exclude<Language, 'en'>, unknown>;

export function registerLocales(): void {
  for (const data of Object.values(localeData)) registerLocaleData(data);
}
