import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, InjectionToken, PLATFORM_ID } from '@angular/core';
import { CART_STORAGE_KEY } from '../storage-keys';

interface CartStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  subscribe(onChange: () => void): () => void;
}

const unavailableStorage: CartStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
  subscribe: () => () => undefined,
};

function createCartStorage(): CartStorage {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return unavailableStorage;

  const browser = inject(DOCUMENT).defaultView;
  let storage: Storage | undefined;
  try {
    storage = browser?.localStorage;
  } catch {
    return unavailableStorage;
  }
  if (!browser || !storage) return unavailableStorage;

  return {
    getItem: (key) => storage.getItem(key),
    setItem: (key, value) => storage.setItem(key, value),
    removeItem: (key) => storage.removeItem(key),
    subscribe: (onChange) => {
      const onStorage = (event: StorageEvent) => {
        if (
          event.storageArea === storage &&
          (event.key === CART_STORAGE_KEY || event.key === null)
        ) {
          onChange();
        }
      };
      browser.addEventListener('storage', onStorage);
      return () => browser.removeEventListener('storage', onStorage);
    },
  };
}

export const CART_STORAGE = new InjectionToken<CartStorage>('Cart storage', {
  providedIn: 'root',
  factory: createCartStorage,
});
