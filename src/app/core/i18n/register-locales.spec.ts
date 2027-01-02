import { formatCurrency } from '@angular/common';
import { Language, LOCALES } from './language';
import { registerLocales } from './register-locales';

const expected = {
  en: /^\$1,234$/,
  ru: /^1\s234\s\$$/,
} satisfies Record<Language, RegExp>;

describe('registered locale data', () => {
  it.each(Object.entries(LOCALES) as [Language, string][])(
    'formats USD with the %s locale',
    (language, locale) => {
      registerLocales();
      expect(formatCurrency(1234, locale, '$', 'USD', '1.0-0')).toMatch(expected[language]);
    },
  );
});
