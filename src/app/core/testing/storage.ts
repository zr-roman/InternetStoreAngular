import { CART_STORAGE_KEY, LANGUAGE_STORAGE_KEY, LEGACY_CART_STORAGE_KEY } from '../storage-keys';

export function clearStoreStorage(): void {
  localStorage.removeItem(CART_STORAGE_KEY);
  localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
  localStorage.removeItem(LANGUAGE_STORAGE_KEY);
}
