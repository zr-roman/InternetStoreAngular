import { LANGUAGE_STORAGE_KEY } from '../storage-keys';

export type Language = 'en' | 'ru';

export const DEFAULT_LANGUAGE: Language = 'en';
export const LOCALES = { en: 'en-US', ru: 'ru-RU' } as const satisfies Record<Language, string>;
export function readLanguagePreference(): Language {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'ru' ? 'ru' : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function saveLanguagePreference(language: Language): void {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Keep the selected language usable when storage is blocked.
  }
}
