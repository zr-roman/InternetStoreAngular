import { Product } from '../models/product';

const catalog = [
  {
    id: 1,
    text: {
      en: { name: 'Laptop', description: '16 GB RAM, 512 GB SSD' },
      ru: { name: 'Ноутбук', description: '16 ГБ RAM, SSD 512 ГБ' },
    },
    price: 899,
    stock: 10,
  },
  {
    id: 2,
    text: {
      en: { name: 'Smartphone', description: 'OLED display, 256 GB' },
      ru: { name: 'Смартфон', description: 'OLED-дисплей, 256 ГБ' },
    },
    price: 599,
    stock: 5,
  },
  {
    id: 3,
    text: {
      en: { name: 'Headphones', description: 'Wireless with noise cancellation' },
      ru: { name: 'Наушники', description: 'Беспроводные, с шумоподавлением' },
    },
    price: 99,
    stock: 15,
  },
] as const satisfies readonly Product[];

for (const product of catalog) {
  Object.freeze(product.text.en);
  Object.freeze(product.text.ru);
  Object.freeze(product.text);
  Object.freeze(product);
}

export const PRODUCTS = Object.freeze(catalog);

export function findProductById(
  id: string | null | undefined,
): (typeof PRODUCTS)[number] | undefined {
  return PRODUCTS.find((product) => String(product.id) === id);
}
