export function availableStock(stock: number): number {
  return Number.isSafeInteger(stock) && stock > 0 ? stock : 0;
}
