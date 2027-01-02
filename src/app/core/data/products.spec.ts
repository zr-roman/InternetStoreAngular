import { PRODUCTS, findProductById } from './products';

describe('bundled products', () => {
  it('freezes the catalog, products and localized text', () => {
    expect(Object.isFrozen(PRODUCTS)).toBe(true);
    for (const product of PRODUCTS) {
      expect(Object.isFrozen(product)).toBe(true);
      expect(Object.isFrozen(product.text)).toBe(true);
      expect(Object.isFrozen(product.text.en)).toBe(true);
      expect(Object.isFrozen(product.text.ru)).toBe(true);
    }
    expect(findProductById('1')).toBe(PRODUCTS[0]);
  });
});
