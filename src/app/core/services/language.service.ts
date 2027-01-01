import { computed, effect, Injectable, signal } from '@angular/core';
import { LOCALES, readLanguagePreference, saveLanguagePreference } from '../i18n/language';
import { MESSAGES } from '../i18n/messages';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly language = signal(readLanguagePreference());
  readonly text = computed(() => MESSAGES[this.language()]);
  readonly locale = computed(() => LOCALES[this.language()]);

  constructor() {
    effect(() => saveLanguagePreference(this.language()));
  }

  purchaseLabel(stock: number, quantity: number): string {
    if (stock === 0) return this.text().unavailable;
    if (quantity >= stock) return this.text().stockLimit;
    return this.text().buy;
  }
}
